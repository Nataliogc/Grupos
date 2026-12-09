const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/Presupuestos.jsx'), 'utf8');
const helpers = source.slice(source.indexOf('const parsePaymentPlan ='), source.indexOf('const normalizePaymentPlan ='));
const { buildPaymentPlan, resolvePaymentDates, paymentPlanForForm, getPaymentLimitDate } = vm.runInNewContext(
    helpers + '\n({ buildPaymentPlan, resolvePaymentDates, paymentPlanForForm, getPaymentLimitDate })',
    { toInputDate: value => value }
);

test('reference amounts and deadlines for the two OLY stays', () => {
    const first = { Entrada: '2027-09-19' };
    const second = { Entrada: '2027-09-24' };
    const lines = (stay, total) => Array.from(buildPaymentPlan(30, total, stay), row => [row.amount, row.date]);
    assert.deepEqual(lines(first, 1639.60), [['491.88', '2027-07-21'], ['1147.72', '2027-09-12']]);
    assert.deepEqual(lines(second, 1830), [['549.00', '2027-07-26'], ['1281.00', '2027-09-17']]);
    assert.equal(getPaymentLimitDate(first, 30), '2027-08-20');
    assert.equal(getPaymentLimitDate(second, 30), '2027-08-25');
});

test('date recalculation crosses years and preserves manual and legacy dates', () => {
    const stay = { Entrada: '2027-01-03' };
    const [deposit, balance] = buildPaymentPlan(30, 101.01, stay);
    const plan = [
        { ...deposit, releaseDays: 12 },
        { ...balance, dateMode: 'manual', date: '2026-12-28' },
        { date: '2026-12-01', releaseDays: 7 }
    ];
    const saved = JSON.stringify(plan);
    const dates = resolvePaymentDates(saved, { Entrada: '2027-01-05' });
    assert.deepEqual(Array.from(dates, row => row.date), ['2026-12-24', '2026-12-28', '2026-12-01']);
    assert.equal(deposit.amount, '30.30');
    assert.equal(balance.amount, '70.71');
});

test('default plan initializes only for a new non-credit record', () => {
    assert.equal(paymentPlanForForm({ Entrada: '2027-01-03' }, 100).length, 2);
    assert.equal(paymentPlanForForm({ uid: 'PRES-1' }, 100).length, 0);
    assert.equal(paymentPlanForForm({ Es_Credito: true }, 100).length, 0);
});
