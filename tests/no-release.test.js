const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const api = require('../js/services/contractClauses.js');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const source = read('src/Presupuestos.jsx');
const helpers = source.slice(source.indexOf('const parsePaymentPlan ='), source.indexOf('const normalizePaymentPlan ='));
const { coherentTerms, releaseNotPast, linkTermsToPlan } = vm.runInNewContext(
  helpers + '\n({ coherentTerms, releaseNotPast, linkTermsToPlan })', { toInputDate: v => v });

test('sin release: no vuelve al plazo del depósito', () => {
  const terms = releaseNotPast(coherentTerms(linkTermsToPlan({ release: null, noRelease: true, rooming: 7 },
    [{ releaseDays: 60 }, { releaseDays: 7 }])), { Entrada: '2099-02-26' });
  assert.equal(terms.release, null);
  assert.equal(terms.deposit, 60);
  assert.equal(terms.rooming, 7);
});

test('los demás grupos conservan la regla release >= depósito', () => {
  assert.equal(coherentTerms({ release: 30, deposit: 60 }).release, 60);
  assert.equal(coherentTerms({ release: 60, deposit: 30 }).release, 60);
});

test('hasNoRelease distingue pagos conjuntos y estancias independientes', () => {
  assert.equal(api.hasNoRelease({}), false);
  assert.equal(api.hasNoRelease({ operationalTerms: { noRelease: true } }), true);
  const stays = (a, b) => ({ seriesPaymentMode: 'independent', operationalTerms: { noRelease: true },
    seriesOperationalTerms: { A: { noRelease: a }, B: { noRelease: b } } });
  assert.equal(api.hasNoRelease(stays(true, false)), false);
  assert.equal(api.hasNoRelease(stays(true, true)), true);
});

test('el resumen operativo omite solo el release', () => {
  const group = { Entrada: '2027-02-26', Com_Vencimiento_Rel: '2026-12-28', operationalTerms: { release: 60, rooming: 7 } };
  assert.deepEqual(api.operationalSummary(group).map(l => l.label), ['Release de habitaciones', 'Rooming list']);
  group.operationalTerms.noRelease = true;
  assert.deepEqual(api.operationalSummary(group).map(l => l.label), ['Rooming list']);
});

test('ninguna cláusula estándar menciona el release y se conservan las penalizaciones', () => {
  const legacy = ['BUDGET_DEFAULT_CLAUSES', 'CONF_DEFAULT_CLAUSES'].flatMap(name =>
    JSON.parse(source.match(new RegExp('const ' + name + ' = (\\[.*\\]);'))[1]));
  const all = [...legacy, ...['budget', 'hold', 'confirmation'].flatMap(p => api.clausesForPhase(p))];
  for (const clause of all) {
    const out = api.textWithoutRelease(clause.title) + ' ' + api.textWithoutRelease(clause.body);
    assert.doesNotMatch(out, /release|liberad|se liberan/i);
    if (!/release|liber/i.test(clause.title + clause.body)) assert.equal(out, clause.title + ' ' + clause.body);
  }
  const cancel = api.textWithoutRelease(legacy.find(c => /^Cancelaciones/.test(c.title)).body);
  assert.match(cancel, /penalizaciones: - \*\*Hasta 15 días antes de la llegada:\*\* pérdida/);
  assert.match(cancel, /75 %/);
  assert.match(cancel, /100 %/);
});
