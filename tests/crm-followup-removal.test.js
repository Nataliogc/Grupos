const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const admin = read('Admin.jsx');
const gestion = read('GestionGrupos.jsx');
const presupuestos = read('Presupuestos.jsx');

function crmAlerts(fields) {
  const start = admin.indexOf('      const buildGroupAlerts =');
  const end = admin.indexOf('      // Cálculo de contadores para las pestañas de hotel', start);
  const ctx = {
    parseDate: v => (v ? new Date(v + 'T00:00:00') : null),
    formatDate: d => d.toISOString().slice(0, 10),
    fmt: String,
    isDashboardBudget: g => /^PRES-/.test(g.Reserva || ''),
    isCreditoGroup: () => false,
    getGroupFinancialInfo: () => ({ total: 0, paid: 0, pending: 0 }),
    getPaymentNotice: () => null
  };
  vm.runInNewContext(admin.slice(start, end).replace('const buildGroupAlerts =', 'this.build ='), ctx);
  const g = { Reserva: '81407', Com_Estado_Interno: 'CONFIRMADO', Estado: 'Confirmado', Entrada: '2027-01-01', Salida: '2027-01-02', ...fields };
  return Array.from(ctx.build(g, new Date(2026, 11, 23))).filter(a => a.categoryKey === 'crm');
}

// Ejecuta el inicio real de updateGroupMetadata y devuelve los campos que se guardarían.
function savedUpdates(...args) {
  const start = gestion.indexOf('        let updates =\n          typeof fieldOrUpdates');
  const end = gestion.indexOf('        const normTargetId = normalizeId(resId);', start);
  assert.ok(start > 0 && end > start);
  const ctx = { fieldOrUpdates: args[0], valueIfSingle: args[1] ?? null };
  vm.runInNewContext(gestion.slice(start, end) + '\nthis.out = JSON.stringify(updates);', ctx);
  return JSON.parse(ctx.out);
}

test('un seguimiento quitado no reaparece desde Contacto_Fecha', () => {
  assert.equal(crmAlerts({ Com_Seguimiento: '', Contacto_Fecha: '2026-11-10' }).length, 0);
});

test('se conservan los avisos con fecha vigente, incluidos los que solo tienen Contacto_Fecha', () => {
  assert.equal(crmAlerts({ Com_Seguimiento: '2026-11-10' }).length, 1);
  assert.equal(crmAlerts({ Contacto_Fecha: '2026-11-10' }).length, 1);
  assert.equal(crmAlerts({ Com_Seguimiento: null, Contacto_Fecha: '2026-11-10' }).length, 1);
  assert.equal(crmAlerts({}).length, 0);
});

test('la ficha quita y cambia la fecha en los dos campos', () => {
  assert.deepEqual(savedUpdates('Com_Seguimiento', ''), { Com_Seguimiento: '', Contacto_Fecha: '' });
  assert.deepEqual(savedUpdates('Com_Seguimiento', '2027-01-05'), { Com_Seguimiento: '2027-01-05', Contacto_Fecha: '2027-01-05' });
  assert.deepEqual(savedUpdates('Com_Notas', 'x'), { Com_Notas: 'x' });
  assert.equal(crmAlerts({ Contacto_Fecha: '2026-11-10', ...savedUpdates('Com_Seguimiento', '') }).length, 0);
});

test('ninguna pantalla recurre a Contacto_Fecha cuando el seguimiento se ha vaciado', () => {
  for (const s of [admin, gestion, presupuestos]) assert.doesNotMatch(s, /Com_Seguimiento\s*\|\|\s*\w+\.Contacto_Fecha/);
});
