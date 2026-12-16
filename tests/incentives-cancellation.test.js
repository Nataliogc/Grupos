const test = require('node:test');
const assert = require('node:assert/strict');
const { cancellationText } = require('../js/incentives-core');

test('El día 7 tiene gastos y el día 8 es gratuito en ambos idiomas', () => {
  const agreement = { cancellationTiers: [{ days: 7, percent: 100 }] };
  assert.match(cancellationText(agreement), /más de 7 días.*gratuita.*7 días o menos.*100 %.*servicios cancelados.*totales como parciales.*por escrito/s);
  assert.match(cancellationText(agreement, 'en'), /More than 7 days.*free cancellation.*7 days or less.*100%.*cancelled services.*full or partial.*in writing/s);
});

test('Los tramos no se solapan y se diferencia el día de llegada', () => {
  const agreement = { cancellationTiers: [{ days: 0, percent: 100 }, { days: 7, percent: 25 }, { days: 1, percent: 50 }] };
  assert.match(cancellationText(agreement), /Entre 2 y 7 días.*25 %.*Con 1 día de antelación.*50 %.*El día de llegada.*100 %/s);
  assert.match(cancellationText(agreement, 'en'), /2 to 7 days.*25%.*1 day before arrival.*50%.*On the day of arrival.*100%/s);
  assert.equal(agreement.cancellationTiers[0].days, 0);
  assert.equal(cancellationText({}), '');
});

test('No presentación y salida anticipada solo cuando se pactan', () => {
  const agreement = { cancellationTiers: [{ days: 7, percent: 100 }] };
  assert.doesNotMatch(cancellationText(agreement), /No presentación|Salida anticipada/);
  agreement.cancellationTiers[0].fullStayCharges = true;
  assert.match(cancellationText(agreement), /No presentación.*100 % de la estancia.*Salida anticipada.*100 % de las noches pendientes/s);
  assert.match(cancellationText(agreement, 'en'), /No-show.*100% of the booked stay.*Early departure.*100% of the remaining nights/s);
});

test('Cada condición lleva una viñeta en español e inglés', () => {
  const agreement = { cancellationTiers: [{ days: 7, percent: 100, fullStayCharges: true }] };
  for (const lang of ['es', 'en']) {
    const lines = cancellationText(agreement, lang).split('\n');
    assert.equal(lines.length, 5);
    for (const line of lines) assert.match(line, /^• /);
  }
});

test('Las restricciones de estancia y fechas excluidas se incluyen solo si se han pactado', () => {
  const core = require('../js/incentives-core');
  const a = { agency: 'Test', year: 2027, scope: 'guadiana', tariffs: [], tiers: [],
    weekendMinimum: 'night', excludeSpecialDates: true, cancellationTiers: [{days:7,percent:100}] };
  assert.deepEqual(core.stayClauses({}), []);
  for (const tiers of [[], [{ nights: 50, rate: 1 }]]) {
    const text = core.agreementText({...a, tiers, cutoff:'2027-12-31'}).join(' ');
    assert.match(text, /noche del viernes o del sábado.*dos noches/);
    assert.match(text, /festivos, puentes.*eventos especiales en Ciudad Real/);
    assert.doesNotMatch(text, /[89] días/);
  }
  const en = core.stayClauses(a, 'en');
  assert.match(en[0].body, /two nights.*Friday or Saturday night/);
  assert.match(en[1].body, /public holidays.*long holiday weekends.*special events in Ciudad Real/);
});
