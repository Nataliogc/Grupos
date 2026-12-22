const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');
const Module = require('node:module');

const gz = v => 'gz1:' + zlib.deflateRawSync(JSON.stringify(v)).toString('base64');
const comp = { data: [{ dateISO: '2027-09-04', nota: 'Ocupación ñ €', hotels: { Cumbria: { price: 71 } } }] };

async function sessionModule() {
  const source = fs.readFileSync('js/services/capaSuiteSession.mjs', 'utf8').replace(/^import .*$/gm, '');
  return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
}
function serverModule() {
  const original = Module._load;
  Module._load = function (id, ...rest) {
    if (id === 'firebase-functions/v2/scheduler') return { onSchedule: (o, f) => f };
    if (id === 'firebase-functions/params') return { defineSecret: () => ({ value: () => 'x' }) };
    if (id === 'firebase-functions/logger') return { info() {}, error() {} };
    if (id === 'firebase-admin') return { apps: [1] };
    return original.call(this, id, ...rest);
  };
  try { return require('../functions/capasuite-calendar.js'); } finally { Module._load = original; }
}

test('el navegador lee datos comprimidos y solo descarga lo que cambia', async () => {
  const { createReader } = await sessionModule();
  const cloud = { compData: gz(comp), hotelData: '{"Guadiana":{}}', customEvents: '[]', _fieldSync: { compData: 1, hotelData: 1, customEvents: 1 } };
  let reads = [];
  const get = async p => { reads.push(p.split('/').pop()); return cloud[p.split('/').pop()] ?? null; };
  const store = new Map(), storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
  const reader = createReader(get, storage);
  assert.deepEqual(JSON.parse((await reader.read('u')).val().compData), comp);
  reads = []; const same = await reader.read('u');
  assert.deepEqual(reads, ['_fieldSync']); assert.equal(same.changed, false); assert.ok(same.val().compData);
  cloud.hotelData = '{"Guadiana":{"2027":1}}'; cloud._fieldSync = { ...cloud._fieldSync, hotelData: 2 };
  reads = []; assert.match((await reader.read('u')).val().hotelData, /2027/);
  assert.deepEqual(reads, ['_fieldSync', 'hotelData']);
  // otra página: lo comprimido sale del navegador
  reads = []; await createReader(get, storage).read('u'); assert.ok(!reads.includes('compData'));
  // otra cuenta: no se mezclan datos
  reads = []; await reader.read('otra'); assert.ok(reads.includes('compData'));
});

test('el servidor entiende datos comprimidos y no descarga nada si no hay cambios', async () => {
  const { syncOnce } = serverModule();
  const docs = new Map();
  const doc = id => ({ id, get: async () => ({ exists: docs.has(id), data: () => docs.get(id) }), set: async (v, o) => docs.set(id, o && o.merge ? { ...docs.get(id), ...v } : v) });
  const db = { collection: () => ({ doc }), batch: () => { const w = []; return { set: (d, v) => w.push([d.id, v]), commit: async () => w.forEach(([k, v]) => docs.set(k, v)) }; } };
  const cloud = { compData: gz(comp), hotelData: gz({ Guadiana: {} }), customEvents: '[]', manualCupos: null, _fieldSync: { compData: 5 } };
  let reads = [];
  const fetchImpl = async url => {
    if (url.includes('signInWithPassword')) return { ok: true, json: async () => ({ idToken: 't', localId: 'u' }) };
    const f = url.match(/users\/u\/(\w+)\.json/)[1]; reads.push(f); return { ok: true, json: async () => cloud[f] };
  };
  const run = () => syncOnce({ db, email: 'e', password: 'p', fetchImpl });
  assert.equal((await run()).changed, true);
  assert.deepEqual(JSON.parse(docs.get('capasuite_calendar_part_0').chunk).revenue_data_v2, comp);
  reads = []; assert.equal((await run()).skipped, true); assert.deepEqual(reads, ['_fieldSync']);
  cloud._fieldSync.compData = 6; reads = []; assert.equal((await run()).changed, false); assert.equal(reads.length, 5);
  reads = []; await run(); assert.deepEqual(reads, ['_fieldSync']);
});
