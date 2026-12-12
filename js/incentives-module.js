(function () {
  'use strict';
  const core = window.NexusIncentives;
  const get = id => document.getElementById(id);
  const list = get('agreements');
  const detail = get('detail');
  const notice = message => { get('notice').textContent = message; };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const button = 'rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-100 disabled:opacity-50';
  const field = 'w-full rounded-lg border border-slate-300 p-2';
  const scopes = { ...core.hotels, ambos: 'Ambos hoteles' };
  const editable = ['admin', 'direction', 'commercial'];
  const closers = ['admin', 'direction', 'administration'];
  const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
  let member;
  let scopesAllowed = [];
  let agreements = [];
  let current = null;
  let groups = null;
  let groupsError = false;
  let tab = 'Condiciones';
  let busy = false;

  function collection(scope) {
    return window.db.collection('incentive_scopes').doc(scope).collection('agreements');
  }

  async function load() {
    const snapshots = await Promise.all(scopesAllowed.map(scope => collection(scope).get({ source: 'server' })));
    agreements = snapshots.flatMap(snapshot => snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })))
      .sort((a, b) => b.year - a.year || a.agency.localeCompare(b.agency, 'es'));
    renderList();
  }

  function table(headers, rows) {
    if (!rows.length) return '<p class="p-4 text-slate-600">No hay registros.</p>';
    return '<div class="overflow-x-auto"><table class="w-full text-left text-sm"><thead class="bg-slate-100"><tr>' +
      headers.map(label => '<th scope="col" class="whitespace-nowrap p-3">' + label + '</th>').join('') +
      '</tr></thead><tbody class="divide-y">' + rows.map(row => '<tr>' +
        row.map(value => '<td class="whitespace-nowrap p-3">' + value + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  function nextTranche(totals) {
    return totals.remaining === null ? 'Tramo máximo' : 'Faltan ' + escape(totals.remaining) + ' noches para el ' + escape(totals.nextRate) + ' %';
  }

  function renderList() {
    const years = [...new Set(agreements.map(a => a.year))];
    const previousYear = list.querySelector('select')?.value || '';
    list.innerHTML = '<div class="flex flex-wrap gap-3 p-4"><label>Ejercicio <select class="' + button +
      '"><option value="">Todos</option>' + years.map(year => '<option>' + year + '</option>').join('') +
      '</select></label><label>Agencia <input class="' + button + '" type="search"></label>' +
      '<label>Hotel <select id="scope-filter" class="' + button + '"><option value="">Todos</option>' +
      scopesAllowed.map(key => '<option value="' + key + '">' + scopes[key] + '</option>').join('') +
      '</select></label><label>Estado <select id="status-filter" class="' + button +
      '"><option value="">Todos</option>' + Object.entries(core.states).map(([key, label]) =>
        '<option value="' + key + '">' + label + '</option>').join('') + '</select></label></div><div id="results"></div>';
    const yearFilter = list.querySelector('select');
    const scopeFilter = get('scope-filter');
    const statusFilter = get('status-filter');
    const agencyFilter = list.querySelector('input');
    if (years.includes(Number(previousYear))) yearFilter.value = previousYear;
    const show = () => {
      const shown = agreements.filter(a => (!yearFilter.value || a.year === Number(yearFilter.value)) &&
        a.agency.toLowerCase().includes(agencyFilter.value.trim().toLowerCase()) &&
        (!scopeFilter.value || a.scope === scopeFilter.value) &&
        (!statusFilter.value || a.status === statusFilter.value));
      get('results').innerHTML = table(['Agencia', 'Ejercicio', 'Hotel', 'Estado', 'Noches elegibles', 'Tramo', 'Próximo tramo', 'Rápel'],
        shown.map((a, index) => {
          const totals = a.closure?.totals || core.summarize(a);
          return ['<button class="font-semibold text-emerald-800 underline" data-open="' + index + '">' + escape(a.agency) + '</button>',
            escape(a.year), escape(scopes[a.scope]), escape(core.states[a.status]), escape(totals.nights), escape(totals.rate) + ' %', nextTranche(totals),
            core.formatMoney(totals.incentive)];
        }));
      list.querySelectorAll('[data-open]').forEach(node => {
        node.onclick = () => { current = shown[Number(node.dataset.open)]; tab = 'Seguimiento'; renderDetail(); };
      });
    };
    yearFilter.onchange = scopeFilter.onchange = statusFilter.onchange = show;
    agencyFilter.oninput = show;
    show();
  }

  function conditions(a) {
    const formField = (label, name, value, attrs = '') =>
      '<label class="block">' + label + '<input class="' + field + '" name="' + name + '" value="' +
      escape(value) + '" ' + attrs + ' required></label>';
    const select = (label, name, options, value) =>
      '<label class="block">' + label + '<select class="' + field + '" name="' + name + '">' +
      Object.entries(options).map(([key, text]) => '<option value="' + key + '"' +
        (key === value ? ' selected' : '') + '>' + text + '</option>').join('') + '</select></label>';
    const canEdit = a.status === 'draft' && editable.includes(member.roleKey);
    return '<form id="conditions"><fieldset class="space-y-4" ' + (canEdit ? '' : 'disabled') + '>' +
      '<div class="grid gap-3 sm:grid-cols-2">' +
      formField('Agencia', 'agency', a.agency, 'maxlength="120"') +
      formField('Ejercicio', 'year', a.year, 'type="number" min="2027" max="2099"') +
      select('Hotel', 'scope', a.id ? { [a.scope]: scopes[a.scope] } : Object.fromEntries(scopesAllowed.map(key => [key, scopes[key]])), a.scope) +
      select('Base de la producción', 'base', { iva: 'Con IVA', neta: 'Sin IVA' }, a.base) +
      select('Liquidación', 'method', { saldo: 'Saldo comercial', abono: 'Abono' }, a.method) +
      formField('Fecha límite de cobro', 'cutoff', a.cutoff, 'type="date"') + '</div>' +
      '<label class="block">Tarifas admitidas (código del CSV | descripción y precio, una por línea)<textarea class="' +
      field + '" name="tariffs" rows="3" maxlength="2000" required>' +
      escape(a.tariffs.map(t => t.code + ' | ' + t.label).join('\n')) + '</textarea></label>' +
      '<label class="block">Tramos (noches | porcentaje, uno por línea)<textarea class="' +
      field + '" name="tiers" rows="4" maxlength="300" required>' +
      escape(a.tiers.map(t => t.nights + ' | ' + t.rate).join('\n')) + '</textarea></label>' +
      '<p class="text-sm text-slate-600">El porcentaje alcanzado se aplica a toda la producción elegible.</p>' +
      (canEdit ? '<button class="' + button + '">Guardar borrador</button>' : '') + '</fieldset></form>' +
      (a.id && a.status === 'draft' && ['admin', 'direction'].includes(member.roleKey)
        ? '<button id="activate" class="' + button + ' mt-3">Aprobar y activar acuerdo</button>' : '');
  }

  function nexusReservations(a) {
    if (groupsError) return '<p>No se han podido consultar las reservas de Nexus.</p>';
    if (!groups) return '<p>Cargando presupuestos y reservas de Nexus…</p>';
    const links = core.linkedGroups(a, agreements, groups, window.NexusBudgetStatus.isBudgetRecord);
    return '<p class="mb-3 text-sm text-slate-600">Coincidencias por agencia, hotel y fechas de estancia. ' +
      'El rápel se calcula con el alojamiento elegible conciliado en Producción.</p>' +
      table(['Localizador', 'Grupo', 'Entrada', 'Salida', 'Estado'], links.map(({ group, confirmed, ambiguous }) => {
        const id = group.Reserva || group.uid;
        const href = (confirmed ? 'Gestion-de-Grupos.html?reserva=' : 'Presupuestos.html?id=') + encodeURIComponent(id);
        const status = confirmed ? 'Confirmada' : 'Presupuesto';
        return ['<a class="font-semibold text-emerald-800 underline" href="' + href + '">' + escape(id) + '</a>',
          escape(group.Grupo || group.Nombre_Grupo || ''), escape(group.Entrada), escape(group.Salida),
          status + (ambiguous ? ' · Coincide con otro acuerdo activo' : '')];
      }));
  }

  function production(a) {
    const importer = a.status === 'active' && editable.includes(member.roleKey) ?
      '<form id="import" class="mb-4 space-y-3"><p class="text-sm">Importa las líneas conciliadas con Administración. Marca como cobrado solo el alojamiento facturado, consumido y cobrado hasta la fecha límite. Divide las estancias entre ejercicios y excluye extras, gratuidades, cancelaciones y no presentados.</p>' +
      '<p class="text-sm">Usa la base del acuerdo (' + (a.base === 'iva' ? 'con IVA' : 'sin IVA') +
      '). Estados admitidos: reservado, pendiente, cobrado y excluido. Para las líneas aún sin factura, usa un identificador provisional estable y actualiza la misma clave al conciliar.</p>' +
      '<button type="button" id="template" class="' + button + '">Descargar plantilla CSV</button> ' +
      '<input aria-label="Archivo de producción" type="file" name="file" accept=".csv,text/csv" required> ' +
      '<button class="' + button + '">Importar producción</button></form>' : '';
    return importer + table(['Hotel', 'Factura', 'Línea', 'Estancia', 'Tarifa', 'Noches', 'Importe', 'Cómputo'],
      a.rows.map(row => [escape(scopes[row.hotel]), escape(row.factura), escape(row.linea), escape(row.estancia),
        escape(row.codigo_tarifa), escape(row.noches), core.formatMoney(row.cents), escape(core.classify(row, a))]));
  }

  function summary(a) {
    const t = a.closure?.totals || core.summarize(a);
    return table(['Reservadas', 'Pendientes de cobro', 'Elegibles', 'Producción elegible', 'Tramo', 'Próximo tramo', 'Rápel'],
      [[escape(t.reserved), escape(t.pending), escape(t.nights), core.formatMoney(t.cents), escape(t.rate) + ' %', nextTranche(t), core.formatMoney(t.incentive)]]) +
      '<h3 class="mb-2 mt-5 font-semibold">Producción elegible por hotel</h3>' +
      table(['Hotel', 'Noches', 'Importe'], Object.entries(t.byHotel).map(([hotel, v]) =>
        [escape(scopes[hotel]), escape(v.nights), core.formatMoney(v.cents)]));
  }

  function settlement(a) {
    const canClose = closers.includes(member.roleKey);
    if (!a.closure) return summary(a) +
      (canClose && a.status === 'active' ? '<p class="my-3 text-sm">El cierre está disponible después del ' +
        escape(a.cutoff) + '. Confirma antes que la producción esté conciliada y que la agencia esté al corriente de pago.</p>' +
        '<button id="close" class="' + button + '"' + (today() > a.cutoff ? '' : ' disabled') + '>Validar y cerrar ejercicio</button>' : '');
    const movements = a.movements || [];
    const remaining = a.remainingCents;
    return '<p class="mb-4">Importe aprobado <strong>' + core.formatMoney(a.closure.totals.incentive) +
      '</strong> · Pendiente <strong>' + core.formatMoney(remaining) + '</strong> · ' +
      (a.method === 'saldo' ? 'Saldo comercial' : 'Abono') + ' · Cierre ' + escape(a.closure.date) + '</p>' +
      table(['Fecha', 'Referencia', 'Importe'], movements.map(m => [escape(m.date), escape(m.reference), core.formatMoney(m.cents)])) +
      (canClose && remaining > 0 ? '<form id="movement" class="mt-4 flex flex-wrap items-end gap-3">' +
        '<label>Referencia del abono o reserva<input class="' + field + '" name="reference" maxlength="120" required></label>' +
        '<label>Importe (€)<input class="' + field + '" name="amount" type="number" min="0.01" max="' +
        remaining / 100 + '" step="0.01" required></label><button class="' + button + '">Registrar aplicación</button></form>' : '');
  }

  function renderDetail() {
    if (!current) return;
    const a = current;
    const tabs = { Condiciones: conditions, 'Reservas Nexus': nexusReservations, Producción: production, Seguimiento: summary, Liquidación: settlement };
    detail.hidden = false;
    detail.innerHTML = '<h2 class="mb-3 text-xl font-bold">' + escape(a.agency || 'Nuevo acuerdo') + '</h2>' +
      (a.id ? '<div class="mb-4 flex flex-wrap gap-2">' + Object.keys(tabs).map(label =>
        '<button data-tab="' + label + '" aria-pressed="' + (tab === label) + '" class="' + button +
        (tab === label ? ' bg-emerald-50' : '') + '">' + label + '</button>').join('') + '</div>' : '') + tabs[tab](a);
    detail.querySelectorAll('[data-tab]').forEach(node => {
      node.onclick = () => { tab = node.dataset.tab; renderDetail(); };
    });
    bindActions(a);
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    try {
      await action();
      await load();
      renderDetail();
      notice('Cambios guardados.');
    } catch (error) {
      console.error(error);
      notice(error.code === 'permission-denied'
        ? 'Firestore ha rechazado la operación. Comprueba los permisos de tu perfil para este acuerdo.'
        : error.message || 'No se pudo completar la operación.');
    } finally { busy = false; }
  }

  async function update(a, expected, changes) {
    const ref = collection(a.scope).doc(a.id);
    current = await window.db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const existing = snap.data();
      if (!existing || existing.status !== expected) throw new Error('El estado del acuerdo ha cambiado. Recarga la ficha.');
      const patch = changes(existing);
      tx.update(ref, { ...patch, updatedBy: member.uid });
      return { ...existing, ...patch, id: ref.id };
    });
  }

  function pairs(value) {
    return String(value).trim().split(/\r?\n/).map(line => line.split('|').map(part => part.trim()));
  }

  function readConditions(form) {
    const data = Object.fromEntries(new FormData(form));
    const year = Number(data.year);
    const tariffs = pairs(data.tariffs).map(([code, label, extra]) => {
      if (!code || !label || extra !== undefined || code.length > 80) throw new Error('Revisa los códigos y las descripciones de tarifa.');
      return { code, label };
    });
    const tiers = pairs(data.tiers).map(([nights, rate, extra]) => {
      if (!/^\d{1,5}$/.test(nights) || !/^\d{1,2}(\.\d{1,2})?$/.test(rate) || extra !== undefined ||
          Number(nights) < 1 || Number(rate) <= 0) throw new Error('Introduce noches enteras y porcentajes entre 0 y 100.');
      return { nights: Number(nights), rate: Number(rate) };
    }).sort((a, b) => a.nights - b.nights);
    if (new Set(tariffs.map(t => t.code)).size !== tariffs.length ||
        tiers.some((tier, i) => i && (tier.nights === tiers[i - 1].nights || tier.rate <= tiers[i - 1].rate))) {
      throw new Error('Los códigos y umbrales deben ser únicos y los porcentajes deben aumentar.');
    }
    if (!data.agency.trim() || data.cutoff < year + '-12-31') throw new Error('Indica la agencia y una fecha límite igual o posterior al cierre del ejercicio.');
    return { agency: data.agency.trim(), year, scope: data.scope, base: data.base, method: data.method,
      cutoff: data.cutoff, tariffs, tiers };
  }

  function bindActions(a) {
    const form = get('conditions');
    if (form) form.onsubmit = event => {
      event.preventDefault();
      run(async () => {
        const fields = readConditions(form);
        if (a.id) return update(a, 'draft', () => fields);
        const agreement = { ...fields, rows: [], status: 'draft', updatedBy: member.uid };
        const ref = await collection(fields.scope).add(agreement);
        current = { ...agreement, id: ref.id };
      });
    };
    if (get('activate')) get('activate').onclick = () => {
      if (confirm('¿Confirmas la aprobación de las condiciones guardadas?')) run(() => update(a, 'draft', existing => {
        if (JSON.stringify(readConditions(form)) !== JSON.stringify({
          agency: existing.agency, year: existing.year, scope: existing.scope, base: existing.base,
          method: existing.method, cutoff: existing.cutoff,
          tariffs: existing.tariffs.map(t => ({ code: t.code, label: t.label })),
          tiers: existing.tiers.map(t => ({ nights: t.nights, rate: t.rate }))
        })) throw new Error('Guarda el borrador antes de aprobarlo.');
        return { status: 'active' };
      }));
    };
    if (get('template')) get('template').onclick = () => {
      const url = URL.createObjectURL(new Blob([core.columns.join(';') + '\r\n'], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'produccion-incentivos.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    if (get('import')) get('import').onsubmit = event => {
      event.preventDefault();
      const file = event.currentTarget.elements.file.files[0];
      run(async () => {
        if (!window.Papa) throw new Error('El lector CSV no está disponible.');
        if (file.size > 500000) throw new Error('El archivo supera el límite de 500 KB.');
        const parsed = window.Papa.parse(await file.text(), { header: true, skipEmptyLines: 'greedy',
          transformHeader: value => value.trim().toLowerCase() });
        if (parsed.errors.length || !parsed.data.length || core.columns.some(name => !parsed.meta.fields.includes(name))) {
          throw new Error('Comprueba las columnas y el formato con la plantilla de producción.');
        }
        await update(a, 'active', existing => {
          const merged = new Map(existing.rows.map(row => [core.rowKey(row), row]));
          for (const row of core.parseRows(parsed.data, existing)) merged.set(core.rowKey(row), row);
          const rows = [...merged.values()];
          if (new TextEncoder().encode(JSON.stringify(rows)).length > 450000) {
            throw new Error('Este acuerdo ha alcanzado la capacidad de importación del piloto.');
          }
          return { rows };
        });
      });
    };
    if (get('close')) get('close').onclick = () => {
      if (confirm('¿Confirmas que la producción está conciliada, la agencia está al corriente y apruebas el cierre definitivo?')) {
        run(() => update(a, 'active', existing => {
          if (today() <= existing.cutoff) throw new Error('La fecha límite de cobro aún no ha pasado.');
          const totals = core.summarize(existing);
          return { status: 'closed', closure: { date: today(), uid: member.uid, totals }, movements: [],
            remainingCents: totals.incentive };
        }));
      }
    };
    if (get('movement')) get('movement').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      run(() => update(a, 'closed', existing => {
        const reference = String(data.get('reference')).trim();
        const cents = Math.round(Number(data.get('amount')) * 100);
        const movements = existing.movements;
        const remaining = existing.remainingCents;
        if (!reference || cents <= 0 || cents > remaining || movements.some(m => m.reference === reference)) {
          throw new Error('Revisa el importe pendiente y utiliza una referencia única.');
        }
        return { remainingCents: remaining - cents,
          movements: [...movements, { date: today(), reference, cents, uid: member.uid }] };
      }));
    };
  }

  function start() {
    member = window.nexusVerifiedMember;
    if (![...editable, ...closers].includes(member.roleKey)) return notice('Tu perfil no tiene acceso a los incentivos.');
    scopesAllowed = Object.keys(core.hotels).filter(key => member.hotels.includes(key));
    if (scopesAllowed.length === 2) scopesAllowed.push('ambos');
    if (!scopesAllowed.length) return notice('Tu perfil no tiene ningún hotel asignado.');
    const canEdit = editable.includes(member.roleKey);
    get('new').onclick = () => {
      const year = Math.max(2027, Number(today().slice(0, 4)));
      current = { agency: '', year, status: 'draft', scope: scopesAllowed[0], base: 'iva', method: 'saldo',
        cutoff: year + '-12-31', tariffs: [], tiers: core.tiers, rows: [] };
      tab = 'Condiciones';
      renderDetail();
    };
    const canPreparePilot = canEdit && scopesAllowed.includes('guadiana');
    get('pilot').onclick = () => {
      const existing = agreements.find(a => a.scope === 'guadiana' && a.year === 2027 &&
        a.agency.toLowerCase() === 'beijing universe flying season');
      current = existing || {
        agency: 'Beijing Universe Flying Season', year: 2027, status: 'draft', scope: 'guadiana',
        base: 'iva', method: 'saldo', cutoff: '2027-12-31', rows: [], tiers: core.tiers,
        tariffs: [{ code: 'DOBLE_AD', label: 'Doble AD · 71,00 €' },
          { code: 'INDIVIDUAL_AD', label: 'Individual AD · 63,00 €' }]
      };
      tab = 'Condiciones';
      renderDetail();
      if (!existing) notice('Revisa los códigos del PMS y confirma la base, fecha límite y modalidad antes de activar el piloto.');
    };
    window.nexusListenGroups(window.db, snapshot => {
      groups = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id }));
      groupsError = false;
      if (current && tab === 'Reservas Nexus') renderDetail();
    }, error => {
      console.error(error);
      groupsError = true;
      if (current && tab === 'Reservas Nexus') renderDetail();
    });
    notice('Cargando acuerdos…');
    load().then(() => {
      get('new').hidden = !canEdit;
      get('pilot').hidden = !canPreparePilot;
      notice('');
    }).catch(error => {
      console.error(error);
      notice(error.code === 'permission-denied'
        ? 'Firestore no permite leer los acuerdos. Verifica que las reglas de Incentivos estén publicadas y que tu perfil tenga acceso.'
        : 'No se pudieron cargar los acuerdos. ' + error.message);
    });
  }

  if (window.nexusVerifiedMember) start();
  else window.addEventListener('nexus-auth-verified', start, { once: true });
})();
