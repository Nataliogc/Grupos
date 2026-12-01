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
const { inviteId, EXTERNAL_SOURCES } = require('./authorize-request');
const SOURCE_BY_APP = { spa: 'gest-spa', mesachef: 'mesa-chef-prod' };
function ensureHotelsFor(app, hotels) {
  const allowed = EXTERNAL_SOURCES[SOURCE_BY_APP[app]]?.hotels || ['cumbria'];
  if (hotels === undefined) return [allowed[0]];
  if (!Array.isArray(hotels) || !hotels.length || hotels.some(h => !allowed.includes(h)))
    throw new HttpsError('invalid-argument', 'Hoteles no válidos para esa aplicación.');
  return [...new Set(hotels)];
}
if (!admin.apps.length) admin.initializeApp();

const options = { region: 'us-central1' };
const HOTELS = ['cumbria', 'guadiana'];
const APPS = ['grupos', 'mesachef', 'spa'];
// Cumbria Bienestar (Spa) solo existe en Cumbria: no hay Spa en Guadiana.
const SCOPES = HOTELS.flatMap(h => APPS.map(a => `${h}/${a}`)).filter(s => s !== 'guadiana/spa');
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

// ── Segunda verificación (TOTP, RFC 6238) solo para Control Total ──────────
// Secreto y clave de sesión guardados en control_owner_mfa/{uid}: colección sin
// reglas de cliente (solo servidor). 5 fallos seguidos bloquean 15 minutos.
const crypto = require('node:crypto');
const MFA_SESSION_MS = 30 * 60 * 1000;
const MFA_MAX_FAILS = 5;
const MFA_LOCK_MS = 15 * 60 * 1000;
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Encode(buf) {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}
function base32Decode(str) {
  let bits = 0, value = 0; const out = [];
  for (const ch of String(str).replace(/=+$/, '').toUpperCase()) {
    const i = B32.indexOf(ch); if (i < 0) throw new Error('base32');
    value = (value << 5) | i; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}
function totpAt(secret, step) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', base32Decode(secret)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1e6).padStart(6, '0');
}
function matchTotp(secret, code, nowMs, lastStep = -1) {
  if (!/^\d{6}$/.test(String(code || ''))) return null;
  const step = Math.floor(nowMs / 30000);
  for (const s of [step - 1, step, step + 1]) {
    if (s <= lastStep) continue; // no se puede reutilizar un código
    const a = Buffer.from(totpAt(secret, s)), b = Buffer.from(String(code));
    if (crypto.timingSafeEqual(a, b)) return s;
  }
  return null;
}
function signSession(key, uid, exp) {
  const body = `${uid}.${exp}`;
  return `${body}.${crypto.createHmac('sha256', key).update(body).digest('base64url')}`;
}
function checkSession(key, uid, token, nowMs) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3 || parts[0] !== uid || !(Number(parts[1]) > nowMs)) return false;
  const expected = Buffer.from(signSession(key, uid, parts[1]));
  const got = Buffer.from(String(token));
  return expected.length === got.length && crypto.timingSafeEqual(expected, got);
}
async function requireOwnerMfa(request, deps) {
  const actor = await requireOwner(request, deps);
  const nowMs = (deps.now || Date.now)();
  const mfa = (await deps.db.collection('control_owner_mfa').doc(actor.uid).get()).data();
  if (!mfa?.enabled || !mfa.sessionKey || !checkSession(mfa.sessionKey, actor.uid, request.data?.controlSession, nowMs))
    throw new HttpsError('unauthenticated', 'MFA_REQUIRED');
  return actor;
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
  const [ext, members, sw, tx, aud, inv] = await Promise.all([
    db.collection('paygold_external_users').get(),
    db.collection('access_members').get(),
    db.collection('paygold_control').doc('switches').get(),
    db.collection('paygold_transactions').orderBy('createdAt', 'desc').limit(120).get(),
    db.collection('control_audit').orderBy('at', 'desc').limit(40).get(),
    db.collection('paygold_invites').get()
  ]);
  const invites = inv.docs.map(d => { const x = d.data();
    return { id: d.id, name: x.name || '', email: x.email || '', app: x.app || '', hotel: x.hotel || 'cumbria', hotels: Array.isArray(x.hotels) ? x.hotels : [x.hotel || 'cumbria'],
      status: x.status || '', createdAt: iso(x.createdAt), usedAt: iso(x.usedAt) }; })
    .filter(x => x.status === 'INVITADO');
  const externalUsers = ext.docs.map(d => {
    const x = d.data();
    return { uid: d.id, name: x.name || '', email: x.email || '', source: x.source || '', app: x.app || '',
      hotel: x.hotel || '', hotels: Array.isArray(x.hotels) ? x.hotels : [x.hotel || 'cumbria'], active: x.active === true, canPayGold: x.canPayGold === true,
      status: x.status || '', requestedAt: iso(x.requestedAt), decidedAt: iso(x.decidedAt) };
  });
  const nexusMembers = members.docs.map(d => {
    const m = d.data();
    return { uid: d.id, name: m.name || '', email: m.email || '', role: m.role || '', active: m.active === true,
      hotels: Array.isArray(m.hotels) ? m.hotels : [], paymentScopes: Array.isArray(m.paymentScopes) ? m.paymentScopes : [] };
  }).filter(m => m.active) // los usuarios desactivados no cobran: no se muestran
    .sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));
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
  return { scopes: SCOPES, externalUsers, invites, nexusMembers, switches, links, auditLog };
}

function buildHandlers({ db, auth, env } = {}) {
  const deps = () => ({ db: db || admin.firestore(), auth: auth || admin.auth(), env: env || process.env });

  return {
    // Estado de la segunda verificación (sin pedir código)
    controlMfaStatus: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      const mfa = (await d.db.collection('control_owner_mfa').doc(actor.uid).get()).data();
      return { enrolled: mfa?.enabled === true, email: actor.email };
    },

    // Alta: genera la clave para la app de autenticación (solo si aún no está activada)
    controlMfaEnroll: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      const ref = d.db.collection('control_owner_mfa').doc(actor.uid);
      const current = (await ref.get()).data();
      if (current?.enabled) throw new HttpsError('failed-precondition', 'La verificación ya está activada.');
      const secret = base32Encode(crypto.randomBytes(20));
      await ref.set({ secret, enabled: false, sessionKey: crypto.randomBytes(32).toString('base64'),
        fails: 0, lockUntil: 0, lastStep: -1, createdAt: admin.firestore.FieldValue.serverTimestamp() });
      const label = encodeURIComponent(`Nexus Control Total:${actor.email || actor.uid}`);
      return { secret, otpauth: `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('Nexus Control Total')}&digits=6&period=30` };
    },

    // Comprobar el código de 6 dígitos -> sesión de panel de 30 minutos
    controlMfaVerify: async request => {
      const d = deps();
      const actor = await requireOwner(request, d);
      const code = String(input(request.data).code || '').replace(/\s/g, '');
      const nowMs = (d.now || Date.now)();
      const ref = d.db.collection('control_owner_mfa').doc(actor.uid);
      const outcome = await d.db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const m = snap.data();
        if (!m?.secret) throw new HttpsError('failed-precondition', 'Primero hay que activar la verificación.');
        if (Number(m.lockUntil || 0) > nowMs) return { locked: true };
        const step = matchTotp(m.secret, code, nowMs, Number(m.lastStep ?? -1));
        if (step === null) {
          const fails = Number(m.fails || 0) + 1;
          tx.update(ref, fails >= MFA_MAX_FAILS ? { fails: 0, lockUntil: nowMs + MFA_LOCK_MS } : { fails });
          return { ok: false, lockedNow: fails >= MFA_MAX_FAILS };
        }
        const firstTime = m.enabled !== true;
        tx.update(ref, { enabled: true, fails: 0, lockUntil: 0, lastStep: step });
        return { ok: true, firstTime, sessionKey: m.sessionKey };
      });
      if (outcome.locked) throw new HttpsError('resource-exhausted', 'Demasiados intentos. Espera 15 minutos.');
      if (!outcome.ok) {
        await audit(d.db, actor, 'mfa_failed', actor.uid, null, outcome.lockedNow ? 'bloqueado 15 min' : 'código incorrecto');
        throw new HttpsError(outcome.lockedNow ? 'resource-exhausted' : 'invalid-argument',
          outcome.lockedNow ? 'Demasiados intentos. Espera 15 minutos.' : 'Código incorrecto.');
      }
      await audit(d.db, actor, outcome.firstTime ? 'mfa_enabled' : 'mfa_login', actor.uid, null, 'ok');
      const exp = nowMs + MFA_SESSION_MS;
      return { controlSession: signSession(outcome.sessionKey, actor.uid, exp), expiresAt: exp };
    },

    controlOverview: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
      return { owner: actor, ...(await overview(d.db)) };
    },

    // Autorizar / rechazar / revocar a un usuario externo (Spa, MesaChef)
    controlSetExternalUser: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
      const data = input(request.data);
      const uid = ensureUid(data.uid);
      const active = ensureBool(data.active, 'active');
      const canPayGold = ensureBool(data.canPayGold, 'canPayGold');
      const ref = d.db.collection('paygold_external_users').doc(uid);
      let hotels;
      let before = null;
      await d.db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) throw new HttpsError('not-found', 'No existe esa solicitud.');
        before = { active: snap.data().active === true, canPayGold: snap.data().canPayGold === true, status: snap.data().status || '', hotels: snap.data().hotels || [snap.data().hotel || 'cumbria'] };
        hotels = data.hotels === undefined ? before.hotels : ensureHotelsFor(snap.data().app, data.hotels);
        const status = active && canPayGold ? 'AUTORIZADO' : (before.status === 'PENDIENTE' ? 'RECHAZADO' : 'REVOCADO');
        tx.update(ref, { active, canPayGold, status, hotels, decidedAt: admin.firestore.FieldValue.serverTimestamp(), decidedBy: actor.email });
      });
      await audit(d.db, actor, 'external_user', uid, before, { active, canPayGold, hotels });
      return { ok: true };
    },

    // Permisos de cobro de un usuario de Nexus
    controlSetPaymentScopes: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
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

    // Crear usuario de cobro (Cumbria Bienestar o MesaChef Cumbria) por invitación
    controlInviteExternalUser: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
      const data = input(request.data);
      const name = String(data.name || '').trim();
      const email = String(data.email || '').trim().toLowerCase();
      const source = { spa: 'gest-spa', mesachef: 'mesa-chef-prod' }[data.app];
      if (!source) throw new HttpsError('invalid-argument', 'Aplicación no válida.');
      if (name.length < 2 || name.length > 100) throw new HttpsError('invalid-argument', 'Nombre no válido.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new HttpsError('invalid-argument', 'Email no válido.');
      const hotels = ensureHotelsFor(data.app, data.hotels);
      const id = inviteId(source, email);
      await d.db.collection('paygold_invites').doc(id).set({
        name, email, app: data.app, source, hotels, status: 'INVITADO',
        createdAt: admin.firestore.FieldValue.serverTimestamp(), createdBy: actor.email });
      await audit(d.db, actor, 'invite', email, null, { app: data.app, hotels });
      return { ok: true, id };
    },

    controlCancelInvite: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
      const id = String(input(request.data).id || '');
      if (!/^[a-z-]+__[0-9a-f]{40}$/.test(id)) throw new HttpsError('invalid-argument', 'Invitación no válida.');
      const ref = d.db.collection('paygold_invites').doc(id);
      const snap = await ref.get();
      if (!snap.exists) throw new HttpsError('not-found', 'No existe esa invitación.');
      await ref.update({ status: 'ANULADO' });
      await audit(d.db, actor, 'invite_cancel', snap.data().email || id, null, 'anulada');
      return { ok: true };
    },

    // Una sola vez: anotar en cada reserva de MesaChef los enlaces que ya se habían enviado.
    // Coste: 1 consulta de transacciones MesaChef + 1 lectura por reserva + 1 escritura SOLO si le falta algún enlace.
    controlSyncMesaChefLinks: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
      const mcDb = d.mesaChefDb || require('./redsys-core/core/firebase-clients').getMesaChefFirestore();
      const snap = await d.db.collection('paygold_transactions').where('app', '==', 'mesachef').get();
      const COLS = [[/^GE-/i, 'participantes_eventos'], [/^EVT-/i, 'reservas_salones'], [/^R/i, 'reservas_restaurante']];
      const groups = new Map();
      for (const doc of snap.docs) {
        const t = doc.data();
        if (!t.orderId || !t.reservationDocId || !t.referenceId) continue;
        const col = (COLS.find(([re]) => re.test(t.referenceId)) || [])[1];
        if (!col) continue;
        const key = col + '/' + t.reservationDocId;
        const g = groups.get(key) || { col, id: t.reservationDocId, byOrder: new Map() };
        if (!g.byOrder.has(t.orderId)) {
          const ts = t.createdAt && typeof t.createdAt.toDate === 'function' ? t.createdAt.toDate().toISOString() : null;
          g.byOrder.set(t.orderId, { order: t.orderId, amount: Number(t.amountRequested ?? t.amountEuros ?? 0), sentAt: ts, expiresAt: t.expiresAt || null, link: t.paymentUrl || '' });
        } else if (!g.byOrder.get(t.orderId).link && t.paymentUrl) {
          g.byOrder.get(t.orderId).link = t.paymentUrl;
        }
        groups.set(key, g);
      }
      let updated = 0, unchanged = 0, missing = 0;
      for (const g of groups.values()) {
        const ref = mcDb.collection(g.col).doc(String(g.id));
        const cur = await ref.get();
        if (!cur.exists) { missing++; continue; }
        const data = cur.data();
        const have = new Map((Array.isArray(data.paygoldEnvios) ? data.paygoldEnvios : []).filter(e => e && e.order).map(e => [String(e.order), e]));
        const add = [...g.byOrder.values()].filter(e => !have.has(String(e.order)));
        if (!add.length) { unchanged++; continue; }
        const envios = [...have.values(), ...add.map(({ link, ...e }) => e)]
          .sort((a, b) => String(a.sentAt || '').localeCompare(String(b.sentAt || ''))).slice(-30);
        const last = [...g.byOrder.values()].sort((a, b) => String(a.sentAt || '').localeCompare(String(b.sentAt || ''))).pop();
        const upd = { paygoldEnvios: envios };
        if (!data.paygoldLastSent && last) { const { link, ...l } = last; upd.paygoldLastSent = l; }
        if (!data.paygoldLink && last && last.link) upd.paygoldLink = last.link;
        if (!data.paygoldStatus || data.paygoldStatus === 'pendiente') upd.paygoldStatus = 'enlace_enviado';
        await ref.update(upd);
        updated++;
      }
      await audit(d.db, actor, 'sync_mesachef_links', 'mesachef', null, { updated, unchanged, missing });
      return { ok: true, reservations: groups.size, updated, unchanged, missing };
    },

    // Pausar o reanudar PayGold por hotel y aplicación
    controlSetSwitch: async request => {
      const d = deps();
      const actor = await requireOwnerMfa(request, d);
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
exports.controlMfaStatus = onCall(options, handlers.controlMfaStatus);
exports.controlMfaEnroll = onCall(options, handlers.controlMfaEnroll);
exports.controlMfaVerify = onCall(options, handlers.controlMfaVerify);
exports.controlOverview = onCall(options, handlers.controlOverview);
exports.controlSetExternalUser = onCall(options, handlers.controlSetExternalUser);
exports.controlSetPaymentScopes = onCall(options, handlers.controlSetPaymentScopes);
exports.controlSetSwitch = onCall(options, handlers.controlSetSwitch);
exports.controlInviteExternalUser = onCall(options, handlers.controlInviteExternalUser);
exports.controlCancelInvite = onCall(options, handlers.controlCancelInvite);
exports.controlSyncMesaChefLinks = onCall(options, handlers.controlSyncMesaChefLinks);
exports._test = { requireOwner, buildHandlers, ownerUids, isPayGoldEnabled, SCOPES, totpAt, matchTotp, base32Decode };
