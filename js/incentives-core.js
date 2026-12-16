(function (root) {
  'use strict';
  const columns = ['hotel', 'factura', 'linea', 'estancia', 'codigo_tarifa', 'noches', 'importe', 'estado', 'motivo'];
  const hotels = { guadiana: 'Sercotel Guadiana', cumbria: 'Cumbria Spa&Hotel' };
  const tiers = [{ nights: 150, rate: 1 }, { nights: 250, rate: 2 }, { nights: 400, rate: 3 }, { nights: 600, rate: 4 }];
  const states = { draft: 'Borrador', active: 'Activo', closed: 'Cerrado' };
  const productionStates = { reservado: 'Reservado', pendiente: 'Pendiente de cobro', cobrado: 'Cobrado', excluido: 'Excluido' };
  const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const formatMoney = cents => money.format(cents / 100);
  const scopeHotels = scope => scope === 'ambos' ? Object.keys(hotels) : [scope];
  const rowKey = row => JSON.stringify([row.hotel, row.factura, row.linea]);
  const validDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;

  function parseRows(records, agreement) {
    const seen = new Set();
    return records.map((record, index) => {
      const row = Object.fromEntries(columns.map(name => [name, String(record[name] ?? '').trim()]));
      const fail = message => { throw new Error('Fila de datos ' + (index + 1) + ': ' + message); };
      if (!scopeHotels(agreement.scope).includes(row.hotel)) fail('hotel fuera del acuerdo');
      if (!row.factura || !row.linea || row.factura.length > 80 || row.linea.length > 80) fail('indica factura y línea únicas');
      if (!validDate(row.estancia) || Number(row.estancia.slice(0, 4)) !== agreement.year) fail('indica una fecha del ejercicio en formato AAAA-MM-DD');
      if (!row.codigo_tarifa || row.codigo_tarifa.length > 80) fail('indica el código de tarifa');
      if (!Object.hasOwn(productionStates, row.estado)) fail('estado de producción desconocido');
      if (!/^\d{1,5}$/.test(row.noches)) fail('las noches deben ser un entero no negativo');
      if (!/^\d{1,7}([.,]\d{1,2})?$/.test(row.importe)) fail('indica un importe sin separador de miles');
      if ((row.estado === 'excluido' && !row.motivo) || row.motivo.length > 160) fail('revisa el motivo de exclusión');
      const key = rowKey(row);
      if (seen.has(key)) fail('factura y línea repetidas en este archivo');
      seen.add(key);
      row.noches = Number(row.noches);
      row.cents = Math.round(Number(row.importe.replace(',', '.')) * 100);
      delete row.importe;
      return row;
    });
  }

  function classify(row, agreement) {
    if (row.estado === 'excluido' || row.motivo) return row.motivo || 'Excluida';
    if (!agreement.tariffs.some(tariff => tariff.code === row.codigo_tarifa)) return 'Tarifa fuera del acuerdo';
    if (row.estado !== 'cobrado') return productionStates[row.estado];
    return row.noches > 0 && row.cents > 0 ? 'Elegible' : 'Sin producción elegible';
  }

  function summarize(agreement, rows = agreement.rows || []) {
    const totals = { nights: 0, cents: 0, reserved: 0, pending: 0, byHotel: {} };
    for (const row of rows) {
      const status = row.status || classify(row, agreement);
      if (status === 'Reservado') totals.reserved += row.noches;
      if (status === 'Pendiente de cobro') totals.pending += row.noches;
      if (status !== 'Elegible') continue;
      const hotel = totals.byHotel[row.hotel] ??= { nights: 0, cents: 0 };
      hotel.nights += row.noches;
      hotel.cents += row.cents;
      totals.nights += row.noches;
      totals.cents += row.cents;
    }
    const next = agreement.tiers.find(tier => tier.nights > totals.nights);
    const reached = agreement.tiers.filter(tier => tier.nights <= totals.nights).at(-1);
    totals.rate = reached?.rate ?? 0;
    totals.incentive = Math.round(totals.cents * totals.rate / 100);
    totals.remaining = next ? next.nights - totals.nights : null;
    totals.nextRate = next?.rate ?? null;
    return totals;
  }

  function normalizeName(value) {
    return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().trim().replace(/\s+/g, ' ');
  }

  // Referencia de búsqueda local. La vinculación de reservas sigue usando el nombre.
  function agencyNumber(name) {
    const key = normalizeName(name);
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) {
      hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
    }
    return String(hash >>> 0).padStart(10, '0');
  }

  function matchesAgencySearch(name, query, pmsCode = '') {
    const term = normalizeName(query);
    if (normalizeName(name).includes(term)) return true;
    const digits = term.replace(/^(?:id agencia|agency id|id|pms|#)\s*/, '').replace(/[ -]/g, '');
    return /^\d+$/.test(digits) && (agencyNumber(name).includes(digits) || pmsCode.includes(digits));
  }

  function matchesAgreement(candidate, group, agencyName) {
    const agency = normalizeName(agencyName);
    const hotel = normalizeName(group.Hotel_Asignado || group.Hotel);
    const hotelKey = Object.keys(hotels).find(key => hotel.includes(key));
    if (!agency || normalizeName(candidate.agency) !== agency || !scopeHotels(candidate.scope).includes(hotelKey)) return false;
    const stays = group.isMultiSegment && group.segments?.length
      ? group.segments.map(stay => [stay.in, stay.out])
      : [[group.Entrada, group.Salida]];
    return stays.some(([arrival, departure]) => validDate(arrival) && validDate(departure) &&
      arrival < departure && arrival < (candidate.year + 1) + '-01-01' && departure > candidate.year + '-01-01');
  }

  function linkedGroups(agreement, agreements, groups, isBudgetRecord) {
    const byId = new Map(groups.flatMap(group => [group.uid, group.Reserva].filter(Boolean)
      .map(id => [String(id).trim(), group])));
    const hiddenQuoteIds = new Set(groups.filter(group => {
      const status = normalizeName(group.Com_Estado_Interno || group.Estado);
      return status.startsWith('confirm') || status === 'ok';
    }).flatMap(group => [group.sourceQuoteId, group.Presupuesto_Origen].filter(Boolean).map(id => String(id).trim())));
    return groups.flatMap(group => {
      const status = normalizeName(group.Com_Estado_Interno || group.Estado);
      if (['anul', 'cancel', 'desestim', 'caduc', 'desglos', 'baja'].some(prefix => status.includes(prefix)) ||
          group.splitCompleted === true || group.excludeFromStatistics === true) return [];
      const confirmed = status.startsWith('confirm') || status === 'ok';
      if (!confirmed && (!isBudgetRecord(group) ||
          [group.uid, group.Reserva].some(id => id && hiddenQuoteIds.has(String(id).trim())))) return [];
      const source = byId.get(String(group.sourceQuoteId || group.Presupuesto_Origen || '').trim());
      const agency = normalizeName(group['Empresa/Agencia'] || source?.['Empresa/Agencia']);
      if (!matchesAgreement(agreement, group, agency)) return [];
      const alternatives = agreements.filter(candidate => candidate.id !== agreement.id &&
        candidate.status === 'active' && matchesAgreement(candidate, group, agency));
      return [{ group, confirmed, ambiguous: alternatives.length > 0 }];
    }).sort((a, b) => String(a.group.Entrada || '').localeCompare(String(b.group.Entrada || '')));
  }

  const roomTypes = { estandar: 'Habitación estándar', cuadruple: 'Cuádruple', suite: 'Suite', suite_superior: 'Suite superior' };
  const boards = { HA: 'Solo alojamiento', HD: 'Alojamiento y desayuno', MP: 'Media pensión', PC: 'Pensión completa' };
  // AD y HD son lo mismo: se usa siempre HD (y HA en lugar de SA). Los acuerdos antiguos guardados con AD se leen como HD.
  const normalizeBoard = board => String(board || '').trim().toUpperCase().split(' ')[0].replace(/^AD$/, 'HD').replace(/^SA$/, 'HA');

  function tariffDetails(tariff) {
    if (tariff.roomType) return tariff.board && normalizeBoard(tariff.board) !== tariff.board ? { ...tariff, board: normalizeBoard(tariff.board) } : tariff;
    const label = String(tariff.label ?? '').trim();
    const legacy = /^(doble|individual)(?:\s+de uso individual)?\s+(HA|HD|AD|MP|PC)\s*[·-]\s*(\d+(?:[.,]\d{1,2})?)\s*€$/i.exec(label);
    if (!legacy) return tariff;
    return { ...tariff, roomType: 'estandar', guests: /^individual/i.test(label) || /uso individual/i.test(label) ? 1 : 2,
      board: normalizeBoard(legacy[2]), priceCents: Math.round(Number(legacy[3].replace(',', '.')) * 100) };
  }

  function tariffCode(roomType, guests, board) {
    if (roomType === 'estandar' && guests <= 2) return (guests === 1 ? 'INDIVIDUAL' : 'DOBLE') + '_' + board;
    return roomType.toUpperCase() + '_' + guests + 'P_' + board;
  }

  function tariffDescription(tariff) {
    return tariff.roomType ? roomTypes[tariff.roomType] + ' · ' + tariff.guests +
      (tariff.guests === 1 ? ' persona' : ' personas') + ' · ' + tariff.board + ' · ' + formatMoney(tariff.priceCents)
      : tariff.label;
  }

  // Acuerdo sin tramos = acuerdo de tarifas sin rápel por volumen
  const hasRebate = a => (a?.tiers || []).length > 0;

  function stayClauses(a, lang = 'es') {
    const en = lang === 'en';
    const clauses = [];
    const options = a.contractOptions || {};
    const rates = [];
    if (options.vatIncluded) rates.push(en ? 'Rates include VAT.' : 'Las tarifas incluyen el IVA.');
    if (options.nonCommissionable) rates.push(en ? 'Rates are non-commissionable.' : 'Las tarifas no son comisionables.');
    if (rates.length) clauses.push({ title: en ? 'Rate conditions' : 'Condiciones de las tarifas', body: rates.join(' ') });
    const minimum = {
      night: en ? 'A minimum stay of two nights is required for any stay that includes a Friday or Saturday night.'
        : 'Toda estancia que incluya la noche del viernes o del sábado deberá ser de al menos dos noches.',
      arrival: en ? 'A minimum stay of two nights is required for Friday or Saturday arrivals.'
        : 'Las llegadas en viernes o sábado requieren una estancia mínima de dos noches.',
      both: en ? 'Friday and Saturday nights must be booked together.'
        : 'Las noches del viernes y del sábado deberán reservarse juntas.'
    };
    if (Object.hasOwn(minimum, a.weekendMinimum)) {
      clauses.push({ title: en ? 'Minimum stay' : 'Estancia mínima', body: minimum[a.weekendMinimum] });
    }
    if (a.excludeSpecialDates) {
      clauses.push({ title: en ? 'Excluded dates' : 'Fechas excluidas',
        body: en ? 'The agreed rates do not apply on public holidays, during long holiday weekends or on dates of special events in Ciudad Real.'
          : 'Las tarifas acordadas no se aplican en festivos, puentes ni durante eventos especiales en Ciudad Real.' });
    }
    return clauses;
  }

  function agreementText(a) {
    const hotelsText = scopeHotels(a.scope).map(key => hotels[key]).join(' y ');
    if (!hasRebate(a)) return [
      'Vigencia y alcance',
      'El acuerdo se aplica a ' + a.agency + ' para estancias del 1 de enero al 31 de diciembre de ' + a.year + ' en ' + hotelsText + '.',
      ...(tariffsText(a) ? ['Tarifas acordadas', tariffsText(a)] : []),
      ...(gratuityText(a) ? ['Gratuidades', gratuityText(a)] : []),
      'Condiciones de aplicación',
      'Tarifas sujetas a disponibilidad y a confirmación del hotel. El acuerdo no garantiza cupos.',
      ...stayClauses(a).flatMap(c => [c.title, c.body]),
      ...(paymentText(a) ? ['Forma de pago', paymentText(a)] : []),
      ...(cancellationText(a) ? ['Condiciones de cancelación', cancellationText(a)] : [])
    ];
    return [
      'Vigencia y alcance',
      'El acuerdo se aplica a ' + a.agency + ' para estancias del 1 de enero al 31 de diciembre de ' + a.year + ' en ' + hotelsText + '.' +
        (a.scope === 'ambos' ? ' La producción de los dos hoteles se suma para determinar el tramo.' : ''),
      ...(tariffsText(a) ? ['Tarifas acordadas', tariffsText(a)] : []),
      ...(gratuityText(a) ? ['Gratuidades', gratuityText(a)] : []),
      'Producción elegible',
      'Se computan las habitaciones-noche efectivamente ocupadas, facturadas y cobradas hasta el ' +
        a.cutoff.split('-').reverse().join('/') + ', correspondientes a las tarifas del acuerdo. Se excluyen cancelaciones, no presentados, gratuidades, extras y servicios complementarios.',
      'Cálculo del incentivo',
      (tiersText(a) ? tiersText(a) + ' ' : '') + 'El porcentaje del tramo alcanzado se aplica al total de la producción elegible ' +
        (a.base === 'iva' ? 'con IVA incluido' : 'sin IVA') + '. Por debajo del primer umbral no se genera incentivo.',
      'Condiciones de aplicación',
      'La agencia deberá estar al corriente de sus obligaciones de pago. El incentivo es incompatible con otros descuentos o incentivos adicionales salvo autorización expresa. El acuerdo está sujeto a disponibilidad y no garantiza cupos.',
      ...stayClauses(a).flatMap(c => [c.title, c.body]),
      ...(paymentText(a) ? ['Forma de pago', paymentText(a)] : []),
      ...(cancellationText(a) ? ['Condiciones de cancelación', cancellationText(a)] : []),
      'Liquidación',
      'Administración verificará la producción una vez cerrado el ejercicio. El incentivo se liquidará ' +
        (a.method === 'saldo' ? 'como saldo comercial para futuras reservas.' : 'mediante un abono económico.') +
        ' La renovación se revisará en función de los resultados del ejercicio.'
    ];
  }

  function gratuityText(terms, lang = 'es') {
    const every = Number(terms?.gratuityEvery);
    if (!terms?.gratuityUnit || !(every > 0)) return '';
    const people = terms.gratuityUnit === 'personas';
    const max = Number(terms.gratuityMax);
    const room = ['doble', 'individual'].includes(terms.gratuityRoom) ? terms.gratuityRoom : '';
    if (lang === 'en') {
      const type = room === 'doble' ? 'double' : room ? 'single' : '';
      const free = people && room !== 'individual' ? 'One guest stays free' + (type ? ' in a ' + type + ' room' : '')
        : 'One ' + (type ? type + ' ' : '') + 'room is complimentary';
      const unit = people && room !== 'individual' ? 'guest' : 'room';
      return free + ' for every ' + every + (people ? ' paying guests' : ' paid rooms') + ' per night.' +
        (max > 0 ? ' Maximum per group: ' + max + ' complimentary ' + unit + (max === 1 ? '' : 's') + '.' : '') +
        (hasRebate(terms) ? ' Complimentary stays do not count towards eligible revenue.' : '');
    }
    const free = people && room !== 'individual' ? 'una plaza gratuita' + (room ? ' en habitación ' + room : '')
      : 'una habitación' + (room ? ' ' + room : '') + ' gratuita';
    const unit = people && room !== 'individual' ? (max === 1 ? 'plaza gratuita' : 'plazas gratuitas')
      : (max === 1 ? 'habitación gratuita' : 'habitaciones gratuitas');
    return 'Se concede ' + free + ' por cada ' + every + (people ? ' personas de pago' : ' habitaciones de pago') + ' y noche.' +
      (max > 0 ? ' Máximo por grupo: ' + max + ' ' + unit + '.' : '') +
      (hasRebate(terms) ? ' Las gratuidades no computan como producción.' : '');
  }

  function tariffsText(a) {
    const rates = (a.tariffs || []).map(tariffDetails).filter(t => t.roomType)
      .map(t => roomTypes[t.roomType] + ' para ' + t.guests + (t.guests === 1 ? ' persona' : ' personas') + ' en ' +
        (boards[t.board] || t.board).toLowerCase() + ': ' + formatMoney(t.priceCents) + ' por habitación y noche');
    return rates.length ? 'Las tarifas acordadas son: ' + rates.join('; ') + '. Otros tipos de habitación o regímenes se cotizarán aparte.' : '';
  }

  function tiersText(a) {
    const tiersList = (a.tiers || []).map(t => 'desde ' + t.nights + ' habitaciones-noche, ' + t.rate + ' %');
    return tiersList.length ? 'Tramos de rápel anual: ' + tiersList.join('; ') + '.' : '';
  }

  const paymentMethods = { transferencia: 'transferencia bancaria', tarjeta: 'tarjeta', credito: 'crédito' };

  // Forma de pago estructurada: tramos de % con días antes de la llegada
  function paymentText(terms) {
    const method = terms?.paymentMethod;
    if (method === 'credito') return 'Pago a crédito según las condiciones de crédito acordadas por escrito.';
    const plan = (terms?.paymentPlan || []).filter(row => Number(row.percent) > 0);
    if (!plan.length) return method ? 'Pago mediante ' + paymentMethods[method] + '.' : '';
    const parts = plan.map(row => Number(row.percent) + ' % ' + (Number(row.days) > 0
      ? Number(row.days) + ' días antes de la llegada' : 'a la llegada'));
    return 'Pago ' + (method ? 'mediante ' + paymentMethods[method] + ': ' : 'en ') + parts.join('; ') + '.';
  }

  // Cancelación estructurada: a partir de N días o menos antes de la llegada, % de penalización
  function prepaymentPolicy(terms) {
    const options = terms?.contractOptions;
    return options?.prepaymentPolicy ?? (options?.refundUntilPenalty ? 'untilPenalty' : '');
  }

  function cancellationText(terms, lang = 'es') {
    const tiers = [...(terms?.cancellationTiers || [])].sort((x, y) => y.days - x.days);
    if (!tiers.length) return '';
    const en = lang === 'en';
    const days = n => n + (en ? (n === 1 ? ' day' : ' days') : (n === 1 ? ' día' : ' días'));
    const threshold = Number(tiers[0].days);
    const policy = prepaymentPolicy(terms);
    const free = policy === 'never'
      ? (en ? 'no additional cancellation fee. Any prepayments are retained' : 'sin gastos adicionales de cancelación. No se devuelven los anticipos')
      : (en ? 'free cancellation' : 'cancelación gratuita');
    const period = en
      ? (threshold ? 'More than ' + days(threshold) + ' before arrival' : 'Before the day of arrival')
      : (threshold ? 'Con más de ' + days(threshold) + ' de antelación' : 'Antes del día de llegada');
    const start = tiers[0].startTime;
    const timed = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(start) && tiers.every(t => t.startTime === start);
    const previous = timed && start !== '00:00'
      ? new Date(Date.parse('2000-01-01T' + start + ':00Z') - 60000).toISOString().slice(11, 16) : '';
    const until = en ? (previous ? 'through ' + previous : 'before 00:00')
      : (previous ? 'hasta las ' + previous + ' inclusive' : 'antes de las 00:00');
    const when = n => n ? days(n) + (en ? ' before arrival' : ' antes de la llegada')
      : (en ? 'on the day of arrival' : 'el día de llegada');
    const lines = [];
    if (timed) {
      const condition = policy === 'never' ? (en ? ' if no prepayment has been made' : ' si no se ha realizado ningún anticipo') : '';
      lines.push(en ? '• Free cancellation ' + until + ' (hotel local time) ' + when(threshold) + condition + '.'
        : '• Cancelación gratuita ' + until + ' (hora local del hotel), ' + when(threshold) + condition + '.');
    } else lines.push('• ' + period + ': ' + free + '.');
    tiers.forEach((tier, i) => {
      const high = Number(tier.days);
      const low = i + 1 < tiers.length ? Number(tiers[i + 1].days) + 1 : 0;
      let period;
      if (timed) {
        period = (en ? 'From ' + start + ' (hotel local time) ' : 'Desde las ' + start + ' (hora local del hotel), ') + when(high);
        if (i + 1 < tiers.length) period += ' ' + until + ' ' + when(Number(tiers[i + 1].days));
      } else if (high === 0) period = en ? 'On the day of arrival' : 'El día de llegada';
      else if (low === 0) period = en ? days(high) + ' or less before arrival' : 'Con ' + days(high) + ' o menos de antelación';
      else if (low === high) period = en ? days(high) + ' before arrival' : 'Con ' + days(high) + ' de antelación';
      else period = en ? low + ' to ' + days(high) + ' before arrival' : 'Entre ' + low + ' y ' + days(high) + ' antes de la llegada';
      const percent = Number(tier.percent).toLocaleString(en ? 'en-GB' : 'es-ES');
      const charge = Number(tier.percent) === 0 ? free
        : en ? percent + '% of the cost of the cancelled services'
          : 'se cobrará el ' + percent + ' % del importe de los servicios cancelados';
      lines.push('• ' + period + ': ' + charge + '.');
    });
    lines.push(en ? '• All cancellations, whether full or partial, must be submitted in writing.'
      : '• Las cancelaciones, tanto totales como parciales, deberán comunicarse por escrito.');
    const options = terms.contractOptions || {};
    if (policy === 'never') {
      lines.push(en
        ? '• All prepayments are non-refundable from the date of payment and count towards any cancellation fee.'
        : '• Los anticipos no son reembolsables desde el momento del pago y se descuentan de la penalización que corresponda.');
    } else if (policy === 'always') {
      lines.push(en
        ? '• All prepayments are refundable. Any applicable cancellation fees are charged separately.'
        : '• Los anticipos son siempre reembolsables. Las penalizaciones aplicables se cobran por separado.');
    } else if (policy === 'untilPenalty') {
      lines.push(en
        ? '• Prepayments are refunded during the free cancellation period and are non-refundable thereafter.'
        : '• Los anticipos se devuelven durante el período de cancelación gratuita. Después, no son reembolsables.');
    }
    const legacy = tiers.some(t => t.fullStayCharges === true);
    if (options.noShow ?? legacy) {
      lines.push(en ? '• No-show: 100% of the booked stay will be charged for each room not taken up.'
        : '• No presentación: se cobrará el 100 % de la estancia reservada por cada habitación no ocupada.');
    }
    if (options.earlyDeparture ?? legacy) {
      lines.push(en ? '• Early departure: 100% of the remaining nights will be charged for each affected room.'
        : '• Salida anticipada: se cobrará el 100 % de las noches pendientes de cada habitación afectada.');
    }
    return lines.join('\n');
  }

  function parseSeriesDates(text, convertDate) {
    const seen = new Set();
    return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((line, i) => {
      const pair = line.split(/\s*[;\t]\s*|\s+[–—-]\s+/);
      const [arrival, departure] = pair.map(convertDate);
      if (pair.length !== 2 || !validDate(arrival) || !validDate(departure) || departure <= arrival) {
        throw new Error('Revisa la línea ' + (i + 1) + '. Introduce entrada y salida separadas por punto y coma.');
      }
      const key = arrival + '/' + departure;
      if (seen.has(key)) throw new Error('La línea ' + (i + 1) + ' repite una estancia.');
      seen.add(key);
      return { in: arrival, out: departure };
    });
  }

  function quoteTariff(agreement, date, room, board, guests) {
    if (agreement.status !== 'active' || !validDate(date) || Number(date.slice(0, 4)) !== agreement.year) return null;
    const type = normalizeName(room);
    const roomType = type.startsWith('doble') ? 'estandar' : type.startsWith('cuadruple') ? 'cuadruple'
      : type === 'suite superior' ? 'suite_superior' : type === 'suite' ? 'suite' : '';
    const regime = normalizeBoard(board);
    return agreement.tariffs.map(tariffDetails).find(t =>
      t.roomType === roomType && t.board === regime && t.guests === Number(guests)) || null;
  }

  // Producción a partir de las reservas confirmadas de Nexus: alojamiento a tarifa del acuerdo,
  // sin gratuidades, que cuenta como elegible una vez finalizada la estancia.
  function roomGuests(room) {
    const type = normalizeName(room);
    if (type.includes('uso individual')) return 1;
    if (type.includes('cuadruple')) return 4;
    if (type.includes('supletoria') || type.includes('triple')) return 3;
    return 2;
  }

  // Mismo criterio que "Saldado" en Gestión de Grupos: todos los tramos con importe cobrados o pagado ≥ total
  function isPaid(group) {
    let plan = group.PaymentPlan_JSON;
    try { if (typeof plan === 'string') plan = JSON.parse(plan || '[]'); } catch (e) { plan = []; }
    const payable = (Array.isArray(plan) ? plan : []).filter(row => (parseFloat(row.amount) || 0) > 0);
    if (payable.length && payable.every(row => ['COBRADO', 'PAGADO'].includes(String(row.status || '').toUpperCase()))) return true;
    const total = parseFloat(String(group['Importe(*)'] ?? group.Importe ?? 0).replace(',', '.')) || 0;
    const paid = parseFloat(group.Com_Pagado || 0) || 0;
    return total > 0 && total - paid <= 0.05;
  }

  function productionFromGroups(agreement, links, today) {
    const vatFactor = agreement.base === 'iva' ? 1 : 1.1;
    return links.filter(link => link.confirmed).map(({ group }) => {
      const hotelName = normalizeName(group.Hotel_Asignado || group.Hotel);
      const hotel = Object.keys(hotels).find(key => hotelName.includes(key));
      const arrival = String(group.Entrada || '').slice(0, 10);
      const departure = String(group.Salida || '').slice(0, 10);
      let nights = 0, cents = 0, outside = 0;
      if (validDate(arrival) && validDate(departure)) {
        for (let d = new Date(arrival + 'T00:00:00Z'); d.toISOString().slice(0, 10) < departure; d.setUTCDate(d.getUTCDate() + 1)) {
          const date = d.toISOString().slice(0, 10);
          if (Number(date.slice(0, 4)) !== agreement.year) continue;
          const day = group.dailyConfig?.[date] || {};
          const counts = group.isMultiSegment ? (day.counts || {}) : { ...(group.roomCounts || {}), ...(day.counts || {}) };
          const board = day.board || group['Régimen'] || 'HD';
          for (const [room, count] of Object.entries(counts)) {
            const paid = Math.max(0, Number(count || 0) - Number(day.gratuities?.[room] || 0));
            const price = Number(day.prices?.[room]);
            if (!paid || !(price > 0)) continue;
            const tariff = quoteTariff(agreement, date, room, board, roomGuests(room));
            if (day.tariffMode === 'agreement' || (tariff && Math.abs(tariff.priceCents - Math.round(price * 100)) <= 1)) {
              nights += paid;
              cents += Math.round(price * paid * 100 / vatFactor);
            } else outside += paid;
          }
        }
      }
      const status = !nights ? 'Tarifa fuera del acuerdo' : departure > today ? 'Reservado'
        : isPaid(group) ? 'Elegible' : 'Pendiente de cobro';
      return { hotel, reserva: group.Reserva || group.uid, grupo: group['Nombre del Grupo'] || group.Grupo || '',
        entrada: arrival, salida: departure, noches: nights, cents, outside, status };
    }).sort((a, b) => a.entrada.localeCompare(b.entrada));
  }

  const api = { prepaymentPolicy, stayClauses, agencyNumber, matchesAgencySearch, hasRebate, gratuityText, paymentMethods, paymentText, cancellationText, productionFromGroups, columns, hotels, tiers, states, formatMoney, scopeHotels, rowKey, parseRows, classify, summarize, linkedGroups, matchesAgreement, normalizeName, roomTypes, boards, normalizeBoard, tariffDetails, tariffCode, tariffDescription, agreementText, parseSeriesDates, quoteTariff };
  if (typeof module !== 'undefined') module.exports = api;
  else root.NexusIncentives = api;
})(globalThis);
