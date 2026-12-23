const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const contract = require('../js/services/contractClauses.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

const proforma = read('Fac Prof.html');
const paxSource = proforma.slice(proforma.indexOf('function calculatePaxFromItems('), proforma.indexOf('function loadSelectedGroup()'));
const calculatePaxFromItems = vm.runInNewContext(paxSource + '\ncalculatePaxFromItems', { toInputDate: v => v });
const night = (fecha, doubles, extra, single) => [
  { fecha, cant: String(doubles), concepto: 'DOBLE (HD)' },
  { fecha, cant: String(extra), concepto: 'DOBLE + SUPLETORIA (HD)' },
  { fecha, cant: String(single), concepto: 'HAB. DOBLE USO INDIVIDUAL (HD)' }
];

test('la supletoria cuenta como tercera persona en la confirmación', () => {
  assert.equal(calculatePaxFromItems([...night('2027-02-26', 10, 8, 1), ...night('2027-02-27', 10, 8, 1)]), 45);
  assert.equal(calculatePaxFromItems([{ fecha: '2027-02-26', cant: '1', concepto: 'SUPLEMENTO VISTAS' }]), 0);
});

const custom = [
  { title: 'Validez de la oferta', body: 'Siete días.' },
  { title: '2. Disponibilidad y bloqueo', body: 'No supone reserva.' },
  contract.clausesForPhase('budget')[2],
  { title: 'Paso a confirmación', body: 'Condicionada a cancelar la reserva 123.' },
  { title: 'Depósito, pagos y release', body: 'Según el apartado de condiciones de pago del presupuesto.' },
  { title: 'Rooming list', body: 'No se contemplan gratuidades, conforme a la cláusula 5.' }
];

const reservation = {
  hasCustomClauses: true, clauses: custom, Entrada: '26/02/2027', Salida: '2027-02-28', Com_Vencimiento_Rel: '2026-12-28',
  operationalTerms: { release: 60, rooming: 7 },
  PaymentPlan_JSON: JSON.stringify([{ percent: '30.00', amount: '1238.63', date: '2026-12-28' }, { percent: 70, amount: 2890.13, date: '2027-02-19' }])
};
const context = { pax: 45, drivers: 1, rooms: [{ type: 'DOBLE', count: 10 }, { type: 'DOBLE + SUPLETORIA', count: 8 }, { type: 'HAB. DOBLE USO INDIVIDUAL', count: 1 }] };

test('la confirmación describe la reserva firme, sin restos de la oferta', () => {
  const result = contract.agreedClauses(reservation, 'confirmation', context);
  assert.deepEqual(result.map(c => c.title), ['Alcance de la confirmación', 'Servicios y precio', 'Condiciones de la reserva',
    'Depósito y condiciones de pago', 'Rooming list', 'Modificaciones de la reserva']);
  assert.match(result[0].body, /19 habitaciones para 45 personas \(44 participantes y 1 chófer\), distribuidas en 10 habitaciones dobles, 8 habitaciones dobles con cama supletoria y 1 habitación de uso individual, para la estancia del 26 al 28 de febrero de 2027\./);
  assert.match(result[3].body, /Anticipo del 30 %: 1\.238,63 €, con fecha límite 28\/12\/2026/);
  assert.match(result[3].body, /Pago del 70 % restante: 2\.890,13 €, con fecha límite 19\/02\/2027/);
  assert.match(result[4].body, /cláusula 4\./);
  assert.match(result[5].body, /siete días antes.*19\/02\/2027/);
  assert.doesNotMatch(result.map(c => c.body).join(' '), /oferta|release|reserva 123|no reembolsable/i);
  assert.deepEqual(contract.confirmedSummary(reservation).map(l => l.label),
    ['Anticipo', 'Rooming list definitiva', 'Pago restante', 'Fecha límite de modificaciones']);
});

test('un release distinto del anticipo y otros pactos de pago se conservan', () => {
  const clauses = custom.map(c => /^Depósito/.test(c.title) ? { ...c, body: 'Recargo pactado del 2 %. Cuando se haya fijado un release, el cliente avisará.' } : c);
  const group = { ...reservation, clauses, Com_Vencimiento_Rel: '2027-01-15' };
  const deposit = contract.agreedClauses(group, 'confirmation')[3];
  assert.match(deposit.body, /Recargo pactado del 2 %/);
  assert.match(deposit.body, /release/);
  assert.ok(contract.confirmedSummary(group).some(l => /Release/.test(l.label)));
});

test('bloqueo provisional y presupuesto conservan sus textos', () => {
  const hold = contract.agreedClauses(reservation, 'hold');
  assert.equal(hold[0].title, 'Alcance del bloqueo');
  assert.match(hold[1].body, /123/);
  assert.equal(contract.agreedClauses(reservation, 'budget'), custom);
});

test('prioridad: confirmación propia, presupuesto, generales', () => {
  const own = [{ title: 'Propia', body: 'X' }];
  assert.equal(contract.agreedClauses({ hasCustomClauses: true, clauses: custom, hasCustomClausesConf: true, clauses_conf: own }, 'confirmation'), own);
  const copy = contract.clausesForPhase('confirmation');
  assert.equal(contract.agreedClauses({ hasCustomClauses: true, clauses: custom, hasCustomClausesConf: true, clauses_conf: copy }, 'confirmation')[2].title, 'Condiciones de la reserva');
  assert.equal(contract.agreedClauses({ clauses: custom }, 'confirmation'), null);
  assert.equal(contract.agreedClauses({ hasCustomClauses: true, clauses: contract.clausesForPhase('budget') }, 'confirmation'), null);
});

test('el presupuesto convertido no se lista junto a su reserva', () => {
  const window = {};
  vm.runInNewContext(read('js/services/budgetStatus.js'), { window });
  const ids = groups => [...window.NexusBudgetStatus.convertedBudgetIds(groups)];
  const reservation = { Reserva: '82119', Presupuesto_Origen: 'PRES-164935' };
  assert.deepEqual(ids([reservation, { Reserva: 'PRES-457727', convertedToReservation: '82119', Com_Estado_Interno: 'CONFIRMADO' },
    { Reserva: 'PRES-164935', Com_Estado_Interno: 'ENVIADO' }]), ['PRES-457727']);
  assert.deepEqual(ids([{ Reserva: 'PRES-457727', convertedToReservation: '82119' }]), []);
  assert.deepEqual(ids([reservation, { Reserva: 'PRES-164935', Com_Estado_Interno: 'DESGLOSADO' }]), []);
});
