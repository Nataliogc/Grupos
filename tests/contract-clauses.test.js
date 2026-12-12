const test = require('node:test');
const assert = require('node:assert/strict');
const { clausesForPhase, phaseForGroup, operationalSummary, resolveReferences, isCredit } =
    require('../js/services/contractClauses.js');

test('offer, provisional hold and confirmation use identical continuing conditions', () => {
    const offer = clausesForPhase('budget');
    const hold = clausesForPhase('hold');
    const confirmation = clausesForPhase('confirmation');
    assert.match(offer[0].title, /oferta/i);
    assert.match(hold[0].title, /bloqueo/i);
    assert.match(confirmation[0].title, /confirmación/i);
    assert.deepEqual(offer.slice(4), confirmation.slice(1));
    assert.deepEqual(hold.slice(1), confirmation.slice(1));
    assert.match(confirmation.find(c => c.title.includes('Cancelaciones')).body, /servicios que se mantienen quedan fuera/);
});

test('recorded state identifies phase and an unconfirmed proposal stays an offer', () => {
    assert.equal(phaseForGroup({ Com_Estado_Interno: 'TENTATIVA', Estado: 'Confirmado' }), 'hold');
    assert.equal(phaseForGroup({ Estado: 'Presupuesto' }), 'budget');
    assert.equal(phaseForGroup({ Estado: 'Confirmado' }), 'confirmation');
});

test('payment references never assume a deposit when there is credit or no plan', () => {
    const clause = '{PLAN_PAGOS} / {DEP_30}';
    assert.match(resolveReferences(clause, { credit: isCredit({ Es_Credito: 'true' }) }), /crédito/);
    assert.match(resolveReferences(clause, {}), /pendientes de acordar/);
    assert.match(resolveReferences(clause, { hasPayments: true }), /Condiciones de pago/);
    assert.doesNotMatch(resolveReferences(clause, {}), /\{|30|70/);
});

test('confirmation respects saved release and date-only operational deadlines', () => {
    const first = operationalSummary({
        Entrada: '04/01/2028', Com_Vencimiento_Rel: '2027-12-01', 'Régimen': 'MP',
        operationalTerms: { release: 30, rooming: 7, menus: 4, allergies: 3 }
    });
    const second = operationalSummary({ Entrada: '2028-01-12', operationalTerms: { rooming: 7 } });
    assert.deepEqual(first.map(term => term.date), ['01/12/2027', '28/12/2027', '31/12/2027', '01/01/2028']);
    assert.deepEqual(second.map(term => term.date), ['05/01/2028']);
    assert.deepEqual(operationalSummary({ Entrada: '2028-01-12' }), []);
    const noMeals = operationalSummary({ Entrada: '2028-01-12', 'Régimen': 'HD', operationalTerms: { rooming: 7, menus: 4, allergies: 3 } });
    assert.deepEqual(noMeals.map(term => term.label), ['Rooming list']);
});
