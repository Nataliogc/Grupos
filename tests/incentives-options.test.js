const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/incentives-core');
const terms = { agency: 'Test', year: 2027, scope: 'guadiana', tariffs: [], tiers: [],
  gratuityUnit: 'personas', gratuityEvery: 20, gratuityRoom: 'individual',
  cancellationTiers: [{ days: 7, percent: 100 }] };

test('Las opciones se limitan al acuerdo y no implican salida anticipada', () => {
  const agreement = {...terms, contractOptions: { noShow: true, vatIncluded: true, nonCommissionable: true, refundUntilPenalty: true }};
  const text = core.agreementText(agreement).join(' ');
  assert.match(text, /IVA.*no son comisionables/);
  assert.match(text, /anticipos se devuelven.*no son reembolsables.*No presentación/s);
  assert.doesNotMatch(text, /Salida anticipada|computan como producción/);
  assert.doesNotMatch(core.agreementText(terms).join(' '), /IVA|comisionables|No presentación|anticipos/);
  const en = core.cancellationText(agreement,'en');
  assert.match(en, /More than 7 days.*7 days or less.*non-refundable.*No-show.*100%/s);
  assert.doesNotMatch(en, /Early departure/);
  assert.doesNotMatch(core.gratuityText(agreement,'en'), /eligible revenue/);
  assert.match(core.gratuityText({...terms, tiers:[{nights:100,rate:1}]},'en'), /eligible revenue/);
});

test('El código PMS complementa la referencia interna', () => {
  assert.ok(core.matchesAgencySearch('Test', 'PMS 21181', '21181'));
  assert.ok(core.matchesAgencySearch('Test', core.agencyNumber('Test'), '21181'));
  assert.ok(!core.matchesAgencySearch('Test', 'PMS 21181', '00042'));
});
