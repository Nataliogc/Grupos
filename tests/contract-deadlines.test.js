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

test('one saved OLY series generates four scoped deadlines and keeps joint mode available', () => {
    const pricing = source.slice(source.indexOf('const calculateTotal ='), source.indexOf('const parsePaymentPlan ='));
    const { getPaymentScopes, buildScopedPaymentPlan, paymentPlanForScope } = vm.runInNewContext(
        pricing + helpers + '\n({ getPaymentScopes, buildScopedPaymentPlan, paymentPlanForScope })',
        {
            toInputDate: value => value,
            formatDate: value => value,
            normalizeGroupData: value => value,
            buildDailyCountsFromSegments: ([stay]) => ({ [stay.in]: { DOBLE: 14, DUI: 2 } }),
            NexusUtils: { getStayDates: group => group.segments.map(stay => stay.in) },
            window: {
                AgencyCommissionService: { roomBase: () => 0, settle: total => ({ total }) },
                GroupTargetsService: { getOfficialBoardPrices: () => ({}) }
            }
        }
    );
    const quote = {
        uid: 'PRES-529322', isMultiSegment: true,
        Entrada: '2027-09-19', roomCounts: { DOBLE: 14, DUI: 2 },
        segments: [
            { id: 'A', rooms: 16, in: '2027-09-19', out: '2027-09-20' },
            { id: 'B', rooms: 16, in: '2027-09-24', out: '2027-09-25' }
        ],
        dailyConfig: {
            '2027-09-19': { prices: { DOBLE: 105.85, DUI: 78.85 } },
            '2027-09-24': { prices: { DOBLE: 117.75, DUI: 90.75 } }
        }
    };
    assert.equal(getPaymentScopes(quote).length, 1);
    quote.seriesPaymentMode = 'independent';
    const scopes = getPaymentScopes(quote);
    assert.deepEqual(Array.from(scopes, scope => scope.total), [1639.60, 1830.00]);
    const newSeries = { ...quote, uid: undefined };
    const agreement = { status: 'active', paymentMethod: 'tarjeta', paymentPlan: [{ percent: 100, days: 7 }] };
    const agreed = getPaymentScopes(newSeries).flatMap(scope => paymentPlanForScope(newSeries, scope, agreement));
    assert.deepEqual(Array.from(agreed, row => [row.stayId, row.percent, row.date, row.amount]), [
      ['A', 100, '2027-09-12', '1639.60'], ['B', 100, '2027-09-17', '1830.00']
    ]);
    const joint = { ...newSeries, Entrada: '', seriesPaymentMode: 'joint' };
    const jointPlan = paymentPlanForScope(joint, getPaymentScopes(joint)[0], agreement);
    assert.deepEqual(Array.from(jointPlan, row => [row.percent, row.date]), [[100, '2027-09-12']]);
    const plan = Array.from(scopes.flatMap(scope => buildScopedPaymentPlan(scope)));
    assert.equal(new Set(plan.map(row => row.id)).size, 4);
    quote.PaymentPlan_JSON = JSON.stringify(plan);
    assert.deepEqual(Array.from(scopes.flatMap(scope => paymentPlanForScope(quote, scope)),
        row => [row.stayId, row.amount, row.date]), [
        ['A', '491.88', '2027-07-21'], ['A', '1147.72', '2027-09-12'],
        ['B', '549.00', '2027-07-26'], ['B', '1281.00', '2027-09-17']
    ]);
});

test("confirming OLY creates one PMS reservation for each stay and transfers its own payment plan", async t => {
    const { confirmBudget } = require("../js/services/splitSeriesReservation.js");
    const groups = {};
    const db = {
        collection: () => ({
            doc: id => ({
                get: async () => ({ exists: Boolean(groups[id]), data: () => groups[id] }),
                write: data => { groups[id] = { ...groups[id], ...data }; }
            })
        }),
        runTransaction: async callback => {
            const writes = [];
            const write = (ref, data) => writes.push(() => ref.write(data));
            await callback({ get: ref => ref.get(), set: write, update: write });
            writes.forEach(commit => commit());
        }
    };
    const parentId = "PRES-529322";
    const agreementTerms = { cancellationTiers: [{ days: 7, percent: 100, fullStayCharges: true }],
      gratuityRoom: 'individual', gratuityEvery: 20, gratuityUnit: 'personas', gratuityMax: 0 };
    groups[parentId] = {
      agreementTerms,
      Reserva: parentId, "Importe(*)": "3469.60", isMultiSegment: true,
      seriesPaymentMode: "independent",
      seriesContractTotals: { first: 1639.60, second: 1830.00 },
      seriesOperationalTerms: { first: { release: 30 }, second: { release: 30 } },
      dailyConfig: {
        "2027-09-19": { prices: { DOBLE: 105.85, DUI: 78.85 } },
        "2027-09-24": { prices: { DOBLE: 117.75, DUI: 90.75 } }
      },
      segments: [
        { id: "A", contractKey: "first", in: "2027-09-19", out: "2027-09-20", rooms: 16 },
        { id: "B", contractKey: "second", in: "2027-09-24", out: "2027-09-25", rooms: 16 }
      ],
      PaymentPlan_JSON: JSON.stringify([
        { id: "A-1", stayId: "first", amount: "491.88", date: "2027-07-21" },
        { id: "A-2", stayId: "first", amount: "1147.72", date: "2027-09-12" },
        { id: "B-1", stayId: "second", amount: "549.00", date: "2027-07-26" },
        { id: "B-2", stayId: "second", amount: "1281.00", date: "2027-09-17" }
      ])
    };
    const ids = ["PMS-OLY-1", "PMS-OLY-2"];
    global.window = { prompt: () => ids.shift(), confirm: () => true };
    t.after(() => { delete global.window; });
    const result = await confirmBudget({ budgetId: parentId, requestedStatus: "CONFIRMADO", db });
    const first = groups["PMS-OLY-1"];
    const second = groups["PMS-OLY-2"];
    assert.deepEqual(first.agreementTerms, agreementTerms);
    assert.deepEqual(second.agreementTerms, agreementTerms);
    assert.equal(result.childIds.join(","), "PMS-OLY-1,PMS-OLY-2");
    assert.equal(JSON.parse(first.PaymentPlan_JSON).map(row => row.id).join(","), "A-1,A-2");
    assert.equal(JSON.parse(second.PaymentPlan_JSON).map(row => row.id).join(","), "B-1,B-2");
    assert.equal(first.Com_Vencimiento_Rel, "2027-08-20");
    assert.equal(second.Com_Vencimiento_Rel, "2027-08-25");
    assert.equal(groups[parentId].childReservationIds.length, 2);
});

test('Alta desde el acuerdo: primer segmento visible y plazos propios sin pisar pagos manuales', () => {
    const { newStaySegment, defaultOperationalTerms, coherentTerms, linkTermsToPlan } = vm.runInNewContext(
      helpers + '\n({ newStaySegment, defaultOperationalTerms, coherentTerms, linkTermsToPlan })',
      { crypto: require('node:crypto'), toInputDate: value => value }
    );
    const first = newStaySegment();
    assert.deepEqual([first.id, first.travelerGroupId, first.in, first.out], ['A', 'G1', '', '']);
    assert.notEqual(newStaySegment([first]).contractKey, first.contractKey);
    assert.match(source, /isMultiSegment: true, segments: \[newStaySegment\(\)\]/);
    const agreement = { status: 'active', releaseDays: 12, roomingDays: 0, paymentPlan: [{ percent: 100, days: 7 }] };
    const group = { Entrada: '2027-03-20' };
    const plan = paymentPlanForForm(group, 600, agreement);
    const terms = coherentTerms(linkTermsToPlan(defaultOperationalTerms(agreement), plan));
    assert.deepEqual([terms.release, terms.rooming, terms.deposit, terms.balance], [12, 0, 7, 7]);
    assert.deepEqual([plan.length, plan[0].date, plan[0].amount], [1, '2027-03-13', '600.00']);
    assert.equal(paymentPlanForForm({ ...group, PaymentPlan_JSON: '[]' }, 600, agreement).length, 0);
    assert.equal(paymentPlanForForm({ ...group, uid: 'old' }, 600, agreement).length, 0);
    assert.equal(paymentPlanForForm(group, 600, { paymentMethod: 'credito' }).length, 0);
});
