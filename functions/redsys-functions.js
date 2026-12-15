/**
 * ═════════════════════════════════════════════════════════════════════════════
 * NEXUS GROUPS — CLOUD FUNCTIONS DE REDSYS PAYGOLD (MULTI-HOTEL & MULTI-APP)
 * ═════════════════════════════════════════════════════════════════════════════
 * Actúa como Payment Hub para Cumbria Spa & Hotel y servicios autorizados:
 * - Cumbria Spa & Hotel: FUC 168271567, Terminal 1
 * - Gest-Spa (Cumbria Bienestar): Actualización directa en Firestore de gest-spa
 * - Nexus Groups: Actualización directa en Firestore de gest-grupos-hotel
 * - MesaChef: Notificación autenticada al endpoint interno de mesa-chef-prod
 */

const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");

if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();

// Secret Manager Secrets para Cumbria e Inter-Service Auth
const redsysSecretCumbria = defineSecret("REDSYS_SECRET_KEY_CUMBRIA");
const redsysSecretGuadiana = defineSecret("REDSYS_SECRET_KEY_GUADIANA");
const interServiceSecret = defineSecret("INTER_SERVICE_AUTH_SECRET");

// Carga de módulos del core de integración centralizada
const { resolvePayGoldAmount, matchesHotel } = require("./paygold-amount");
const { authorizeRequest, authorizeExternalRequest, permitsPayment } = require("./authorize-request");

// Enlaces de la misma reserva que siguen sin cobrar y sin caducar (para avisar antes de generar otro)
async function findPendingLinks(db, hotel, app, referenceId) {
    const snap = await db.collection("paygold_transactions").where("referenceId", "==", referenceId).get();
    const now = Date.now();
    const byOrder = new Map();
    for (const d of snap.docs) {
        const t = d.data();
        if (t.hotel !== hotel || t.app !== app || !t.orderId) continue;
        const list = byOrder.get(t.orderId) || [];
        list.push(t);
        byOrder.set(t.orderId, list);
    }
    const paid = t => [t.bankStatus, t.status].some(v => ['COBRADO', 'PAGADO'].includes(String(v || '').toUpperCase()));
    return [...byOrder.entries()]
        .filter(([, docs]) => !docs.some(paid))
        // Solo cuentan los pedidos que llegaron a tener enlace: un intento fallido (sin enlace) o marcado
        // como FALLIDO no es un enlace que el cliente pueda pagar.
        .filter(([, docs]) => docs.some(x => x.paymentUrl) && !docs.some(x => String(x.status || x.bankStatus || '').toUpperCase() === 'FALLIDO'))
        .map(([orderId, docs]) => {
            const t = docs.find(x => x.expiresAt) || docs[0];
            return { orderId, amount: Number(t.amountRequested ?? t.amountEuros ?? 0), expiresAt: t.expiresAt || null };
        })
        .filter(t => !t.expiresAt || Date.parse(t.expiresAt) > now)
        .slice(0, 10);
}


// Marca como FALLIDO un pedido reservado que no llegó a tener enlace (para que no salga como pendiente).
async function markOrderFailed(db, hotel, app, orderId, reason) {
    if (!orderId) return;
    try {
        const upd = { status: 'FALLIDO', bankStatus: 'FALLIDO', deliveryStatus: 'not_sent', failReason: String(reason || '').slice(0, 300), failedAt: new Date().toISOString() };
        const batch = db.batch();
        batch.set(db.collection("paygold_transactions").doc(`${hotel}_${app}_${orderId}`), upd, { merge: true });
        batch.set(db.collection("paygold_orders").doc(orderId), { status: 'FALLIDO', failReason: upd.failReason }, { merge: true });
        await batch.commit();
    } catch (e) {
        logger.warn("[PayGold Hub] No se pudo marcar el pedido como fallido", { orderId, code: e.code || "internal" });
    }
}

// Copia en la reserva de MesaChef la lista de enlaces enviados (incluye los anteriores de esa referencia).
// 1 consulta + 1 lectura + 1 escritura, solo al generar un enlace. Si falla, el enlace ya está creado igualmente.
const MESACHEF_COLLECTION_BY_PREFIX = [[/^GE-/i, 'participantes_eventos'], [/^EVT-/i, 'reservas_salones'], [/^R/i, 'reservas_restaurante']];
async function syncMesaChefEnvios(db, hotel, referenceId, reservationDocId, last) {
    const col = (MESACHEF_COLLECTION_BY_PREFIX.find(([re]) => re.test(referenceId)) || [])[1];
    if (!col || !reservationDocId) return;
    const snap = await db.collection("paygold_transactions").where("referenceId", "==", referenceId).get();
    const byOrder = new Map();
    for (const d of snap.docs) {
        const t = d.data();
        if (t.app !== 'mesachef' || t.hotel !== hotel || !t.orderId || byOrder.has(t.orderId)) continue;
        if (t.reservationDocId && t.reservationDocId !== reservationDocId) continue;
        const ts = t.createdAt && typeof t.createdAt.toDate === 'function' ? t.createdAt.toDate().toISOString() : null;
        byOrder.set(t.orderId, { order: t.orderId, amount: Number(t.amountRequested ?? t.amountEuros ?? 0), sentAt: ts, expiresAt: t.expiresAt || null });
    }
    byOrder.set(last.order, last);
    const envios = [...byOrder.values()].sort((a, b) => String(a.sentAt || '').localeCompare(String(b.sentAt || ''))).slice(-30);
    const { getMesaChefFirestore } = require('./redsys-core/core/firebase-clients');
    const ref = getMesaChefFirestore().collection(col).doc(reservationDocId);
    const cur = await ref.get();
    if (!cur.exists) return;
    const paidStates = ['pagado', 'fianza_cobrada', 'pago_parcial', 'garantizado'];
    const upd = { paygoldEnvios: envios, paygoldLastSent: last, paygoldLink: last.link || '' };
    delete last.link;
    if (!paidStates.includes(cur.data().paygoldStatus)) upd.paygoldStatus = 'enlace_enviado';
    await ref.update(upd);
}

// Verificadores de sesión de los proyectos externos (solo validan tokens; sin credenciales extra)
function getExternalAuth(projectId) {
    const name = projectId + "-auth";
    const app = admin.apps.find(a => a && a.name === name) || admin.initializeApp({ projectId }, name);
    return app.auth();
}
const EXTERNAL_PROJECT_BY_APP = { spa: "gest-spa", mesachef: "mesa-chef-prod" };
const redsys = require("./redsys");
const { processRedsysNotification } = require("./redsys-core/core/webhook-handler");
const { createUniqueAtomicRedsysOrder } = require("./redsys-core/core/order-id-generator");
const { dispatchPaymentNotification } = require("./redsys-core/dispatchers/cross-project-dispatcher");
const { createInternalReceiver } = require("./redsys-core/endpoints/internal-receiver");
const { createScheduledRetryFunction } = require("./redsys-core/triggers/scheduled-retry");

/**
 * Función HTTP para generar un enlace de cobro PayGold REST
 */
const createPayGold = onRequest(
    {
        region: "us-central1",
        cors: true,
        invoker: "public",
        secrets: [redsysSecretCumbria, redsysSecretGuadiana]
    },
    async (req, res) => {
        res.set("Access-Control-Allow-Origin", "*");
        res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if (req.method === "OPTIONS") {
            res.status(204).send("");
            return;
        }

        if (req.method !== "POST") {
            return res.status(405).json({ error: "Método no permitido. Usa POST." });
        }

        let reservedOrderId = '';
        try {
            const {
                app = "grupos",
                hotel = "cumbria",
                groupId,
                referenceId,
                installmentIndex = 1,
                concept,
                customerEmail,
                customerMobile,
                customerName,
                expiryDate,
                expiryHours,
                depositLabel,
                orderRef,
                reservationDocId: rawReservationDocId
            } = req.body || {};
            // Identificador interno de la ficha (MesaChef: reserva / evento / participante). Único y estable:
            // el pago se aplica a esa ficha aunque cambie o se repita el código visible (GE-…, RES-…).
            const reservationDocId = /^[A-Za-z0-9_-]{1,128}$/.test(String(rawReservationDocId || '')) ? String(rawReservationDocId) : '';

            const finalRefId = String(referenceId || groupId || '').trim();
            let access = await authorizeRequest(req.get('Authorization'), admin.auth(), db);
            if (access.status === 401 && EXTERNAL_PROJECT_BY_APP[app]) {
                const project = EXTERNAL_PROJECT_BY_APP[app];
                access = await authorizeExternalRequest(req.get('Authorization'), project, getExternalAuth(project), db, undefined, hotel);
            }
            if (access.status !== 200) {
                if (access.reason === 'EMAIL_NOT_VERIFIED')
                    return res.status(403).json({ success: false, errorCode: 'EMAIL_NOT_VERIFIED',
                        error: 'Confirma tu email: pulsa el enlace que te hemos enviado (mira también en spam) y vuelve a generar el enlace.' });
                return res.sendStatus(access.status);
            }
            if (!permitsPayment(access.member, hotel, app)) return res.sendStatus(403);
            // Hotel en modo PRUEBAS (Redsys TEST): solo el propietario o los emails de prueba pueden generar
            // enlaces, para que nadie envíe a un cliente real un enlace que no cobra de verdad.
            if (redsys.REDSYS_CONFIG[hotel] && redsys.REDSYS_CONFIG[hotel].env === 'test') {
                const owners = String(process.env.CONTROL_OWNER_UIDS || '').split(',').map(x => x.trim()).filter(Boolean);
                const testers = String(process.env.PAYGOLD_TEST_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
                const isOwner = !access.member.source && owners.includes(access.member.uid || '');
                const isTester = testers.includes(String(access.member.email || '').toLowerCase());
                if (!isOwner && !isTester)
                    return res.status(423).json({ success: false, errorCode: 'HOTEL_IN_TEST',
                        error: 'Los enlaces de pago de este hotel están en modo pruebas. Todavía no se pueden enviar a clientes.' });
            }
            const { _test: { isPayGoldEnabled } } = require("./control-total");
            if (!(await isPayGoldEnabled(db, hotel, app)))
                return res.status(423).json({ success: false, error: "Los enlaces de pago están pausados para esta aplicación. Contacta con dirección." });
            if (!Number.isSafeInteger(Number(installmentIndex)) || Number(installmentIndex) < 1)
                return res.sendStatus(400);
            if (!finalRefId || finalRefId.includes('/') || finalRefId.length > 150) return res.sendStatus(400);
            const amountEuros = await resolvePayGoldAmount(db, app, hotel, finalRefId, req.body?.amountEuros, reservationDocId);
            if (amountEuros === 'CANCELLED')
                return res.status(409).json({ success: false, errorCode: 'RESERVATION_CANCELLED',
                    error: 'Esta reserva está anulada: no se pueden generar enlaces de pago. Reactívala primero si el cliente va a pagar.' });
            if (!amountEuros) return res.status(409).json({error:'El importe no coincide con un cobro pendiente autorizado.'});
            // Aviso (no bloqueo): ¿la reserva ya tiene enlaces sin cobrar y sin caducar?
            if (req.body?.acknowledgePending !== true) {
                const pending = await findPendingLinks(db, hotel, app, finalRefId);
                if (pending.length) {
                    return res.status(409).json({
                        success: false, errorCode: 'PENDING_LINKS', pending,
                        error: 'Esta reserva ya tiene ' + (pending.length === 1 ? 'un enlace de pago pendiente' : pending.length + ' enlaces de pago pendientes') + '.'
                    });
                }
            }
            if (!process.env['REDSYS_SECRET_KEY_' + hotel.toUpperCase()]) return res.sendStatus(503);
            const {orderId: finalOrderId} = await createUniqueAtomicRedsysOrder({
                db,
                hotel,
                app,
                modulo: app,
                referenceId: finalRefId,
                installmentIndex: parseInt(installmentIndex, 10) || 1,
                amountEuros,
                concept: concept || "",
                customerEmail: customerEmail || "",
                customerMobile: customerMobile || "",
                // Nº de reserva visible para el pedido Redsys (Spa: RS-XXXX). Solo afecta al formato.
                orderRef: String(orderRef || "").replace(/[^A-Za-z0-9\- ]/g, "").slice(0, 40)
            });
            reservedOrderId = finalOrderId;
            const notificationUrl = require("./redsys-core/core/hotels-config").HOTELS[hotel].webhookUrl;

            logger.info(`[PayGold Hub] Generando enlace para App: ${app}, Hotel: ${hotel}, Pedido: ${finalOrderId}, Importe: ${amountEuros}€, Ref: ${finalRefId || 'N/A'}`);

            const result = await redsys.createPayGoldRequest({
                app,
                hotel,
                amountEuros,
                groupId: finalRefId,
                referenceId: finalRefId,
                orderId: finalOrderId,
                concept: concept || `Pago ${app.toUpperCase()} - ${finalRefId || ''}`,
                customerEmail,
                customerMobile,
                customerName,
                notificationUrl,
                expiryDate,
                expiryHours: expiryHours || 72
            });

            if (!result.success) {
                logger.warn(`[PayGold Hub] Error Redsys: ${result.errorCode} - ${result.error}`);
                await markOrderFailed(db, hotel, app, finalOrderId, `Redsys ${result.errorCode || ''}: ${result.error || ''}`);
                return res.status(400).json({
                    success: false,
                    errorCode: result.errorCode,
                    error: result.error
                });
            }

            // Actualizar Enlace_TPV en groups si es de Nexus Groups
            if (app === "grupos" && finalRefId) {
                try {
                    const groupSnapshot = await db.collection("groups").where("Reserva", "==", finalRefId).get();
                    if (!groupSnapshot.empty) {
                        const batch = db.batch();
                        groupSnapshot.forEach((doc) => {
                            if (!matchesHotel(doc.data().Hotel_Asignado, hotel)) return;
                            const ref = db.collection("groups").doc(doc.id);
                            batch.update(ref, {
                                Enlace_TPV: result.paymentUrl,
                                PayGold_UltimoPedido: result.orderId,
                                PayGold_UltimoImporte: parseFloat(amountEuros),
                                PayGold_UltimoEstado: "PENDIENTE",
                                PayGold_Caducidad: result.expiresAt,
                                updatedAt: admin.firestore.FieldValue.serverTimestamp()
                            });
                        });
                        await batch.commit();
                        logger.info(`[PayGold Hub] Enlace_TPV actualizado en Firestore para grupo ${finalRefId}`);
                    }
                } catch (dbErr) {
                    logger.error("[PayGold Hub] Error actualizando grupo en Firestore:", dbErr);
                }
            }

            // Registrar transacción centralizada en paygold_transactions con clave compuesta
            const compositeKey = `${hotel}_${app}_${result.orderId}`;
            await db.collection("paygold_transactions").doc(compositeKey).set({
                compositeId: compositeKey,
                orderId: result.orderId,
                app,
                referenceId: finalRefId,
                groupId: finalRefId,
                hotel,
                amountRequested: parseFloat(amountEuros),
                reservationDocId,
                paymentUrl: result.paymentUrl,
                concept: concept || "",
                depositLabel: depositLabel || "",
                requestedBy: { uid: access.member.uid || "", email: access.member.email || "", source: access.member.source || "gest-grupos-hotel" },
                customerEmail: customerEmail || "",
                customerMobile: customerMobile || "",
                expiresAt: result.expiresAt,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            }, { merge: true });

            // Registro retrocompatible por orderId directo para clientes anteriores
            await db.collection("paygold_transactions").doc(result.orderId).set({
                compositeId: compositeKey,
                orderId: result.orderId,
                app,
                referenceId: finalRefId,
                groupId: finalRefId,
                hotel,
                amountEuros: parseFloat(amountEuros),
                reservationDocId,
                paymentUrl: result.paymentUrl,
                status: "PENDIENTE",
                expiresAt: result.expiresAt,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            }, { merge: true });

            if (app === 'mesachef' && reservationDocId) {
                try {
                    await syncMesaChefEnvios(db, hotel, finalRefId, reservationDocId, {
                        order: result.orderId, amount: parseFloat(amountEuros), sentAt: new Date().toISOString(),
                        expiresAt: result.expiresAt || null, link: result.paymentUrl
                    });
                } catch (e) {
                    logger.warn("[PayGold Hub] No se pudo anotar el envío en MesaChef", { code: e.code || "internal" });
                }
            }

            return res.status(200).json({
                success: true,
                paymentUrl: result.paymentUrl,
                orderId: result.orderId,
                compositeId: compositeKey,
                amountEuros: result.amountEuros,
                expiresAt: result.expiresAt,
                app
            });

        } catch (error) {
            const code = error.code || "internal";
            const detail = String(error.message || "").replace(/\s+/g, " ").slice(0, 200);
            logger.error("[PayGold Hub] Error generando enlace", {code, orderId: reservedOrderId, message: String(error.message || "").slice(0, 300)});
            if (reservedOrderId) {
                const b = req.body || {};
                await markOrderFailed(db, b.hotel || "cumbria", b.app || "grupos", reservedOrderId, detail);
            }
            const denied = code === 7 || /PERMISSION_DENIED/i.test(String(error.message || ""));
            return res.status(500).json({
                success: false,
                code: denied ? "CROSS_PROJECT_PERMISSION" : String(code),
                error: denied
                    ? "Error interno generando enlace PayGold (sin permiso para leer la reserva en la base de datos de la app)."
                    : `Error interno generando enlace PayGold (código ${code})${detail ? ': ' + detail : ''}.`
            });
        }
    }
);

/**
 * Guarda el aviso rechazado (firmado por Redsys) en paygold_webhook_rejected
 * para poder revisarlo y reenviarlo tal cual una vez corregido. Una sola
 * escritura y solo cuando hay rechazo; nunca interrumpe la respuesta.
 */
async function keepRejectedNotification(body, status, message) {
    try {
        const params = body?.Ds_MerchantParameters || body?.DS_MERCHANTPARAMETERS;
        const signature = body?.Ds_Signature || body?.DS_SIGNATURE;
        if (!params || !signature) return;
        let orderId = "";
        try { orderId = String(JSON.parse(Buffer.from(String(params), "base64").toString("utf8")).Ds_Order || ""); } catch (_) {}
        const id = `${orderId || "sin-pedido"}_${Date.now()}`.replace(/[^A-Za-z0-9_-]/g, "");
        await db.collection("paygold_webhook_rejected").doc(id).set({
            orderId, status: status || 500, message: String(message || "").slice(0, 300),
            Ds_SignatureVersion: body.Ds_SignatureVersion || "HMAC_SHA256_V1",
            Ds_MerchantParameters: String(params), Ds_Signature: String(signature),
            receivedAt: new Date().toISOString(), resolved: false
        });
        logger.error(`[Redsys Webhook] Aviso RECHAZADO (${status}) del pedido ${orderId}: ${message}. Guardado en paygold_webhook_rejected/${id}`);
    } catch (e) {
        logger.error("[Redsys Webhook] No se pudo guardar el aviso rechazado:", e?.message);
    }
}

/**
 * Webhook Oficial de Notificación Online de Redsys para Cumbria Spa & Hotel
 * URL fija inalterada: https://redsyswebhook-nls6pa6unq-uc.a.run.app
 */
const redsysWebhook = onRequest(
    {
        region: "us-central1",
        cors: true,
        invoker: "public",
        secrets: [redsysSecretCumbria, redsysSecretGuadiana, interServiceSecret]
    },
    async (req, res) => {
        try {
            logger.info("[Redsys Webhook] Notificación HTTP POST recibida de Redsys");

            if (!process.env.REDSYS_SECRET_KEY_CUMBRIA || !process.env.INTER_SERVICE_AUTH_SECRET)
                return res.status(503).send('Servicio sin configurar');

            const result = await processRedsysNotification({
                body: req.body,
                db,
                localProjectId: "gest-grupos-hotel",
                dispatcher: async ({ route, payload }) => {
                    return await dispatchPaymentNotification({
                        route,
                        payload,
                        localProjectId: "gest-grupos-hotel",
                        localDb: db,
                        logger
                    });
                },
                logger
            });

            if ((result.status || 200) !== 200) await keepRejectedNotification(req.body, result.status, result.message);
            return res.status(result.status || 200).send(result.message || "OK");

        } catch (error) {
            logger.error("[Redsys Webhook] Error procesando notificación:", error);
            await keepRejectedNotification(req.body, 500, error?.message);
            return res.status(500).send("Error interno procesando notificación.");
        }
    }
);

/**
 * Receptor Interno Dedicado para Confirmaciones Inter-Servicios
 * Solo acepta peticiones internas autenticadas con token HMAC-SHA256 (MesaChef -> Grupos)
 */
const internalPaymentDispatch = onRequest(
    {
        region: "us-central1",
        cors: false,
        invoker: "public",
        secrets: [interServiceSecret]
    },
    async (req, res) => {
        const secretVal = process.env.INTER_SERVICE_AUTH_SECRET;

        const handler = createInternalReceiver({
            db,
            localProjectId: "gest-grupos-hotel",
            secretKey: secretVal,
            logger
        });

        return await handler(req, res);
    }
);

/**
 * Tarea Periódica Cloud Scheduler para la Cola Persistente de Reintentos
 */
const scheduledRetryWorker = createScheduledRetryFunction({
    db,
    localProjectId: "gest-grupos-hotel",
    logger
});

module.exports = {
    _findPendingLinks: findPendingLinks,
    createPayGold,
    redsysWebhook,
    internalPaymentDispatch,
    scheduledRetryWorker
};
