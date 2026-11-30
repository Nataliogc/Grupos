'use strict';
// ═════════════════════════════════════════════════════════════════════════════
// CONTROL TOTAL — Panel del propietario (Nexus Groups)
// Solo pueden entrar los UID fijados en la variable de servidor CONTROL_OWNER_UIDS
// (functions/.env). No se puede conceder desde la base de datos ni desde Nexus.
// Además se exige: cuenta activa de administrador en Nexus, cuenta no deshabilitada,
// sesión no revocada e inicio de sesión de las últimas 12 horas.
// Todo cambio queda registrado en control_audit.
// ═════════════════════════════════════════════════════════════════════════════
const admin = require('firebase-admin');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
if (!admin.apps.length) admin.initializeApp();

const options = { region: 'us-central1' };
const HOTELS = ['cumbria', 'guadiana'];
const APPS = ['grupos', 'mesachef', 'spa'];
const SCOPES = HOTELS.flatMap(h => APPS.map(a => `${h}/${a}`));
const MAX_SESSION_AGE_MS = 12 * 60 * 60 * 1000;

function ownerUids(env = process.env) {
  return String(env.CONTROL_OWNER_UIDS || '').split(',').map(s => s.trim()).filter(Boolean);
}

async function requireOwner(request, { db, auth, env = process.env, now = Date.now } = {}) {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Identificación obligatoria.');
  const owners = ownerUids(env);
  if (!owners.length || !owners.includes(uid))
    throw new HttpsError('permission-denied', 'Acceso exclusivo del propietario.');
  const authTimeMs = Number(request.auth.token?.auth_time || 0) * 1000;
  if (!authTimeMs || now() - authTimeMs > MAX_SESSION_AGE_MS)
    throw new HttpsError('unauthenticated', 'Por seguridad, cierra sesión y vuelve a entrar.');
  const member = (await db.collection('access_members').doc(uid).get()).data();
  if (member?.active !== true || member?.role !== 'admin')
    throw new HttpsError('permission-denied', 'La cuenta del propietario no está activa en Nexus.');
  const record = await auth.getUser(uid);
  if (record.disabled) throw new HttpsError('permission-denied', 'Cuenta deshabilitada.');
  if (record.tokensValidAfterTime) {
    const validAfter = Date.parse(record.tokensValidAfterTime);
    if (Number.isFinite(validAfter) && authTimeMs < validAfter)
      throw new HttpsError('unauthenticated', 'Sesión revocada. Vuelve a iniciar sesión.');
  }
  return { uid, email: record.email || '' };
}

function input(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new HttpsError('invalid-argument', 'Solicitud incorrecta.');
  return data;
}
function ensureUid(uid) {
  if (typeof uid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(uid))
    throw new HttpsError('invalid-argument', 'UID no válido.');
  return uid;
}
function ensureBool(v, name) {
  if (typeof v !== 'boolean') throw new HttpsError('invalid-argument', `Valor no válido: ${name}.`);
  return v;
}
const iso = v => (v && typeof v.toDate === 'function') ? v.toDate().toISOString() : (v || null);

function audit(db, actor, action, target, before, after) {
  return db.collection('control_audit').add({
    actor: actor.uid, actorEmail: actor.email, action, target,
    before: before ?? null, after: after ?? null,
    at: admin.firestore.FieldValue.serverTimestamp()
  });
}

async function overview(db) {
  const [ext, members, sw, tx, aud] = await Promise.all([
    db.collection('paygold_external_users').get(),
    db.collection('access_members').get(),
    db.collection('paygold_control').doc('switches').get(),
    db.collection('paygold_transactions').orderBy('createdAt', 'desc').limit(120).get(),
    db.collection('control_audit').orderBy('at', 'desc').limit(40).get()
  ]);
  const externalUsers = ext.docs.map(d => {
    const x = d.data();
    return { uid: d.id, name: x.name || '', email: x.email || '', source: x.source || '', app: x.app || '',
      hotel: x.hotel || '', active: x.active === true, canPayGold: x.canPayGold === true,
      status: x.status || '', requestedAt: iso(x.requestedAt), decidedAt: iso(x.decidedAt) };
  });
  const nexusMembers = members.docs.map(d => {
    const m = d.data();
    return { uid: d.id, name: m.name || '', email: m.email || '', role: m.role || '', active: m.active === true,
      hotels: Array.isArray(m.hotels) ? m.hotels : [], paymentScopes: Array.isArray(m.paymentScopes) ? m.paymentScopes : [] };
  }).sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));
  const switchesDoc = sw.exists ? sw.data() : {};
  const switches = Object.fromEntries(SCOPES.map(s => [s, switchesDoc[s] !== false]));
  const links = tx.docs
    .filter(d => !d.data().compositeId || d.id === d.data().compositeId) // sin duplicados retrocompatibles
    .slice(0, 80)
    .map(d => {
      const t = d.data();
      return { id: d.id, createdAt: iso(t.createdAt), hotel: t.hotel || '', app: t.app || '',
        referenceId: t.referenceId || '', orderId: t.orderId || '',
        amount: Number(t.amountRequested ?? t.amountEuros ?? 0),
        paid: Number(t.amountPaid ?? 0), status: t.bankStatus || t.status || '',
        requestedBy: t.requestedBy?.email || '', requestedSource: t.requestedBy?.source || '' };
    });
  const auditLog = aud.docs.map(d => {
    const a = d.data();
    return { at: iso(a.at), actorEmail: a.actorEmail || '', action: a.action || '', target: a.target || '', after: a.after ?? null };
  });
  return { scopes: SCOPES, externalUsers, nexusMembers, switches, links, auditLog };
}

function buildHandlers({ db, auth, env } = {}) {
  const deps = () => ({ db: db || admin.firestore(), auth: auth || admin.auth(), env: env || process.env });

  return {
    controlOverview: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      return { owner: actor, ...(await overview(d.db)) };
    },

    // Autorizar / rechazar / revocar a un usuario externo (Spa, MesaChef)
    controlSetExternalUser: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      const data = input(request.data);
      const uid = ensureUid(data.uid);
      const active = ensureBool(data.active, 'active');
      const canPayGold = ensureBool(data.canPayGold, 'canPayGold');
      const ref = d.db.collection('paygold_external_users').doc(uid);
      let before = null;
      await d.db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) throw new HttpsError('not-found', 'No existe esa solicitud.');
        before = { active: snap.data().active === true, canPayGold: snap.data().canPayGold === true, status: snap.data().status || '' };
        const status = active && canPayGold ? 'AUTORIZADO' : (before.status === 'PENDIENTE' ? 'RECHAZADO' : 'REVOCADO');
        tx.update(ref, { active, canPayGold, status, decidedAt: admin.firestore.FieldValue.serverTimestamp(), decidedBy: actor.email });
      });
      await audit(d.db, actor, 'external_user', uid, before, { active, canPayGold });
      return { ok: true };
    },

    // Permisos de cobro de un usuario de Nexus
    controlSetPaymentScopes: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      const data = input(request.data);
      const uid = ensureUid(data.uid);
      if (!Array.isArray(data.scopes) || data.scopes.some(s => !SCOPES.includes(s)))
        throw new HttpsError('invalid-argument', 'Permiso de cobro desconocido.');
      const scopes = [...new Set(data.scopes)];
      const ref = d.db.collection('access_members').doc(uid);
      let before = null;
      await d.db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) throw new HttpsError('not-found', 'El usuario no está dado de alta en Nexus.');
        before = snap.data().paymentScopes || [];
        tx.update(ref, { paymentScopes: scopes, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      });
      await audit(d.db, actor, 'payment_scopes', uid, before, scopes);
      return { ok: true };
    },

    // Pausar o reanudar PayGold por hotel y aplicación
    controlSetSwitch: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      const data = input(request.data);
      if (!SCOPES.includes(data.scope)) throw new HttpsError('invalid-argument', 'Interruptor desconocido.');
      const enabled = ensureBool(data.enabled, 'enabled');
      await d.db.collection('paygold_control').doc('switches').set(
        { [data.scope]: enabled, updatedAt: admin.firestore.FieldValue.serverTimestamp(), updatedBy: actor.email },
        { merge: true });
      await audit(d.db, actor, 'switch', data.scope, null, enabled);
      return { ok: true };
    }
  };
}

// Usado por createPayGold: ¿está permitido cobrar en este hotel/app?
async function isPayGoldEnabled(db, hotel, app) {
  const snap = await db.collection('paygold_control').doc('switches').get();
  return !(snap.exists && snap.data()[`${hotel}/${app}`] === false);
}

const handlers = buildHandlers();
exports.controlOverview = onCall(options, handlers.controlOverview);
exports.controlSetExternalUser = onCall(options, handlers.controlSetExternalUser);
exports.controlSetPaymentScopes = onCall(options, handlers.controlSetPaymentScopes);
exports.controlSetSwitch = onCall(options, handlers.controlSetSwitch);
exports._test = { requireOwner, buildHandlers, ownerUids, isPayGoldEnabled, SCOPES };
