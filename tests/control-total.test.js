'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { _test: { requireOwner, buildHandlers, isPayGoldEnabled, totpAt } } = require('../functions/control-total');

const NOW = Date.parse('2026-11-30T19:00:00Z');
const fresh = Math.floor((NOW - 60 * 60 * 1000) / 1000);
function fakeDb(seed = {}) {
  const store = new Map(Object.entries(seed));
  const ref = path => ({
    path,
    get: async () => ({ exists: store.has(path), data: () => store.get(path), id: path.split('/').pop() }),
    set: async (data, opts) => store.set(path, opts?.merge ? { ...(store.get(path) || {}), ...data } : data),
    update: async data => store.set(path, { ...store.get(path), ...data })
  });
  return {
    store,
    collection: name => {
      const list = async () => ({ docs: [...store.entries()].filter(([k]) => k.startsWith(name + '/'))
        .map(([k, v]) => ({ id: k.slice(name.length + 1), data: () => v })) });
      return { doc: id => ref(`${name}/${id}`), add: async data => store.set(`${name}/${Math.random()}`, data),
        get: list, orderBy: () => ({ limit: () => ({ get: list }) }) };
    },
    runTransaction: async fn => fn({ get: r => r.get(), update: (r, d) => r.update(d), set: (r, d) => r.set(d) })
  };
}
const auth = { getUser: async uid => ({ uid, email: 'natalio@example.test', disabled: false }) };
const env = { CONTROL_OWNER_UIDS: 'owner1' };
const ownerMember = { 'access_members/owner1': { active: true, role: 'admin' } };
const req = (uid, authTime = fresh, data = {}) => ({ auth: uid ? { uid, token: { auth_time: authTime } } : null, data });

test('solo el propietario configurado entra en Control Total', async () => {
  const db = fakeDb({ ...ownerMember, 'access_members/otroAdmin': { active: true, role: 'admin' } });
  const deps = { db, auth, env, now: () => NOW };
  await assert.rejects(requireOwner(req(null), deps), /Identificación/);
  await assert.rejects(requireOwner(req('otroAdmin'), deps), /exclusivo del propietario/);
  await assert.rejects(requireOwner(req('owner1'), { ...deps, env: {} }), /exclusivo del propietario/);
  await assert.rejects(requireOwner(req('owner1', fresh - 13 * 3600), deps), /vuelve a entrar/);
  assert.equal((await requireOwner(req('owner1'), deps)).uid, 'owner1');
  db.store.set('access_members/owner1', { active: false, role: 'admin' });
  await assert.rejects(requireOwner(req('owner1'), deps), /no está activa/);
});

test('Control Total exige segunda verificación y bloquea tras 5 fallos', async () => {
  const db = fakeDb({ ...ownerMember });
  let t = NOW;
  const h = buildHandlers({ db, auth, env });
  const realNow = Date.now; Date.now = () => t;
  try {
    assert.equal((await h.controlMfaStatus(req('owner1'))).enrolled, false);
    await assert.rejects(h.controlOverview(req('owner1')), /MFA_REQUIRED/);
    const { secret } = await h.controlMfaEnroll(req('owner1'));
    const code = () => totpAt(secret, Math.floor(t / 30000));
    await assert.rejects(h.controlMfaVerify(req('owner1', fresh, { code: '000000' === code() ? '111111' : '000000' })), /incorrecto/);
    const { controlSession } = await h.controlMfaVerify(req('owner1', fresh, { code: code() }));
    assert.equal((await h.controlMfaStatus(req('owner1'))).enrolled, true);
    await assert.rejects(h.controlMfaEnroll(req('owner1')), /ya está activada/);
    // mismo código no se puede reutilizar
    await assert.rejects(h.controlMfaVerify(req('owner1', fresh, { code: code() })), /incorrecto/);
    const ov = await h.controlOverview(req('owner1', fresh, { controlSession }));
    assert.equal(ov.owner.uid, 'owner1');
    await assert.rejects(h.controlOverview(req('owner1', fresh, { controlSession: controlSession.slice(0, -2) + 'xx' })), /MFA_REQUIRED/);
    await assert.rejects(h.controlOverview(req('intruso', fresh, { controlSession })), /propietario/);
    // la sesión de panel caduca a los 30 minutos
    t += 31 * 60 * 1000;
    await assert.rejects(h.controlOverview(req('owner1', Math.floor(t / 1000) - 60, { controlSession })), /MFA_REQUIRED/);
    // 5 fallos -> bloqueo aunque luego el código sea correcto
    for (let i = 0; i < 5; i++) await assert.rejects(h.controlMfaVerify(req('owner1', Math.floor(t / 1000) - 60, { code: 'abc' })));
    await assert.rejects(h.controlMfaVerify(req('owner1', Math.floor(t / 1000) - 60, { code: code() })), /15 minutos/);
  } finally { Date.now = realNow; }
});

test('autorizar una solicitud de Spa y pausar PayGold quedan auditados', async () => {
  const db = fakeDb({ ...ownerMember, 'paygold_external_users/spa1': { status: 'PENDIENTE', active: false, canPayGold: false } });
  const realNow = Date.now; Date.now = () => NOW;
  try {
    const h = buildHandlers({ db, auth, env });
    const { secret } = await h.controlMfaEnroll(req('owner1'));
    const { controlSession: cs } = await h.controlMfaVerify(req('owner1', fresh, { code: totpAt(secret, Math.floor(NOW / 30000)) }));
    const reqS = (uid, data) => req(uid, fresh, { ...data, controlSession: cs });
    await assert.rejects(h.controlSetExternalUser(reqS('intruso', { uid: 'spa1', active: true, canPayGold: true })), /propietario/);
    await assert.rejects(h.controlSetExternalUser(req('owner1', fresh, { uid: 'spa1', active: true, canPayGold: true })), /MFA_REQUIRED/);
    await h.controlSetExternalUser(reqS('owner1', { uid: 'spa1', active: true, canPayGold: true }));
    assert.equal(db.store.get('paygold_external_users/spa1').status, 'AUTORIZADO');
    await h.controlSetExternalUser(reqS('owner1', { uid: 'spa1', active: true, canPayGold: false }));
    assert.equal(db.store.get('paygold_external_users/spa1').status, 'REVOCADO');
    assert.equal(await isPayGoldEnabled(db, 'cumbria', 'spa'), true);
    await h.controlSetSwitch(reqS('owner1', { scope: 'cumbria/spa', enabled: false }));
    assert.equal(await isPayGoldEnabled(db, 'cumbria', 'spa'), false);
    assert.equal(await isPayGoldEnabled(db, 'cumbria', 'grupos'), true);
    await assert.rejects(h.controlSetSwitch(reqS('owner1', { scope: 'cumbria/otra', enabled: false })), /desconocido/);
    await assert.rejects(h.controlSetPaymentScopes(reqS('owner1', { uid: 'owner1', scopes: ['cumbria/banco'] })), /desconocido/);
    await assert.rejects(h.controlInviteExternalUser(reqS('owner1', { name: 'Ana', email: 'no-es-email', app: 'spa' })), /Email no válido/);
    await assert.rejects(h.controlInviteExternalUser(reqS('owner1', { name: 'Ana', email: 'ana@e.es', app: 'grupos' })), /Aplicación/);
    await assert.rejects(h.controlInviteExternalUser(req('owner1', fresh, { name: 'Ana', email: 'ana@e.es', app: 'spa' })), /MFA_REQUIRED/);
    const { id } = await h.controlInviteExternalUser(reqS('owner1', { name: 'Ana', email: 'Ana@E.es', app: 'spa' }));
    assert.equal(db.store.get(`paygold_invites/${id}`).email, 'ana@e.es');
    assert.equal((await h.controlOverview(reqS('owner1', {}))).invites.length, 1);
    await h.controlCancelInvite(reqS('owner1', { id }));
    assert.equal((await h.controlOverview(reqS('owner1', {}))).invites.length, 0);
    const audits = [...db.store.keys()].filter(k => k.startsWith('control_audit/'));
    assert.equal(audits.length, 6); // alta MFA + 3 cambios + invitación + anulación
  } finally { Date.now = realNow; }
});
