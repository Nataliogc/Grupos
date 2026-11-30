/**
 * ═════════════════════════════════════════════════════════════════════════════
 * ORDER ID GENERATOR & REGISTRY — NORMATIVA OFICIAL REDSYS (DS_MERCHANT_ORDER)
 * ═════════════════════════════════════════════════════════════════════════════
 * Reglas estrictas e inviolables de Redsys:
 * 1. Longitud obligatoria: Mínimo 4 caracteres, MÁXIMO 12 caracteres.
 * 2. Los primeros 4 caracteres DEBEN ser estrictamente numéricos (0-9).
 * 3. Caracteres permitidos: Alfanuméricos ASCII [0-9A-Za-z]. Sin guiones ni símbolos.
 * 4. UNICIDAD OBLIGATORIA POR COBRO: Cada enlace PayGold (incluso para múltiples
 *    anticipos de una misma reserva) debe recibir un número Redsys único e irrepetible.
 */

const { buildCompositeOperationId } = require('./routing-engine');

/**
 * Valida si un número de pedido cumple estrictamente la normativa de Redsys
 */
function validateRedsysOrderId(orderId) {
  if (!orderId || typeof orderId !== 'string') {
    return { valid: false, reason: 'El número de pedido no puede estar vacío' };
  }

  const str = orderId.trim();

  if (str.length < 4 || str.length > 12) {
    return {
      valid: false,
      reason: `Longitud inválida (${str.length} caracteres). Redsys exige entre 4 y 12 caracteres exactos.`
    };
  }

  // Comprobar que los primeros 4 caracteres son dígitos obligatorios
  if (!/^\d{4}/.test(str)) {
    return {
      valid: false,
      reason: `Los primeros 4 caracteres deben ser dígitos numéricos (0-9). Recibido: "${str.substring(0, 4)}"`
    };
  }

  // Comprobar que el resto son alfanuméricos válidos
  if (!/^\d{4}[0-9A-Za-z]{0,8}$/.test(str)) {
    return {
      valid: false,
      reason: `Contiene caracteres inválidos. Solo se admiten letras ASCII y números [0-9A-Z].`
    };
  }

  return { valid: true };
}

/**
 * Genera una secuencia única de 12 caracteres para Redsys respetando el formato
 * [4 dígitos numéricos] + [código de módulo/reserva] + [índice de anticipo/intento]
 */
function formatUniqueOrderId({
  sequenceNum = 1001,
  referenceId = '',
  app = 'mesachef',
  modulo = '',
  installmentIndex = 1
}) {
  // Asegurar 4 dígitos numéricos iniciales
  const seqStr = String(sequenceNum).padStart(4, '0').slice(-4);

  // Limpiar referencia
  const cleanRef = String(referenceId || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const instCode = String(installmentIndex || 1).padStart(2, '0').slice(-2); // '01', '02', etc.

  // Extraer etiqueta de módulo (hasta 3-4 chars)
  let tag = 'GEN';
  const modLower = String(modulo || '').toLowerCase();
  const appLower = String(app || '').toLowerCase();

  if (cleanRef.startsWith('RES') || modLower.includes('rest')) tag = 'RES';
  else if (cleanRef.startsWith('EVT') || modLower.includes('salon')) tag = 'EVT';
  else if (cleanRef.startsWith('GE') || modLower.includes('event')) tag = 'GE';
  else if (cleanRef.startsWith('GRP') || appLower.includes('grupo')) tag = 'GRP';
  else if (cleanRef.startsWith('SPA') || appLower.includes('spa')) tag = 'SPA';

  // Extraer parte significativa del identificador de la reserva (hasta 3 chars)
  const refTail = cleanRef.replace(/^(RES|EVT|GE|GRP|SPA)/, '').slice(-3) || '00';

  // Estructura: 4 dígitos (seq) + Tag (3) + RefTail (3) + Inst (2) = 12 caracteres
  const combined = `${seqStr}${tag}${refTail}${instCode}`;
  return combined.slice(0, 12);
}


/**
 * FORMATO "RESERVA PRIMERO" (Cumbria y Guadiana)
 * [nº de reserva][ETIQUETA APP][nº de cobro]  — máx. 12 caracteres
 *   Nexus Groups  81407  -> 81407NEXUS01, 81407NEXUS02...
 *   MesaChef      RES-1234 -> 1234MESACHEF / RES-123456 -> 123456MESA01 (restaurante, salones y grandes eventos)
 *   Gest-Spa      RS-4821 -> 4821SPA01 ; bono local LOC-2026-6730 -> 6730SPA01
 * Si la reserva no empieza por números (p. ej. Spa RS-AB3K) Redsys obliga a
 * anteponer 4 dígitos: 0000AB3KSPA1, 0000AB3KSPA2...
 * Si no cabe, primero el nº de cobro pasa a 1 carácter (1-9, A-Z) y después se acorta la etiqueta.
 */
const RESERVATION_FIRST_HOTELS = ['cumbria', 'guadiana'];

const TAG_VARIANTS = {
  NEXUS: ['NEXUS', 'NEX', 'N'],
  SPA: ['SPA', 'SP', 'S'],
  MESACHEF: ['MESACHEF', 'MESA', 'MC', 'M'],
  EVENTO: ['EVENT', 'EVT', 'E'],          // Grandes Eventos: GE-309835 -> 309835EVENT1
  GEN: ['GEN', 'G']
};

function resolveAppTag(app, modulo, referenceId) {
  const a = String(app || '').toLowerCase();
  const m = String(modulo || '').toLowerCase();
  const r = String(referenceId || '').toUpperCase();
  if (a.includes('grupo') || r.startsWith('GRP')) return 'NEXUS';
  if (a.includes('spa') || m.includes('spa')) return 'SPA';
  if (/^GE-/.test(r) || m.includes('grande')) return 'EVENTO'; // Grandes Eventos (participante)
  if (a.includes('mesachef') || /^(RES|RST|EVT|BAN|GE)/.test(r)) return 'MESACHEF';
  return 'GEN';
}

function cleanReservationCode(referenceId) {
  // Bono local de Cumbria Bienestar: LOC-2026-6730 -> 6730 (el año no forma parte del número)
  const localBono = /^LOC-\d{4}-(\d{1,8})$/i.exec(String(referenceId || '').trim());
  if (localBono) return localBono[1];
  return String(referenceId || '')
    .toUpperCase()
    .replace(/^[A-Z]+[-_ ]+/, '') // prefijo de letras: GRP-, RES-, EVT-, GE-, RS-, LOC-, TARJ-...
    .replace(/[^A-Z0-9]/g, '');
}

function attemptCode(n, width) {
  if (width >= 2) return String(n).padStart(2, '0').slice(-2);
  return Number(n).toString(36).toUpperCase().slice(-1);
}

/**
 * Devuelve el pedido Redsys para el intento `attempt` (1, 2, 3...) o null si
 * ese intento no cabe en 12 caracteres.
 */
function formatReservationOrderId({ referenceId = '', app = '', modulo = '', attempt = 1 }) {
  let code = cleanReservationCode(referenceId);
  if (!code) return null;
  if (/^\d+$/.test(code) && code.length < 4) code = code.padStart(4, '0');
  if (!/^\d{4}/.test(code)) code = `0000${code}`;
  const variants = TAG_VARIANTS[resolveAppTag(app, modulo, referenceId)];

  for (const tag of variants) {
    for (const width of [2, 1]) {
      if (width === 2 && attempt > 99) continue;
      if (width === 1 && attempt > 35) continue;
      const id = `${code}${tag}${attemptCode(attempt, width)}`;
      if (id.length <= 12) return id;
    }
  }
  // Reserva demasiado larga: se conservan los últimos dígitos (mínimo 4 iniciales numéricos)
  const tag = variants[variants.length - 1];
  const suffix = attemptCode(attempt, attempt > 99 ? 1 : 2);
  const room = 12 - tag.length - suffix.length;
  const trimmed = code.slice(-room);
  if (!/^\d{4}/.test(trimmed)) return null;
  return `${trimmed}${tag}${suffix}`;
}

/**
 * Genera y registra de forma atómica un identificador único Redsys en Firestore,
 * garantizando que reservas con múltiples anticipos tengan pedidos distintos.
 *
 * @param {object} params
 * @param {object} params.db - Instancia de Firestore
 * @param {string} params.hotel - 'cumbria' | 'guadiana'
 * @param {string} params.app - 'mesachef' | 'grupos' | 'spa'
 * @param {string} params.modulo - Módulo operativo
 * @param {string} params.referenceId - Localizador interno de la reserva (ej. 'RES-2026-88')
 * @param {number} [params.installmentIndex=1] - Número de anticipo/pago dentro de la reserva
 * @param {number} [params.amountEuros=0] - Importe del cobro
 * @param {string} [params.concept=''] - Concepto del cobro
 * @returns {Promise<{ orderId: string, compositeId: string, registered: boolean }>}
 */
async function createUniqueAtomicRedsysOrder({
  db,
  hotel,
  app,
  modulo,
  referenceId,
  installmentIndex = 1,
  amountEuros = 0,
  concept = '',
  customerEmail = '',
  customerMobile = '',
  orderRef = ''
}) {
  const hotelKey = String(hotel || 'cumbria').toLowerCase();
  const appKey = String(app || 'mesachef').toLowerCase();
  const refId = String(referenceId || '').trim();
  // Nº de reserva visible que irá delante en el pedido (Spa: RS-XXXX; resto: la propia referencia)
  const visibleRef = String(orderRef || refId).trim().slice(0, 40);
  const reservationFirst = RESERVATION_FIRST_HOTELS.includes(hotelKey) && !!cleanReservationCode(visibleRef);

  // Si no hay DB (ej. test unitario sin mock), generar determinista seguro
  if (!db || !db.collection) {
    const fallbackSeq = Math.floor(1000 + (Date.now() % 9000));
    const orderId = reservationFirst
      ? formatReservationOrderId({ referenceId: visibleRef, app: appKey, modulo, attempt: 1 })
      : formatUniqueOrderId({
      sequenceNum: fallbackSeq,
      referenceId: refId,
      app: appKey,
      modulo,
      installmentIndex
    });
    const compositeId = buildCompositeOperationId(hotelKey, appKey, orderId);
    return { orderId, compositeId, registered: false };
  }

  // Transacción atómica en Firestore para obtener secuencia y registrar pedido
  const counterRef = db.collection('counters').doc(`redsys_seq_${hotelKey}`);

  let finalOrderId = '';
  let finalCompositeId = '';

  await db.runTransaction(async (transaction) => {
    finalOrderId = '';
    finalCompositeId = '';
    let nextSeq = 1001;
    const counterSnap = await transaction.get(counterRef);
    if (counterSnap.exists) {
      const current = counterSnap.data().current || 1000;
      nextSeq = current >= 9999 ? 1001 : current + 1;
    }

    // Bucle anti-colisión transaccional (soporta desbordamiento/wrap-around de secuencia)
    let candidateOrderId = '';
    let candidateCompositeId = '';
    let attempts = 0;

    while (attempts < 50) {
      candidateOrderId = reservationFirst
        ? formatReservationOrderId({ referenceId: visibleRef, app: appKey, modulo, attempt: attempts + 1 })
        : formatUniqueOrderId({
            sequenceNum: nextSeq,
            referenceId: refId,
            app: appKey,
            modulo,
            installmentIndex
          });
      if (!candidateOrderId || !validateRedsysOrderId(candidateOrderId).valid) break;

      const existingSnap = await transaction.get(db.collection('paygold_orders').doc(candidateOrderId));
      if (!existingSnap.exists) {
        // Pedido único confirmado sin colisión
        finalOrderId = candidateOrderId;
        finalCompositeId = buildCompositeOperationId(hotelKey, appKey, finalOrderId);
        break;
      }

      // Si colisiona con un pedido histórico previo, avanzar la secuencia
      nextSeq = (nextSeq >= 9999) ? 1001 : nextSeq + 1;
      attempts++;
    }

    if (!finalOrderId) {
      throw new Error(`[Order ID Generator] No se pudo encontrar un número de pedido libre tras 50 intentos para ${hotelKey}`);
    }

    if (!reservationFirst) transaction.set(counterRef, {
      hotel: hotelKey,
      current: nextSeq,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    // Registro atómico de correspondencia en 'paygold_orders'
    const orderRef = db.collection('paygold_orders').doc(finalOrderId);
    transaction.create(db.collection('paygold_transactions').doc(finalCompositeId), {
      compositeId: finalCompositeId, orderId: finalOrderId, app: appKey, hotel: hotelKey,
      modulo, referenceId: refId, amountRequested: amountEuros, amountPaid: 0,
      bankStatus: 'PENDIENTE', deliveryStatus: 'awaiting_bank'
    });
    transaction.set(orderRef, {
      orderId: finalOrderId,
      compositeId: finalCompositeId,
      hotel: hotelKey,
      app: appKey,
      modulo: modulo || '',
      referenceId: refId,
      orderRef: visibleRef,
      installmentIndex: parseInt(installmentIndex, 10) || 1,
      amountRequested: parseFloat(amountEuros) || 0,
      concept,
      customerEmail,
      customerMobile,
      status: 'GENERATED',
      createdAt: new Date().toISOString()
    });
  });

  return {
    orderId: finalOrderId,
    compositeId: finalCompositeId,
    registered: true
  };
}

/**
 * Función determinista clásica mantenida para compatibilidad retroactiva
 */
function generateRedsysOrderId(localizadorInterno, app = 'mesachef', modulo = '') {
  if (!localizadorInterno) {
    const numPrefix = String(Math.floor(1000 + Math.random() * 9000));
    const suffix = Date.now().toString(36).slice(-6).toUpperCase();
    return (numPrefix + suffix).slice(0, 12);
  }

  const clean = String(localizadorInterno).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const appTag = String(app || '').toLowerCase();
  const modTag = String(modulo || '').toLowerCase();

  // 1. GEST-SPA
  if (appTag.includes('spa') || modTag.includes('spa') || clean.startsWith('SPA')) {
    const rawCode = clean.replace(/^SPA/, '').replace(/^RS/, '') || clean;
    const tail = rawCode.slice(0, 5);
    return `0000SPA${tail}`.slice(0, 12);
  }

  // 2. GRUPOS
  if (appTag.includes('grupo') || modTag.includes('grupo') || clean.startsWith('GRP')) {
    const rawNoGrp = clean.replace(/^GRP/, '');
    const matchDigits = rawNoGrp.match(/^\d+/);
    let digits = matchDigits ? matchDigits[0] : '';
    let rest = rawNoGrp.substring(digits.length);

    if (digits.length < 4) {
      digits = digits.padStart(4, '0');
    }
    const tag = (rest.includes('GRUPO') || digits.includes('GRUPO')) ? '' : 'GRUPO';
    return (digits + rest + tag).slice(0, 12);
  }

  // 3. MESACHEF — RESTAURANTE
  if (clean.startsWith('RES') || clean.startsWith('RST') || modTag.includes('rest')) {
    const code = clean.replace(/^RES/, '').replace(/^RST/, '');
    const tail = code.length > 5 ? code.slice(-5) : code;
    return `0000RES${tail}`.slice(0, 12);
  }

  // 4. MESACHEF — SALONES / EVENTOS
  if (clean.startsWith('EVT') || clean.startsWith('BAN') || modTag.includes('salon')) {
    const code = clean.replace(/^EVT/, '').replace(/^BAN/, '');
    const tail = code.length > 5 ? code.slice(-5) : code;
    return `0000EVT${tail}`.slice(0, 12);
  }

  // 5. MESACHEF — GRANDES EVENTOS
  if (clean.startsWith('GE') || modTag.includes('grande')) {
    const code = clean.replace(/^GE/, '');
    const tail = code.length > 6 ? code.slice(-6) : code;
    return `0000GE${tail}`.slice(0, 12);
  }

  const matchNums = clean.match(/^\d+/);
  if (matchNums && matchNums[0].length >= 4) {
    return clean.slice(0, 12);
  }

  const rawTail = clean.slice(-8);
  return `0000${rawTail}`.slice(0, 12);
}

module.exports = {
  validateRedsysOrderId,
  formatUniqueOrderId,
  formatReservationOrderId,
  createUniqueAtomicRedsysOrder,
  generateRedsysOrderId
};
