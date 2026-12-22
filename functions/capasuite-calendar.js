/**
 * Sincronización del calendario de CapaSuite en el servidor.
 *
 * Cada hora entra (coste mínimo: ~720 ejecuciones/mes, dentro de la capa gratuita) en CapaSuite con una cuenta de servicio (secretos
 * CAPASUITE_EMAIL y CAPASUITE_PASSWORD), consulta en su Realtime Database la
 * ficha users/<uid>/_fieldSync (unos bytes), descarga los módulos solo si han cambiado
 * y publica la copia en Firestore (settings/capasuite_calendar*) con el mismo
 * formato que js/services/capaSuiteCalendarSync.js. Así ningún usuario de
 * Nexus necesita iniciar sesión en CapaSuite para ver el calendario.
 */
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');
const zlib = require('node:zlib');

if (!admin.apps.length) admin.initializeApp();

const CAPASUITE = {
  apiKey: 'AIzaSyCBa1EEt-9wK7zHoz6c_ZSrB9ZsbX0qCtM',
  databaseURL: 'https://capasuite-default-rtdb.europe-west1.firebasedatabase.app'
};
const SHARED_DOC = 'capasuite_calendar';
const SHARED_PART = 'capasuite_calendar_part_';
const SHARED_CHUNK = 300000;
const SHARED_PARTS_PER_BATCH = 10;
const STORES = { compData: 'revenue_data_v2', hotelData: 'hotel_manager_db_v2', customEvents: 'custom_events', manualCupos: 'manual_cupos_v1' };

const emailSecret = defineSecret('CAPASUITE_EMAIL');
const passwordSecret = defineSecret('CAPASUITE_PASSWORD');

// Mismo hash que el navegador, para que ambos escritores se reconozcan.
function hashText(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return text.length + ':' + (h >>> 0).toString(36);
}

// CapaSuite guarda sus módulos comprimidos desde la v2.7.161 (los antiguos siguen siendo texto normal).
function decode(raw) {
  if (typeof raw !== 'string' || !raw.startsWith('gz1:')) return raw;
  return zlib.inflateRawSync(Buffer.from(raw.slice(4), 'base64')).toString('utf8');
}

function toValues(raw) {
  if (!raw || raw.compData == null) throw new Error('CapaSuite no devolvió calendario');
  const values = {};
  for (const [field, key] of Object.entries(STORES)) {
    const value = decode(raw[field]);
    values[key] = value == null ? (field === 'customEvents' ? [] : {}) : typeof value === 'string' ? JSON.parse(value) : value;
  }
  if (!values.revenue_data_v2 || typeof values.revenue_data_v2 !== 'object') throw new Error('Formato de calendario no válido');
  return values;
}

// Devuelve null si nada ha cambiado desde lastSource: no se descarga ningún módulo.
async function readCapaSuite(email, password, fetchImpl = fetch, lastSource = null) {
  const auth = await fetchImpl(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${CAPASUITE.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  const session = await auth.json();
  if (!auth.ok || !session.idToken) throw new Error('Inicio de sesión en CapaSuite rechazado: ' + (session.error && session.error.message || auth.status));
  const read = async path => {
    const res = await fetchImpl(`${CAPASUITE.databaseURL}/users/${encodeURIComponent(session.localId)}/${path}.json?auth=${encodeURIComponent(session.idToken)}`);
    if (!res.ok) throw new Error('Lectura de CapaSuite rechazada: HTTP ' + res.status);
    return res.json();
  };
  const fields = Object.keys(STORES);
  const meta = await read('_fieldSync');
  const source = meta && meta.compData != null ? fields.map(field => field + ':' + (meta[field] ?? '')).join('|') : null;
  if (source && source === lastSource) return null;
  const loaded = await Promise.all(fields.map(read));
  return { source, values: toValues(Object.fromEntries(fields.map((field, i) => [field, loaded[i]]))) };
}

async function publish(db, values, now = new Date(), source = null) {
  const text = JSON.stringify(values);
  const hash = hashText(text);
  const settings = db.collection('settings');
  const current = await settings.doc(SHARED_DOC).get();
  if (current.exists && current.data().hash === hash) {
    if (source && current.data().source !== source) await settings.doc(SHARED_DOC).set({ source }, { merge: true });
    return { changed: false, hash };
  }
  const parts = Math.max(1, Math.ceil(text.length / SHARED_CHUNK));
  // Firestore admite ~10 MB por lote: partes en lotes pequeños y el índice al final,
  // así los lectores nunca ven una copia a medias (cada parte lleva el hash).
  for (let from = 0; from < parts; from += SHARED_PARTS_PER_BATCH) {
    const batch = db.batch();
    for (let i = from; i < Math.min(parts, from + SHARED_PARTS_PER_BATCH); i++) {
      batch.set(settings.doc(SHARED_PART + i), { hash, index: i, chunk: text.slice(i * SHARED_CHUNK, (i + 1) * SHARED_CHUNK) });
    }
    await batch.commit();
  }
  await settings.doc(SHARED_DOC).set({ hash, parts, updatedAt: now.toISOString(), updatedBy: 'servidor (sincronización automática)', ...(source ? { source } : {}) });
  return { changed: true, hash, parts };
}

async function syncOnce({ db, email, password, fetchImpl }) {
  const current = await db.collection('settings').doc(SHARED_DOC).get();
  const result = await readCapaSuite(email, password, fetchImpl, current.exists ? current.data().source : null);
  if (!result) return { changed: false, skipped: true };
  return publish(db, result.values, new Date(), result.source);
}

const syncCapaSuiteCalendar = onSchedule({
  schedule: 'every 60 minutes', region: 'us-central1', timeoutSeconds: 60,
  memory: '256MiB', maxInstances: 1, secrets: [emailSecret, passwordSecret], retryCount: 0
}, async () => {
  try {
    const result = await syncOnce({ db: admin.firestore(), email: emailSecret.value(), password: passwordSecret.value() });
    logger.info('[CapaSuite] Calendario sincronizado', result);
  } catch (error) {
    logger.error('[CapaSuite] No se pudo sincronizar el calendario', { message: error.message });
  }
});

module.exports = { syncCapaSuiteCalendar, syncOnce, publish, toValues, hashText, decode };
