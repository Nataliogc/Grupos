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

test('la confirmación recoge lo pactado y retira lo que solo vale para una oferta', () => {
  const group = { hasCustomClauses: true, clauses: custom };
  const result = contract.agreedClauses(group, 'confirmation');
  assert.deepEqual(result.map(c => c.title),
    ['Alcance de la confirmación', 'Paso a confirmación', 'Depósito, pagos y release', 'Rooming list']);
  assert.match(result[1].body, /123/);
  assert.match(result[2].body, /condiciones de pago del documento/);
  assert.match(result[3].body, /cláusula 3\./);
  assert.equal(contract.agreedClauses(group, 'hold')[0].title, 'Alcance del bloqueo');
  assert.equal(contract.agreedClauses(group, 'budget'), custom);
});

test('prioridad: confirmación propia, presupuesto, generales', () => {
  const own = [{ title: 'Propia', body: 'X' }];
  assert.equal(contract.agreedClauses({ hasCustomClauses: true, clauses: custom, hasCustomClausesConf: true, clauses_conf: own }, 'confirmation'), own);
  const copy = contract.clausesForPhase('confirmation');
  assert.equal(contract.agreedClauses({ hasCustomClauses: true, clauses: custom, hasCustomClausesConf: true, clauses_conf: copy }, 'confirmation').length, 4);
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
