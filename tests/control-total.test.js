'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { _test: { requireOwner, buildHandlers, isPayGoldEnabled } } = require('../functions/control-total');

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
    collection: name => ({ doc: id => ref(`${name}/${id}`), add: async data => store.set(`${name}/${Math.random()}`, data) }),
    runTransaction: async fn => fn({ get: r => r.get(), update: (r, d) => r.update(d) })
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

test('autorizar una solicitud de Spa y pausar PayGold quedan auditados', async () => {
  const db = fakeDb({ ...ownerMember, 'paygold_external_users/spa1': { status: 'PENDIENTE', active: false, canPayGold: false } });
  const realNow = Date.now; Date.now = () => NOW;
  try {
    const h = buildHandlers({ db, auth, env });
    await assert.rejects(h.controlSetExternalUser(req('intruso', fresh, { uid: 'spa1', active: true, canPayGold: true })), /propietario/);
    await h.controlSetExternalUser(req('owner1', fresh, { uid: 'spa1', active: true, canPayGold: true }));
    assert.equal(db.store.get('paygold_external_users/spa1').status, 'AUTORIZADO');
    await h.controlSetExternalUser(req('owner1', fresh, { uid: 'spa1', active: true, canPayGold: false }));
    assert.equal(db.store.get('paygold_external_users/spa1').status, 'REVOCADO');
    assert.equal(await isPayGoldEnabled(db, 'cumbria', 'spa'), true);
    await h.controlSetSwitch(req('owner1', fresh, { scope: 'cumbria/spa', enabled: false }));
    assert.equal(await isPayGoldEnabled(db, 'cumbria', 'spa'), false);
    assert.equal(await isPayGoldEnabled(db, 'cumbria', 'grupos'), true);
    await assert.rejects(h.controlSetSwitch(req('owner1', fresh, { scope: 'cumbria/otra', enabled: false })), /desconocido/);
    await assert.rejects(h.controlSetPaymentScopes(req('owner1', fresh, { uid: 'owner1', scopes: ['cumbria/banco'] })), /desconocido/);
    const audits = [...db.store.keys()].filter(k => k.startsWith('control_audit/'));
    assert.equal(audits.length, 3);
  } finally { Date.now = realNow; }
});
