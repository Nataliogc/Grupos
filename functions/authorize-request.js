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
  const grant = (await ref.get()).data();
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
  return ['cumbria','guadiana'].includes(hotel) && ['grupos','mesachef','spa'].includes(app) &&
    Array.isArray(member.paymentScopes) && member.paymentScopes.includes(hotel + '/' + app);
}
module.exports = {authorizeRequest, authorizeExternalRequest, EXTERNAL_SOURCES, permitsPayment};
