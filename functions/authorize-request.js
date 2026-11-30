'use strict';

async function authorizeRequest(header, auth, db) {
  const bearer = /^Bearer (\S+)$/.exec(header || '');
  if (!bearer) return {status: 401};
  let user;
  try { user = await auth.verifyIdToken(bearer[1], true); }
  catch { return {status: 401}; }
  if (!user.email || user.email.toLowerCase() === 'demo@hotel.com') return {status: 403};
  const member = (await db.collection('access_members').doc(user.uid).get()).data();
  if (member?.active !== true || !['admin','direction','reception','commercial'].includes(member.role)) return {status: 403};
  return {status: 200, member};
}

const crypto = require('node:crypto');
// Id de invitación: proyecto + hash del email (no se guarda el email en el id)
function inviteId(source, email) {
  return `${source}__${crypto.createHash('sha256').update(String(email || '').trim().toLowerCase()).digest('hex').slice(0, 40)}`;
}

// Sesiones externas (Gest-Spa y MesaChef). Registrarse en esas apps NO da permiso:
// la autorización vive en gest-grupos-hotel -> paygold_external_users/{source}__{uid}
// (active:true y canPayGold:true) y solo la concede el propietario en Control Total.
// Si alguien registrado lo intenta sin permiso, se crea su solicitud "pendiente".
// Solo cuentas con email y contraseña (nunca sesiones anónimas).
const EXTERNAL_SOURCES = {
  'gest-spa':       { app: 'spa',      scopes: ['cumbria/spa'] },
  'mesa-chef-prod': { app: 'mesachef', scopes: ['cumbria/mesachef'] }
};

async function authorizeExternalRequest(header, source, sourceAuth, db, now = () => new Date().toISOString()) {
  const conf = EXTERNAL_SOURCES[source];
  if (!conf) return {status: 401};
  const bearer = /^Bearer (\S+)$/.exec(header || '');
  if (!bearer) return {status: 401};
  let user;
  try { user = await sourceAuth.verifyIdToken(bearer[1]); }
  catch { return {status: 401}; }
  if (user.aud !== source || !user.email || user.firebase?.sign_in_provider !== 'password') return {status: 401};
  const ref = db.collection('paygold_external_users').doc(`${source}__${user.uid}`);
  let grant = (await ref.get()).data();
  if (!grant) {
    // Usuario creado desde Control Total (invitación): se autoriza solo si ha confirmado su email
    const inviteRef = db.collection('paygold_invites').doc(inviteId(source, user.email));
    const invite = (await inviteRef.get()).data();
    if (invite && invite.status === 'INVITADO' && invite.source === source) {
      if (user.email_verified !== true) return {status: 403, reason: 'EMAIL_NOT_VERIFIED'};
      grant = {
        uid: user.uid, email: user.email, name: invite.name || user.name || user.email, source,
        app: conf.app, hotel: 'cumbria', active: true, canPayGold: true,
        status: 'AUTORIZADO', requestedAt: now(), decidedAt: now(), decidedBy: invite.createdBy || 'invitación'
      };
      try { await ref.create(grant); } catch (_) { grant = (await ref.get()).data(); }
      await inviteRef.update({ status: 'USADO', usedBy: user.uid, usedAt: now() });
    }
  }
  if (!grant) {
    try {
      await ref.create({
        uid: user.uid, email: user.email, name: user.name || user.email, source,
        app: conf.app, hotel: 'cumbria', active: false, canPayGold: false,
        status: 'PENDIENTE', requestedAt: now()
      });
    } catch (_) { /* ya creada por otra petición */ }
    return {status: 403};
  }
  if (grant.source !== source || grant.uid !== user.uid || grant.active !== true || grant.canPayGold !== true)
    return {status: 403};
  return {status: 200, member: {
    uid: user.uid, email: user.email, name: grant.name || user.email,
    source, active: true, role: conf.app, paymentScopes: conf.scopes
  }};
}

function permitsPayment(member, hotel, app) {
  if (app === 'spa' && hotel !== 'cumbria') return false; // Cumbria Bienestar solo existe en Cumbria
  return ['cumbria','guadiana'].includes(hotel) && ['grupos','mesachef','spa'].includes(app) &&
    Array.isArray(member.paymentScopes) && member.paymentScopes.includes(hotel + '/' + app);
}
module.exports = {authorizeRequest, authorizeExternalRequest, EXTERNAL_SOURCES, permitsPayment, inviteId};
