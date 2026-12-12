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

  function summarize(agreement) {
    const totals = { nights: 0, cents: 0, reserved: 0, pending: 0, byHotel: {} };
    for (const row of agreement.rows) {
      const status = classify(row, agreement);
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

  const api = { columns, hotels, tiers, states, formatMoney, scopeHotels, rowKey, parseRows, classify, summarize };
  if (typeof module !== 'undefined') module.exports = api;
  else root.NexusIncentives = api;
})(globalThis);
