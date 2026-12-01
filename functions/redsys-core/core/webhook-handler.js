/**
 * ═════════════════════════════════════════════════════════════════════════════
 * WEBHOOK HANDLER — PROCESADOR CENTRAL DE NOTIFICACIONES BANCARIAS REDSYS
 * ═════════════════════════════════════════════════════════════════════════════
 * Utilizado de manera equivalente en:
 * - Cumbria:  https://redsyswebhook-nls6pa6unq-uc.a.run.app  (gest-grupos-hotel)
 * - Guadiana: https://europe-west1-mesa-chef-prod.cloudfunctions.net/redsysWebhook (mesa-chef-prod)
 */

const {
  decodeMerchantParameters,
  verifySignature,
  parseRedsysResponse,
  parseCardBrand,
  formatExpiryDate
} = require('./redsys-crypto');

const {
  HOTELS,
  identifyHotelByMerchantCode
} = require('./hotels-config');

const {
  resolveRoute,
  buildCompositeOperationId,
  buildSearchCandidates
} = require('./routing-engine');

const {
  calculatePaymentOutcome,
  appendPaymentHistory
} = require('./payment-calculator');

const {
  applyBankNotificationToDoc,
  isTransactionAlreadyHandled,
  findTransactionDoc,
  executeIdempotentTransaction
} = require('./transaction-store');

/**
 * Lee Ds_MerchantData tal como llega de Redsys: JSON plano, codificado en
 * UTF-8 o codificado en ISO-8859-1 con '+' como espacio. Devuelve null si no
 * es un objeto legible (nunca lanza).
 */
function parseMerchantData(raw) {
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const asObject = text => {
    try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch (_) { return null; }
  };
  const form = raw.replace(/\+/g, ' ');
  const candidates = [
    () => raw,
    () => decodeURIComponent(form),
    () => form.replace(/%([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))),
    () => decodeURIComponent(raw)
  ];
  for (const get of candidates) {
    let text;
    try { text = get(); } catch (_) { continue; }
    const obj = asObject(text);
    if (obj) return obj;
  }
  return null;
}

/**
 * Procesa la notificación HTTP POST recibida de Redsys
 */
async function processRedsysNotification({
  body,
  db = null,
  localProjectId = '',
  dispatcher = null,
  logger = console
}) {
  if (!body || typeof body !== 'object') {
    return { status: 400, message: 'Cuerpo de petición vacío o inválido' };
  }

  const merchantParamsRaw = body.Ds_MerchantParameters || body.DS_MERCHANTPARAMETERS;
  const receivedSignature = body.Ds_Signature || body.DS_SIGNATURE;

  if (!merchantParamsRaw || !receivedSignature) {
    logger.warn('[Redsys Webhook] Petición descartada: faltan parámetros o firma.');
    return { status: 400, message: 'Faltan Ds_MerchantParameters o Ds_Signature' };
  }

  // 1. Decodificar parámetros bancarios
  let params;
  try {
    params = decodeMerchantParameters(merchantParamsRaw);
  } catch (err) {
    logger.error('[Redsys Webhook] Error decodificando Ds_MerchantParameters:', err);
    return { status: 400, message: 'Error decodificando parámetros' };
  }

  const orderId = String(params.Ds_Order || params.DS_MERCHANT_ORDER || '').trim();
  if (!/^\d{4}[a-z0-9]{0,8}$/i.test(orderId)) return {status:400, message:'Pedido incorrecto'};
  const merchantCode = String(params.Ds_MerchantCode || params.DS_MERCHANT_MERCHANTCODE || '').trim();
  const responseCode = String(params.Ds_Response || params.DS_RESPONSE || '').trim();
  const authCode = String(params.Ds_AuthorisationCode || params.DS_AUTHORISATIONCODE || '').trim();
  const rawAmount = String(params.Ds_Amount ?? params.DS_MERCHANT_AMOUNT ?? '');
  if (!/^\d{1,12}$/.test(rawAmount) || Number(rawAmount) <= 0 || !/^\d{1,4}$/.test(responseCode))
    return { status: 400, message: 'Datos bancarios incorrectos' };
  const amountCents = Number(rawAmount);
  const currency = params.Ds_Currency ?? params.DS_MERCHANT_CURRENCY;
  if (currency != null && String(currency) !== '978') return {status:409, message:'Moneda incorrecta'};
  const amountEuros = amountCents / 100;
  const cardRaw = String(params.Ds_Card_Number || '');
  const brandCode = String(params.Ds_Card_Brand || '');
  const expiryRaw = String(params.Ds_ExpiryDate || '');

  // 2. Identificar TPV y Comercio (Cumbria vs Guadiana)
  const hotelKey = identifyHotelByMerchantCode(merchantCode);
  if (!hotelKey) {
    logger.error(`[Redsys Webhook] FUC no reconocido: ${merchantCode}`);
    return { status: 400, message: `Comercio FUC ${merchantCode} no autorizado` };
  }

  const hotelConfig = HOTELS[hotelKey];
  const terminal = params.Ds_Terminal ?? params.DS_MERCHANT_TERMINAL;
  if (terminal != null && Number(terminal) !== Number(hotelConfig.terminal))
    return {status:409, message:'Terminal incorrecto'};
  const secretKey = hotelConfig.getSecretKey();

  if (!secretKey) {
    logger.error(`[Redsys Webhook] Clave secreta no configurada para el hotel ${hotelConfig.name}`);
    return { status: 500, message: `Clave secreta no disponible para ${hotelKey}` };
  }

  // 3. Validar Criptográficamente la Firma Redsys
  const sigResult = verifySignature(merchantParamsRaw, receivedSignature, secretKey, orderId);
  if (!sigResult.verified) {
    logger.error(`[Redsys Webhook] ERROR: Firma digital inválida para ${hotelConfig.name} (FUC: ${merchantCode}, Pedido: ${orderId}). Detalle:`, sigResult);
    return { status: 403, message: 'Firma digital no válida' };
  }

  // 4. Evaluar resultado bancario (0000 - 0099 = Autorizado)
  const bankEval = parseRedsysResponse(responseCode);
  const isAuthorized = bankEval.success;

  logger.info(`[Redsys Webhook] Transacción ${orderId} validada para ${hotelConfig.name}. Resultado: ${responseCode} (${bankEval.description})`);

  // 5. Extraer metadatos enviados previamente en DS_MERCHANT_MERCHANTDATA
  // Redsys devuelve estos datos codificados como formulario y en ISO-8859-1
  // (ej. "Garant%EDa"): no deben rechazar nunca un pago ya firmado y cobrado.
  // Si no se pueden leer, el pedido se identifica por su registro guardado.
  const rawMeta = params.Ds_MerchantData || params.DS_MERCHANT_MERCHANTDATA;
  const metadata = parseMerchantData(rawMeta);
  if (rawMeta && !metadata)
    logger.warn(`[Redsys Webhook] Metadatos ilegibles en ${orderId}; se usa el pedido registrado.`);

  // 6. Enrutamiento por prefijo, orden y metadatos
  let route = resolveRoute({
    orderId,
    referenceId: metadata?.referenceId || metadata?.groupId || '',
    metadata,
    fallbackApp: metadata?.app || null
  });

  let compositeId = buildCompositeOperationId(hotelKey, route.app, orderId);
  logger.info(`[Redsys Webhook] Enrutando a App: ${route.app}, Módulo: ${route.modulo}, ID Compuesto: ${compositeId}`);

  // 7. Idempotencia y almacenamiento en registro central con retrocompatibilidad
  let txResult;
  let transactionRef;
  let reservationDocId = '';
  if (!db?.runTransaction) return { status: 503, message: 'Registro de pedidos no disponible' };
  try {
    // Búsqueda inteligente: clave compuesta moderna o pedido antiguo (100% retrocompatible)
    // El pedido original conserva el destino incluso si un receptor anterior
    // registró el mismo aviso bajo la aplicación "unknown".
    if (route.app === 'unknown') {
      const original = await db.collection('paygold_orders').doc(orderId).get();
      if (original.exists) {
        const order = original.data();
        if (order.hotel !== hotelKey || order.orderId !== orderId ||
            !order.referenceId || (metadata?.referenceId && metadata.referenceId !== order.referenceId))
          return {status:409, message:'Pedido no coincide'};
        route = resolveRoute({orderId, metadata:{app:order.app, referenceId:order.referenceId}});
        compositeId = buildCompositeOperationId(hotelKey, route.app, orderId);
      }
    }
    let found = await findTransactionDoc(db, compositeId, orderId);
    if (!found) return { status: 409, message: 'Pedido desconocido' };
    const record = found.doc.data();
    if (!metadata && record.app && record.referenceId) {
      route = resolveRoute({orderId, metadata:{app:record.app, referenceId:record.referenceId}});
      compositeId = buildCompositeOperationId(hotelKey, route.app, orderId);
      found = await findTransactionDoc(db, compositeId, orderId);
      if (!found) return {status:409, message:'Pedido desconocido'};
    }
    if (metadata?.hotel && metadata.hotel !== hotelKey || metadata?.app && metadata.app !== route.app)
      return {status:409, message:'Origen del pedido incorrecto'};
    const matches = row => row && row.orderId === orderId && row.hotel === hotelKey &&
      row.app === route.app && row.referenceId === route.referenceId &&
      Math.round(Number(row.amountRequested ?? row.amountEuros) * 100) === amountCents;
    if (!matches(found.doc.data())) return { status: 409, message: 'Pedido no coincide' };
    reservationDocId = String(found.doc.data().reservationDocId || '');
    const targetDocId = found.id;
    transactionRef = db.collection('paygold_transactions').doc(targetDocId);

    txResult = await executeIdempotentTransaction(db, transactionRef, authCode, (existing) => {
      if (!matches(existing)) throw new Error('Pedido modificado');
      return applyBankNotificationToDoc({ ...existing, fuc:merchantCode, hotelName:hotelConfig.name, bankDescription:bankEval.description, modulo: route.modulo, targetProject: route.targetProject }, {
        responseCode,
        authCode,
        amountPaidEuros: amountEuros,
        cardBrand: parseCardBrand(brandCode),
        cardLast4: cardRaw ? cardRaw.slice(-4) : '',
        cardExpiry: formatExpiryDate(expiryRaw),
        isAuthorized,
        rawNotification: null
      });
    });

    if (txResult.alreadyHandled) {
      // Si el cobro ya estaba registrado pero nunca llegó a la reserva, se vuelve a
      // entregar (la reserva solo lo aplica una vez gracias a paygold_receipts).
      // (no se reintenta mientras otra entrega del mismo aviso puede seguir en curso: < 60 s)
      const prev = txResult.data || {};
      const stuck = !!prev.deliveryError || (Date.now() - Date.parse(prev.bankConfirmedAt || 0)) > 60000;
      const delivered = prev.deliveryStatus === 'delivered' || prev.bankStatus !== 'COBRADO' || !stuck;
      if (delivered || !dispatcher) {
        logger.info(`[Redsys Webhook] Transacción ${targetDocId} ya fue procesada previamente. Retornando 200 OK (Idempotente).`);
        return { status: 200, message: 'OK', idempotent: true, compositeId: targetDocId };
      }
      logger.warn(`[Redsys Webhook] Transacción ${targetDocId} cobrada pero sin entregar: se reintenta la entrega.`);
    }
  } catch (dbErr) {
    logger.warn('[Redsys Webhook] Error registrando en paygold_transactions:', dbErr.message);
    return { status: 503, message: 'No se ha registrado la notificación' };
  }

  // 8. Despacho o Aplicación Local en el Proyecto Firebase correspondiente
  const payloadForApp = {
    compositeId,
    orderId,
    hotel: hotelKey,
    hotelName: hotelConfig.name,
    fuc: merchantCode,
    app: route.app,
    modulo: route.modulo,
    referenceId: route.referenceId || orderId,
    reservationDocId,
    amountEuros,
    responseCode,
    authCode,
    isAuthorized,
    bankDescription: bankEval.description,
    cardBrand: parseCardBrand(brandCode),
    cardLast4: cardRaw ? cardRaw.slice(-4) : '',
    cardExpiry: formatExpiryDate(expiryRaw),
    timestamp: new Date().toISOString()
  };

  if (dispatcher && typeof dispatcher === 'function') {
    try {
      const delivery = await dispatcher({
        route,
        payload: payloadForApp,
        localProjectId
      });
      if (delivery?.success === false) throw new Error(delivery.reason || 'Entrega pendiente');
      await transactionRef.set({deliveryStatus:'delivered', deliveryError: null}, {merge:true});
    } catch (dispErr) {
      // El cobro queda registrado (200 para Redsys), pero se deja constancia visible
      // de que no llegó a la reserva; el reintento programado o un reenvío lo completan.
      logger.error(`[Redsys Webhook] Fallo en el despachador para ${route.targetProject}:`, dispErr);
      try { await transactionRef.set({deliveryError: String(dispErr?.message || dispErr).slice(0, 300), deliveryErrorAt: new Date().toISOString()}, {merge:true}); } catch (_) {}
      return { status: 200, message: 'OK - cobro registrado, pendiente de aplicar en la reserva: ' + String(dispErr?.message || dispErr).slice(0, 120),
        authorized: isAuthorized, compositeId, route, hotel: hotelKey, delivered: false };
    }
  }

  return {
    status: 200,
    message: 'OK',
    authorized: isAuthorized,
    compositeId,
    route,
    hotel: hotelKey
  };
}

module.exports = {
  processRedsysNotification,
  parseMerchantData
};
