// Avisos por email de PayGold: solo se envían cuando hay un problema.
// - paygold_incidents: un cobro del banco no se pudo aplicar en la ficha tras los reintentos.
// - paygold_webhook_rejected: el webhook rechazó un aviso de Redsys (queda guardado para reenviarlo).
// Se activan con PAYGOLD_ALERTS_ENABLED=true en functions/.env y el secreto
// PAYGOLD_ALERT_SMTP_PASSWORD (contraseña de la cuenta que envía, nunca en el código).

const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');

const smtpPassword = defineSecret('PAYGOLD_ALERT_SMTP_PASSWORD');
const REGION = 'europe-southwest1'; // misma ubicación que la base de datos Firestore

function settings() {
  const list = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
  return {
    user: process.env.PAYGOLD_ALERT_SMTP_USER || 'comunicaciones@hotelguadiana.es',
    host: process.env.PAYGOLD_ALERT_SMTP_HOST || 'smtp.office365.com',
    port: Number(process.env.PAYGOLD_ALERT_SMTP_PORT || 587),
    to: list(process.env.PAYGOLD_ALERT_EMAILS || 'comunicaciones@hotelguadiana.es,gsanchez@encumbria.es')
  };
}

const euros = v => {
  const n = Number(v);
  return Number.isFinite(n) ? n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €' : '-';
};
const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function incidentMessage(d, id) {
  const ref = d.referenceId || '-';
  return {
    subject: `⚠️ PayGold: pago cobrado sin aplicar en la ficha · ${d.app || ''} ${ref} · ${euros(d.amountPaid)}`,
    lines: [
      ['Qué pasa', 'El banco ha cobrado este pago pero no se ha podido anotar en la ficha tras 3 intentos.'],
      ['Hotel', d.hotelName || d.hotel],
      ['Aplicación', d.app || d.modulo],
      ['Reserva', ref],
      ['Pedido Redsys', d.orderId],
      ['Importe cobrado', euros(d.amountPaid)],
      ['Autorización', d.authCode],
      ['Motivo', d.errorReason || 'desconocido'],
      ['Registro', `paygold_incidents/${id} · paygold_transactions/${d.compositeId || ''}`],
      ['Qué hacer', 'Avisar para corregir la causa y reenviar el aviso del banco; no marcar el cobro a mano.']
    ]
  };
}

function rejectedMessage(d, id) {
  return {
    subject: `⚠️ PayGold: aviso de Redsys rechazado · pedido ${d.orderId || '-'}`,
    lines: [
      ['Qué pasa', 'Redsys avisó de una operación y el webhook la rechazó. Redsys no lo reintenta.'],
      ['Pedido Redsys', d.orderId],
      ['Respuesta', `${d.status || ''} ${d.message || ''}`.trim()],
      ['Recibido', d.receivedAt],
      ['Registro', `paygold_webhook_rejected/${id} (guarda el aviso firmado para reenviarlo)`],
      ['Qué hacer', 'Revisar el pedido en el portal de Redsys; si está cobrado, corregir la causa y reenviar el aviso.']
    ]
  };
}

async function send({ subject, lines }) {
  const cfg = settings();
  const pass = smtpPassword.value();
  if (!pass || !cfg.to.length) {
    logger.warn('[PayGold Alerts] Sin contraseña SMTP o sin destinatarios: no se envía el aviso.', { subject });
    return false;
  }
  const nodemailer = require('nodemailer');
  const transport = nodemailer.createTransport({
    host: cfg.host, port: cfg.port, secure: cfg.port === 465, requireTLS: cfg.port !== 465,
    auth: { user: cfg.user, pass }
  });
  const text = lines.map(([k, v]) => `${k}: ${v ?? '-'}`).join('\n');
  const html = `<table style="font-family:Arial,sans-serif;font-size:13px;border-collapse:collapse">${
    lines.map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#64748b;vertical-align:top"><b>${esc(k)}</b></td><td style="padding:4px 0">${esc(v ?? '-')}</td></tr>`).join('')
  }</table>`;
  await transport.sendMail({ from: `"Nexus PayGold" <${cfg.user}>`, to: cfg.to.join(', '), subject, text, html });
  logger.info(`[PayGold Alerts] Aviso enviado a ${cfg.to.join(', ')}: ${subject}`);
  return true;
}

// Un fallo al enviar el email nunca afecta a los pagos: solo se registra en el log.
const safe = build => async event => {
  try {
    const data = event.data?.data();
    if (data) await send(build(data, event.params.id));
  } catch (err) {
    logger.error('[PayGold Alerts] No se pudo enviar el aviso por email:', err?.message || err);
  }
};

const options = path => ({ document: path, region: REGION, secrets: [smtpPassword], retry: false, maxInstances: 1 });

exports.paygoldIncidentAlert = onDocumentCreated(options('paygold_incidents/{id}'), safe(incidentMessage));
exports.paygoldRejectedAlert = onDocumentCreated(options('paygold_webhook_rejected/{id}'), safe(rejectedMessage));
exports._test = { incidentMessage, rejectedMessage, settings };
