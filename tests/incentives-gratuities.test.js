const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/incentives-core');
const terms = { gratuityEvery: 20, gratuityUnit: 'personas', gratuityRoom: 'individual', gratuityMax: 0 };

test('Habitación individual por cada 20 personas, sin máximo', () => {
  assert.match(core.gratuityText(terms), /habitación individual gratuita por cada 20 personas de pago y noche/);
  assert.match(core.gratuityText(terms, 'en'), /single room is complimentary for every 20 paying guests per night/);
  for (const lang of ['es', 'en']) assert.doesNotMatch(core.gratuityText(terms, lang), /maximum|máximo/i);
});
test('Una plaza en habitación doble respeta el máximo explícito', () => {
  const other = { ...terms, gratuityRoom: 'doble', gratuityMax: 1 };
  assert.match(core.gratuityText(other), /plaza gratuita en habitación doble.*Máximo por grupo: 1 plaza gratuita/);
  assert.match(core.gratuityText(other, 'en'), /double room.*Maximum per group: 1/);
});
