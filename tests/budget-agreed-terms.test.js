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
  contractClauseVersion: 1,
  hasCustomClauses: true, clauses: custom, Entrada: '26/02/2027', Salida: '2027-02-28', Com_Vencimiento_Rel: '2026-12-28',
  operationalTerms: { release: 60, rooming: 7 },
  PaymentPlan_JSON: JSON.stringify([{ percent: '30.00', amount: '1238.63', date: '2026-12-28' }, { percent: 70, amount: 2890.13, date: '2027-02-19' }])
};
const context = { today: '2026-12-23', pax: 45, drivers: 1, rooms: [{ type: 'DOBLE', count: 10 }, { type: 'DOBLE + SUPLETORIA', count: 8 }, { type: 'HAB. DOBLE USO INDIVIDUAL', count: 1 }] };

test('la confirmación describe la reserva firme, sin restos de la oferta', () => {
  const result = contract.agreedClauses(reservation, 'confirmation', context);
  assert.deepEqual(result.map(c => c.title), ['Alcance de la confirmación', 'Servicios y precio', 'Condiciones de la reserva',
    'Depósito y condiciones de pago', 'Rooming list', 'Modificaciones de la reserva']);
  assert.match(result[0].body, /19 habitaciones para 45 personas \(44 participantes y 1 chófer\), distribuidas en 10 habitaciones dobles, 8 habitaciones dobles con cama supletoria y 1 habitación de uso individual, para la estancia del 26 al 28 de febrero de 2027\./);
  assert.match(result[3].body, /Anticipo del 30 %: 1\.238,63 €, con fecha límite 28\/12\/2026/);
  assert.match(result[3].body, /Pago del 70 % restante: 2\.890,13 €, con fecha límite 19\/02\/2027/);
  assert.match(result[4].body, /cláusula 4\./);
  assert.match(result[5].body, /siete días antes.*19\/02\/2027/);
  assert.doesNotMatch(result.map(c => c.body).join(' '), /oferta|release|reserva 123/i);
  assert.deepEqual(contract.confirmedSummary(reservation, context).map(l => l.label),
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
  const hold = contract.agreedClauses({ ...reservation, Com_Estado_Interno: 'TENTATIVA' }, 'hold');
  assert.equal(hold[0].title, 'Alcance del bloqueo');
  assert.ok(hold.some(c => /cancelar la reserva 123/.test(c.body)), 'conserva la condición pactada');
  assert.equal(contract.agreedClauses(reservation, 'budget'), custom);
});

test('prioridad: confirmación propia, presupuesto, generales', () => {
  const own = [{ title: 'Propia', body: 'X' }];
  assert.deepEqual(contract.agreedClauses({ hasCustomClauses: true, clauses: custom, hasCustomClausesConf: true, clauses_conf: own }, 'confirmation'), own);
  const copy = contract.clausesForPhase('confirmation');
  assert.equal(contract.agreedClauses({ hasCustomClauses: true, clauses: custom, hasCustomClausesConf: true, clauses_conf: copy }, 'confirmation')[2].title, 'Condiciones de la reserva');
  assert.deepEqual(contract.agreedClauses({ contractClauseVersion: 1, hasCustomClausesConf: true, clauses_conf: own }, 'confirmation'), own);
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

test('la misma redacción sirve para grupos con cláusulas generales, crédito, un pago y plazos vencidos', () => {
  const general = { contractClauseVersion: 1, Entrada: '2027-05-31', Salida: '2027-06-02', Com_Vencimiento_Rel: '2027-04-01',
    operationalTerms: { release: 60, rooming: 10 }, PaymentPlan_JSON: JSON.stringify([{ percent: 100, amount: 90, date: '2027-04-01' }]) };
  const one = { today: '2027-01-01', pax: 2, rooms: [{ type: 'DOBLE', count: 1 }] };
  const result = contract.agreedClauses(general, 'confirmation', one);
  assert.equal(result.length, 10);
  assert.match(result[0].body, /1 habitación para 2 personas, distribuida en 1 habitación doble, para la estancia del 31 de mayo al 2 de junio de 2027/);
  assert.match(result[3].body, /- Pago del 100 %: 90,00 €, con fecha límite 01\/04\/2027/);
  assert.match(result[4].body, /\n- Antes del 01\/04\/2027: .*\n- Desde el 01\/04\/2027, inclusive: .*100 % .*, salvo lo previsto para el impago en las condiciones de pago\.\n/);
  assert.doesNotMatch(result[3].body, /pago restante/);
  assert.match(result[5].body, /salvo lo previsto para el impago/);
  assert.match(result[8].body, /diez días/);
  assert.doesNotMatch(result.map(c => c.body).join(' '), /oferta|release|undefined|NaN/i);
  assert.equal(contract.agreedClauses(general, 'confirmation', { ...one, today: '2027-05-30' }).length, 9);
  const credit = contract.agreedClauses({ ...general, Es_Credito: true, PaymentPlan_JSON: '[]' }, 'confirmation', one)[3].body;
  assert.match(credit, /condiciones de crédito acordadas/);
  assert.doesNotMatch(credit, /anticipados|apartado/);
  assert.match(credit, /release/);
  const template = contract.agreedClauses(general, 'confirmation', { ...one, rooms: [], template: true }).map(c => c.body).join(' ');
  assert.doesNotMatch(template, /90,00|21\/05\/2027|01\/04\/2027/);
});

test('cláusula 09 habla del importe de la reserva', () => {
  const general = contract.agreedClauses({ contractClauseVersion: 1, Entrada: '2027-02-26', operationalTerms: { rooming: 7 } }, 'confirmation', { today: '2026-12-23' });
  assert.match(general[8].body, /actualización del importe de la reserva\./);
  assert.doesNotMatch(general.map(c => c.body).join(' '), /presupuesto|sin superar/i);
});

test('los pagos del calendario no se devuelven y solo se reclama la diferencia', () => {
  const plan = { contractClauseVersion: 1, Entrada: '2027-02-26', Salida: '2027-02-28', PaymentPlan_JSON: reservation.PaymentPlan_JSON };
  const [, , , , cancel, apply] = contract.agreedClauses(plan, 'confirmation');
  assert.match(cancel.body, /- Antes del 19\/02\/2027: .*efectivamente abonados.*pagos todavía no vencidos\.\n- Desde el 19\/02\/2027, inclusive: .*100 % del importe de los servicios cancelados\.\nSi la cancelación/);
  assert.doesNotMatch(cancel.body, /75 %|15 días/);
  const undated = { ...plan, PaymentPlan_JSON: JSON.stringify([{ percent: 30, amount: 30 }]) };
  assert.match(contract.agreedClauses(undated, 'confirmation')[4].body, /75 %/);
  const late = { ...plan, PaymentPlan_JSON: JSON.stringify([{ percent: 30, date: '2026-12-28' }, { percent: 70, date: '2027-03-15' }]) };
  assert.match(contract.agreedClauses(late, 'confirmation')[4].body, /Antes del 26\/02\/2027:/);
  assert.match(apply.body, /^Los pagos realizados conforme al calendario establecido tendrán carácter no reembolsable.*\nCuando la cancelación se produzca antes del 19\/02\/2027,.*sin reclamar cantidades adicionales.*\nCuando la cancelación se produzca desde el 19\/02\/2027, inclusive, .*100 %.*únicamente la diferencia pendiente\.$/);
  assert.match(contract.agreedClauses({ ...plan, PaymentPlan_JSON: JSON.stringify([{ percent: 30, amount: 30 }]) }, 'confirmation')[5].body, /no se devolverán/);
  assert.doesNotMatch(apply.body, /penalización adicional/);
  assert.match(contract.paymentTerms(plan)[0], /no reembolsable desde el momento de su recepción/);
  const deposit = contract.agreedClauses(plan, 'confirmation')[3].body;
  assert.match(deposit, /Si el anticipo no se recibe.*48 horas.*\nSi el pago restante no se recibe/);
  assert.equal(deposit.match(/48 horas/g).length, 1);
  const settled = JSON.stringify(JSON.parse(plan.PaymentPlan_JSON).map(p => ({ ...p, status: 'Cobrado' })));
  assert.doesNotMatch(contract.agreedClauses({ ...plan, PaymentPlan_JSON: settled }, 'confirmation')[3].body, /no se recibe/);
  assert.match(contract.paymentTerms(plan)[1], /^Deberá abonarse el anticipo.*2027\.$/);
  assert.doesNotMatch([cancel.body, apply.body, ...contract.paymentTerms(plan)].join(' '), /devolverá (?:el exceso|la diferencia)|máximo del 75/);
  const other = { ...plan, hasCustomClauses: true, clauses: [{ title: 'Cancelaciones', body: 'Hasta 30 días antes, sin gastos.' }, { title: 'Aplicación de los pagos a cuenta', body: 'El exceso se devolverá en 15 días.' }] };
  assert.equal(contract.agreedClauses(other, 'confirmation')[4].body, 'El exceso se devolverá en 15 días.');
  assert.match(contract.agreedClauses(other, 'confirmation')[3].body, /^Hasta 30 días antes, sin gastos\./);
  assert.doesNotMatch(contract.agreedClauses({ ...plan, PaymentPlan_JSON: '[]', Es_Credito: true }, 'confirmation').map(c => c.body).join(' '), /exceso|no reembolsable|no se devolverán/);
});

test('términos de pago: no reembolsable expreso y adaptado al plan de cada grupo', () => {
  const [first, second] = contract.paymentTerms({ contractClauseVersion: 1, PaymentPlan_JSON: reservation.PaymentPlan_JSON });
  assert.match(first, /tendrá carácter no reembolsable desde el momento de su recepción/);
  assert.equal(second, 'Deberá abonarse el anticipo del 30 %, como máximo el 28/12/2026; y el 70 % restante, como máximo el 19/02/2027.');
  assert.match(contract.paymentTerms({}, { payments: [{ percent: 100, date: '2027-04-01' }] })[1], /^Deberá abonarse el pago del 100 %, como máximo el 01\/04\/2027\.$/);
  assert.match(contract.paymentTerms({}, { payments: [{ percent: 30, date: '2026-12-28', status: 'Cobrado' }, { percent: 70, date: '2027-02-19' }] })[1], /^Deberá abonarse el 70 % restante, como máximo/);
  assert.equal(contract.paymentTerms({}, { payments: [{ amount: 50, status: 'Cobrado' }] }).length, 1);
  assert.equal(contract.paymentTerms({ Es_Credito: true }).length, 1);
  // Con cláusulas propias de confirmación no se afirma una escala que el documento no lleva
  const own = { contractClauseVersion: 1, hasCustomClausesConf: true, clauses_conf: [{ title: 'Propia', body: 'X' }] };
  assert.match(contract.paymentTerms(own, { payments: [{ percent: 100, date: '2027-04-01' }] })[1], /El carácter no reembolsable.*porcentajes de cancelación/);
  const base = { contractClauseVersion: 1, Entrada: '2027-02-26', Salida: '2027-02-28' };
  const paid = contract.agreedClauses({ ...base, PaymentPlan_JSON: reservation.PaymentPlan_JSON }, 'confirmation');
  assert.match(paid[5].body, /tendrán carácter no reembolsable/);
  assert.doesNotMatch(contract.agreedClauses({ ...base, Es_Credito: true }, 'confirmation')[4].body, /no reembolsable/);
});

test('impago del anticipo: aviso y 48 horas solo cuando procede', () => {
  const clause = payments => contract.agreedClauses({ contractClauseVersion: 1, Entrada: '2027-02-26', Salida: '2027-02-28' }, 'confirmation', { payments })[3].body;
  const rest = { percent: 70, amount: 70, date: '2027-02-19' };
  assert.match(clause([{ percent: 30, amount: 30, date: '2026-12-28' }, rest]), /Si el anticipo no se recibe.*48 horas.*sin cargo para el cliente\./);
  assert.match(clause([{ percent: 100, amount: 100, date: '2027-02-11' }]), /Si el pago no se recibe/);
  assert.doesNotMatch(clause([{ percent: 100, amount: 100, date: '2027-02-12' }]), /48 horas/);
  assert.doesNotMatch(clause([{ percent: 30, amount: 30, date: '2026-12-28', status: 'Cobrado' }, rest]), /48 horas/);
  assert.doesNotMatch(clause([]), /48 horas/);
});

test('coherencia entre 04, 05, 06 y primera página en cualquier calendario', () => {
  const row = (percent, date) => ({ percent, amount: percent * 10, date, status: 'Pendiente' });
  const plans = [
    { rows: [row(30, '2026-12-28'), row(70, '2027-02-19')], limit: '19/02/2027' },
    { rows: [row(70, '2027-02-19'), row(30, '2026-12-28')], limit: '19/02/2027' },
    { rows: [row(30, '28/12/2026'), row(40, '2027-02-19'), row(30, '2027-01-28')], limit: '19/02/2027' },
    { rows: [row(100, '2027-01-26')], limit: '26/01/2027' },
    { rows: [row(30, '2026-12-28'), row(70, '2027-03-15')], limit: '26/02/2027' }
  ];
  for (const { rows, limit } of plans) {
    const group = { contractClauseVersion: 1, Entrada: '2027-02-26', Salida: '2027-02-28', PaymentPlan_JSON: JSON.stringify(rows) };
    const [, , , deposit, cancel, apply] = contract.agreedClauses(group, 'confirmation').map(c => c.body);
    assert.ok(cancel.includes(`Antes del ${limit}:`) && cancel.includes(`Desde el ${limit}, inclusive:`), cancel);
    assert.ok(apply.includes(`antes del ${limit},`) && apply.includes(`desde el ${limit}, inclusive,`), apply);
    // La diferencia solo puede reclamarse en el párrafo posterior a la fecha límite
    const [, before, after] = apply.split('\n');
    assert.doesNotMatch(before, /podrá reclamar/);
    assert.match(after, /podrá reclamar/);
    assert.doesNotMatch([cancel, apply].join(' '), /75 %|devolverá el exceso/);
    if (rows.length > 1) assert.match(deposit, /- Anticipo del 30 %: 300,00 €, con fecha límite 28\/12\/2026/);
  }
});

test('la tarifa media del presupuesto pasa a la confirmación con su estancia mínima', () => {
  const group = { ...reservation, averageStayCondition: { nights: 2, dates: ['2027-02-26', '2027-02-27'] } };
  const price = contract.agreedClauses(group, 'confirmation', context)[1].body;
  assert.match(price, /estancia completa de 2 noches \(del 26\/02\/2027 al 28\/02\/2027\), que es la estancia mínima exigida, y no se mantiene/);
  assert.match(price, /recalcular la tarifa/);
  assert.doesNotMatch(contract.agreedClauses(reservation, 'confirmation', context)[1].body, /tarifa media/);
  const changed = { ...group, Salida: '2027-03-01' };
  assert.equal(contract.stayRate(changed).matches, false);
  assert.doesNotMatch(contract.agreedClauses(changed, 'confirmation', context)[1].body, /tarifa media/);
  assert.equal(contract.stayRate({ averageStayCondition: { nights: 1, dates: ['2027-02-26'] } }), null);
  const own = [{ title: 'Propia', body: 'X' }];
  assert.deepEqual(contract.withStayRate(own, group).map(c => c.title), ['Propia', 'Tarifa y estancia mínima']);
  assert.equal(contract.withStayRate(contract.withStayRate(own, group), group).length, 2);
  assert.equal(contract.withStayRate(own, reservation), own);
  assert.match(contract.stayRate({ ...group, isMultiSegment: true, segments: [{ in: 'a', out: 'b' }, { in: 'c', out: 'd' }] }).text, /estancias completas indicadas/);
});

test('grupos antiguos confirmados: criterio actual con los pagos de la ficha, no el texto congelado', () => {
  const saved = [{ title: 'Depósito, pagos y release', body: 'Anticipo 30 % (952,65 EUR) y Resto 70 % (2.222,85 EUR) antes del 12/09/2027. Total 1.278,00 EUR.' }];
  const old = { Estado: 'Confirmado', Entrada: '2027-09-19', Salida: '2027-09-20', ProformaCustomFields: { confirmationClauses: saved },
    PaymentPlan_JSON: JSON.stringify([{ percent: 100, amount: 1278, date: '2027-09-12' }]) };
  const ctx = { today: '2026-12-23', pax: 18, rooms: [{ type: 'HAB. USO INDIVIDUAL', count: 18 }], total: 1278 };
  const result = contract.agreedClauses(old, 'confirmation', ctx);
  assert.equal(result.length, 10);
  assert.match(result[0].body, /18 habitaciones para 18 personas, distribuidas en 18 habitaciones de uso individual/);
  assert.match(result[3].body, /Pago del 100 %: 1\.278,00 €, con fecha límite 12\/09\/2027/);
  assert.match(result[4].body, /Antes del 12\/09\/2027/);
  assert.doesNotMatch(result.map(c => c.body).join(' '), /952,65|2\.222,85|release|75 %/i);
  assert.deepEqual(contract.confirmedSummary(old, ctx).map(l => l.label), ['Pago', 'Rooming list definitiva', 'Fecha límite de modificaciones']);
  assert.deepEqual(contract.staleAmounts(saved, old, ctx), ['952,65', '2.222,85']);
  assert.equal(contract.agreedClauses({ ...old, ProformaCustomFields: { confirmationClauses: saved, clausesDecision: 'guardadas' } }, 'confirmation', ctx), null);
  // El estado interno no puede devolver el texto congelado a una reserva con número propio
  for (const status of ['PENDIENTE', 'SEGUIMIENTO', 'PROSPECTO', 'GRUPOS', '']) {
    const group = { ...old, Com_Estado_Interno: status, Estado: 'Confirmada' };
    assert.equal(contract.documentPhase(group), 'confirmation');
    assert.doesNotMatch(contract.agreedClauses(group, contract.documentPhase(group), ctx).map(c => c.body).join(' '), /952,65/, status);
  }
  const hold = { ...old, Com_Estado_Interno: 'TENTATIVA' };
  assert.equal(contract.documentPhase(hold), 'hold');
  assert.equal(contract.agreedClauses(hold, 'hold', ctx)[0].title, 'Alcance del bloqueo');
  const extra = contract.agreedClauses({ ...old, hasCustomClauses: true, clauses: [{ title: 'Validez de la oferta', body: 'x' }, { title: 'Parking', body: 'Incluido.' }] }, 'confirmation', ctx);
  assert.ok(extra.some(c => c.title === 'Parking') && extra.some(c => /Cancelaciones/.test(c.title)) && !extra.some(c => /Validez/.test(c.title)));
});

test('el acuerdo comercial de la agencia manda sobre el criterio general', () => {
  const group = { contractClauseVersion: 1, Entrada: '2027-09-19', Salida: '2027-09-20', PaymentPlan_JSON: JSON.stringify([{ percent: 100, amount: 100, date: '2027-09-12' }]),
    agreementTerms: { agency: 'Olympia', year: 2027, cancellationTiers: [{ days: 3, percent: 50 }], gratuityUnit: 'personas', gratuityEvery: 25, tiers: [] } };
  const result = contract.agreedClauses(group, 'confirmation', { today: '2026-12-23' });
  const cancel = result.find(c => /cancelación/i.test(c.title));
  assert.match(cancel.body, /acuerdo comercial 2027 con Olympia\.\n.*cancelación gratuita[\s\S]*50 %/);
  assert.ok(result.some(c => c.title === 'Gratuidades'));
  assert.doesNotMatch(result.map(c => c.body).join(' '), /no reembolsable|penalización del 100 %|Si el pago restante/);
  assert.doesNotMatch(contract.paymentTerms(group).join(' '), /no reembolsable/);
});

test('la escala antigua no aparece en ningún documento de la ficha con pagos fechados', () => {
  const general = contract.clausesForPhase('confirmation');
  const edited = general.map(c => /Rooming/.test(c.title) ? { ...c, body: 'Rooming a medida.' } : c);
  const touched = general.map(c => /Cancelaciones/.test(c.title) ? { ...c, body: c.body + ' Nota.' } : c);
  const base = { Reserva: '80753', Entrada: '2027-02-26', Salida: '2027-02-28', Com_Vencimiento_Rel: '2026-12-28', operationalTerms: { release: 60, rooming: 7 }, PaymentPlan_JSON: reservation.PaymentPlan_JSON };
  const variants = { general: {}, presupuesto: { hasCustomClauses: true, clauses: [...contract.clausesForPhase('budget').slice(0, 9), { title: 'Cambios', body: 'A medida.' }] },
    propias: { hasCustomClausesConf: true, clauses_conf: edited }, retocada: { hasCustomClausesConf: true, clauses_conf: touched },
    bloqueoGuardado: { hasCustomClausesConf: true, clauses_conf: contract.clausesForPhase('hold') } };
  for (const [name, extra] of Object.entries(variants)) for (const version of [1, undefined])
    for (const status of ['CONFIRMADO', 'TENTATIVA', 'PENDIENTE', 'SEGUIMIENTO', '']) {
      const group = { ...base, ...extra, contractClauseVersion: version, Com_Estado_Interno: status, Estado: 'Confirmada' };
      const phase = contract.documentPhase(group), label = [name, version, status].join('/');
      assert.equal(phase, status === 'TENTATIVA' ? 'hold' : 'confirmation', label);
      const text = contract.agreedClauses(group, phase, context).map(c => c.body).join('\n');
      assert.doesNotMatch(text, /75 %|15 días o más|7 días o menos/, label);
      assert.match(text, /Antes del 19\/02\/2027:[\s\S]*Desde el 19\/02\/2027, inclusive:/, label);
      assert.match(contract.paymentTerms(group, context)[0], phase === 'hold' ? /bloqueo provisional.*no reembolsable desde su recepción/ : /no reembolsable desde el momento de su recepción/, label);
      if (name === 'propias' && phase !== 'hold') assert.match(text, /Rooming a medida\./, label);
      if (phase === 'hold') assert.doesNotMatch(text, /esta confirmación|quedan reservados/, label);
    }
  assert.equal(contract.documentPhase({ contractClauseVersion: 1, Reserva: 'PRES-1', Com_Estado_Interno: 'ENVIADO' }), 'budget');
});

test('bloqueo provisional: plazo y confirmación, sin penalizar mientras no sea firme', () => {
  const group = { contractClauseVersion: 1, Reserva: '1', Com_Estado_Interno: 'TENTATIVA', Entrada: '2027-02-26', Salida: '2027-02-28',
    Com_Vencimiento_Rel: '2027-01-07', operationalTerms: { rooming: 7 }, PaymentPlan_JSON: reservation.PaymentPlan_JSON };
  const clauses = contract.agreedClauses(group, 'hold', context);
  assert.deepEqual(clauses.map(c => c.title), ['Alcance del bloqueo', 'Plazo del bloqueo y release', 'Paso a reserva confirmada', 'Condiciones de pago al confirmar',
    'Cancelación', 'No presentación y salidas anticipadas', 'Rooming list y restauración', 'Cambios e incumplimiento']);
  assert.match(clauses[1].body, /hasta el 07\/01\/2027, inclusive.*sin gastos/);
  assert.match(clauses[4].body, /^Mientras el bloqueo sea provisional[^\n]*no se aplicarán gastos[^\n]*\nUna vez confirmada/);
  assert.match(clauses[5].body, /^Una vez confirmada/);
  assert.equal(contract.confirmedSummary(group, context)[0].label, 'Release de habitaciones');
  assert.ok(!contract.confirmedSummary(group, context).some(l => /modificaciones/.test(l.label)));
  assert.match(contract.agreedClauses({ ...group, Com_Vencimiento_Rel: '', operationalTerms: { noRelease: true } }, 'hold', context)[1].body, /plazo que el hotel comunique/);
  assert.match(contract.agreedClauses({ ...group, PaymentPlan_JSON: '[]' }, 'hold', context)[3].body, /se concretarán en la confirmación/);
});
