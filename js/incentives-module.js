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
  const hotelFiscal = {
    guadiana: { company: 'SWEETMOON DESARROLLOS S.L.', nif: 'B87067302', address: 'C/ Guadiana, 36', cp: '13002', city: 'Ciudad Real' },
    cumbria: { company: 'MOON FREE PORT, S.L.', nif: 'B87895058', address: 'Carretera de Toledo, 26', cp: '13005', city: 'Ciudad Real' }
  };

  function hotelDetails(a, en, withLogo) {
    return core.scopeHotels(a.scope).map(key => {
      const hotel = hotelFiscal[key];
      const logo = withLogo ? '<img alt="Logo de ' + escape(scopes[key]) + '" src="Logos/' +
        escape(encodeURIComponent(scopes[key])) + '.jpg">' : '<strong>' + escape(scopes[key]) + '</strong><br>';
      return '<div>' + logo + '<strong>' + escape(hotel.company) + '</strong><br>' +
        (en ? 'Tax ID (NIF) ' : 'NIF ') + escape(hotel.nif) + '<br>' +
        escape(hotel.address + ' · ' + hotel.cp + ' ' + hotel.city) + '</div>';
    }).join('');
  }
  let scopesAllowed = [];
  let agreements = [];
  let current = null;
  let groups = null;
  let groupsError = false;
  const companyResults = new Map();
  let tab = 'Condiciones';
  let busy = false;
  let fiscalEditing = false;

  function collection(scope) {
    return window.db.collection('incentive_scopes').doc(scope).collection('agreements');
  }

  async function load() {
    try {
      const settings = (await window.db.collection('settings').doc('main').get()).data();
      if (settings?.cumbria) settings.cumbria = window.cumbriaAddress(settings.cumbria);
      for (const [key, hotel] of Object.entries(hotelFiscal)) {
        for (const field of Object.keys(hotel)) {
          const value = String(settings?.[key]?.[field] ?? '').trim();
          if (value) hotel[field] = value;
        }
      }
    } catch (error) {
      console.warn('Se usarán los datos fiscales predeterminados de Nexus.', error);
    }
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

  function productionRows(a) {
    if (!groups) return null;
    return core.productionFromGroups(a, core.linkedGroups(a, agreements, groups, window.NexusBudgetStatus.isBudgetRecord), today());
  }

  function totalsFor(a) {
    return a.closure?.totals || core.summarize(a, productionRows(a) || []);
  }

  function nextTranche(totals, a) {
    if (a && !core.hasRebate(a)) return 'Sin rápel';
    return totals.remaining === null ? 'Tramo máximo' : 'Faltan ' + escape(totals.remaining) + ' noches para el ' + escape(totals.nextRate) + ' %';
  }

  function badge(status) {
    const variant = Object.hasOwn(core.states, status) ? status : 'draft';
    return '<span class="incentives-badge incentives-badge-' + variant + '">' + core.states[variant] + '</span>';
  }

  function renderList() {
    const years = [...new Set(agreements.map(a => a.year))];
    const previousSearch = list.querySelector('input')?.value || '';
    const previousYear = list.querySelector('select')?.value || '';
    list.innerHTML = '<div class="incentives-list-heading"><h2>Acuerdos</h2><span id="results-count"></span></div>' +
      '<div class="incentives-filters"><label>Ejercicio<select class="' + field +
      '"><option value="">Todos</option>' + years.map(year => '<option>' + year + '</option>').join('') +
      '</select></label><label>Agencia<input class="' + field + '" type="search" placeholder="Buscar por nombre, PMS o ID"></label>' +
      '<label>Hotel<select id="scope-filter" class="' + field + '"><option value="">Todos</option>' +
      scopesAllowed.map(key => '<option value="' + key + '">' + scopes[key] + '</option>').join('') +
      '</select></label><label>Estado<select id="status-filter" class="' + field +
      '"><option value="">Todos</option>' + Object.entries(core.states).map(([key, label]) =>
        '<option value="' + key + '">' + label + '</option>').join('') + '</select></label></div><div id="results"></div>';
    const yearFilter = list.querySelector('select');
    const scopeFilter = get('scope-filter');
    const statusFilter = get('status-filter');
    const agencyFilter = list.querySelector('input');
    agencyFilter.value = previousSearch;
    if (years.includes(Number(previousYear))) yearFilter.value = previousYear;
    const show = () => {
      const shown = agreements.filter(a => (!yearFilter.value || a.year === Number(yearFilter.value)) &&
        core.matchesAgencySearch(a.agency, agencyFilter.value, a.contractOptions?.pmsCode) &&
        (!scopeFilter.value || a.scope === scopeFilter.value) &&
        (!statusFilter.value || a.status === statusFilter.value));
      get('results-count').textContent = shown.length + (shown.length === 1 ? ' acuerdo' : ' acuerdos');
      get('results').innerHTML = table(['Código PMS / ID', 'Agencia', 'Ejercicio', 'Hotel', 'Estado', 'Noches elegibles', 'Tramo', 'Próximo tramo', 'Rápel'],
        shown.map((a, index) => {
          const totals = totalsFor(a);
          return [escape(a.contractOptions?.pmsCode || core.agencyNumber(a.agency)), '<button type="button" class="incentives-agency" data-open="' + index + '">' + escape(a.agency) + '</button>',
            escape(a.year), escape(scopes[a.scope]), badge(a.status), escape(totals.nights), core.hasRebate(a) ? escape(totals.rate) + ' %' : '—', nextTranche(totals, a),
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
      fields: [['roomType', 'Tipo de habitación', core.roomTypes],
        ['guests', 'Personas', 'type="number" min="1" max="4" step="1"'],
        ['board', 'Régimen', core.boards],
        ['price', 'Precio (€ / hab.-noche)', 'type="number" min="0.01" max="999999.99" step="0.01"']] },
    tiers: { title: 'Tramos de rápel', add: 'Añadir tramo',
      fields: [['tierNights', 'Habitaciones-noche', 'type="number" min="1" max="99999" step="1"'],
        ['tierRate', 'Rápel (%)', 'type="number" min="0.01" max="99.99" step="0.01"']] },
    paymentPlan: { title: 'Forma de pago (plazos)', add: 'Añadir plazo',
      fields: [['payPercent', 'Porcentaje (%)', 'type="number" min="1" max="100" step="1"'],
        ['payDays', 'Días antes de la llegada', 'type="number" min="0" max="365" step="1"']] },
    cancellationTiers: { title: 'Condiciones de cancelación', add: 'Añadir tramo de cancelación',
      fields: [['cancelDays', 'Con estos días o menos', 'type="number" min="0" max="365" step="1"'],
        ['cancelPercent', 'Penalización (%)', 'type="number" min="0" max="100" step="1"']] }
  };

  function editorRow(config, values, editableRow) {
    const controls = config.fields.map(([name, label, attrs], index) => {
      const value = values[index];
      const input = typeof attrs === 'string'
        ? '<input class="' + field + '" name="' + name + '" value="' + escape(value) + '" ' + attrs + ' required>'
        : '<select class="' + field + '" name="' + name + '" required><option value="">Seleccionar</option>' +
          Object.entries(attrs).map(([key, text]) => '<option value="' + key + '"' +
            (key === value ? ' selected' : '') + '>' + text + '</option>').join('') + '</select>';
      return '<label>' + label + input + '</label>';
    }).join('');
    const legacy = values[5] ? '<p class="incentives-help incentives-legacy">' + escape(values[5]) + '</p>' : '';
    return '<div class="incentives-editor-row">' + controls +
      (config === rowEditors.tariffs ? '<input type="hidden" name="tariffCode" value="' + escape(values[4]) + '">' : '') + legacy +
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

  const optionLabels = {
    vatIncluded: 'IVA incluido', nonCommissionable: 'Tarifas no comisionables',
    buffet: 'Desayuno buffet en las tarifas AD', twin: 'Doble estándar con dos camas individuales (twin)',
    noShow: 'No presentación: 100 % de la estancia',
    earlyDeparture: 'Salida anticipada: 100 % de las noches pendientes'
  };

  function agreementOptions(a) {
    const saved = a.contractOptions || {};
    const legacy = a.cancellationTiers?.some(t => t.fullStayCharges) || false;
    const options = { pmsCode: saved.pmsCode || '', prepaymentPolicy: core.prepaymentPolicy(a) };
    for (const key of Object.keys(optionLabels)) {
      options[key] = saved[key] ?? (['noShow', 'earlyDeparture'].includes(key) && legacy);
    }
    return options;
  }

  function agencyReference(a, en) {
    const pms = a.contractOptions?.pmsCode;
    return pms ? (en ? 'PMS agency code ' : 'Código de agencia PMS ') + escape(pms)
      : (en ? 'Internal ID ' : 'ID interno ') + core.agencyNumber(a.agency);
  }

  function conditions(a) {
    const formField = (label, name, value, attrs = '') =>
      '<label class="block">' + label + '<input class="' + field + '" name="' + name + '" value="' +
      escape(value) + '" ' + attrs + ' required></label>';
    const select = (label, name, options, value) =>
      '<label class="block">' + label + '<select class="' + field + '" name="' + name + '">' +
      Object.entries(options).map(([key, text]) => '<option value="' + key + '"' +
        (key === value ? ' selected' : '') + '>' + text + '</option>').join('') + '</select></label>';
    const isDraft = a.status === 'draft';
    const canEdit = editable.includes(member.roleKey) &&
      (isDraft || (a.status === 'active' && ['admin', 'direction'].includes(member.roleKey)));
    return (a.status === 'active' && !canEdit ? '<p class="mb-3 text-sm text-slate-600">El acuerdo está activo. Solo Dirección o Administrador pueden modificar sus condiciones.</p>' : '') +
      '<form id="conditions"><fieldset class="space-y-4" ' + (canEdit ? '' : 'disabled') + '>' +
      '<div class="incentives-condition-grid">' +
      formField('Agencia', 'agency', a.agency, 'maxlength="120"') +
      formField('Ejercicio', 'year', a.year, 'type="number" min="2027" max="2099"') +
      select('Hotel', 'scope', canEdit && isDraft ? Object.fromEntries(scopesAllowed.map(key => [key, scopes[key]])) : { [a.scope]: scopes[a.scope] }, a.scope) +
      select('Base de la producción', 'base', { iva: 'Con IVA', neta: 'Sin IVA' }, a.base) +
      select('Liquidación', 'method', { saldo: 'Saldo comercial', abono: 'Abono' }, a.method) +
      formField('Fecha límite de cobro', 'cutoff', a.cutoff, 'type="date"') + '</div>' +
      '<div class="incentives-editors">' +
      rowEditor('tariffs', a.tariffs.length ? a.tariffs.map(t => {
        const tariff = core.tariffDetails(t);
        return [tariff.roomType, tariff.guests, tariff.board, tariff.priceCents ? tariff.priceCents / 100 : '',
          tariff.code, tariff.roomType ? '' : tariff.label];
      }) : [['estandar', 2, 'HD', '']], canEdit) +
      '<div><label><input id="include-rebate" type="checkbox"' + (core.hasRebate(a) ? ' checked' : '') +
      '> Incluir rápel por volumen</label><fieldset id="rebate-fields"' + (core.hasRebate(a) ? '' : ' disabled hidden') + '>' +
      rowEditor('tiers', (core.hasRebate(a) ? a.tiers : core.tiers).map(t => [t.nights, t.rate]), canEdit) + '</fieldset></div></div>' +
      '<div class="incentives-editors">' +
      '<div>' + select('Medio de pago', 'paymentMethod', { '': 'Sin especificar', ...core.paymentMethods }, a.paymentMethod || '') +
        rowEditor('paymentPlan', (a.paymentPlan || []).map(p => [p.percent, p.days]), canEdit) + '</div>' +
      '<div>' + rowEditor('cancellationTiers', (a.cancellationTiers || []).map(t => [t.days, t.percent]), canEdit) +
      '<label class="block">Hora de inicio de cada tramo (hora local del hotel)' +
      '<input type="time" class="' + field + '" name="penaltyTime" value="' +
      escape(a.cancellationTiers?.[0]?.startTime || '') + '"></label>' +
      '<small>Déjala vacía para indicar únicamente los días.</small></div></div>' +
      '<section class="incentives-editor"><h3>Condiciones específicas de este acuerdo</h3>' +
      '<label>Código de agencia PMS<input class="' + field + '" name="pmsCode" inputmode="numeric" pattern="[0-9]{1,20}" maxlength="20" value="' +
      escape(a.contractOptions?.pmsCode) + '" placeholder="Opcional"></label><div class="incentives-condition-grid">' +
      select('Devolución de anticipos', 'prepaymentPolicy', {
        '': 'Sin especificar', always: 'Siempre reembolsables',
        untilPenalty: 'Reembolsables hasta el inicio de la penalización',
        never: 'No reembolsables desde el momento del pago'
      }, core.prepaymentPolicy(a)) +
      Object.entries(optionLabels).map(([key, label]) => '<label><input type="checkbox" name="' + key + '"' +
        (agreementOptions(a)[key] ? ' checked' : '') + '> ' + label + '</label>').join('') +
      '</div><small>Solo se incluirán las condiciones marcadas.</small></section>' +
      '<section class="incentives-editor"><h3>Estancia mínima y fechas excluidas</h3>' +
      select('Estancia mínima de fin de semana', 'weekendMinimum', {
        '': 'Sin mínimo', night: 'Dos noches si la estancia incluye la noche del viernes o del sábado',
        arrival: 'Dos noches si la llegada es en viernes o sábado', both: 'Viernes y sábado deben reservarse juntos'
      }, a.weekendMinimum || '') +
      '<label class="block"><input type="checkbox" name="excludeSpecialDates"' + (a.excludeSpecialDates ? ' checked' : '') +
      '> Excluir de las tarifas los festivos, puentes y eventos especiales en Ciudad Real</label></section>' +
      '<section class="incentives-editor"><h3>Plazos operativos por estancia</h3><div class="incentives-condition-grid">' +
      formField('Release de habitaciones (días antes)', 'releaseDays', a.releaseDays ?? 60, 'type="number" min="0" max="365" step="1"') +
      formField('Rooming list definitiva (días antes)', 'roomingDays', a.roomingDays ?? 7, 'type="number" min="0" max="365" step="1"') +
      '</div><p class="incentives-help">Se calculan desde la entrada de cada estancia. El 0 indica el día de llegada.</p></section>' +
      '<section class="incentives-editor"><h3>Gratuidades</h3><div class="incentives-condition-grid">' +
      select('Se calculan por', 'gratuityUnit', { '': 'Sin gratuidades', habitaciones: 'Habitaciones de pago', personas: 'Personas de pago' }, a.gratuityUnit || '') +
      '<label class="block">Una gratuidad por cada<input class="' + field + '" name="gratuityEvery" type="number" min="0" max="1000" step="1" value="' +
        escape(a.gratuityEvery || '') + '"></label>' +
      '<label class="block">Máximo por grupo (0 = sin límite)<input class="' + field + '" name="gratuityMax" type="number" min="0" max="100" step="1" value="' +
        escape(a.gratuityMax || 0) + '"></label>' +
      select('Habitación de la gratuidad', 'gratuityRoom', { '': 'Sin especificar', doble: 'Doble', individual: 'Individual' }, a.gratuityRoom || '') +
      '</div></section>' +
      '<p class="text-sm text-slate-600">Los presupuestos vinculados y sus reservas conservan las condiciones de pago, cancelación y gratuidades del acuerdo.</p>' +
      '<p class="text-sm text-slate-600">El porcentaje alcanzado se aplica a toda la producción elegible.</p>' +
      (canEdit ? '<button class="' + button + ' incentives-primary">' + (isDraft ? 'Guardar borrador' : 'Guardar cambios del acuerdo') + '</button>' : '') + '</fieldset></form>' +
      (a.id && a.status === 'draft' && ['admin', 'direction'].includes(member.roleKey)
        ? '<button id="activate" class="' + button + ' mt-3">Aprobar y activar acuerdo</button>' : '') +
      (a.id ? notesForm(a) : '');
  }

  // Observaciones internas del acuerdo (no se imprimen en el documento)
  function notesForm(a) {
    const canWrite = editable.includes(member.roleKey) && a.status !== 'closed';
    return '<form id="notes-form" class="mt-6 space-y-2"><label class="block font-semibold">Observaciones y valoración comercial' +
      '<textarea class="' + field + '" name="notes" rows="4" maxlength="3000" placeholder="Observaciones internas y valoración comercial del acuerdo"' +
      (canWrite ? '' : ' readonly') + '>' + escape(a.notes || '') + '</textarea></label>' +
      (canWrite ? '<button class="' + button + '">Guardar observaciones y valoración</button>' : '') + '</form>';
  }

  const fiscalFields = [
    ['Fiscal_RazonSocial', 'Razón social'], ['Fiscal_CIF', 'NIF / CIF / VAT'],
    ['Fiscal_Direccion', 'Dirección fiscal'], ['Fiscal_CP', 'Código postal'],
    ['Fiscal_Poblacion', 'Población'], ['Fiscal_Provincia', 'Provincia'],
    ['Fiscal_Pais', 'País'], ['Persona_Contacto', 'Persona de contacto'],
    ['Email', 'Correo electrónico'], ['Telefono', 'Teléfono']
  ];

  function companyKey(a) {
    return a.scope + '/' + a.id + '/' + a.agency;
  }

  function fiscalRegistration(a) {
    if (!editable.includes(member.roleKey)) return '';
    return '<form id="fiscal-registration" class="incentives-register"><h3>Dar de alta empresa / agencia</h3>' +
      '<div class="incentives-fiscal">' + fiscalFields.map(([name, label]) => {
        const required = ['Fiscal_RazonSocial', 'Fiscal_CIF'].includes(name);
        const value = name === 'Fiscal_RazonSocial' ? a.agency : '';
        const type = name === 'Email' ? 'email' : name === 'Telefono' ? 'tel' : 'text';
        return '<label>' + label + '<input class="' + field + '" name="' + name + '" type="' + type +
          '" maxlength="180" value="' + escape(value) + '"' + (required ? ' required' : '') + '></label>';
      }).join('') + '</div><button class="' + button + ' incentives-primary">Guardar empresa / agencia</button></form>';
  }

  function saveFiscalRegistration(a, form) {
    const company = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]).filter(([, value]) => value));
    const cif = String(company.Fiscal_CIF || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cif.length < 8 || !company.Fiscal_RazonSocial) throw new Error('Indica la razón social y un identificador fiscal válido.');
    const ref = window.db.collection('companies').doc(cif);
    company.Fiscal_CIF = cif;
    company.incentiveAgencyNames = [core.normalizeName(a.agency)];
    return window.db.runTransaction(async tx => {
      const existing = await tx.get(ref);
      if (existing.exists) throw new Error('Ese NIF ya está dado de alta en el fichero de empresas de Nexus.');
      tx.set(ref, { ...company, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    }).then(() => companyResults.set(companyKey(a), { records: [company] }));
  }

  function fiscalData(a) {
    const key = companyKey(a);
    if (!companyResults.has(key)) {
      companyResults.set(key, { loading: true });
      const companies = window.db.collection('companies');
      Promise.all([
        companies.where('Fiscal_RazonSocial', '==', a.agency).limit(2).get({ source: 'server' }),
        companies.where('incentiveAgencyNames', 'array-contains', core.normalizeName(a.agency)).limit(2).get({ source: 'server' })
      ]).then(snapshots => {
        const records = new Map(snapshots.flatMap(snapshot => snapshot.docs.map(doc => [doc.id, doc.data()])));
        companyResults.set(key, { records: [...records.values()] });
      })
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
      : '<p>No hay datos fiscales guardados para esta razón social.</p>' + fiscalRegistration(a);
    const canEditFiscal = editable.includes(member.roleKey);
    if (canEditFiscal && fiscalEditing) {
      return '<form id="fiscal-edit" class="incentives-register"><h3>Editar datos fiscales</h3><div class="incentives-fiscal">' +
        fiscalFields.map(([name, label]) => {
          const value = company[name] || (name === 'Email' ? company.Fiscal_Email : '') || '';
          const type = name === 'Email' ? 'email' : name === 'Telefono' ? 'tel' : 'text';
          const locked = name === 'Fiscal_CIF' && directory.length;
          return '<label>' + label + '<input class="' + field + '" name="' + name + '" type="' + type + '" maxlength="180" value="' +
            escape(value) + '"' + (['Fiscal_RazonSocial', 'Fiscal_CIF'].includes(name) ? ' required' : '') + (locked ? ' readonly title="El NIF identifica la ficha y no se puede cambiar"' : '') + '></label>';
        }).join('') + '</div><div class="flex gap-2"><button class="' + button + ' incentives-primary">Guardar datos fiscales</button>' +
        '<button type="button" id="fiscal-cancel" class="' + button + '">Cancelar</button></div></form>';
    }
    return '<dl class="incentives-fiscal">' + fiscalFields.map(([field, label]) =>
      '<div><dt>' + label + '</dt><dd>' + escape(company[field] || (field === 'Email' ? company.Fiscal_Email : '') || '—') + '</dd></div>'
    ).join('') + '</dl>' +
      (canEditFiscal ? '<button type="button" id="fiscal-edit-open" class="' + button + ' mt-3">Modificar datos fiscales</button>' : '');
  }

  function englishTerms(a) {
    const rebate = core.hasRebate(a);
    const terms = ['Term and scope', 'This agreement covers stays booked by ' + a.agency +
      ' at ' + hotelNames(a, true) + ' from 1 January to 31 December ' + a.year + ' inclusive.' +
      (a.tariffs.some(t => core.tariffDetails(t).roomType) ? ' Other room types and meal plans are quoted separately.' : '')];
    const gratuity = core.gratuityText(a, 'en');
    if (gratuity) terms.push('Complimentary stays', gratuity);
    if (rebate) {
      terms.push('Eligible room nights', 'Only room nights at the agreed rates that have been occupied, invoiced and paid for by ' +
        a.cutoff.split('-').reverse().join('/') + ' (DD/MM/YYYY) qualify. Cancellations, no-shows, complimentary stays, extras and ancillary services are excluded.' +
        (a.scope === 'ambos' ? ' Room nights at both hotels are combined to determine the rebate tier.' : ''),
        'Annual rebate', 'The percentage for the tier reached applies to all eligible revenue ' +
        (a.base === 'iva' ? 'including' : 'excluding') + ' VAT. No rebate is payable below the first threshold.',
        'Booking conditions', 'The agency must be up to date with payments. Combining the rebate with other discounts or incentives requires express approval. Bookings are subject to availability. No room allotment is guaranteed.');
    } else {
      terms.push('Booking conditions', 'Rates are subject to availability and hotel confirmation. No room allotment is guaranteed.');
    }
    for (const clause of core.stayClauses(a, 'en')) terms.push(clause.title, clause.body);
    const method = { tarjeta: 'card', transferencia: 'bank transfer' }[a.paymentMethod];
    const days = n => Number(n) + (Number(n) === 1 ? ' day' : ' days');
    const plan = (a.paymentPlan || []).filter(t => Number(t.percent) > 0).map(t =>
      Number(t.percent) + '% ' + (Number(t.days) ? days(t.days) + ' before arrival' : 'on arrival'));
    if (a.paymentMethod === 'credito') terms.push('Payment', 'Payment is due under the credit terms agreed in writing.');
    else if (method || plan.length) terms.push('Payment', 'Payment' + (method ? ' by ' + method : '') +
      (plan.length ? ': ' + plan.join(', ') : '') + '.');
    const cancellation = core.cancellationText(a, 'en');
    if (cancellation) terms.push('Cancellation policy', cancellation);
    if (rebate) terms.push('Settlement', 'After year-end, the accounts team will verify eligible revenue. The rebate will be settled ' +
      (a.method === 'saldo' ? 'as credit towards future bookings.' : 'as a monetary payment.') +
      ' Renewal will be reviewed based on annual results.');
    return terms;
  }

  function hotelNames(a, en) {
    return core.scopeHotels(a.scope).map(key => scopes[key]).join(en ? ' and ' : ' y ');
  }

  function documentTables(a, en) {
    const rooms = en ? { estandar: 'Standard room', cuadruple: 'Quadruple room', suite: 'Suite', suite_superior: 'Superior suite' } : core.roomTypes;
    const boards = en ? { HA: 'Room only', HD: 'Bed and breakfast', MP: 'Half board', PC: 'Full board' } : core.boards;
    const euros = new Intl.NumberFormat(en ? 'en-GB' : 'es-ES', { style: 'currency', currency: 'EUR' });
    const rates = table(en ? ['Room type', 'Guests', 'Meal plan', 'Rate per room per night'] :
      ['Tipo de habitación', 'Personas', 'Régimen', 'Precio por habitación y noche'], a.tariffs.map(item => {
        const rate = core.tariffDetails(item);
        const standard = rate.roomType === 'estandar';
        const twin = standard && rate.guests === 2 && a.contractOptions?.twin;
        const room = twin ? (en ? 'Twin room (two single beds)' : 'Doble twin (dos camas individuales)')
          : standard && rate.guests === 1 ? (en ? 'Single occupancy' : 'Uso individual') : rooms[rate.roomType];
        const board = rate.board === 'HD' && a.contractOptions?.buffet
          ? (en ? 'Bed and buffet breakfast' : 'Alojamiento y desayuno buffet') : boards[rate.board];
        return rate.roomType
          ? [escape(room), escape(rate.guests), escape(board), euros.format(rate.priceCents / 100)]
          : [escape(rate.label || rate.code), '—', '—', '—'];
      }));
    const brackets = table(en ? ['Minimum room nights', 'Annual rebate'] : ['Desde (habitaciones-noche)', 'Rápel anual'],
      a.tiers.map(tier => [escape(tier.nights), escape(tier.rate) + ' %']));
    return (a.tariffs.length ? '<h3>' + (en ? 'Agreed rates' : 'Tarifas acordadas') + '</h3>' + rates : '') +
      (a.tiers.length ? '<h3>' + (en ? 'Rebate tiers' : 'Tramos de producción') + '</h3>' + brackets : '');
  }

  function contractTitle(a, en) {
    return core.hasRebate(a) ? (en ? 'Volume rebate agreement' : 'Acuerdo comercial de incentivos por volumen')
      : (en ? 'Hotel rate agreement' : 'Acuerdo comercial de tarifas');
  }

  // Las firmas se conservan solo en este navegador, separadas por usuario y hotel.
  function signatureStore(key, file) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('nexus-agreement-signatures', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('images');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction('images', file === undefined ? 'readonly' : 'readwrite');
        const images = tx.objectStore('images');
        const id = [member.uid, key];
        const request = file === undefined ? images.get(id) : file ? images.put(file, id) : images.delete(id);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
        db.close();
      };
    });
  }

  // Evitar la caché persistente de Firestore en equipos compartidos.
  async function hotelSignature(key) {
    const user = window.firebase.auth().currentUser;
    if (!user || user.uid !== member.uid || !member.hotels.includes(key)) throw new Error('Acceso denegado');
    const project = window.firebase.app().options.projectId;
    const url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(project) +
      '/databases/(default)/documents/agreement_signatures/' + encodeURIComponent(key);
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + await user.getIdToken() },
      cache: 'no-store', signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Firma no disponible');
    const image = (await response.json()).fields?.png?.bytesValue;
    if (!image || window.firebase.auth().currentUser?.uid !== user.uid) throw new Error('Firma no disponible');
    return 'data:image/png;base64,' + image;
  }

  function signatureControls(key) {
    return '<div><label><input id="' + key + '-signature" type="checkbox" checked> Incluir firma y sello de ' +
      escape(scopes[key]) + '</label><div id="' + key + '-status" role="status">Comprobando firma…</div>' +
      '<img hidden id="' + key + '-preview" style="height:82px;width:auto" alt="Firma y sello de ' + escape(scopes[key]) + '">' +
      '<details id="' + key + '-options"><summary>Usar una firma local de ' + escape(scopes[key]) + '</summary>' +
      '<label>Firma con sello (PNG o JPG) <input type="file" id="' + key + '-file" accept="image/png,image/jpeg"></label>' +
      '<button type="button" class="' + button + '" id="' + key + '-save">Guardar como respaldo local</button> ' +
      '<button type="button" class="' + button + '" id="' + key + '-forget">Olvidar firma guardada</button></details></div>';
  }

  function bindSignature(key) {
    const preview = get(key + '-preview');
    const status = get(key + '-status');
    const input = get(key + '-file');
    const options = get(key + '-options');
    const check = get(key + '-signature');
    const save = get(key + '-save');
    const forget = get(key + '-forget');
    let automatic;
    let revision = 0;
    let selected;
    function show(file) {
      const currentRevision = ++revision;
      selected = null;
      save.disabled = true;
      preview.hidden = true;
      preview.removeAttribute('src');
      if (!file) {
        if (automatic) preview.src = automatic;
        else preview.onerror();
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (currentRevision !== revision) return;
        selected = file;
        preview.src = reader.result;
      };
      reader.onerror = () => { status.textContent = 'No se pudo leer el archivo.'; };
      reader.readAsDataURL(file);
    }
    preview.onload = () => {
      preview.hidden = !check.checked;
      save.disabled = !selected;
      status.textContent = selected ? 'Se usará la firma local.' : 'Firma y sello del hotel cargados.';
    };
    preview.onerror = () => {
      preview.hidden = true;
      selected = null;
      options.open = true;
      status.textContent = 'Falta la firma de ' + scopes[key] + '. Selecciona un archivo o desmarca la casilla.';
    };
    check.onchange = () => { preview.hidden = !check.checked || !preview.naturalWidth; };
    input.onchange = () => {
      if (!input.files.length) return;
      check.checked = true;
      show(input.files[0]);
    };
    save.disabled = true;
    save.onclick = async () => {
      if (!selected) return;
      try {
        await signatureStore(key, selected);
        status.textContent = 'Firma guardada en este navegador para tu usuario.';
        options.open = false;
      } catch { status.textContent = 'No se pudo guardar. La firma está disponible para este PDF.'; }
    };
    forget.onclick = async () => {
      try {
        await signatureStore(key, null);
        input.value = '';
        show(null);
      } catch { status.textContent = 'No se pudo borrar la firma guardada.'; }
    };
    const loading = hotelSignature(key).then(src => {
      automatic = src;
      if (!input.files.length) show(null);
    }).catch(async () => {
      const file = await signatureStore(key).catch(() => null);
      if (!input.files.length) show(file);
    });
    return loading.then(async () => {
      if (preview.hasAttribute('src')) await preview.decode().catch(() => {});
    });
  }

  function documentDraft(a) {
    const preferred = localStorage.getItem('agreement-language:' + a.scope + ':' + a.id);
    const en = preferred ? preferred === 'en' : core.normalizeName(a.agency) === 'beijing universe flying season';
    const name = window.firebase?.auth?.().currentUser?.displayName || member.displayName || '';
    return '<div class="incentives-document"><header><label>Idioma del contrato<select class="' + field +
      '" id="agreement-language"><option value="es">Español</option><option value="en"' + (en ? ' selected' : '') +
      '>English</option></select></label><button class="' + button + ' incentives-primary" id="print-agreement" type="button">Imprimir / Guardar PDF</button></header>' +
      '<div id="contract-summary"></div>' +
      (core.gratuityText(a) ? '<section class="incentives-editor"><h3>Gratuidades para este PDF</h3>' +
        '<div class="incentives-condition-grid"><label>Habitación de la gratuidad<select required id="pdf-room" class="' + field + '">' +
        '<option value="">Elige la habitación</option><option value="doble">Doble</option><option value="individual">Individual</option></select></label>' +
        '<label>Máximo por grupo (0 = sin límite)<input id="pdf-max" class="' + field + '" type="number" min="0" max="100" step="1" required></label></div>' +
        '<small>Para guardar estos cambios en el acuerdo y los presupuestos, modifica la pestaña Condiciones.</small></section>' : '') +
      '<label class="incentives-document-text">Texto del acuerdo' +
      '<textarea id="agreement-text" class="' + field + '" rows="16"></textarea></label>' +
      '<label>Comercial<input class="' + field + '" id="sales-name" value="' + escape(name) + '"></label>' +
      (editable.includes(member.roleKey) ? core.scopeHotels(a.scope).map(signatureControls).join('') : '') +
      '<details><summary>Usar otras imágenes solo para este PDF</summary>' +
      '<header>' + ['Firma', 'Sello'].map((label, i) => '<label>' + label +
        ' (PNG o JPG)<input type="file" id="mark-' + i + '" accept="image/png,image/jpeg"></label>').join('') +
      '</header><small>Las imágenes que adjuntes sustituyen a la firma y el sello automáticos solo en este PDF. Revisa los textos libres antes de imprimir.</small></details></div>';
  }

  function bindDocument(a) {
    const language = get('agreement-language');
    const editor = get('agreement-text');
    const printButton = get('print-agreement');
    if (editable.includes(member.roleKey)) {
      printButton.disabled = true;
      const label = printButton.textContent;
      printButton.textContent = 'Cargando firmas…';
      Promise.all(core.scopeHotels(a.scope).map(bindSignature)).finally(() => {
        printButton.disabled = false;
        printButton.textContent = label;
      });
    }
    const drafts = new Map();
    const room = get('pdf-room');
    const limit = get('pdf-max');
    let documentTerms = a;
    if (room) {
      room.value = a.gratuityRoom || '';
      limit.value = a.gratuityMax || 0;
      function updateGratuity() {
        if (!limit.validity.valid) return;
        const next = { ...a, gratuityRoom: room.value, gratuityMax: Number(limit.value) };
        const updates = new Map();
        for (const [lang, draft] of drafts) {
          const previous = core.gratuityText(documentTerms, lang);
          const replacement = core.gratuityText(next, lang);
          if (draft.includes(previous)) {
            updates.set(lang, draft.replace(previous, replacement));
            continue;
          }
          const section = lang === 'en' ? /(^|\n\n)(Complimentary stays\n)[\s\S]*?(?=\n\n|$)/
            : /(^|\n\n)(Gratuidades\n)[\s\S]*?(?=\n\n|$)/;
          if (!confirm('Has editado las gratuidades (' + lang + '). ¿Actualizar solo esa cláusula?')) {
            room.value = documentTerms.gratuityRoom || '';
            limit.value = documentTerms.gratuityMax || 0;
            return;
          }
          updates.set(lang, section.test(draft) ? draft.replace(section, '$1$2' + replacement)
            : draft + (lang === 'en' ? '\n\nComplimentary stays\n' : '\n\nGratuidades\n') + replacement);
        }
        for (const [lang, draft] of updates) drafts.set(lang, draft);
        documentTerms = next;
        refresh();
      }
      room.onchange = limit.onchange = updateGratuity;
    }
    function refresh() {
      const en = language.value === 'en';
      const terms = en ? englishTerms(documentTerms) : core.agreementText(documentTerms);
      if (a.releaseDays != null && a.roomingDays != null) {
        const deadline = n => !n ? (en ? 'on arrival' : 'el día de llegada') :
          n + (en ? (n === 1 ? ' day' : ' days') + ' before arrival' : (n === 1 ? ' día' : ' días') + ' antes de la llegada');
        terms.push(en ? 'Operational deadlines' : 'Plazos operativos',
          (en ? 'Room release: ' : 'Release de habitaciones: ') + deadline(a.releaseDays) +
          (en ? '. Final rooming list: ' : '. Rooming list definitiva: ') + deadline(a.roomingDays) + '.');
      }
      if (!en && terms.includes('Tarifas acordadas')) {
        terms.splice(terms.indexOf('Tarifas acordadas'), 2);
        terms[1] += ' Otros tipos de habitación o regímenes se cotizarán aparte.';
      }
      editor.lang = language.value;
      editor.value = drafts.get(editor.lang) ?? terms.filter((_, i) => i % 2 === 0)
        .map((heading, i) => heading + '\n' + terms[2 * i + 1]).join('\n\n');
      get('contract-summary').innerHTML = '<h3>' + contractTitle(a, en) + ' ' + escape(a.year) +
        '</h3><p>' + escape(a.agency + ' · ' + hotelNames(a, en)) +
        '<br><small>' + agencyReference(a, en) + '</small></p>' + hotelDetails(a, en, false) + documentTables(a, en);
    }
    editor.oninput = () => drafts.set(editor.lang, editor.value);
    language.onchange = () => {
      refresh();
      localStorage.setItem('agreement-language:' + a.scope + ':' + a.id, language.value);
    };
    refresh();
    get('print-agreement').onclick = () => {
      if (room && (!room.reportValidity() || !limit.reportValidity())) return;
      printAgreement(a, editor.value, language.value === 'en');
    };
  }

  function printAgreement(a, text, en) {
    const frame = document.createElement('iframe');
    const printDate = new Intl.DateTimeFormat(en ? 'en-GB' : 'es-ES', {
      timeZone: 'Europe/Madrid', day: 'numeric', month: 'long', year: 'numeric'
    }).format(new Date());
    const filename = [a.agency, ...core.scopeHotels(a.scope).map(key => scopes[key]), en ? 'Agreement' : 'Acuerdo', a.year]
      .join(' - ').replace(/[\\/:*?"<>|\x00-\x1f]/g, '-');
    const signer = get('sales-name').value.trim();
    const marks = [0, 1].map(i => get('mark-' + i).files[0]).filter(Boolean).map(file => URL.createObjectURL(file));
    const labels = ['Firma adjunta', 'Sello adjunto'].filter((_, i) => get('mark-' + i).files.length);
    if (!marks.length && editable.includes(member.roleKey)) {
      for (const key of core.scopeHotels(a.scope)) {
        if (!get(key + '-signature')?.checked) continue;
        const preview = get(key + '-preview');
        if (!preview.naturalWidth) {
          if (!confirm('No está disponible la firma de ' + scopes[key] + '. ¿Imprimir sin esa firma?')) {
            get(key + '-options').open = true;
            get(key + '-file').focus();
            return;
          }
          continue;
        }
        labels.push('Firma de ' + scopes[key]);
        marks.push(preview.src);

      }
    }
    const logos = hotelDetails(a, en, true);
    frame.title = filename;
    frame.className = 'incentives-print-frame';
    frame.srcdoc = '<!doctype html><html lang="' + (en ? 'en' : 'es') + '"><head><meta charset="utf-8"><title>' +
      escape(filename) + '</title><style>' +
      '@page{size:A4;margin:14mm}body{font:10.25pt/1.28 Arial,sans-serif;color:#14243a;margin:0}header{border-bottom:2px solid #214d50;padding-bottom:8pt}h1{font-size:18pt;margin:0 0 4pt}h3{color:#214d50;font-size:11pt;margin:7pt 0 2pt;break-after:avoid}p{margin:0}table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{text-align:left;padding:5pt;border:1px solid #b9c9d4}th{background:#edf3f6}tr,section,header{break-inside:avoid}.signatures{display:flex;justify-content:space-between;margin-top:6pt}.signatures article{width:46%}.signatures p{border-top:1px solid #576774;padding-top:5pt}.terms p{white-space:pre-wrap}.logos,.marks{display:flex;align-items:center;gap:6pt}.logos{margin-top:5pt;font-size:8.5pt;line-height:1.35;text-align:center}.logos div{flex:1}.logos img{display:block;margin:0 auto 2pt;width:78pt;height:38pt;object-fit:contain}.marks{height:85pt}.marks img{max-width:48%;max-height:80pt}.marks img:only-child{max-width:100%}small{display:block;margin-top:6pt}' +
      'header{display:flex;align-items:center;gap:14pt;border-top:3pt solid #214d50;border-bottom:1pt solid #afc5c6;padding:10pt 0}' +
      '.identity{flex:1;min-width:0;overflow-wrap:anywhere}.period{font-size:9pt;letter-spacing:1pt;color:#21615e;font-weight:bold}' +
      'h1{font-size:17pt;line-height:1.18;margin:5pt 0 8pt}.agency{font-size:12pt;font-weight:bold}.ref{color:#466074;font-size:9pt}' +
      '.logos{margin:0;border-left:1pt solid #cadae0;padding-left:12pt;flex:0 0 183pt}.logos img{width:105pt;height:44pt;margin-bottom:4pt}' +
      '.joint{display:block}.joint .logos{border:0;padding:0;margin-top:8pt}.joint .logos div+div{border-left:1pt solid #cadae0}' +
      '.joint .logos img{height:36pt}.joint .agency{display:inline}.joint .ref{margin-left:10pt}' +
      '</style></head><body><header class="' + (a.scope === 'ambos' ? 'joint' : '') + '"><div class="identity"><div class="period">' +
      (a.status === 'draft' ? (en ? 'DRAFT · ' : 'BORRADOR · ') : '') + (en ? 'SEASON ' : 'TEMPORADA ') +
      escape(a.year) + '</div><h1>' + contractTitle(a, en) + '</h1><p class="agency">' + escape(a.agency) +
      '</p><span class="ref">' + agencyReference(a, en) + '</span>' +
      '</div><div class="logos">' + logos + '</div></header>' + documentTables(a, en) +
      '<div class="terms">' + text.split(/\n\s*\n/).map(block => {
        const [heading, ...lines] = block.trim().split('\n');
        return '<section><h3>' + escape(heading) + '</h3><p>' + escape(lines.join('\n')) + '</p></section>';
      }).join('') + '</div><section class="signatures"><article><div class="marks">' +
      marks.map((url, i) => '<img alt="' + escape(labels[i]) + '" src="' + escape(url) + '">').join('') + '</div><p>' +
      (en ? 'Sales representative' : 'Comercial') + (signer ? ' · ' + escape(signer) : '') +
      '</p><small>' + (en ? 'Date: ' : 'Fecha: ') + escape(printDate) + '</small></article><article><div class="marks"></div><p>' +
      (en ? 'Agency representative' : 'Por la agencia') + '</p><small>' + (en ? 'Name and date' : 'Nombre y fecha') +
      ' __________________</small></article></section></body></html>';
    frame.onload = () => {
      const printWindow = frame.contentWindow;
      const previous = document.title;
      function cleanup() {
        document.title = previous;
        marks.filter(url => url.startsWith('blob:')).forEach(url => URL.revokeObjectURL(url));
        frame.remove();
      }
      const failed = [...printWindow.document.images].filter(img => !img.naturalWidth);
      if (failed.length) {
        cleanup();
        return notice('No se pudo cargar: ' + failed.map(img => img.alt).join(', ') + '.');
      }
      document.title = filename;
      printWindow.addEventListener('afterprint', cleanup, { once: true });
      printWindow.focus();
      printWindow.print();
    };
    document.body.append(frame);
  }

  function nexusReservations(a) {
    const hotels = core.scopeHotels(a.scope);
    const launch = editable.includes(member.roleKey) && a.status !== 'closed' &&
      hotels.some(hotel => member.hotels.includes(hotel))
      ? '<form id="new-series" class="incentives-series">' +
        (hotels.length > 1 ? '<label>Hotel de la serie<select class="' + field + '" name="hotel">' +
          hotels.filter(hotel => member.hotels.includes(hotel)).map(hotel =>
            '<option value="' + hotel + '">' + escape(scopes[hotel]) + '</option>').join('') + '</select></label>'
          : '<input type="hidden" name="hotel" value="' + hotels[0] + '">') +
        '<button class="' + button + ' incentives-primary">Crear serie</button></form>' : '';
    if (groupsError) return launch + '<p>No se han podido consultar las reservas de Nexus.</p>';
    if (!groups) return launch + '<p>Cargando presupuestos y reservas de Nexus…</p>';
    const links = core.linkedGroups(a, agreements, groups, window.NexusBudgetStatus.isBudgetRecord);
    return launch + '<p class="mb-3 text-sm text-slate-600">Coincidencias por agencia, hotel y fechas de estancia. ' +
      'El rápel se calcula con el alojamiento a tarifa del acuerdo de las reservas confirmadas (pestaña Producción).</p>' +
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
    const intro = '<p class="mb-3 text-sm text-slate-600">Producción tomada de las reservas confirmadas en Nexus para esta agencia, hotel y ejercicio. ' +
      'Cuenta el alojamiento a tarifa del acuerdo, sin gratuidades, y pasa a elegible cuando la estancia ha terminado y el grupo está saldado. Importes ' +
      (a.base === 'iva' ? 'con IVA' : 'sin IVA') + '.</p>';
    if (a.closure?.rows) return intro + productionTable(a.closure.rows);
    if (groupsError) return intro + '<p>No se han podido consultar las reservas de Nexus.</p>';
    const rows = productionRows(a);
    if (!rows) return intro + '<p>Cargando reservas de Nexus…</p>';
    return intro + productionTable(rows);
  }

  function productionTable(rows) {
    const localDate = date => escape(String(date || '').split('-').reverse().join('/'));
    return table(['Localizador', 'Grupo', 'Hotel', 'Estancia', 'Hab.-noche acuerdo', 'Importe', 'Cómputo'],
      rows.map(row => ['<a class="font-semibold text-emerald-800 underline" href="Gestion-de-Grupos.html?reserva=' +
        encodeURIComponent(row.reserva) + '">' + escape(row.reserva) + '</a>', escape(row.grupo), escape(scopes[row.hotel] || ''),
        localDate(row.entrada) + ' – ' + localDate(row.salida), escape(row.noches), core.formatMoney(row.cents),
        escape(row.status === 'Reservado' ? 'Estancia pendiente' : row.status) +
          (row.outside ? ' · ' + escape(row.outside) + ' fuera de tarifa' : '')]));
  }

  function summary(a) {
    const t = totalsFor(a);
    const nextTier = a.tiers.find(tier => tier.nights > t.nights);
    const target = nextTier?.nights || a.tiers.at(-1)?.nights || 1;
    const progress = Math.max(0, Math.min(100, Math.round(100 * t.nights / target)));
    const metrics = [
      ['Noches elegibles', escape(t.nights)], ['Producción elegible', core.formatMoney(t.cents)],
      ['Tramo alcanzado', escape(t.rate) + ' %'], [a.closure ? 'Rápel aprobado' : 'Rápel estimado', core.formatMoney(t.incentive)]
    ];
    return '<dl class="incentives-metrics">' + metrics.map(([label, value]) =>
      '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>' +
      '<div class="incentives-progress"><div><strong>Próximo tramo</strong><span>' + nextTranche(t, a) + '</span></div>' +
      '<progress aria-label="Avance al próximo tramo" max="100" value="' + progress + '"></progress>' +
      '<p>' + escape(t.reserved) + ' noches reservadas · ' + escape(t.pending) + ' pendientes de cobro</p></div>' +
      '<h3 class="incentives-section-title">Producción elegible por hotel</h3>' +
      table(['Hotel', 'Noches', 'Importe'], Object.entries(t.byHotel).map(([hotel, v]) =>
        [escape(scopes[hotel]), escape(v.nights), core.formatMoney(v.cents)]));
  }

  function settlement(a) {
    const canClose = closers.includes(member.roleKey);
    const method = a.method === 'saldo' ? 'Saldo comercial' : 'Abono económico';
    const localDate = date => escape(String(date).split('-').reverse().join('/'));
    const settlementMetrics = values => '<dl class="incentives-metrics">' + values.map(([label, value]) =>
      '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
    if (!a.closure) {
      const ready = a.status === 'active' && today() > a.cutoff;
      const status = a.status === 'draft' ? 'Acuerdo pendiente de aprobación' :
        ready ? 'Pendiente de validación' : 'Pendiente de cierre del ejercicio';
      const action = canClose && a.status === 'active'
        ? '<p class="my-3 text-sm">Comprueba que la producción esté conciliada y que la agencia esté al corriente de pago.</p>' +
          '<button id="close" class="' + button + ' incentives-primary"' + (ready ? '' : ' disabled') + '>Validar y cerrar ejercicio</button>'
        : '';
      return '<h3 class="incentives-section-title">' + status + '</h3>' +
        settlementMetrics([['Modalidad', method], ['Fecha límite de cobro', localDate(a.cutoff)], ['Importe aprobado', '—']]) +
        action + '<p class="mt-4 text-sm text-slate-600">Los movimientos de abono o saldo se registran después del cierre.</p>';
    }
    const movements = a.movements || [];
    const remaining = a.remainingCents;
    return settlementMetrics([['Importe aprobado', core.formatMoney(a.closure.totals.incentive)],
      ['Pendiente de aplicar', core.formatMoney(remaining)], ['Modalidad', method], ['Fecha de cierre', localDate(a.closure.date)]]) +
      '<h3 class="incentives-section-title">Movimientos de liquidación</h3>' +
      table(['Fecha', 'Referencia', 'Importe'], movements.map(m => [escape(m.date), escape(m.reference), core.formatMoney(m.cents)])) +
      (canClose && remaining > 0 ? '<form id="movement" class="mt-4 flex flex-wrap items-end gap-3">' +
        '<label>Referencia del abono o reserva<input class="' + field + '" name="reference" maxlength="120" required></label>' +
        '<label>Importe (€)<input class="' + field + '" name="amount" type="number" min="0.01" max="' +
        remaining / 100 + '" step="0.01" required></label><button class="' + button + '">Registrar aplicación</button></form>' : '');
  }

  function renderDetail() {
    if (!current) return;
    const a = current;
    const tabs = { 'Datos fiscales': fiscalData, Condiciones: conditions, 'Redactar acuerdo': documentDraft, 'Reservas Nexus': nexusReservations, Producción: production, Seguimiento: summary, Liquidación: settlement };
    detail.hidden = false;
    const metadata = a.id ? '<p>' + agencyReference(a, false) + ' · ' + escape(scopes[a.scope]) + ' · Ejercicio ' + escape(a.year) + '</p>' : '';
    detail.innerHTML = '<header class="incentives-detail-heading"><div><h2>' + escape(a.agency || 'Nuevo acuerdo') +
      '</h2>' + metadata + '</div>' + (a.id ? badge(a.status) : '') + '</header>' +
      (a.id ? '<nav aria-label="Secciones del acuerdo" class="incentives-tabs">' + Object.keys(tabs).map(label =>
        '<button type="button" data-tab="' + label + '" aria-pressed="' + (tab === label) +
        '">' + label + '</button>').join('') + '</nav>' : '') +
      '<div class="incentives-detail-body">' + tabs[tab](a) + '</div>';
    detail.querySelectorAll('[data-tab]').forEach(node => {
      node.onclick = () => { tab = node.dataset.tab; fiscalEditing = false; renderDetail(); };
    });
    bindActions(a);
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    try {
      const result = await action();
      if (result === false) return;
      await load();
      if (result?.conditions) {
        const saved = agreements.find(item => item.id === current.id && item.scope === current.scope);
        if (!saved || JSON.stringify(agreementOptions(saved)) !== JSON.stringify(result.conditions.contractOptions) || ['gratuityRoom', 'gratuityMax', 'gratuityUnit', 'gratuityEvery', 'releaseDays', 'roomingDays', 'weekendMinimum', 'excludeSpecialDates'].some(key =>
          (saved[key] ?? (typeof result.conditions[key] === 'number' ? 0 : '')) !== result.conditions[key])) {
          throw new Error('No se han podido verificar las condiciones guardadas. Revisa las condiciones antes de imprimir.');
        }
        current = saved;
      }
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
    const guestsList = values.getAll('guests');
    const boards = values.getAll('board');
    const prices = values.getAll('price');
    const codes = values.getAll('tariffCode');
    const rates = values.getAll('tierRate');
    const tarifsByCode = new Map((current?.tariffs || []).map(t => [t.code, core.tariffDetails(t)]));
    const tariffs = values.getAll('roomType').map((roomType, i) => {
      const guests = Number(guestsList[i]);
      const board = boards[i];
      const priceCents = Math.round(Number(prices[i]) * 100);
      if (!core.roomTypes[roomType] || !core.boards[board] || ![1, 2, 3, 4].includes(guests) || !Number.isInteger(priceCents) || priceCents <= 0) {
        throw new Error('Completa el tipo de habitación, las personas, el régimen y el precio.');
      }
      const prior = tarifsByCode.get(codes[i]);
      const code = prior && (!prior.roomType || (prior.roomType === roomType && prior.guests === guests && prior.board === board))
        ? prior.code : core.tariffCode(roomType, guests, board);
      const tariff = { code, roomType, guests, board, priceCents };
      return { ...tariff, label: core.tariffDescription(tariff) };
    });
    const tiers = values.getAll('tierNights').map((value, i) => ({
      nights: Number(value), rate: Number(rates[i])
    })).sort((a, b) => a.nights - b.nights);
    if (!tariffs.length) throw new Error('Añade al menos una tarifa.');
    const payDays = values.getAll('payDays');
    const paymentPlan = values.getAll('payPercent').map((value, i) => ({ percent: Number(value), days: Number(payDays[i]) }))
      .sort((x, y) => y.days - x.days);
    if (paymentPlan.length && (paymentPlan.some(p => !(p.percent > 0) || !Number.isInteger(p.days) || p.days < 0) ||
        Math.abs(paymentPlan.reduce((sum, p) => sum + p.percent, 0) - 100) > 0.01)) {
      throw new Error('Los plazos de la forma de pago deben sumar 100 %.');
    }
    const gratuities = { gratuityUnit: data.gratuityUnit || '', gratuityEvery: Math.trunc(Number(data.gratuityEvery) || 0),
      gratuityMax: Math.trunc(Number(data.gratuityMax) || 0), gratuityRoom: data.gratuityUnit ? data.gratuityRoom || '' : '' };
    if (gratuities.gratuityUnit && !['doble', 'individual'].includes(gratuities.gratuityRoom)) {
      throw new Error('Elige habitación doble o individual para la gratuidad.');
    }
    if (gratuities.gratuityUnit && (gratuities.gratuityEvery < 1 || gratuities.gratuityMax < 0)) {
      throw new Error('Indica cada cuántas habitaciones o personas se concede una gratuidad.');
    }
    if (!gratuities.gratuityUnit) { gratuities.gratuityEvery = 0; gratuities.gratuityMax = 0; }
    const cancelPercents = values.getAll('cancelPercent');
    const cancellationTiers = values.getAll('cancelDays').map((value, i) => ({ days: Number(value), percent: Number(cancelPercents[i]) }))
      .sort((x, y) => y.days - x.days);
    if (cancellationTiers.some((t, i) => !Number.isInteger(t.days) || t.days < 0 || !(t.percent >= 0 && t.percent <= 100) ||
        (i && (t.days === cancellationTiers[i - 1].days || t.percent < cancellationTiers[i - 1].percent)))) {
      throw new Error('En cancelación, usa días distintos y una penalización que aumente al acercarse la llegada.');
    }
    if (data.penaltyTime) {
      if (!cancellationTiers.length) throw new Error('Añade un tramo de cancelación para fijar la hora de inicio.');
      cancellationTiers.forEach(t => { t.startTime = data.penaltyTime; });
    }
    const contractOptions = { pmsCode: (data.pmsCode || '').trim(), prepaymentPolicy: data.prepaymentPolicy || '' };
    for (const key of Object.keys(optionLabels)) contractOptions[key] = values.has(key);
    if ((contractOptions.noShow || contractOptions.earlyDeparture) && !cancellationTiers.length) {
      throw new Error('Añade un tramo de cancelación para incluir la no presentación o la salida anticipada.');
    }
    if (contractOptions.prepaymentPolicy && (!cancellationTiers.length || data.paymentMethod === 'credito' ||
        !paymentPlan.some(row => row.days > 0))) {
      throw new Error('Para definir la devolución de anticipos, indica un prepago y las condiciones de cancelación.');
    }
    if (contractOptions.prepaymentPolicy === 'untilPenalty' && !cancellationTiers.some(t => t.percent > 0)) {
      throw new Error('Indica cuándo empieza la penalización por cancelación.');
    }
    if (new Set(tariffs.map(t => t.code)).size !== tariffs.length ||
        new Set(tariffs.map(t => core.tariffCode(t.roomType, t.guests, t.board))).size !== tariffs.length ||
        tiers.some((tier, i) => i && (tier.nights === tiers[i - 1].nights || tier.rate <= tiers[i - 1].rate))) {
      throw new Error('Los códigos y umbrales deben ser únicos y los porcentajes deben aumentar.');
    }
    if (!data.agency.trim() || data.cutoff < year + '-12-31') throw new Error('Indica la agencia y una fecha límite igual o posterior al cierre del ejercicio.');
    const releaseDays = Number(data.releaseDays);
    const roomingDays = Number(data.roomingDays);
    if (![releaseDays, roomingDays].every(n => Number.isInteger(n) && n >= 0 && n <= 365)) {
      throw new Error('Los plazos operativos deben estar entre 0 y 365 días.');
    }
    if (data.paymentMethod !== 'credito' && paymentPlan.length > 1 && releaseDays < paymentPlan[0].days) {
      throw new Error('El release debe ser anterior o igual al primer depósito (' + paymentPlan[0].days + ' días antes).');
    }
    return { agency: data.agency.trim(), year, scope: data.scope, base: data.base, method: data.method,
      cutoff: data.cutoff, tariffs, tiers,
      paymentMethod: data.paymentMethod || '', paymentPlan, cancellationTiers, releaseDays, roomingDays,
      weekendMinimum: data.weekendMinimum || '', excludeSpecialDates: values.has('excludeSpecialDates'), contractOptions, ...gratuities };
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
    if (get('print-agreement')) bindDocument(a);
    const registration = get('fiscal-registration');
    if (registration) registration.onsubmit = event => {
      event.preventDefault();
      run(() => saveFiscalRegistration(a, registration));
    };
    if (get('fiscal-edit-open')) get('fiscal-edit-open').onclick = () => { fiscalEditing = true; renderDetail(); };
    if (get('fiscal-cancel')) get('fiscal-cancel').onclick = () => { fiscalEditing = false; renderDetail(); };
    const fiscalForm = get('fiscal-edit');
    if (fiscalForm) fiscalForm.onsubmit = event => {
      event.preventDefault();
      run(async () => {
        const company = Object.fromEntries([...new FormData(fiscalForm)].map(([key, value]) => [key, String(value).trim()]));
        const cif = String(company.Fiscal_CIF || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (cif.length < 8 || !company.Fiscal_RazonSocial) throw new Error('Indica la razón social y un identificador fiscal válido.');
        company.Fiscal_CIF = cif;
        // Una sola escritura sobre la ficha de empresa (se crea si solo existía en una reserva)
        await window.db.collection('companies').doc(cif).set({ ...company,
          incentiveAgencyNames: firebase.firestore.FieldValue.arrayUnion(core.normalizeName(a.agency)),
          updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        companyResults.set(companyKey(a), { records: [{ ...company, incentiveAgencyNames: [core.normalizeName(a.agency)] }] });
        fiscalEditing = false;
      });
    };
    const notes = get('notes-form');
    if (notes) notes.onsubmit = event => {
      event.preventDefault();
      const text = String(new FormData(notes).get('notes') || '').trim();
      run(() => update(a, a.status, () => ({ notes: text })));
    };
    const series = get('new-series');
    if (series) series.onsubmit = event => {
      event.preventDefault();
      const params = new URLSearchParams({ nuevaSerie: '1', agencia: a.agency, hotel: new FormData(series).get('hotel'), acuerdo: a.id, ambito: a.scope });
      window.location.assign('Presupuestos.html?' + params);
    };
    const form = get('conditions');
    if (form) get('include-rebate').onchange = event => {
      const fields = get('rebate-fields');
      fields.hidden = fields.disabled = !event.target.checked;
    };
    if (form) form.onclick = event => {
      const add = event.target.closest('[data-add]');
      const remove = event.target.closest('[data-remove]');
      if (add) {
        const key = add.dataset.add;
        const rows = form.querySelector('[data-rows="' + key + '"]');
        if (rows.children.length >= (key === 'tariffs' ? 100 : 30)) return;
        rows.insertAdjacentHTML('beforeend', editorRow(rowEditors[key], key === 'tariffs' ? ['estandar', 2, 'HD', ''] : ['', ''], true));
        rows.lastElementChild.querySelector('input').focus();
      }
      if (remove) {
        const row = remove.closest('.incentives-editor-row');
        if (row.parentElement.children.length > 1 || ['paymentPlan', 'cancellationTiers'].includes(row.parentElement.dataset.rows)) row.remove();
        else row.querySelectorAll('input, select').forEach(input => { input.value = ''; });
      }
    };
    if (form) form.onsubmit = event => {
      event.preventDefault();
      run(async () => {
        const fields = readConditions(form);
        if (a.id && a.status === 'active') {
          if (!confirm('El acuerdo ya está activo. ¿Guardar los cambios en sus condiciones?')) return false;
          const { scope, ...changes } = fields;
          await update(a, 'active', () => changes);
          return { conditions: fields };
        }
        if (a.id) {
          if (a.scope !== fields.scope) await moveDraft(a, fields);
          else await update(a, 'draft', () => fields);
          return { conditions: fields };
        }
        const agreement = { ...fields, rows: [], status: 'draft', updatedBy: member.uid };
        const ref = await collection(fields.scope).add(agreement);
        current = { ...agreement, id: ref.id };
        return { conditions: fields };
      });
    };
    if (get('activate')) get('activate').onclick = () => {
      if (form.reportValidity() && confirm('¿Confirmas la aprobación de las condiciones guardadas?')) run(() => update(a, 'draft', existing => {
        if (JSON.stringify(readConditions(form)) !== JSON.stringify({
          agency: existing.agency, year: existing.year, scope: existing.scope, base: existing.base,
          method: existing.method, cutoff: existing.cutoff,
          tariffs: existing.tariffs.map(t => {
            const { code, roomType, guests, board, priceCents } = core.tariffDetails(t);
            const tariff = { code, roomType, guests, board, priceCents };
            return { ...tariff, label: core.tariffDescription(tariff) };
          }),
          tiers: existing.tiers.map(t => ({ nights: t.nights, rate: t.rate })),
          paymentMethod: existing.paymentMethod || '', paymentPlan: existing.paymentPlan || [], cancellationTiers: (existing.cancellationTiers || []).map(t =>
            ({ days: t.days, percent: t.percent, ...(t.startTime ? { startTime: t.startTime } : {}) })),
          releaseDays: existing.releaseDays ?? 60, roomingDays: existing.roomingDays ?? 7,
          weekendMinimum: existing.weekendMinimum || '', excludeSpecialDates: !!existing.excludeSpecialDates, contractOptions: agreementOptions(existing),
          gratuityUnit: existing.gratuityUnit || '', gratuityEvery: existing.gratuityEvery || 0, gratuityMax: existing.gratuityMax || 0, gratuityRoom: existing.gratuityRoom || ''
        })) throw new Error('Guarda el borrador antes de aprobarlo.');
        return { status: 'active' };
      }));
    };
    if (get('close')) get('close').onclick = () => {
      if (confirm('¿Confirmas que la producción está conciliada, la agencia está al corriente y apruebas el cierre definitivo?')) {
        run(() => update(a, 'active', existing => {
          if (today() <= existing.cutoff) throw new Error('La fecha límite de cobro aún no ha pasado.');
          const rows = productionRows(existing);
          if (!rows) throw new Error('Espera a que se carguen las reservas de Nexus.');
          const totals = core.summarize(existing, rows);
          return { status: 'closed', closure: { date: today(), uid: member.uid, totals, rows }, movements: [],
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
    window.nexusListenGroups(window.db, snapshot => {
      groups = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id }));
      groupsError = false;
      if (agreements.length) renderList();
      if (current && (['Reservas Nexus', 'Producción', 'Seguimiento'].includes(tab) || (tab === 'Datos fiscales' && !get('fiscal-registration')))) renderDetail();
    }, error => {
      console.error(error);
      groupsError = true;
      if (current && (tab === 'Reservas Nexus' || (tab === 'Datos fiscales' && !get('fiscal-registration')))) renderDetail();
    });
    notice('Cargando acuerdos…');
    load().then(() => {
      get('new').hidden = !canEdit;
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
