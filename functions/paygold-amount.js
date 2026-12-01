'use strict';

const hotels = {
  cumbria: ['cumbria', 'cumbria spa&hotel', 'cumbria spa & hotel'],
  guadiana: ['guadiana', 'sercotel guadiana', 'hotel guadiana']
};
function matchesHotel(name, hotel) {
  return Object.hasOwn(hotels, hotel) && hotels[hotel].includes(String(name || '').trim().toLowerCase());
}

const MAX_BONO_CENTS = 200000; // 2.000 € por enlace de bono

// Reserva anulada o cancelada en cualquiera de las apps (Spa: status 'anulada';
// MesaChef: estado 'anulado'/'cancelada'; Grupos: Estado 'ANULADA'/'cancelada')
const CANCELLED_WORDS = ['anulada', 'anulado', 'cancelada', 'cancelado', 'cancelled', 'canceled'];
function isCancelled(row) {
  if (!row) return false;
  if (row.anulada === true || row.anulado === true || row.cancelled === true || row.cancelada === true) return true;
  return ['status', 'estado', 'Estado', 'estadoReserva', 'estado_reserva', 'Status', 'bookingStatus']
    .some(k => CANCELLED_WORDS.includes(String(row[k] ?? '').trim().toLowerCase()));
}
const CANCELLED = 'CANCELLED';

function cents(value) {
  // Números guardados como double (p. ej. total: 1735.3000000000002) se redondean al céntimo.
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value < 0) return NaN;
    const r = Math.round(value * 100);
    return Number.isSafeInteger(r) ? r : NaN;
  }
  let text = String(value ?? '').trim();
  if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(text)) text = text.replace(/\./g, '');
  text = text.replace(',', '.');
  if (!/^\d+(\.(\d{1,2}|\d{4,}))?$/.test(text)) return NaN; // 3 decimales podría ser un millar
  const result = Math.round(Number(text) * 100);
  return Number.isSafeInteger(result) ? result : NaN;
}

// Participante de Grandes Eventos (MesaChef): el total se calcula con los precios del evento,
// igual que la pantalla (adultos × precio adulto + niños × precio niño; 0 si "servicio incluido").
function participantFinances(row, ev) {
  const total = row?.servicioIncluido ? 0
    : (Number(row?.adultos) || 0) * cents(ev?.precioAdulto || 0) + (Number(row?.ninos) || 0) * cents(ev?.precioNino || 0);
  const pagos = Array.isArray(row?.pagos) ? row.pagos : [];
  const paidCents = pagos.reduce((sum, p) => sum + (cents(p?.amount ?? 0) || 0), 0);
  return { total: Number.isSafeInteger(total) ? total : NaN, paid: paidCents };
}

function paid(p) {
  return ['pagado','cobrado'].includes(String(p.status).trim().toLowerCase());
}

function groupFinances(row) {
  const rawPlan = row.PaymentPlan_JSON || [];
  const plan = Array.isArray(rawPlan) ? rawPlan : JSON.parse(rawPlan);
  if (!Array.isArray(plan)) throw new Error('Plan de pagos incorrecto');
  const planTotal = plan.reduce((sum,p) => sum + cents(p.amount), 0);
  const storedTotal = [row.Com_Total, row.Total, row.total, row['Importe(*)']].find(value => value != null && value !== '');
  const total = storedTotal === undefined ? planTotal : cents(storedTotal);
  const received = Math.max(cents(row.Com_Pagado || 0), plan.filter(paid).reduce((sum,p) => sum + cents(p.amount), 0));
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(received))
    throw new Error('Importes de grupo incorrectos');
  return {plan, total, received};
}

// Una reserva de Grupos puede tener varias filas en "groups" (una por línea) con el mismo
// nº de reserva y hotel: son la misma reserva y la app escribe los datos de pago en todas.
async function findGroupRows(db, hotel, ref) {
  const text = String(ref ?? '').trim();
  if (!text) return [];
  const keys = [text];
  const number = Number(text);
  if (Number.isSafeInteger(number) && number >= 0 && String(number) === text) keys.push(number);
  const snapshots = await Promise.all(keys.map(key => db.collection('groups').where('Reserva', '==', key).get()));
  const seen = new Set();
  return snapshots.flatMap(snapshot => snapshot.docs)
    .filter(doc => !seen.has(doc.id) && seen.add(doc.id))
    .filter(doc => matchesHotel(doc.data().Hotel_Asignado, hotel));
}

// Fila principal de la reserva: la que tiene plan de pagos (si hay varias filas).
function mainGroupRow(rows) {
  const hasPlan = d => { const v = d.data().PaymentPlan_JSON; return Array.isArray(v) ? v.length > 0 : !!v && v !== '[]'; };
  return rows.find(hasPlan) || rows[0] || null;
}
async function findGroup(db, hotel, ref) {
  return mainGroupRow(await findGroupRows(db, hotel, ref));
}


// Total de una reserva de MesaChef. Salones no guarda "total": se suma la columna Tot de sus servicios.
function mesaChefDocTotal(row) {
  const direct = row.total ?? row.totalReserva ?? row.importeTotal ?? row.precioTotal ?? row.importe;
  if (direct !== undefined && direct !== null && direct !== '' && Number(direct) > 0) return Number(direct);
  if (Array.isArray(row.servicios)) {
    return row.servicios.reduce((sum, s) => {
      if (!s || typeof s !== 'object') return sum;
      const t = s.total !== undefined ? Number(s.total) : Number(s.uds || 0) * Number(s.precio || 0);
      return sum + (Number.isFinite(t) ? t : 0);
    }, 0);
  }
  return Number(direct) || 0;
}

async function resolvePayGoldAmount(db, app, hotel, ref, selection, reservationDocId = '') {
  const selected = cents(selection);
  if (!(selected > 0)) return null;
  if (app === 'spa') {
    if (hotel !== 'cumbria') return null;
    // Bonos locales de Cumbria Bienestar (LOC-AAAA-NNNN / Tarj-...): el enlace se genera antes de
    // guardar el bono, así que no hay documento con el que comparar. Lo genera personal autorizado
    // y se limita el importe. (Los bonos de la tienda online, BONO..., tienen su propio sistema.)
    if (/^(LOC-\d{4}-\d+|TARJ-[A-Z0-9-]+)$/i.test(String(ref).trim()))
      return selected <= MAX_BONO_CENTS ? selected / 100 : null;
    const { findSpaDoc } = require('./redsys-core/adapters/gestspa-adapter');
    const { getSpaFirestore } = require('./redsys-core/core/firebase-clients');
    const result = await findSpaDoc(getSpaFirestore(), '', ref);
    if (!result) return null;
    const row = result.doc.data();
    if (isCancelled(row)) return CANCELLED;
    const total = cents(row.precio_total ?? row.precio ?? row['Importe(*)']);
    const received = row.payment?.paid ?? row.paid_amount ?? row.pagado ?? 0;
    const balance = total - (received === true ? total : cents(received === false ? 0 : received));
    // Cualquier importe > 0 hasta lo pendiente (importe personalizado permitido)
    return selected <= balance ? selected / 100 : null;
  }
  if (app === 'mesachef') {
    const collections = { RES:'reservas_restaurante', EVT:'reservas_salones', GE:'participantes_eventos' };
    const collection = collections[ref.split('-')[0]];
    if (!collection) return null;
    const { findMesaChefDoc } = require('./redsys-core/adapters/mesachef-adapter');
    const { getMesaChefFirestore } = require('./redsys-core/core/firebase-clients');
    const mcDb = getMesaChefFirestore();
    let doc = null;
    if (reservationDocId) {
      // Ficha concreta: debe existir y llevar ese mismo código (evita cobrar contra otra ficha)
      const snap = await mcDb.collection(collection).doc(reservationDocId).get();
      const d = snap.exists ? snap.data() : null;
      const refUp = String(ref).trim().toUpperCase();
      const codes = d ? [d.paygoldRef, d.referencia, d.numeroReserva ? 'EVT-' + d.numeroReserva : ''] : [];
      if (!d || !codes.some(v => String(v || '').trim().toUpperCase() === refUp)) return null;
      doc = snap;
    } else {
      doc = await findMesaChefDoc(mcDb, collection, '', ref);
    }
    const row = doc?.data();
    if (row && collection === 'participantes_eventos') {
      const evSnap = row.eventoId ? await mcDb.collection('grandes_eventos').doc(String(row.eventoId)).get() : null;
      const ev = evSnap && evSnap.exists ? evSnap.data() : null;
      if (!ev || !matchesHotel(ev.hotel, hotel)) return null;
      if (isCancelled(row) || isCancelled(ev)) return CANCELLED;
      const { total, paid: paidCents } = participantFinances(row, ev);
      const pending = total - paidCents;
      return Number.isSafeInteger(pending) && selected <= pending ? selected / 100 : null;
    }
    if (!row || !matchesHotel(row.hotel ?? row.Hotel_Asignado, hotel)) return null;
    if (isCancelled(row)) return CANCELLED;
    const received = cents(row.fianzaPagada ?? row.senalPagada ?? row.totalPagado ?? 0);
    const balance = cents(mesaChefDocTotal(row)) - received;
    const deposit = cents(row.fianzaAcordada ?? row.senalAcordada ?? row.campoPaygoldAmount ?? row.fianza ?? row.senal) - received;
    // Fianza / señal escrita en la reserva (campo PayGold de MesaChef)
    const typed = cents(row.paygoldAmount || 0);
    // Cualquier importe > 0 hasta lo pendiente (fianza, señal o importe personalizado)
    void deposit; void typed;
    return selected <= balance ? selected / 100 : null;
  }
  if (app !== 'grupos' || /^PRES-/i.test(ref)) return null;
  const doc = await findGroup(db, hotel, ref);
  if (!doc) return null;
  const row = doc.data();
  if (isCancelled(row)) return CANCELLED;
  const {plan, total, received} = groupFinances(row);
  const balance = total - received;
  void plan;
  // Cualquier importe > 0 hasta lo pendiente del grupo (tramos, 30 %, total o importe personalizado)
  return selected <= balance ? selected / 100 : null;
}
module.exports = { resolvePayGoldAmount, mesaChefDocTotal, participantFinances, isCancelled, CANCELLED, findGroup, findGroupRows, mainGroupRow, matchesHotel, groupFinances, cents, paid };
