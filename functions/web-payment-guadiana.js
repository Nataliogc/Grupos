/**
 * ═════════════════════════════════════════════════════════════════════════════
 * SERCOTEL GUADIANA — PAGO WEB NORMAL (TPV VIRTUAL POR REDIRECCIÓN)
 * ═════════════════════════════════════════════════════════════════════════════
 * Página: https://hotel-guadiana.github.io (futuro: https://tienda.hotelguadiana.es)
 * Comercio 168381036 · terminal 001 (Eurocaja Rural). Operación tipo 0 (autorización normal).
 *
 * Existe para que Eurocaja/Redsys validen el TPV virtual (carrito → página de tarjeta).
 * No toca nada de PayGold: sus avisos llegan a ESTA función, no a redsysWebhook.
 *
 * Una sola función para dos cosas:
 *  - POST JSON {items:[{id,qty}], name, email} desde la página → devuelve el formulario firmado.
 *  - POST de Redsys (Ds_MerchantParameters + Ds_Signature) → guarda el resultado.
 * Coste Firebase: solo se ejecuta al pulsar "Pagar" y al recibir el aviso. Colección: web_payments_guadiana.
 *
 * Con REDSYS_ENV_GUADIANA=production la tienda queda CERRADA salvo WEB_SHOP_GUADIANA_ENABLED=true
 * (para no cobrar de verdad por una página que solo era de validación).
 */

const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const redsys = require("./redsys");

if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();
const redsysSecretGuadiana = defineSecret("REDSYS_SECRET_KEY_GUADIANA");

// Páginas de la tienda. La vuelta (URL OK/KO) va a la página desde la que se pagó.
const PAGE_URLS = {
    "https://hotel-guadiana.github.io": "https://hotel-guadiana.github.io/",
    "https://tienda.hotelguadiana.es": "https://tienda.hotelguadiana.es/",
    "https://nataliogc.github.io": "https://nataliogc.github.io/Grupos/tienda-guadiana.html"
};
const DEFAULT_PAGE = "https://hotel-guadiana.github.io/";
const SELF_URL = "https://us-central1-gest-grupos-hotel.cloudfunctions.net/guadianaWebPay";
const PAY_URLS = {
    test: "https://sis-t.redsys.es:25443/sis/realizarPago",
    production: "https://sis.redsys.es/sis/realizarPago"
};

// Catálogo en el servidor: el precio NUNCA se toma de la página.
const CATALOG = {
    BONO10: { name: "Bono regalo 10 EUR", price: 10 },
    BONO25: { name: "Bono regalo 25 EUR", price: 25 },
    BONO50: { name: "Bono regalo 50 EUR", price: 50 }
};

const plain = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 .,:\-\/()&@]/g, "").replace(/\s+/g, " ").trim();

function newOrderId() {
    const d = new Date();
    const mmdd = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    let rnd = "";
    while (rnd.length < 5) rnd += Math.random().toString(36).slice(2).toUpperCase();
    return mmdd + "WEB" + rnd.slice(0, 5); // 12 caracteres, empieza por 4 números
}

async function handleNotification(req, res) {
    const key = process.env.REDSYS_SECRET_KEY_GUADIANA;
    let verified;
    try {
        verified = redsys.decodeAndVerifyResponse(req.body, key);
    } catch (e) {
        logger.warn("[Web Guadiana] Aviso con firma incorrecta", { msg: String(e.message).slice(0, 200) });
        return res.status(400).send("KO");
    }
    const d = verified.data || {};
    const orderId = String(d.Ds_Order || "");
    if (!/^\d{4}WEB[A-Z0-9]{5}$/.test(orderId) || String(d.Ds_MerchantCode) !== redsys.REDSYS_CONFIG.guadiana.merchantCode)
        return res.status(400).send("KO");
    const code = parseInt(d.Ds_Response, 10);
    const tx = String(d.Ds_TransactionType || "0");
    const authorized = tx === "3" ? code === 900 : (code >= 0 && code <= 99);
    await db.collection("web_payments_guadiana").doc(orderId).set({
        notifications: admin.firestore.FieldValue.arrayUnion({
            type: tx, response: String(d.Ds_Response || ""), authCode: String(d.Ds_AuthorisationCode || "").trim(),
            amount: Number(d.Ds_Amount || 0) / 100, at: new Date().toISOString()
        }),
        status: tx === "3" ? (authorized ? "DEVUELTO" : "DEVOLUCION_DENEGADA") : (authorized ? "PAGADO" : "DENEGADO"),
        lastResponse: String(d.Ds_Response || "")
    }, { merge: true });
    logger.info(`[Web Guadiana] Aviso ${orderId}: tipo ${tx}, respuesta ${d.Ds_Response}`);
    return res.status(200).send("OK");
}

async function handleCheckout(req, res) {
    const cfg = redsys.REDSYS_CONFIG.guadiana;
    const env = cfg.env;
    if (env === "production" && String(process.env.WEB_SHOP_GUADIANA_ENABLED || "").toLowerCase() !== "true")
        return res.status(423).json({ error: "La tienda online no está disponible en este momento." });
    const key = process.env.REDSYS_SECRET_KEY_GUADIANA;
    if (!key) return res.status(503).json({ error: "Pago no configurado." });

    const body = req.body || {};
    const items = Array.isArray(body.items) ? body.items.slice(0, 5) : [];
    const lines = [];
    for (const it of items) {
        const p = CATALOG[String(it && it.id)];
        const qty = Number(it && it.qty);
        if (!p || !Number.isInteger(qty) || qty < 1 || qty > 10) return res.status(400).json({ error: "Carrito no válido." });
        lines.push({ id: String(it.id), name: p.name, qty, price: p.price });
    }
    if (!lines.length) return res.status(400).json({ error: "El carrito está vacío." });
    const name = plain(body.name).slice(0, 60);
    const email = String(body.email || "").trim().slice(0, 120);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Indica nombre y email válidos." });

    const totalCents = lines.reduce((s, l) => s + Math.round(l.price * 100) * l.qty, 0);

    let orderId = "";
    for (let i = 0; i < 5 && !orderId; i++) {
        const candidate = newOrderId();
        try {
            await db.collection("web_payments_guadiana").doc(candidate).create({
                orderId: candidate, lines, totalEuros: totalCents / 100, name, email, env,
                status: "PENDIENTE", createdAt: admin.firestore.FieldValue.serverTimestamp()
            });
            orderId = candidate;
        } catch (e) {
            if (e.code !== 6) throw e; // 6 = ALREADY_EXISTS → probar otro número
        }
    }
    if (!orderId) return res.status(500).json({ error: "No se pudo crear el pedido. Inténtalo de nuevo." });

    const page = PAGE_URLS[String(req.get("origin") || "").replace(/\/$/, "")] || DEFAULT_PAGE;
    const description = plain(lines.map(l => `${l.qty} x ${l.name}`).join(", ")).slice(0, 125);
    const params = {
        DS_MERCHANT_AMOUNT: String(totalCents),
        DS_MERCHANT_ORDER: orderId,
        DS_MERCHANT_MERCHANTCODE: cfg.merchantCode,
        DS_MERCHANT_CURRENCY: "978",
        DS_MERCHANT_TRANSACTIONTYPE: "0",
        DS_MERCHANT_TERMINAL: cfg.terminal,
        DS_MERCHANT_MERCHANTURL: SELF_URL,
        DS_MERCHANT_URLOK: `${page}?pago=ok&pedido=${orderId}`,
        DS_MERCHANT_URLKO: `${page}?pago=ko&pedido=${orderId}`,
        DS_MERCHANT_MERCHANTNAME: "Sercotel Guadiana",
        DS_MERCHANT_PRODUCTDESCRIPTION: description,
        DS_MERCHANT_TITULAR: name,
        DS_MERCHANT_CONSUMERLANGUAGE: "001"
    };
    const signed = redsys.signPayload(params, key);
    logger.info(`[Web Guadiana] Pedido ${orderId} (${env}) ${totalCents / 100} EUR`);
    return res.status(200).json({ action: PAY_URLS[env], orderId, ...signed });
}

const guadianaWebPay = onRequest(
    { region: "us-central1", cors: true, invoker: "public", secrets: [redsysSecretGuadiana] },
    async (req, res) => {
        res.set("Access-Control-Allow-Origin", "*");
        res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
        res.set("Access-Control-Allow-Headers", "Content-Type");
        if (req.method === "OPTIONS") return res.status(204).send("");
        if (req.method !== "POST") return res.status(405).send("Método no permitido");
        try {
            const b = req.body || {};
            if (b.Ds_MerchantParameters || b.DS_MERCHANTPARAMETERS) return await handleNotification(req, res);
            return await handleCheckout(req, res);
        } catch (e) {
            logger.error("[Web Guadiana] Error", { msg: String(e.message || "").slice(0, 300) });
            return res.status(500).json({ error: "Error interno. Inténtalo de nuevo." });
        }
    }
);

module.exports = { guadianaWebPay, _test: { CATALOG, newOrderId } };
