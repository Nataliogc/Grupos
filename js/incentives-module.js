(function () {
  'use strict';
  const core = window.NexusIncentives;
  const get = id => document.getElementById(id);
  const list = get('agreements');
  const detail = get('detail');
  const notice = message => { get('notice').textContent = message; };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const button = 'incentives-button';
  const field = 'incentives-field';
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
  const companyResults = new Map();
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
    if (!rows.length) return '<p class="incentives-empty">No hay registros para mostrar.</p>';
    return '<div class="incentives-table-wrap"><table class="incentives-table"><thead><tr>' +
      headers.map(label => '<th scope="col">' + label + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' +
        row.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  function nextTranche(totals) {
    return totals.remaining === null ? 'Tramo máximo' : 'Faltan ' + escape(totals.remaining) + ' noches para el ' + escape(totals.nextRate) + ' %';
  }

  function badge(status) {
    const variant = Object.hasOwn(core.states, status) ? status : 'draft';
    return '<span class="incentives-badge incentives-badge-' + variant + '">' + core.states[variant] + '</span>';
  }

  function renderList() {
    const years = [...new Set(agreements.map(a => a.year))];
    const previousYear = list.querySelector('select')?.value || '';
    list.innerHTML = '<div class="incentives-list-heading"><h2>Acuerdos</h2><span id="results-count"></span></div>' +
      '<div class="incentives-filters"><label>Ejercicio<select class="' + field +
      '"><option value="">Todos</option>' + years.map(year => '<option>' + year + '</option>').join('') +
      '</select></label><label>Agencia<input class="' + field + '" type="search" placeholder="Buscar agencia"></label>' +
      '<label>Hotel<select id="scope-filter" class="' + field + '"><option value="">Todos</option>' +
      scopesAllowed.map(key => '<option value="' + key + '">' + scopes[key] + '</option>').join('') +
      '</select></label><label>Estado<select id="status-filter" class="' + field +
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
      get('results-count').textContent = shown.length + (shown.length === 1 ? ' acuerdo' : ' acuerdos');
      get('results').innerHTML = table(['Agencia', 'Ejercicio', 'Hotel', 'Estado', 'Noches elegibles', 'Tramo', 'Próximo tramo', 'Rápel'],
        shown.map((a, index) => {
          const totals = a.closure?.totals || core.summarize(a);
          return ['<button type="button" class="incentives-agency" data-open="' + index + '">' + escape(a.agency) + '</button>',
            escape(a.year), escape(scopes[a.scope]), badge(a.status), escape(totals.nights), escape(totals.rate) + ' %', nextTranche(totals),
            '<strong class="incentives-amount">' + core.formatMoney(totals.incentive) + '</strong>'];
        }));
      list.querySelectorAll('[data-open]').forEach(node => {
        node.onclick = () => { current = shown[Number(node.dataset.open)]; tab = 'Datos fiscales'; renderDetail(); };
      });
    };
    yearFilter.onchange = scopeFilter.onchange = statusFilter.onchange = show;
    agencyFilter.oninput = show;
    show();
  }

  const rowEditors = {
    tariffs: { title: 'Tarifas admitidas', add: 'Añadir tarifa',
      fields: [['tariffCode', 'Código de tarifa', 'maxlength="80"'], ['tariffLabel', 'Descripción y precio', 'maxlength="160"']] },
    tiers: { title: 'Tramos de rápel', add: 'Añadir tramo',
      fields: [['tierNights', 'Habitaciones-noche', 'type="number" min="1" max="99999" step="1"'],
        ['tierRate', 'Rápel (%)', 'type="number" min="0.01" max="99.99" step="0.01"']] }
  };

  function editorRow(config, values, editableRow) {
    return '<div class="incentives-editor-row">' + config.fields.map(([name, label, attrs], index) =>
      '<label>' + label + '<input class="' + field + '" name="' + name + '" value="' +
      escape(values[index]) + '" ' + attrs + ' required></label>').join('') +
      (editableRow ? '<button type="button" class="incentives-remove" data-remove aria-label="Quitar fila" title="Quitar fila">×</button>' : '') +
      '</div>';
  }

  function rowEditor(key, rows, editableRows) {
    const config = rowEditors[key];
    return '<section class="incentives-editor"><h3>' + config.title + '</h3><div data-rows="' + key + '">' +
      rows.map(row => editorRow(config, row, editableRows)).join('') + '</div>' +
      (editableRows ? '<button type="button" class="' + button + '" data-add="' + key + '">+ ' + config.add + '</button>' : '') +
      '</section>';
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
      '<div class="incentives-condition-grid">' +
      formField('Agencia', 'agency', a.agency, 'maxlength="120"') +
      formField('Ejercicio', 'year', a.year, 'type="number" min="2027" max="2099"') +
      select('Hotel', 'scope', canEdit ? Object.fromEntries(scopesAllowed.map(key => [key, scopes[key]])) : { [a.scope]: scopes[a.scope] }, a.scope) +
      select('Base de la producción', 'base', { iva: 'Con IVA', neta: 'Sin IVA' }, a.base) +
      select('Liquidación', 'method', { saldo: 'Saldo comercial', abono: 'Abono' }, a.method) +
      formField('Fecha límite de cobro', 'cutoff', a.cutoff, 'type="date"') + '</div>' +
      '<div class="incentives-editors">' +
      rowEditor('tariffs', a.tariffs.length ? a.tariffs.map(t => [t.code, t.label]) : [['', '']], canEdit) +
      rowEditor('tiers', a.tiers.map(t => [t.nights, t.rate]), canEdit) + '</div>' +
      '<p class="text-sm text-slate-600">El porcentaje alcanzado se aplica a toda la producción elegible.</p>' +
      (canEdit ? '<button class="' + button + ' incentives-primary">Guardar borrador</button>' : '') + '</fieldset></form>' +
      (a.id && a.status === 'draft' && ['admin', 'direction'].includes(member.roleKey)
        ? '<button id="activate" class="' + button + ' mt-3">Aprobar y activar acuerdo</button>' : '');
  }

  const fiscalFields = [
    ['Fiscal_RazonSocial', 'Razón social'], ['Fiscal_CIF', 'NIF / CIF / VAT'],
    ['Fiscal_Direccion', 'Dirección fiscal'], ['Fiscal_CP', 'Código postal'],
    ['Fiscal_Poblacion', 'Población'], ['Fiscal_Provincia', 'Provincia'],
    ['Fiscal_Pais', 'País'], ['Persona_Contacto', 'Persona de contacto'],
    ['Email', 'Correo electrónico'], ['Telefono', 'Teléfono']
  ];

  function fiscalData(a) {
    const key = a.scope + '/' + a.id + '/' + a.agency;
    if (!companyResults.has(key)) {
      companyResults.set(key, { loading: true });
      window.db.collection('companies').where('Fiscal_RazonSocial', '==', a.agency).limit(2)
        .get({ source: 'server' })
        .then(snapshot => companyResults.set(key, { records: snapshot.docs.map(doc => doc.data()) }))
        .catch(() => companyResults.set(key, { error: true }))
        .finally(() => {
          if (current?.id === a.id && current?.scope === a.scope && tab === 'Datos fiscales') renderDetail();
        });
    }
    const result = companyResults.get(key);
    if (result.loading || (!groups && !groupsError && !result.records?.length)) return '<p>Buscando datos fiscales…</p>';
    const normalize = core.normalizeName;
    const directory = result.records || [];
    const linked = (groups || []).filter(group =>
      normalize(group.Fiscal_RazonSocial) === normalize(a.agency) &&
      core.scopeHotels(a.scope).some(hotel => normalize(group.Hotel_Asignado || group.Hotel).includes(hotel)));
    const candidates = directory.length ? directory : linked;
    const identifiers = new Set(candidates.map(company =>
      String(company.Fiscal_CIF || '').toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(Boolean));
    if (directory.length > 1 || identifiers.size > 1) {
      return '<p>Hay varias fichas fiscales para esta razón social. Comprueba el NIF en la ficha de Empresa / Agencia de la reserva.</p>';
    }
    const completeness = company => fiscalFields.filter(([field]) => String(company[field] || '').trim()).length;
    const company = [...candidates].sort((a, b) => completeness(b) - completeness(a))[0];
    if (!company) return result.error
      ? '<p>No se pudo consultar el fichero de empresas. Puedes verificar los datos desde la ficha de una reserva.</p>'
      : '<p>No hay datos fiscales guardados para esta razón social. Puedes completarlos en la ficha de Empresa / Agencia de una reserva.</p>';
    return '<dl class="incentives-fiscal">' + fiscalFields.map(([field, label]) =>
      '<div><dt>' + label + '</dt><dd>' + escape(company[field] || (field === 'Email' ? company.Fiscal_Email : '') || '—') + '</dd></div>'
    ).join('') + '</dl>';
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
    const nextTier = a.tiers.find(tier => tier.nights > t.nights);
    const target = nextTier?.nights || a.tiers.at(-1)?.nights || 1;
    const progress = Math.max(0, Math.min(100, Math.round(100 * t.nights / target)));
    const metrics = [
      ['Noches elegibles', escape(t.nights)], ['Producción elegible', core.formatMoney(t.cents)],
      ['Tramo alcanzado', escape(t.rate) + ' %'], [a.closure ? 'Rápel aprobado' : 'Rápel estimado', core.formatMoney(t.incentive)]
    ];
    return '<dl class="incentives-metrics">' + metrics.map(([label, value]) =>
      '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>' +
      '<div class="incentives-progress"><div><strong>Próximo tramo</strong><span>' + nextTranche(t) + '</span></div>' +
      '<progress aria-label="Avance al próximo tramo" max="100" value="' + progress + '"></progress>' +
      '<p>' + escape(t.reserved) + ' noches reservadas · ' + escape(t.pending) + ' pendientes de cobro</p></div>' +
      '<h3 class="incentives-section-title">Producción elegible por hotel</h3>' +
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
    const tabs = { 'Datos fiscales': fiscalData, Condiciones: conditions, 'Reservas Nexus': nexusReservations, Producción: production, Seguimiento: summary, Liquidación: settlement };
    detail.hidden = false;
    const metadata = a.id ? '<p>' + escape(scopes[a.scope]) + ' · Ejercicio ' + escape(a.year) + '</p>' : '';
    detail.innerHTML = '<header class="incentives-detail-heading"><div><h2>' + escape(a.agency || 'Nuevo acuerdo') +
      '</h2>' + metadata + '</div>' + (a.id ? badge(a.status) : '') + '</header>' +
      (a.id ? '<nav aria-label="Secciones del acuerdo" class="incentives-tabs">' + Object.keys(tabs).map(label =>
        '<button type="button" data-tab="' + label + '" aria-pressed="' + (tab === label) +
        '">' + label + '</button>').join('') + '</nav>' : '') +
      '<div class="incentives-detail-body">' + tabs[tab](a) + '</div>';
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

  function readConditions(form) {
    const values = new FormData(form);
    const data = Object.fromEntries(values);
    const year = Number(data.year);
    const labels = values.getAll('tariffLabel');
    const rates = values.getAll('tierRate');
    const tariffs = values.getAll('tariffCode').map((value, i) => {
      const code = value.trim();
      const label = labels[i].trim();
      if (!code || !label) throw new Error('Revisa los códigos y las descripciones de tarifa.');
      return { code, label };
    });
    const tiers = values.getAll('tierNights').map((value, i) => ({
      nights: Number(value), rate: Number(rates[i])
    })).sort((a, b) => a.nights - b.nights);
    if (!tariffs.length || !tiers.length) throw new Error('Añade al menos una tarifa y un tramo.');
    if (new Set(tariffs.map(t => t.code)).size !== tariffs.length ||
        tiers.some((tier, i) => i && (tier.nights === tiers[i - 1].nights || tier.rate <= tiers[i - 1].rate))) {
      throw new Error('Los códigos y umbrales deben ser únicos y los porcentajes deben aumentar.');
    }
    if (!data.agency.trim() || data.cutoff < year + '-12-31') throw new Error('Indica la agencia y una fecha límite igual o posterior al cierre del ejercicio.');
    return { agency: data.agency.trim(), year, scope: data.scope, base: data.base, method: data.method,
      cutoff: data.cutoff, tariffs, tiers };
  }

  async function moveDraft(a, fields) {
    const from = collection(a.scope).doc(a.id);
    const to = collection(fields.scope).doc(a.id);
    current = await window.db.runTransaction(async tx => {
      const snapshot = await tx.get(from);
      const old = snapshot.data();
      if (!old || old.status !== 'draft') throw new Error('Solo se puede cambiar el hotel de un borrador.');
      const destination = await tx.get(to);
      if (destination.exists) throw new Error('Ya existe una ficha con ese identificador en el hotel elegido.');
      const next = { ...old, ...fields, updatedBy: member.uid };
      tx.set(to, next);
      tx.delete(from);
      return { ...next, id: a.id };
    });
  }

  function bindActions(a) {
    const form = get('conditions');
    if (form) form.onclick = event => {
      const add = event.target.closest('[data-add]');
      const remove = event.target.closest('[data-remove]');
      if (add) {
        const key = add.dataset.add;
        const rows = form.querySelector('[data-rows="' + key + '"]');
        if (rows.children.length >= (key === 'tariffs' ? 100 : 30)) return;
        rows.insertAdjacentHTML('beforeend', editorRow(rowEditors[key], ['', ''], true));
        rows.lastElementChild.querySelector('input').focus();
      }
      if (remove) {
        const row = remove.closest('.incentives-editor-row');
        if (row.parentElement.children.length > 1) row.remove();
        else row.querySelectorAll('input').forEach(input => { input.value = ''; });
      }
    };
    if (form) form.onsubmit = event => {
      event.preventDefault();
      run(async () => {
        const fields = readConditions(form);
        if (a.id && a.scope !== fields.scope) return moveDraft(a, fields);
        if (a.id) return update(a, 'draft', () => fields);
        const agreement = { ...fields, rows: [], status: 'draft', updatedBy: member.uid };
        const ref = await collection(fields.scope).add(agreement);
        current = { ...agreement, id: ref.id };
      });
    };
    if (get('activate')) get('activate').onclick = () => {
      if (form.reportValidity() && confirm('¿Confirmas la aprobación de las condiciones guardadas?')) run(() => update(a, 'draft', existing => {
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
      if (current && ['Reservas Nexus', 'Datos fiscales'].includes(tab)) renderDetail();
    }, error => {
      console.error(error);
      groupsError = true;
      if (current && ['Reservas Nexus', 'Datos fiscales'].includes(tab)) renderDetail();
    });
    notice('Cargando acuerdos…');
    load().then(() => {
      get('new').hidden = !canEdit;
      get('pilot').hidden = !canPreparePilot;
      const params = new URLSearchParams(window.location.search);
      current = agreements.find(a => a.id === params.get('acuerdo') && a.scope === params.get('hotel')) || null;
      if (current) { tab = 'Datos fiscales'; renderDetail(); }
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
