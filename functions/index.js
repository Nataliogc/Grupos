const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const { defineSecret } = require("firebase-functions/params");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cors = require("cors")({ origin: true });

// Definimos la API Key como SECRET (forma moderna)
const geminiKey = defineSecret("GEMINI_KEY");
const admin = require('firebase-admin');
const { authorizeRequest } = require('./authorize-request');
const mail = require('./mail');
const redsysFunctions = require('./redsys-functions');

exports.mailInbox = mail.mailInbox;
exports.mailDetail = mail.mailDetail;
exports.mailUpdate = mail.mailUpdate;
// Cargar syncGroupMail solo cuando la sincronización IMAP esté explícitamente habilitada,
// evitando registrar defineSecret('MAIL_IMAP_CONFIG') en despliegues selectivos sin IMAP.
if (String(process.env.MAIL_IMAP_ENABLED || '').toLowerCase() === 'true') {
  exports.syncGroupMail = require('./mail-imap').syncGroupMail;
}

// Calendario de CapaSuite compartido para todo el personal (sin iniciar sesión en CapaSuite).
// Se registra solo con CAPASUITE_SYNC_ENABLED=true, para que los despliegues sin los
// secretos CAPASUITE_EMAIL / CAPASUITE_PASSWORD no fallen.
if (String(process.env.CAPASUITE_SYNC_ENABLED || '').toLowerCase() === 'true') {
  exports.syncCapaSuiteCalendar = require('./capasuite-calendar').syncCapaSuiteCalendar;
}

// Pasarela de Pagos Redsys PayGold (Cumbria Spa & Hotel y servicios autorizados)
exports.createPayGold = redsysFunctions.createPayGold;
exports.redsysWebhook = redsysFunctions.redsysWebhook;
exports.internalPaymentDispatch = redsysFunctions.internalPaymentDispatch;
exports.scheduledRetryWorker = redsysFunctions.scheduledRetryWorker;

// Guadiana: pago web normal (TPV virtual por redirección) para la validación de Eurocaja/Redsys.
// Página: tienda-guadiana.html. Sus avisos llegan a esta función, no al webhook de PayGold.
exports.guadianaWebPay = require('./web-payment-guadiana').guadianaWebPay;

// Avisos por email de PayGold (solo cuando un cobro no llega a la ficha o se rechaza un aviso).
// Se registran con PAYGOLD_ALERTS_ENABLED=true y el secreto PAYGOLD_ALERT_SMTP_PASSWORD.
if (String(process.env.PAYGOLD_ALERTS_ENABLED || '').toLowerCase() === 'true') {
  const alerts = require('./paygold-alerts');
  exports.paygoldIncidentAlert = alerts.paygoldIncidentAlert;
  exports.paygoldRejectedAlert = alerts.paygoldRejectedAlert;
}

exports.analizarGruposIA = onRequest(
  {
    region: "us-central1",
    secrets: [geminiKey],
    cors: true, // Habilitar CORS nativo de v2
  },
  async (req, res) => {
    // Manejo manual de CORS por si acaso (para mayor compatibilidad con file://)
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      return res.status(405).send("Método no permitido. Usa POST.");
    }

    try {
      const access = await authorizeRequest(req.get('Authorization'), admin.auth(), admin.firestore());
      if (access.status !== 200) return res.sendStatus(access.status);
      const GEMINI_API_KEY = geminiKey.value();

      if (!GEMINI_API_KEY) {
        logger.error("Falta la variable GEMINI_KEY");
        return res.status(500).json({
          error: "Configuración incompleta en el servidor (API Key ausente).",
        });
      }

      const { datos, prompt: customPrompt, model: requestedModel } = req.body || {};
      const allowedModels = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
      const selectedModel = allowedModels.includes(requestedModel) ? requestedModel : "gemini-1.5-flash";

      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({
        model: selectedModel,
      });

      let finalPrompt = "";

      if (typeof customPrompt === "string" && customPrompt.trim()) {
        if (customPrompt.length > 100000) {
          return res.status(400).json({ error: "El prompt supera el límite permitido." });
        }
        finalPrompt = customPrompt;
      } else if (datos && Array.isArray(datos)) {
        finalPrompt = `
Actúa como un Director de Revenue Management experto.
Analiza este listado de grupos hoteleros:

${JSON.stringify(datos.slice(0, 100))}

Genera un informe estratégico en Markdown con:
1. 🚩 Análisis de Riesgos
2. 💰 Estrategias de Revenue
3. 🚀 Plan de Acción (3 pasos)
4. ⚠️ Alertas operativas
`;
      } else {
        return res.status(400).json({
          error: "No se proporcionaron datos ni prompt para analizar.",
        });
      }

      const result = await model.generateContent(finalPrompt);
      const response = await result.response;
      const text = response.text();

      return res.status(200).json({
        ok: true,
        text: text,
        informe: text,
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      logger.error("Error crítico en Cloud Function:", error);
      return res.status(500).json({
        error: "Error interno procesando el análisis IA.",
        details: error.message,
      });
    }
  }
);

/* NEXUS GROUPS - ADMINISTRACION SEGURA DE USUARIOS */
const nexusUsers = require('./nexus-users');

exports.nexusListUsers = nexusUsers.nexusListUsers;
exports.nexusCreateUser = nexusUsers.nexusCreateUser;
exports.nexusLinkUser = nexusUsers.nexusLinkUser;
exports.nexusUpdateUser = nexusUsers.nexusUpdateUser;
exports.nexusResetUser = nexusUsers.nexusResetUser;

// Control Total (panel exclusivo del propietario)
const controlTotal = require('./control-total');
exports.controlMfaStatus = controlTotal.controlMfaStatus;
exports.controlMfaEnroll = controlTotal.controlMfaEnroll;
exports.controlMfaVerify = controlTotal.controlMfaVerify;
exports.controlOverview = controlTotal.controlOverview;
exports.controlSetExternalUser = controlTotal.controlSetExternalUser;
exports.controlSetPaymentScopes = controlTotal.controlSetPaymentScopes;
exports.controlSetSwitch = controlTotal.controlSetSwitch;
exports.controlInviteExternalUser = controlTotal.controlInviteExternalUser;
exports.controlCancelInvite = controlTotal.controlCancelInvite;
exports.controlSyncMesaChefLinks = controlTotal.controlSyncMesaChefLinks;
