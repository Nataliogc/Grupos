const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global.window || {};
require('../js/utils.js');
const U = window.NexusUtils;

test('Regla de 2 noches: avisa de 1 noche en viernes o sábado', () => {
    assert.equal(U.findWeekendMinStayViolations({ Entrada: '2027-02-05', Salida: '2027-02-06' }).length, 1); // viernes
    assert.equal(U.findWeekendMinStayViolations({ Entrada: '2027-02-06', Salida: '2027-02-07' }).length, 1); // sábado
    assert.equal(U.findWeekendMinStayViolations({ Entrada: '2027-02-05', Salida: '2027-02-07' }).length, 0); // vie-dom
    assert.equal(U.findWeekendMinStayViolations({ Entrada: '2027-02-03', Salida: '2027-02-04' }).length, 0); // miércoles
});

test('Regla de 2 noches en series: solo marca la salida que incumple', () => {
    const issues = U.findWeekendMinStayViolations({ DateRanges_JSON: [
        { in: '2027-02-05', out: '2027-02-07' },
        { in: '2027-02-20', out: '2027-02-21' }
    ] });
    assert.deepEqual(issues.map(i => i.in), ['2027-02-20']);
});
