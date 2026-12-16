const test = require('node:test');
const assert = require('node:assert/strict');
const {agencyNumber, matchesAgencySearch} = require('../js/incentives-core');

test('La referencia de agencia es estable ante cambios de formato', () => {
  assert.equal(agencyNumber('Beijing Universe Flying Season'), '3448175728');
  assert.equal(agencyNumber('  VIAJES   Ávila '), agencyNumber('Viajes Avila'));
});

test('El filtro admite nombre, ID completo y fragmentos del número', () => {
  const name = 'Viajes Ávila';
  const id = agencyNumber(name);
  for (const query of ['', 'AVILA', id, 'ID agencia ' + id, 'Agency ID ' + id, id.slice(-5)]) {
    assert.ok(matchesAgencySearch(name, query));
  }
  assert.equal(matchesAgencySearch(name, 'otra agencia'), false);
  assert.equal(matchesAgencySearch(name, agencyNumber('Otra agencia')), false);
});
