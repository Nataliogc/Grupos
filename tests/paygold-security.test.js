const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateSignature } = require('../functions/redsys-core/core/redsys-crypto');
const { processRedsysNotification } = require('../functions/redsys-core/core/webhook-handler');
const { resolvePayGoldAmount } = require('../functions/paygold-amount');
const { HOTELS } = require('../functions/redsys-core/core/hotels-config');
const key = Buffer.alloc(24, 7).toString('base64');
const orderId = '1234GRUPO001';
const referenceId = 'GRP-5432';

function fixture(orderId = '1234GRUPO001') {
  let row = { orderId, referenceId, app: 'grupos', hotel: 'cumbria', amountRequested: 100 };
  let deliveries = 0;
  let queue = Promise.resolve();
  const snapshot = () => ({ exists: true, data: () => ({ ...row }) });
  const db = {
    collection: () => ({ doc: () => ({ get: async () => snapshot(), set: async fields => Object.assign(row,fields) }) }),
    runTransaction(fn) {
      const result = queue.then(() => fn({ get: async () => snapshot(), set: async fields => Object.assign(row,fields), set: (_, value) => { row = value; } }));
      queue = result.catch(() => {});
      return result;
    }
  };
  async function notify(changes = {}, badSignature = false) {
    const params = { Ds_Order: orderId, Ds_Amount: '10000', Ds_Response: '0000',
      Ds_MerchantCode: HOTELS.cumbria.merchantCode, Ds_AuthorisationCode: 'unit-123',
      Ds_MerchantData: JSON.stringify({ app:'grupos', referenceId }), ...changes };
    const encoded = Buffer.from(JSON.stringify(params)).toString('base64');
    return processRedsysNotification({ body: { Ds_MerchantParameters: encoded,
      Ds_Signature: badSignature ? 'invalid' : calculateSignature(encoded, orderId, key) },
      db, logger: { warn() {}, error() {}, info() {} }, dispatcher: async () => { deliveries++; } });
  }
  return { notify, deliveries: () => deliveries };
}
test('bank notifications and concurrent redelivery', async t => {
  t.mock.method(HOTELS.cumbria, 'getSecretKey', () => key);
  t.mock.method(HOTELS.guadiana, 'getSecretKey', () => key);
  const f = fixture();
  assert.equal((await f.notify({}, true)).status, 403);
  assert.equal((await f.notify({Ds_Amount:'9999'})).status, 409);
  assert.equal((await f.notify({Ds_MerchantCode:HOTELS.guadiana.merchantCode})).status, 409);
  assert.equal((await f.notify({Ds_MerchantData:JSON.stringify({app:'grupos',referenceId:'GRP-other'})})).status, 409);
  assert.equal(f.deliveries(), 0);
  const results = await Promise.all([f.notify(), f.notify()]);
  assert.deepEqual(results.map(r => r.status), [200,200]);
  assert.equal(results.filter(r => r.idempotent).length, 1);
  assert.equal((await f.notify()).idempotent, true);
  assert.equal(f.deliveries(), 1);
});
test('routes a compact GRP order with missing merchant data using its original order', async t => {
  t.mock.method(HOTELS.cumbria, 'getSecretKey', () => key);
  const f = fixture('1001GRP40401');
  const result = await f.notify({Ds_MerchantData: undefined});
  assert.equal(result.route.app, 'grupos');
  assert.equal(result.route.referenceId, referenceId);
  assert.equal((await f.notify({Ds_MerchantData: undefined})).idempotent, true);
  assert.equal(f.deliveries(), 1);
});
test('payment amounts reflect the hotel, outstanding balance and posted payments', async () => {
  const row = { Hotel_Asignado:'Cumbria Spa&Hotel', Com_Total:100, Com_Pagado:40 };
  const db = {collection: () => ({where: () => ({get: async () => ({docs:[{data:()=>row}]})})})};
  const amount = (hotel, value) => resolvePayGoldAmount(db,'grupos',hotel,referenceId,value);
  assert.equal(await amount('cumbria', 60), 60);
  assert.equal(await resolvePayGoldAmount(db,'grupos','cumbria','PRES-draft',60),null);
  assert.equal(await amount('guadiana', 60), null);
  assert.equal(await amount('cumbria', 61), null);
  assert.equal(await amount('cumbria', 5), 5); // importe personalizado hasta lo pendiente
  assert.equal(await amount('cumbria', 0), null);
});
test('server permissions reject anonymous, revoked and out-of-scope payment attempts', async () => {
  const {authorizeRequest, permitsPayment} = require('../functions/authorize-request');
  let email = 'agent@example.test';
  const auth = {verifyIdToken: async (token, revoked) => {
    assert.equal(revoked, true);
    if (token !== 'fixture') throw new Error('invalid');
    return {email,uid:'agent'};
  }};
  const member = {active:true,role:'commercial',paymentScopes:['cumbria/grupos']};
  const db = {collection: () => ({doc: () => ({get: async () => ({data: () => member})})})};
  const access = header => authorizeRequest(header,auth,db);
  assert.equal((await access('')).status,401);
  assert.equal((await access('Bearer other')).status,401);
  assert.equal((await access('Bearer fixture')).status,200);
  assert.equal(permitsPayment(member,'cumbria','grupos'),true);
  assert.equal(permitsPayment(member,'guadiana','grupos'),false);
  assert.equal(permitsPayment(member,'cumbria','spa'),false);
  email = 'demo@hotel.com';
  assert.equal((await access('Bearer fixture')).status,403);
  email = 'agent@example.test';
  member.active = false;
  assert.equal((await access('Bearer fixture')).status,403);
});

test('redelivery at a destination changes its balance only once', async () => {
  const { applyOnce } = require('../functions/redsys-core/core/delivery-receipt');
  const records = new Map([['groups/1',{paid:20}]]);
  let queue = Promise.resolve();
  const db = {
    collection: name => ({doc: id => ({path:name+'/'+id})}),
    runTransaction(fn) {
      const result = queue.then(() => fn({
        get: async ref => ({exists:records.has(ref.path), data:()=>records.get(ref.path)}),
        update: (ref,data)=>records.set(ref.path,{...records.get(ref.path),...data}),
        set: (ref,data)=>records.set(ref.path,data)
      }));
      queue = result.catch(()=>{});
      return result;
    }
  };
  const apply = () => applyOnce(db,{id:'1',path:'groups/1'},
    {app:'grupos',hotel:'cumbria',orderId,isAuthorized:true},
    (row,write)=>{ write({paid:row.paid+100}); return {success:true}; });
  const results = await Promise.all([apply(),apply()]);
  assert.equal(results.filter(r=>r.idempotent).length,1);
  assert.equal(records.get('groups/1').paid,120);
});
test('PayGold keeps the registered order and rejects unsigned or mismatched REST responses', async t => {
  const redsys = require('../functions/redsys');
  t.mock.getter(redsys.REDSYS_CONFIG.cumbria,'secretKey',()=>key);
  let change = {};
  let omitSignature = false;
  t.mock.method(globalThis,'fetch',async (_,options) => {
    const sent = JSON.parse(Buffer.from(JSON.parse(options.body).Ds_MerchantParameters,'base64'));
    assert.equal(sent.DS_MERCHANT_ORDER,orderId);
    const response = {Ds_Order:orderId,Ds_Response:'9998',Ds_Amount:'10000',
      Ds_MerchantCode:HOTELS.cumbria.merchantCode,Ds_UrlPago2Fases:'https://example.test/payment',...change};
    const envelope = Buffer.from(JSON.stringify(response)).toString('base64');
    return {ok:true,json:async()=>({Ds_MerchantParameters:envelope,
      Ds_Signature:omitSignature ? undefined : calculateSignature(envelope,response.Ds_Order,key)})};
  });
  const create = () => redsys.createPayGoldRequest({hotel:'cumbria',app:'grupos',orderId,referenceId,amountEuros:100});
  assert.equal((await create()).orderId,orderId);
  omitSignature = true;
  await assert.rejects(create,/Firma/);
  omitSignature = false;
  change = {Ds_Amount:'1'};
  await assert.rejects(create,/pedido/);
});
test('a pending group balance cannot override a zero total or a settled deposit', async () => {
  const row = {Hotel_Asignado:'Sercotel Guadiana', Com_Total:'1.250,00', Com_Pagado:'250,00',
    PaymentPlan_JSON:JSON.stringify([{amount:250,status:'Cobrado'}, {amount:1000,status:'Pendiente'}])};
  const db = {collection:()=>({where:()=>({get:async()=>({docs:[{data:()=>row}]})})})};
  const resolve = amount => resolvePayGoldAmount(db,'grupos','guadiana',referenceId,amount);
  assert.equal(await resolve(1000),1000);
  assert.equal(await resolve(250),250);      // importe personalizado dentro de lo pendiente
  assert.equal(await resolve(1000.01),null); // nunca más de lo pendiente
  row.Com_Total = 0;
  assert.equal(await resolve(1000),null);
});
test('missing bank and internal keys stop payment processing', async t => {
  const {createInternalReceiver} = require('../functions/redsys-core/endpoints/internal-receiver');
  t.mock.method(HOTELS.cumbria, 'getSecretKey', () => undefined);
  const f = fixture();
  assert.equal((await f.notify()).status,500);
  assert.equal(f.deliveries(),0);
  const handle = createInternalReceiver({db:{},localProjectId:'gest-grupos-hotel',secretKey:''});
  let status;
  await handle({method:'POST'}, {status(value){status=value;return this;},json(){}});
  assert.equal(status,503);
});

test('Spa y MesaChef: registrarse no autoriza; solo Control Total concede cobro y solo de su app en Cumbria', async () => {
  const {authorizeExternalRequest, permitsPayment} = require('../functions/authorize-request');
  const store = new Map();
  const db = {collection: name => { assert.ok(['paygold_external_users','paygold_invites'].includes(name));
    const key = id => name === 'paygold_external_users' ? id : `inv/${id}`;
    return {doc: id => ({
    get: async () => ({data: () => store.get(key(id))}),
    create: async data => { if (store.has(key(id))) throw new Error('exists'); store.set(key(id), data); },
    update: async data => store.set(key(id), {...store.get(key(id)), ...data})
  })}; }};
  for (const [source, app] of [['gest-spa','spa'], ['mesa-chef-prod','mesachef']]) {
    let claims = {aud:source, uid:'u1', email:'persona@example.test', name:'Ana', firebase:{sign_in_provider:'password'}};
    const auth = {verifyIdToken: async token => { if (token !== 'tok') throw new Error('invalid'); return claims; }};
    const access = header => authorizeExternalRequest(header, source, auth, db, () => 'T');
    assert.equal((await access('')).status, 401);
    assert.equal((await access('Bearer otro')).status, 401);
    assert.equal((await access('Bearer tok')).status, 403);
    const key = `${source}__u1`;
    assert.equal(store.get(key).status, 'PENDIENTE');
    assert.equal(store.get(key).app, app);
    store.set(key, {...store.get(key), active:true, canPayGold:true});
    const ok = await access('Bearer tok');
    assert.equal(ok.status, 200);
    assert.equal(permitsPayment(ok.member,'cumbria',app), true);
    for (const other of ['grupos','mesachef','spa'].filter(x => x !== app))
      assert.equal(permitsPayment(ok.member,'cumbria',other), false);
    assert.equal(permitsPayment(ok.member,'guadiana',app), false);
    claims = {...claims, firebase:{sign_in_provider:'anonymous'}};
    assert.equal((await access('Bearer tok')).status, 401);
    claims = {...claims, firebase:{sign_in_provider:'password'}, aud:'otro'};
    assert.equal((await access('Bearer tok')).status, 401);
    claims = {...claims, aud:source};
    store.set(key, {...store.get(key), canPayGold:false});
    assert.equal((await access('Bearer tok')).status, 403);
  }
  // Un token de Spa no sirve para el registro de MesaChef
  const spaClaims = {aud:'gest-spa', uid:'u1', email:'x@e.t', firebase:{sign_in_provider:'password'}};
  assert.equal((await authorizeExternalRequest('Bearer tok','mesa-chef-prod',{verifyIdToken:async()=>spaClaims},db)).status, 401);
});

test('Usuario creado desde Control Total: queda autorizado al registrarse solo si confirma su email', async () => {
  const {authorizeExternalRequest, permitsPayment, inviteId} = require('../functions/authorize-request');
  const store = new Map();
  const db = {collection: name => ({doc: id => ({
    get: async () => ({data: () => store.get(`${name}/${id}`)}),
    create: async data => { if (store.has(`${name}/${id}`)) throw new Error('exists'); store.set(`${name}/${id}`, data); },
    update: async data => store.set(`${name}/${id}`, {...store.get(`${name}/${id}`), ...data})
  })})};
  store.set(`paygold_invites/${inviteId('gest-spa','CumbriaSpa@Gmail.com')}`, {status:'INVITADO', source:'gest-spa', name:'Cumbria Bienestar'});
  let claims = {aud:'gest-spa', uid:'s1', email:'cumbriaspa@gmail.com', email_verified:false, firebase:{sign_in_provider:'password'}};
  const auth = {verifyIdToken: async () => claims};
  const access = () => authorizeExternalRequest('Bearer t', 'gest-spa', auth, db, () => 'T');
  const first = await access();
  assert.equal(first.status, 403);
  assert.equal(first.reason, 'EMAIL_NOT_VERIFIED');
  assert.equal(store.get('paygold_external_users/gest-spa__s1'), undefined);
  claims = {...claims, email_verified:true};
  const ok = await access();
  assert.equal(ok.status, 200);
  assert.equal(permitsPayment(ok.member,'cumbria','spa'), true);
  assert.equal(store.get(`paygold_invites/${inviteId('gest-spa','cumbriaspa@gmail.com')}`).status, 'USADO');
  // La invitación de Spa no sirve para MesaChef
  const mc = await authorizeExternalRequest('Bearer t', 'mesa-chef-prod', {verifyIdToken: async () => ({...claims, aud:'mesa-chef-prod', uid:'m1'})}, db, () => 'T');
  assert.equal(mc.status, 403);
  assert.equal(store.get('paygold_external_users/mesa-chef-prod__m1').status, 'PENDIENTE');
});

test('Bonos locales de Cumbria Bienestar: pedido con el número del bono y validación de importe', async () => {
  const { formatReservationOrderId } = require('../functions/redsys-core/core/order-id-generator');
  const { resolvePayGoldAmount } = require('../functions/paygold-amount');
  assert.equal(formatReservationOrderId({ referenceId: 'LOC-2026-6730', app: 'spa', modulo: 'spa', attempt: 1 }), '6730SPA01');
  assert.equal(formatReservationOrderId({ referenceId: 'LOC-2026-6730', app: 'spa', modulo: 'spa', attempt: 2 }), '6730SPA02');
  assert.equal(formatReservationOrderId({ referenceId: 'RS-482193', app: 'spa', modulo: 'spa', attempt: 1 }), '482193SPA01');
  assert.equal(await resolvePayGoldAmount(null, 'spa', 'cumbria', 'LOC-2026-6730', 45), 45);
  assert.equal(await resolvePayGoldAmount(null, 'spa', 'cumbria', 'LOC-2026-6730', 2000.01), null);
  assert.equal(await resolvePayGoldAmount(null, 'spa', 'guadiana', 'LOC-2026-6730', 45), null);
  assert.equal(await resolvePayGoldAmount(null, 'spa', 'cumbria', 'LOC-2026-6730', 0), null);
});

test('Aviso de enlaces pendientes: solo cuenta los no cobrados, no caducados y de la misma app/hotel', async () => {
  const { _findPendingLinks } = require('../functions/redsys-functions');
  const docs = [
    { orderId: '81407NEXUS01', hotel: 'cumbria', app: 'grupos', bankStatus: 'COBRADO', amountRequested: 534.39, expiresAt: '2099-01-01T00:00:00Z' },
    { orderId: '81407NEXUS01', hotel: 'cumbria', app: 'grupos', status: 'PENDIENTE', amountEuros: 534.39 },
    { orderId: '81407NEXUS02', hotel: 'cumbria', app: 'grupos', bankStatus: 'PENDIENTE', amountRequested: 1246.91, expiresAt: '2099-01-01T00:00:00Z', paymentUrl: 'https://sis.redsys.es/x' },
    { orderId: '81407NEXUS03', hotel: 'cumbria', app: 'grupos', bankStatus: 'DENEGADO', amountRequested: 20, expiresAt: '2099-01-01T00:00:00Z', paymentUrl: 'https://sis.redsys.es/y' },
    { orderId: '81407NEXUS04', hotel: 'cumbria', app: 'grupos', bankStatus: 'PENDIENTE', amountRequested: 10, expiresAt: '2020-01-01T00:00:00Z', paymentUrl: 'https://sis.redsys.es/z' },
    // Intentos que no llegaron a tener enlace (fallo al generar) o marcados FALLIDO: no cuentan
    { orderId: '81407NEXUS05', hotel: 'cumbria', app: 'grupos', bankStatus: 'PENDIENTE', amountRequested: 1132.5 },
    { orderId: '81407NEXUS06', hotel: 'cumbria', app: 'grupos', bankStatus: 'FALLIDO', amountRequested: 1132.5, paymentUrl: 'https://sis.redsys.es/w' },
    { orderId: 'OTRO', hotel: 'guadiana', app: 'grupos', bankStatus: 'PENDIENTE', amountRequested: 5 }
  ];
  const db = { collection: () => ({ where: () => ({ get: async () => ({ docs: docs.map(d => ({ data: () => d })) }) }) }) };
  const pending = await _findPendingLinks(db, 'cumbria', 'grupos', '81407');
  assert.deepEqual(pending.map(p => p.orderId), ['81407NEXUS02', '81407NEXUS03']);
});

test('No se generan enlaces de pago para reservas anuladas en ninguna app', async () => {
  const { isCancelled, CANCELLED, resolvePayGoldAmount } = require('../functions/paygold-amount');
  for (const row of [{ status: 'anulada' }, { estado: 'Anulado' }, { estado: 'cancelada' }, { Estado: 'ANULADA' }, { anulada: true }])
    assert.equal(isCancelled(row), true, JSON.stringify(row));
  for (const row of [{ status: 'confirmada' }, { estado: 'pendiente' }, { Estado: 'Confirmado' }, {}])
    assert.equal(isCancelled(row), false, JSON.stringify(row));
  const row = { Hotel_Asignado: 'Cumbria Spa&Hotel', Com_Total: 100, Com_Pagado: 0, Estado: 'ANULADA' };
  const db = { collection: () => ({ where: () => ({ get: async () => ({ docs: [{ data: () => row }] }) }) }) };
  assert.equal(await resolvePayGoldAmount(db, 'grupos', 'cumbria', 'R-81407', 100), CANCELLED);
});

test('Guadiana: MesaChef por hotel; Cumbria Bienestar nunca en Guadiana; TPV nuevo en pruebas', async () => {
  const { authorizeExternalRequest, permitsPayment, inviteId } = require('../functions/authorize-request');
  const store = new Map();
  const db = { collection: name => ({ doc: id => ({
    get: async () => ({ data: () => store.get(`${name}/${id}`) }),
    create: async data => { if (store.has(`${name}/${id}`)) throw new Error('exists'); store.set(`${name}/${id}`, data); },
    update: async data => store.set(`${name}/${id}`, { ...store.get(`${name}/${id}`), ...data })
  }) }) };
  const claims = uid => ({ aud: 'mesa-chef-prod', uid, email: uid + '@e.es', email_verified: true, firebase: { sign_in_provider: 'password' } });
  // Solicitud desde Guadiana -> queda pendiente para Guadiana
  const r1 = await authorizeExternalRequest('Bearer t', 'mesa-chef-prod', { verifyIdToken: async () => claims('g1') }, db, () => 'T', 'guadiana');
  assert.equal(r1.status, 403);
  assert.deepEqual(store.get('paygold_external_users/mesa-chef-prod__g1').hotels, ['guadiana']);
  // Invitación para los dos hoteles
  store.set(`paygold_invites/${inviteId('mesa-chef-prod', 'm2@e.es')}`, { status: 'INVITADO', source: 'mesa-chef-prod', hotels: ['cumbria', 'guadiana'] });
  const r2 = await authorizeExternalRequest('Bearer t', 'mesa-chef-prod', { verifyIdToken: async () => claims('m2') }, db, () => 'T', 'guadiana');
  assert.equal(r2.status, 200);
  assert.equal(permitsPayment(r2.member, 'guadiana', 'mesachef'), true);
  assert.equal(permitsPayment(r2.member, 'cumbria', 'mesachef'), true);
  assert.equal(permitsPayment(r2.member, 'guadiana', 'grupos'), false);
  // Invitación antigua solo con hotel Cumbria
  store.set(`paygold_invites/${inviteId('mesa-chef-prod', 'm3@e.es')}`, { status: 'INVITADO', source: 'mesa-chef-prod', hotel: 'cumbria' });
  const r3 = await authorizeExternalRequest('Bearer t', 'mesa-chef-prod', { verifyIdToken: async () => claims('m3') }, db, () => 'T', 'cumbria');
  assert.equal(permitsPayment(r3.member, 'guadiana', 'mesachef'), false);
  // Spa: aunque pida Guadiana, solo Cumbria
  const spaClaims = { ...claims('s9'), aud: 'gest-spa' };
  await authorizeExternalRequest('Bearer t', 'gest-spa', { verifyIdToken: async () => spaClaims }, db, () => 'T', 'guadiana');
  assert.deepEqual(store.get('paygold_external_users/gest-spa__s9').hotels, ['cumbria']);
  // TPV de Guadiana: comercio nuevo, entorno de pruebas por defecto
  const { HOTELS, identifyHotelByMerchantCode } = require('../functions/redsys-core/core/hotels-config');
  const redsys = require('../functions/redsys');
  assert.equal(identifyHotelByMerchantCode('168381036'), 'guadiana');
  assert.equal(redsys.REDSYS_CONFIG.guadiana.merchantCode, '168381036');
  assert.equal(redsys.REDSYS_CONFIG.guadiana.env, process.env.REDSYS_ENV_GUADIANA === 'production' ? 'production' : 'test');
  assert.equal(HOTELS.guadiana.webhookUrl, HOTELS.cumbria.webhookUrl);
  const { formatReservationOrderId } = require('../functions/redsys-core/core/order-id-generator');
  assert.equal(formatReservationOrderId({ referenceId: 'EVT-123456', app: 'mesachef', modulo: 'mesachef', attempt: 1 }), '123456MESA01');
});

test('Grandes Eventos: importe del participante con los precios del evento y hotel del evento', async () => {
  const { participantFinances } = require('../functions/paygold-amount');
  const ev = { hotel: 'Guadiana', precioAdulto: 120, precioNino: 60 };
  assert.deepEqual(participantFinances({ adultos: 4, ninos: 0, pagos: [] }, ev), { total: 48000, paid: 0 });
  assert.deepEqual(participantFinances({ adultos: 2, ninos: 1, pagos: [{ amount: 100 }, { importe: 50 }] }, ev), { total: 30000, paid: 10000 });
  assert.equal(participantFinances({ adultos: 3, servicioIncluido: true }, ev).total, 0);
});

test('MesaChef: el pago va a la ficha exacta (participante), aunque el código GE- se repita o haya cambiado', async () => {
  const { findMesaChefDoc } = require('../functions/redsys-core/adapters/mesachef-adapter');
  const docs = {
    partA: { paygoldRef: 'GE-111111', eventoId: 'ev1' },
    partB: { paygoldRef: 'GE-111111', eventoId: 'ev2' }, // mismo código en otro evento
    partC: { paygoldRef: 'GE-999999', eventoId: 'ev1' }  // código cambiado tras enviar el enlace
  };
  const db = { collection: () => ({
    doc: id => ({ get: async () => ({ exists: !!docs[id], id, data: () => docs[id] }) }),
    where: (field, _op, val) => ({ limit: () => ({ get: async () => {
      const hit = Object.entries(docs).find(([, d]) => d[field] === val);
      return { empty: !hit, docs: hit ? [{ id: hit[0], data: () => hit[1] }] : [] };
    } }) })
  }) };
  assert.equal((await findMesaChefDoc(db, 'participantes_eventos', '', 'GE-111111', 'partB')).id, 'partB');
  assert.equal((await findMesaChefDoc(db, 'participantes_eventos', '', 'GE-123456', 'partC')).id, 'partC');
  assert.equal((await findMesaChefDoc(db, 'participantes_eventos', '', 'GE-111111')).id, 'partA'); // sin id: respaldo por código
});

test('Grandes Eventos: pedido con EVENT (309835EVENT1); restaurante y salones siguen con MESA', () => {
  const { formatReservationOrderId: f } = require('../functions/redsys-core/core/order-id-generator');
  assert.equal(f({ referenceId: 'GE-309835', app: 'mesachef', modulo: 'mesachef', attempt: 1 }), '309835EVENT1');
  assert.equal(f({ referenceId: 'GE-309835', app: 'mesachef', modulo: 'mesachef', attempt: 10 }), '309835EVENTA');
  assert.equal(f({ referenceId: 'EVT-654321', app: 'mesachef', modulo: 'mesachef', attempt: 1 }), '654321MESA01');
  assert.equal(f({ referenceId: 'RES-029013', app: 'mesachef', modulo: 'mesachef', attempt: 1 }), '029013MESA01');
});
test('aviso real 1002GRP40701: metadatos con acento en ISO-8859-1 (Garant%EDa) no rechazan el pago', async t => {
  const { parseMerchantData } = require('../functions/redsys-core/core/webhook-handler');
  const real = '%7B%22app%22%3A%22grupos%22%2C%22referenceId%22%3A%2281407%22%2C%22groupId%22%3A%2281407%22%2C%22hotel%22%3A%22cumbria%22%2C%22concept%22%3A%22Reserva+81407+-+1er+Pago+Garant%EDa+%2830.00+pct%29%22%2C%22createdAt%22%3A%222026-11-30T09%3A58%3A22.633Z%22%7D';
  const meta = parseMerchantData(real);
  assert.equal(meta.app, 'grupos');
  assert.equal(meta.referenceId, '81407');
  assert.equal(meta.concept, 'Reserva 81407 - 1er Pago Garantía (30.00 pct)');
  assert.equal(parseMerchantData('%7B%22c%22%3A%22Garant%C3%ADa%22%7D').c, 'Garantía');
  assert.equal(parseMerchantData('{"c":"Garant\\u00eda"}').c, 'Garantía');
  assert.equal(parseMerchantData('basura%ZZ'), null);
  t.mock.method(HOTELS.cumbria, 'getSecretKey', () => key);
  const f = fixture('1002GRP40701');
  const ok = await f.notify({ Ds_MerchantData: real.replace('81407', 'GRP-5432').replace('81407', 'GRP-5432') });
  assert.equal(ok.status, 200);
  assert.equal(f.deliveries(), 1);
  const g = fixture('1003GRP40701');
  assert.equal((await g.notify({ Ds_MerchantData: 'basura%ZZ' })).status, 200);
});
test('los enlaces nuevos envían metadatos solo en ASCII y legibles al volver', () => {
  const { toAsciiJson } = require('../functions/redsys');
  const { parseMerchantData } = require('../functions/redsys-core/core/webhook-handler');
  const out = toAsciiJson({ app:'grupos', concept:'1er Pago Garantía – ñ €' });
  assert.match(out, /^[\x00-\x7e]*$/);
  assert.equal(parseMerchantData(out).concept, '1er Pago Garantía – ñ €');
  const long = toAsciiJson({ app:'grupos', concept:'á'.repeat(300) });
  assert.ok(long.length <= 1024);
  assert.equal(parseMerchantData(long).app, 'grupos');
});
test('Grupos: solo se registra el pago solicitado en su tramo; el resto del plan no cambia', () => {
  const { applyPaymentToPlan } = require('../functions/redsys-core/adapters/grupos-adapter');
  const plan = [
    { amount:'534.47', percent:30.8, status:'Pendiente' },
    { amount:'1200.83', percent:69.2, status:'Pendiente' }
  ];
  const t = applyPaymentToPlan(plan, 534.39, 173530, '618074', '2026-12-01');
  assert.equal(t, plan[0]);
  assert.equal(plan[0].status, 'Cobrado');
  assert.equal(plan[0].amount, '534.39');
  assert.equal(plan.length, 2);
  assert.deepEqual(plan[1], { amount:'1200.83', percent:69.2, status:'Pendiente' });
  const exact = [{ amount:'100.00', status:'Pendiente' }, { amount:'50.00', status:'Pendiente' }];
  applyPaymentToPlan(exact, 50, 15000, 'x');
  assert.equal(exact[1].status, 'Cobrado'); assert.equal(exact[0].status, 'Pendiente');
});
test('Grupos: una reserva con varias filas (una por línea) se encuentra y el pago se escribe en todas', async () => {
  const { findGroupRows, mainGroupRow, findGroup } = require('../functions/paygold-amount');
  const docs = [
    { id:'a', ref:{path:'groups/a'}, data: () => ({ Reserva:'81407', Hotel_Asignado:'Cumbria Spa&Hotel' }) },
    { id:'b', ref:{path:'groups/b'}, data: () => ({ Reserva:'81407', Hotel_Asignado:'Cumbria Spa&Hotel', PaymentPlan_JSON:'[{"amount":"534.47","status":"Pendiente"}]' }) },
    { id:'c', ref:{path:'groups/c'}, data: () => ({ Reserva:'81407', Hotel_Asignado:'Sercotel Guadiana' }) }
  ];
  const db = { collection: () => ({ where: (_f, _op, v) => ({ get: async () => ({ docs: String(v) === '81407' && typeof v === 'string' ? docs : [] }) }) }) };
  const rows = await findGroupRows(db, 'cumbria', '81407');
  assert.deepEqual(rows.map(d => d.id), ['a','b']);
  assert.equal(mainGroupRow(rows).id, 'b');
  assert.equal((await findGroup(db, 'cumbria', '81407')).id, 'b');
  const { applyGruposPayment } = require('../functions/redsys-core/adapters/grupos-adapter');
  const updates = [];
  const store = Object.fromEntries(docs.map(d => [d.ref.path, d.data()]));
  const txDb = {
    collection: name => name === 'groups' ? db.collection() : ({ doc: id => ({ path: name + '/' + id, id }) }),
    runTransaction: async fn => fn({
      get: async ref => ({ exists: ref.path in store || false, data: () => store[ref.path] }),
      update: (ref, data) => updates.push([ref.path, data]),
      set: () => {}
    })
  };
  const r = await applyGruposPayment({ db: txDb, logger: { warn(){}, info(){} }, notification: {
    orderId:'1002GRP40701', referenceId:'81407', hotel:'cumbria', app:'grupos', amountEuros:534.39,
    isAuthorized:true, authCode:'618074', hotelName:'Cumbria' } });
  assert.equal(r.success, true);
  assert.deepEqual(updates.map(u => u[0]).sort(), ['groups/a','groups/b']);
  const plan = JSON.parse(updates[0][1].PaymentPlan_JSON);
  assert.equal(plan[0].status, 'Cobrado');
  assert.equal(updates[0][1].PayGold_UltimoEstado, 'COBRADO');
});
test('reenvío de un cobro registrado que no llegó a la reserva: se vuelve a entregar', async t => {
  t.mock.method(HOTELS.cumbria, 'getSecretKey', () => key);
  let fail = true; let calls = 0;
  const row = { orderId:'1004GRP40701', referenceId, app:'grupos', hotel:'cumbria', amountRequested:100 };
  const db = {
    collection: () => ({ doc: () => ({ get: async () => ({ exists:true, data: () => ({...row}) }), set: async f => Object.assign(row,f) }) }),
    runTransaction: async fn => fn({ get: async () => ({ exists:true, data: () => ({...row}) }), set: (_, v) => Object.assign(row, v) })
  };
  const params = { Ds_Order:'1004GRP40701', Ds_Amount:'10000', Ds_Response:'0000', Ds_MerchantCode:HOTELS.cumbria.merchantCode, Ds_AuthorisationCode:'a1' };
  const encoded = Buffer.from(JSON.stringify(params)).toString('base64');
  const send = () => processRedsysNotification({ body:{ Ds_MerchantParameters:encoded, Ds_Signature:calculateSignature(encoded,'1004GRP40701',key) },
    db, logger:{warn(){},error(){},info(){}}, dispatcher: async () => { calls++; return fail ? {success:false, reason:'Grupo no encontrado'} : {success:true}; } });
  const first = await send();
  assert.equal(first.status, 200); assert.equal(first.delivered, false);
  fail = false;
  const second = await send();
  assert.equal(second.status, 200); assert.notEqual(second.delivered, false);
  assert.equal(row.deliveryStatus, 'delivered');
  assert.equal((await send()).idempotent, true);
  assert.equal(calls, 2);
});
test('reserva 81407: total guardado como double (1735.3000000000002) no bloquea el cobro', () => {
  const { cents, groupFinances } = require('../functions/paygold-amount');
  assert.equal(cents(1735.3000000000002), 173530);
  assert.equal(cents('1735.3000000000002'), 173530);
  assert.equal(cents('534.39'), 53439);
  assert.ok(Number.isNaN(cents('1.735')));
  const f = groupFinances({ total: 1735.3000000000002, 'Importe(*)': '1735.30', Com_Pagado: '0.00',
    PaymentPlan_JSON: '[{"amount":"534.47","status":"Pendiente"},{"amount":"1200.83","status":"Pendiente"}]' });
  assert.equal(f.total, 173530); assert.equal(f.received, 0);
});
test('avisos por email de PayGold: textos de incidencia y de aviso rechazado', () => {
  let alerts;
  try { alerts = require('../functions/paygold-alerts')._test; } catch (e) { if (/Cannot find module 'firebase-functions/.test(e.message)) return; throw e; }
  const inc = alerts.incidentMessage({ app:'grupos', referenceId:'81407', orderId:'1002GRP40701', amountPaid:534.39, authCode:'618074', hotelName:'Cumbria Spa & Hotel', errorReason:'Importes de grupo incorrectos', compositeId:'cumbria_grupos_1002GRP40701' }, 'INC_x');
  assert.match(inc.subject, /81407/); assert.match(inc.subject, /534,39/);
  assert.ok(inc.lines.some(([k, v]) => k === 'Motivo' && v === 'Importes de grupo incorrectos'));
  const rej = alerts.rejectedMessage({ orderId:'1002GRP40701', status:400, message:'Metadatos incorrectos' }, 'r1');
  assert.match(rej.subject, /1002GRP40701/);
  assert.deepEqual(alerts.settings().to, ['comunicaciones@hotelguadiana.es', 'gsanchez@encumbria.es']);
});
