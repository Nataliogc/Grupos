"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
var BUDGET_MODEL_TEMPLATES = [{
  "title": "Validez de la oferta",
  "body": "Cotización válida durante 7 días naturales desde la fecha de envío. Transcurrido este plazo, tarifas y disponibilidad deberán ser revisadas."
}, {
  "title": "Disponibilidad y bloqueo",
  "body": "La disponibilidad indicada no supone reserva en firme. Las habitaciones solo quedarán bloqueadas mediante confirmación expresa por escrito del hotel."
}, {
  "title": "Condiciones comerciales",
  "body": "Tarifas especiales aplicables exclusivamente a este grupo y no acumulables a otras ofertas, descuentos o comisiones, salvo acuerdo por escrito. Gratuidad: 1 habitación individual por cada 25 personas de pago."
}, {
  "title": "Modificaciones",
  "body": "Cualquier cambio en fechas, número de habitaciones, régimen o servicios podrá implicar una revisión de tarifas, disponibilidad y condiciones."
}, {
  "title": "Confirmación definitiva",
  "body": "Las condiciones de pago, release y plazos operativos indicadas en esta propuesta son las que se aplicarán a la reserva. Las condiciones de cancelación, no show y modificaciones se detallarán en la confirmación definitiva."
}];
var CONF_MODEL_TEMPLATES = [{
  "title": "Confirmación del grupo",
  "body": "La reserva del grupo quedará confirmada una vez aceptada la propuesta por escrito y cumplidas las condiciones de confirmación establecidas por el hotel. Para mantener la reserva deberán respetarse los plazos de pago, condiciones de cancelación, fecha de release, envío de rooming list, confirmación de menús y demás condiciones recogidas en la presente propuesta."
}, {
  "title": "Depósito, pagos y release",
  "body": "Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos."
}, {
  "title": "Cancelaciones parciales o totales",
  "body": "Cualquier cancelación, ya sea total o parcial, deberá comunicarse siempre **por escrito**. Se aplicarán las siguientes penalizaciones: - **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta. - **De 14 a 8 días antes de la llegada:** 75 % de gastos sobre el importe de los servicios cancelados. - **Con 7 días o menos de antelación:** 100 % de gastos sobre el importe de los servicios cancelados. Estas condiciones serán aplicables tanto a la cancelación total del grupo como a reducciones parciales de habitaciones, regímenes o servicios previamente confirmados."
}, {
  "title": "Carácter no reembolsable de los pagos",
  "body": "Todas las cantidades entregadas a cuenta (**depósito y pagos posteriores**) tienen carácter de garantía y **no serán reembolsables** en caso de cancelación total o parcial, cualquiera que sea la fecha en que se produzca. Dichas cantidades se aplicarán a las penalizaciones que correspondan según la cláusula de cancelaciones; **en ningún caso se devolverán importes ya abonados**."
}, {
  "title": "Reducción de habitaciones, no shows y salidas anticipadas",
  "body": "Cualquier reducción del número de habitaciones deberá solicitarse **por escrito** y quedará sujeta a las condiciones de cancelación indicadas anteriormente. Las habitaciones canceladas dentro de los **7 días anteriores a la llegada** se facturarán al **100 % de la estancia confirmada**. Los **no shows** y las **salidas anticipadas** se facturarán igualmente al **100 % de la estancia y servicios previamente confirmados**, salvo acuerdo expreso y por escrito por parte del hotel."
}, {
  "title": "Rooming list y confirmación de menús",
  "body": "La **rooming list definitiva** deberá enviarse al hotel como mínimo **7 días antes de la llegada**, incluyendo los nombres de los huéspedes, distribución de habitaciones y cualquier información necesaria para la correcta gestión del grupo. En caso de tener contratado régimen de **media pensión, pensión completa o servicios de restauración**, deberá confirmarse un **menú único para todo el grupo y para cada servicio contratado**, como mínimo **7 días antes de la llegada**. Las alergias, intolerancias alimentarias o necesidades dietéticas especiales deberán comunicarse igualmente dentro de dicho plazo."
}, {
  "title": "Modificaciones del grupo",
  "body": "Cualquier modificación relativa a habitaciones, fechas, nombres de huéspedes, régimen contratado, menús, horarios, salas o servicios adicionales deberá solicitarse **por escrito**. Las modificaciones quedarán sujetas a disponibilidad, operativa del hotel y aceptación expresa por parte del establecimiento. El hotel no podrá garantizar cambios solicitados fuera de los plazos establecidos."
}, {
  "title": "Incumplimiento de condiciones",
  "body": "El incumplimiento de los plazos de pago, condiciones de cancelación, envío de rooming list, confirmación de menús o cualquier otra condición pactada podrá dar lugar a la revisión de los servicios contratados y, en su caso, a la cancelación de la reserva. Cualquier excepción a estas condiciones deberá constar expresamente **por escrito y ser aceptada por ambas partes**."
}];
var OLD_CANCEL_TEXT = 'Una vez superada la fecha de release, se aplicarán las siguientes penalizaciones sobre el importe de los servicios cancelados: - **De 14 a 8 días antes de la llegada:** 75 % de gastos.';
var NEW_CANCEL_TEXT = 'Se aplicarán las siguientes penalizaciones: - **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta. - **De 14 a 8 días antes de la llegada:** 75 % de gastos sobre el importe de los servicios cancelados.';

// Release coherente con el depósito: hasta el release no hay gastos; después se pierde lo entregado a cuenta
var PREV_CANCEL_SUB = '- **Hasta 15 días antes de la llegada (antes o después de la fecha de release):** pérdida de las cantidades entregadas a cuenta.';
var NEW_CANCEL_SUB = '- **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta.';
var OLD_PAYMENT_TEXT = 'Para garantizar la reserva, el cliente deberá abonar un **depósito del 30 % del importe total** en el momento de la confirmación. El **70 % restante deberá abonarse, como máximo, 7 días antes de la fecha de llegada** del grupo.';
var NEW_PAYMENT_TEXT = 'Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos.';

// Textos ya guardados que se sustituyen por la versión coherente (release = depósito)
var CLAUSE_TEXT_UPDATES = [[PREV_CANCEL_SUB, NEW_CANCEL_SUB], ['Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite establecidos en el apartado Condiciones de pago del presente documento. Los plazos de release y demás condiciones operativas serán los establecidos para cada grupo o estancia.', 'Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos.'], ['Las condiciones de depósito, pago, cancelación, release y rooming list se detallarán en la confirmación definitiva de la reserva.', 'Las condiciones de pago, release y plazos operativos indicadas en esta propuesta son las que se aplicarán a la reserva. Las condiciones de cancelación, no show y modificaciones se detallarán en la confirmación definitiva.']];
var updateClauseTexts = function updateClauseTexts(list) {
  if (!Array.isArray(list)) return {
    list: list,
    changed: false
  };
  var changed = false;
  var out = list.map(function (c) {
    if (!c || typeof c.body !== 'string') return c;
    var body = c.body;
    CLAUSE_TEXT_UPDATES.forEach(function (_ref) {
      var _ref2 = _slicedToArray(_ref, 2),
        from = _ref2[0],
        to = _ref2[1];
      if (body.includes(from)) body = body.split(from).join(to);
    });
    if (body !== c.body) {
      changed = true;
      return _objectSpread(_objectSpread({}, c), {}, {
        body: body
      });
    }
    return c;
  });
  return {
    list: out,
    changed: changed
  };
};
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useRef = _React.useRef;

// LucideIcon cargado desde js/icons.js (window.LucideIcon)

// --- FIREBASE ---
var db = window.db;
var App = function App() {
  var _config$common2, _config$common3;
  var urlParams = new URLSearchParams(window.location.search);
  var initialTab = urlParams.get('tab') || 'guadiana';
  if (initialTab === 'users') {
    window.location.replace('Usuarios.html');
    return null;
  }
  var _useState = useState(initialTab),
    _useState2 = _slicedToArray(_useState, 2),
    activeHotel = _useState2[0],
    setActiveHotel = _useState2[1];
  var hotelName = activeHotel === 'guadiana' ? 'Sercotel Guadiana' : activeHotel === 'cumbria' ? 'Cumbria Spa&Hotel' : '';
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    loading = _useState4[0],
    setLoading = _useState4[1];
  var _useState5 = useState(null),
    _useState6 = _slicedToArray(_useState5, 2),
    message = _useState6[0],
    setMessage = _useState6[1];
  var _useState7 = useState(null),
    _useState8 = _slicedToArray(_useState7, 2),
    editingCommercialIdx = _useState8[0],
    setEditingCommercialIdx = _useState8[1];
  var _useState9 = useState(''),
    _useState0 = _slicedToArray(_useState9, 2),
    editingCommercialName = _useState0[0],
    setEditingCommercialName = _useState0[1];
  var _useState1 = useState({
      guadiana: {
        name: "Hotel",
        subname: "Guadiana",
        company: "SWEETMOON DESARROLLOS S.L.",
        nif: "B87067302",
        legal: "Inscrito en la hoja CR-00035559 del Registro Mercantil de Ciudad Real. Folio electrónico. Inscripción/anotación 4",
        irus: "1000292995580",
        address: "C/ Guadiana, 36",
        cp: "13002",
        city: "Ciudad Real",
        tel: "926 22 33 13",
        email: "info@hotelguadiana.es",
        web: "www.hotelguadiana.es",
        bank: "Globalcaja",
        iban: "ES30 3190 3953 1851 8526 3521",
        paymentGateway: "",
        clauses: [{
          "title": "Cupo y Disponibilidad",
          "body": "La presente oferta es válida por 48 horas. Dado que se requiere el bloqueo total de instalaciones, la disponibilidad no se garantiza hasta el primer depósito. [EN] This offer is valid for 48 hours. Since total facility blocking is required, availability is not guaranteed until the first deposit."
        }, {
          "title": "Confirmación y Depósito",
          "body": "Bloqueo confirmado al recibir el 30% del total ({DEP_30}). El 70% restante deberá liquidarse 7 días antes de la entrada. [EN] Booking confirmed upon receipt of 30% of the total ({DEP_30}). The remaining 70% must be settled 7 days before entry."
        }, {
          "title": "Política de Cancelación",
          "body": "Al ser un evento de carácter exclusivo con bloqueo de inventario, todos los depósitos entregados tienen carácter de NO REEMBOLSABLES. [EN] Being an exclusive event with inventory blocking, all deposits delivered are NON-REFUNDABLE."
        }, {
          "title": "Rooming List",
          "body": "La relación detallada de ocupantes deberá entregarse 5 días hábiles antes de la llegada del primer pasajero. [EN] The detailed list of occupants must be delivered 5 business days before the arrival of the first passenger."
        }],
        confirmationClauses: [{
          "title": "Confirmación y Depósito",
          "body": "Para garantizar la reserva definitiva, se requiere un primer depósito del 30% ({DEP_30}) en concepto de garantía. La reserva no se considerará confirmada hasta la recepción del mismo. [EN] To guarantee the definitive reservation, a first deposit of 30% ({DEP_30}) is required as a guarantee. The reservation will not be considered confirmed until it is received."
        }, {
          "title": "Calendario de Pagos y Release",
          "body": "Se establece un release de 30 días previos a la entrada ({RELEASE_30}), fecha en la cual el hotel deberá haber recibido el 50% del total ({DEP_50}). El pago final del 100% ({DEP_100}) deberá estar liquidado 7 días antes de la llegada ({RELEASE_7}). [EN] A release is established 30 days prior to entry ({RELEASE_30}), by which date the hotel must have received 50% of the total ({DEP_50}). The final payment of 100% ({DEP_100}) must be settled 7 days before arrival ({RELEASE_7})."
        }, {
          "title": "Reducciones y Cancelaciones",
          "body": "Se permite una reducción de hasta el 10% del número de habitaciones contratadas sin gastos hasta 15 días antes de la llegada ({RELEASE_15}). Cancelaciones totales posteriores a esta fecha incurrirán en un 100% de gastos. [EN] A reduction of up to 10% of the number of rooms contracted without charge is allowed until 15 days before arrival ({RELEASE_15}). Total cancellations after this date will incur 100% charges."
        }, {
          "title": "Rooming List y Régimen",
          "body": "La lista definitiva de ocupantes (Rooming List) deberá ser enviada antes del {RELEASE_7}. Cualquier cambio posterior queda sujeto a disponibilidad. [EN] The final list of occupants (Rooming List) must be sent before {RELEASE_7}. Any subsequent change is subject to availability."
        }]
      },
      cumbria: {
        name: "Cumbria",
        subname: "Spa&Hotel",
        company: "MOON FREE PORT, S.L.",
        nif: "B87895058",
        legal: "Inscrito en el tomo 699 de libro 0 folio 2 hoja CR-32491 inscripción 2ª",
        irus: "",
        address: "Ctra. Fuencaliente, s/n",
        cp: "13004",
        city: "Ciudad Real",
        tel: "926 25 10 25",
        email: "recepcion@hotelcumbria.es",
        web: "www.hotelcumbria.es",
        bank: "Caixabank",
        iban: "ES19 3081 0601 0850 0004 8966",
        paymentGateway: "",
        clauses: [{
          "title": "Cupo y Disponibilidad",
          "body": "La presente oferta es válida por 48 horas. Dado que se requiere el bloqueo total de instalaciones, la disponibilidad no se garantiza hasta el primer depósito. [EN] This offer is valid for 48 hours. Since total facility blocking is required, availability is not guaranteed until the first deposit."
        }, {
          "title": "Confirmación y Depósito",
          "body": "Bloqueo confirmado al recibir el 30% del total ({DEP_30}). El 70% restante deberá liquidarse 7 días antes de la entrada. [EN] Booking confirmed upon receipt of 30% of the total ({DEP_30}). The remaining 70% must be settled 7 days before entry."
        }, {
          "title": "Política de Cancelación",
          "body": "Al ser un evento de carácter exclusivo con bloqueo de inventario, todos los depósitos entregados tienen carácter de NO REEMBOLSABLES. [EN] Being an exclusive event with inventory blocking, all deposits delivered are NON-REFUNDABLE."
        }, {
          "title": "Rooming List",
          "body": "La relación detallada de ocupantes deberá entregarse 5 días hábiles antes de la llegada del primer pasajero. [EN] The detailed list of occupants must be delivered 5 business days before the arrival of the first passenger."
        }],
        confirmationClauses: [{
          "title": "Confirmación y Depósito",
          "body": "Para garantizar la reserva definitiva, se requiere un primer depósito del 30% ({DEP_30}) en concepto de garantía. La reserva no se considerará confirmada hasta la recepción del mismo. [EN] To guarantee the definitive reservation, a first deposit of 30% ({DEP_30}) is required as a guarantee. The reservation will not be considered confirmed until it is received."
        }, {
          "title": "Calendario de Pagos y Release",
          "body": "Se establece un release de 30 días previos a la entrada ({RELEASE_30}), fecha en la cual el hotel deberá haber recibido el 50% del total ({DEP_50}). El pago final del 100% ({DEP_100}) deberá estar liquidado 7 días antes de la llegada ({RELEASE_7}). [EN] A release is established 30 days prior to entry ({RELEASE_30}), by which date the hotel must have received 50% of the total ({DEP_50}). The final payment of 100% ({DEP_100}) must be settled 7 days before arrival ({RELEASE_7})."
        }, {
          "title": "Reducciones y Cancelaciones",
          "body": "Se permite una reducción de hasta el 10% del número de habitaciones contratadas sin gastos hasta 15 días antes de la llegada ({RELEASE_15}). Cancelaciones totales posteriores a esta fecha incurrirán en un 100% de gastos. [EN] A reduction of up to 10% of the number of rooms contracted without charge is allowed until 15 days before arrival ({RELEASE_15}). Total cancellations after this date will incur 100% charges."
        }, {
          "title": "Rooming List y Régimen",
          "body": "La lista definitiva de ocupantes (Rooming List) deberá ser enviada antes del {RELEASE_7}. Cualquier cambio posterior queda sujeto a disponibilidad. [EN] The final list of occupants (Rooming List) must be sent before {RELEASE_7}. Any subsequent change is subject to availability."
        }]
      },
      system: {
        geminiModel: "gemini-2.4-flash",
        iaStatus: "Online",
        commercials: ["NATALIO", "EMILIA", "CANDELARIA", "MARTA"],
        users: []
      },
      common: {
        services: [{
          label: "Habitación Doble (DBL)",
          pax: 2,
          isService: false
        }, {
          label: "Hab. Doble Uso Individual (DUI)",
          pax: 1,
          isService: false
        }, {
          label: "Habitación Triple (TPL)",
          pax: 3,
          isService: false
        }, {
          label: "Habitación Triple Niño (TPL Niño)",
          pax: 3,
          isService: false
        }, {
          label: "Habitación Cuádruple (CUA)",
          pax: 4,
          isService: false
        }, {
          label: "Habitación Individual (IND)",
          pax: 1,
          isService: false
        }, {
          label: "Suite (SUI)",
          pax: 2,
          isService: false
        }, {
          label: "Suite Superior (S.SUP)",
          pax: 2,
          isService: false
        }, {
          label: "Junior Suite",
          pax: 2,
          isService: false
        }, {
          label: "Suite",
          pax: 2,
          isService: false
        }, {
          label: "Almuerzo",
          pax: 1,
          isService: true
        }, {
          label: "Cena",
          pax: 1,
          isService: true
        }, {
          label: "Desayuno",
          pax: 1,
          isService: true
        }],
        clauses: [{
          "title": "VALIDEZ Y DISPONIBILIDAD / VALIDITY & AVAILABILITY",
          "body": "Este presupuesto tiene una validez de 7 días. Las habitaciones no quedan bloqueadas y, pasado este plazo, tanto la disponibilidad como las tarifas pueden presentar cambios. [EN] This quote is valid for 7 days. Rooms are not blocked and, after this period, both availability and rates are subject to change."
        }, {
          "title": "CÓMO CONFIRMAR / HOW TO CONFIRM",
          "body": "Para confirmar su reserva, simplemente responda a este correo manifestando su aceptación. Una vez recibida su respuesta, procederemos a bloquear las habitaciones y le enviaremos la confirmación definitiva. [EN] To confirm your booking, simply reply to this email stating your acceptance. Upon receipt, we will proceed to block the rooms and send you the final confirmation."
        }],
        confirmationClauses: [{
          "title": "CONFIRMACIÓN Y DEPÓSITO / CONFIRMATION & DEPOSIT",
          "body": "Para garantizar la reserva definitiva, se requiere un primer depósito del 30% ({DEP_30}) en concepto de garantía. La reserva no se considerará confirmada hasta la recepción del mismo. [EN] To guarantee the definitive reservation, a first deposit of 30% ({DEP_30}) is required as a guarantee. The reservation will not be considered confirmed until it is received."
        }, {
          "title": "CALENDARIO DE PAGOS / PAYMENT SCHEDULE",
          "body": "El pago restante deberá realizarse según los plazos establecidos en el plan de pagos adjunto. [EN] The remaining payment must be made according to the deadlines established in the attached payment plan."
        }]
      }
    }),
    _useState10 = _slicedToArray(_useState1, 2),
    config = _useState10[0],
    setConfig = _useState10[1];
  useEffect(function () {
    // Cargar config desde Firestore si existe
    db.collection("settings").doc("main").get().then(function (doc) {
      if (doc.exists) {
        var data = doc.data();
        setConfig(function (prev) {
          // MIGRATION: Migrate clauses from guadiana to common if missing
          var migratedCommon = _objectSpread(_objectSpread({}, prev.common), data.common || {});
          if (!migratedCommon.clauses || migratedCommon.clauses.length === 0) {
            migratedCommon.clauses = data.guadiana && data.guadiana.clauses ? data.guadiana.clauses : BUDGET_MODEL_TEMPLATES;
          }
          if (!migratedCommon.confirmationClauses || migratedCommon.confirmationClauses.length === 0) {
            migratedCommon.confirmationClauses = data.guadiana && data.guadiana.confirmationClauses ? data.guadiana.confirmationClauses : CONF_MODEL_TEMPLATES;
          }

          // ACTUALIZACIÓN: cláusula de no reembolso + penalización hasta 15 días (se aplica al pulsar Guardar)
          if (Array.isArray(migratedCommon.confirmationClauses)) {
            var changed = false;
            var list = migratedCommon.confirmationClauses.map(function (c) {
              if (c && typeof c.body === 'string' && c.body.includes(OLD_CANCEL_TEXT)) {
                changed = true;
                return _objectSpread(_objectSpread({}, c), {}, {
                  body: c.body.replace(OLD_CANCEL_TEXT, NEW_CANCEL_TEXT)
                });
              }
              if (c && typeof c.body === 'string' && c.body.includes(PREV_CANCEL_SUB)) {
                changed = true;
                return _objectSpread(_objectSpread({}, c), {}, {
                  body: c.body.replace(PREV_CANCEL_SUB, NEW_CANCEL_SUB)
                });
              }
              if (c && typeof c.body === 'string' && c.body.includes(OLD_PAYMENT_TEXT)) {
                changed = true;
                return _objectSpread(_objectSpread({}, c), {}, {
                  body: c.body.replace(OLD_PAYMENT_TEXT, NEW_PAYMENT_TEXT)
                });
              }
              return c;
            });
            var hasNoRefund = list.some(function (c) {
              return /no\s+(ser[aá]n\s+)?reembolsable/i.test("".concat((c === null || c === void 0 ? void 0 : c.title) || '', " ").concat((c === null || c === void 0 ? void 0 : c.body) || ''));
            });
            if (!hasNoRefund) {
              var nr = CONF_MODEL_TEMPLATES.find(function (c) {
                return c.title === "Carácter no reembolsable de los pagos";
              });
              var cancelIdx = list.findIndex(function (c) {
                return /cancelaci/i.test((c === null || c === void 0 ? void 0 : c.title) || '');
              });
              list = cancelIdx >= 0 ? [].concat(_toConsumableArray(list.slice(0, cancelIdx + 1)), [nr], _toConsumableArray(list.slice(cancelIdx + 1))) : [].concat(_toConsumableArray(list), [nr]);
              changed = true;
            }
            var upd = updateClauseTexts(list);
            if (upd.changed) {
              list = upd.list;
              changed = true;
            }
            var budgetUpd = updateClauseTexts(migratedCommon.clauses);
            if (budgetUpd.changed) {
              migratedCommon.clauses = budgetUpd.list;
              changed = true;
            }
            ['guadiana', 'cumbria'].forEach(function (k) {
              if (!data[k]) return;
              var hc = updateClauseTexts(data[k].clauses);
              var hcc = updateClauseTexts(data[k].confirmationClauses);
              if (hc.changed || hcc.changed) {
                data[k] = _objectSpread(_objectSpread({}, data[k]), {}, {
                  clauses: hc.list,
                  confirmationClauses: hcc.list
                });
                changed = true;
              }
            });
            if (changed) {
              migratedCommon.confirmationClauses = list;
              setTimeout(function () {
                return setMessage({
                  type: 'success',
                  text: 'Cláusulas de confirmación actualizadas (release coherente con el depósito, pagos según la ficha y no reembolso). Revisa y pulsa Guardar para aplicarlas.'
                });
              }, 0);
            }
          }

          // El SWIFT estaba escrito en el antiguo campo IRUS: se pasa a su campo propio
          ['guadiana', 'cumbria'].forEach(function (k) {
            var h = data[k];
            if (!h || typeof h.irus !== 'string') return;
            var m = h.irus.match(/SWIFT\s*[:/-]?\s*([A-Z0-9]{8,11})/i);
            if (m && !h.swift) data[k] = _objectSpread(_objectSpread({}, h), {}, {
              swift: m[1].toUpperCase()
            });
          });
          return _objectSpread(_objectSpread(_objectSpread({}, prev), data), {}, {
            common: migratedCommon,
            system: _objectSpread(_objectSpread(_objectSpread({}, prev.system), data.system || {}), {}, {
              users: []
            })
          });
        });
        setConfig(function (prev) {
          if (!prev.system) return prev;
          var cleanSystem = _objectSpread({}, prev.system);
          delete cleanSystem.geminiApiKey;
          delete cleanSystem.pin;
          return _objectSpread(_objectSpread({}, prev), {}, {
            system: cleanSystem
          });
        });
      }
    });
    // Lucide se maneja ahora a través del componente LucideIcon
  }, []);
  var saveConfig = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var dataToSave, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            setLoading(true);
            _context.p = 1;
            dataToSave = _objectSpread(_objectSpread({}, config), {}, {
              system: _objectSpread({}, config.system)
            });
            delete dataToSave.system.users;
            delete dataToSave.system.pin;
            delete dataToSave.system.geminiApiKey;
            if (dataToSave.guadiana) {
              delete dataToSave.guadiana.clauses;
              delete dataToSave.guadiana.confirmationClauses;
            }
            if (dataToSave.cumbria) {
              delete dataToSave.cumbria.clauses;
              delete dataToSave.cumbria.confirmationClauses;
            }
            _context.n = 2;
            return db.collection("settings").doc("main").set(dataToSave);
          case 2:
            setMessage({
              type: 'success',
              text: 'Configuración guardada correctamente en la nube.'
            });
            _context.n = 4;
            break;
          case 3:
            _context.p = 3;
            _t = _context.v;
            setMessage({
              type: 'error',
              text: 'Error al persistir datos. Revisa permisos.'
            });
          case 4:
            setLoading(false);
            setTimeout(function () {
              return setMessage(null);
            }, 3000);
          case 5:
            return _context.a(2);
        }
      }, _callee, null, [[1, 3]]);
    }));
    return function saveConfig() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleResetAllGroups = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var groupsQuery, snapshot, batch, count, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            if (window.confirm("ATENCIÓN: Esto borrará las cláusulas personalizadas de TODOS los presupuestos/grupos guardados. Todos volverán a heredar las cláusulas generales que tengas aquí configuradas. ¿Estás absolutamente seguro de continuar?")) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2);
          case 1:
            setLoading(true);
            _context2.p = 2;
            groupsQuery = typeof window.getNexusGroupsQuery === "function" ? window.getNexusGroupsQuery(db) : db.collection("groups");
            _context2.n = 3;
            return groupsQuery.get();
          case 3:
            snapshot = _context2.v;
            batch = db.batch();
            count = 0;
            snapshot.forEach(function (doc) {
              batch.update(doc.ref, {
                hasCustomClausesConf: false,
                hasCustomClauses: false
              });
              count++;
            });
            if (!(count > 0)) {
              _context2.n = 5;
              break;
            }
            _context2.n = 4;
            return batch.commit();
          case 4:
            setMessage({
              type: 'success',
              text: "Se han reseteado las cl\xE1usulas de ".concat(count, " presupuestos correctamente.")
            });
            _context2.n = 6;
            break;
          case 5:
            setMessage({
              type: 'info',
              text: 'No hay presupuestos para actualizar.'
            });
          case 6:
            _context2.n = 8;
            break;
          case 7:
            _context2.p = 7;
            _t2 = _context2.v;
            console.error(_t2);
            setMessage({
              type: 'error',
              text: 'Error al resetear grupos: ' + _t2.message
            });
          case 8:
            _context2.p = 8;
            setLoading(false);
            return _context2.f(8);
          case 9:
            return _context2.a(2);
        }
      }, _callee2, null, [[2, 7, 8, 9]]);
    }));
    return function handleResetAllGroups() {
      return _ref4.apply(this, arguments);
    };
  }();
  var handleTranslateClause = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(idx, fieldKey, hotel) {
      var currentList, textToTranslate, prompt, aiResult, _t3;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            currentList = _toConsumableArray(config[hotel][fieldKey] || []);
            textToTranslate = currentList[idx].body.split('[EN]')[0].trim();
            if (textToTranslate) {
              _context3.n = 1;
              break;
            }
            return _context3.a(2);
          case 1:
            _context3.p = 1;
            prompt = "Traduce el siguiente texto de un presupuesto de hotel al ingl\xE9s. Mant\xE9n un tono profesional y corporativo. Devuelve SOLO el texto traducido, sin comillas ni introducciones: \"".concat(textToTranslate, "\"");
            _context3.n = 2;
            return window.callGemini(prompt);
          case 2:
            aiResult = _context3.v;
            if (aiResult !== null && aiResult !== void 0 && aiResult.ok) {
              currentList[idx].body = "".concat(textToTranslate, " [EN] ").concat(aiResult.text.trim());
              handleChange(hotel, fieldKey, currentList);
            } else {
              alert("Error en la traducción: " + ((aiResult === null || aiResult === void 0 ? void 0 : aiResult.error) || "Desconocido"));
            }
            _context3.n = 4;
            break;
          case 3:
            _context3.p = 3;
            _t3 = _context3.v;
            alert("Error al conectar con la IA.");
          case 4:
            return _context3.a(2);
        }
      }, _callee3, null, [[1, 3]]);
    }));
    return function handleTranslateClause(_x, _x2, _x3) {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleChange = function handleChange(hotel, field, value) {
    setConfig(function (prev) {
      return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, hotel, _objectSpread(_objectSpread({}, prev[hotel]), {}, _defineProperty({}, field, value))));
    });
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "min-h-screen"
  }, /*#__PURE__*/React.createElement("main", {
    className: hotelName ? "hotel-profile" : "p-6 lg:p-10 w-full max-w-full"
  }, /*#__PURE__*/React.createElement("header", {
    className: "mb-12 flex justify-between items-end"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "text-4xl font-bold text-slate-900 tracking-tight"
  }, "Configuraci\xF3n ", /*#__PURE__*/React.createElement("span", {
    className: "text-[#2d5a43]"
  }, hotelName || 'general')), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-500 mt-2"
  }, hotelName ? 'Datos del establecimiento para facturas y documentos oficiales.' : 'Mantenimiento de bases de datos maestras y parámetros globales.')), /*#__PURE__*/React.createElement("button", {
    onClick: saveConfig,
    disabled: loading,
    className: "mt-2 px-4 bg-[#2d5a43] text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-[#1e3a2c] transition-all flex items-center justify-center gap-2 "
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "save",
    className: "w-4 h-4"
  }), loading ? 'Guardando...' : 'Guardar Todo'), message && /*#__PURE__*/React.createElement("div", {
    className: "px-6 py-3 rounded-2xl border text-xs font-bold animate-fade-in ".concat(message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600')
  }, message.text)), /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden"
  }, !hotelName && /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 p-8 border-b border-slate-100 flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-white rounded-2xl shadow-sm"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: activeHotel === 'users' ? 'shield-check' : activeHotel === 'system' ? 'settings-2' : activeHotel === 'commercials' ? 'users' : activeHotel === 'services' ? 'box' : 'building-2',
    className: "w-6 h-6 text-[#2d5a43]"
  })), activeHotel === 'services' ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-slate-900 uppercase"
  }, "Cat\xE1logo de Servicios"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-400"
  }, "Inventario global de habitaciones, complementos y servicios extra.")) : /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-slate-900 uppercase"
  }, activeHotel === 'system' ? 'Parámetros del Sistema' : "Configuraci\xF3n ".concat(activeHotel.charAt(0).toUpperCase() + activeHotel.slice(1))), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-400"
  }, "Edita los valores que aparecer\xE1n en las facturas y documentos oficiales."))), /*#__PURE__*/React.createElement("div", {
    className: "p-10"
  }, activeHotel === 'commercials' ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "bg-white border border-slate-200 rounded-3xl shadow-sm p-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-bold text-slate-800 tracking-tight"
  }, "Agentes Comerciales"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-bold uppercase tracking-widest"
  }, "Personal de Ventas")), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "users",
    className: "text-[#2d5a43] opacity-20 w-8 h-8"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2 mb-8 mt-2"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    id: "new-commercial-input",
    placeholder: "A\xF1adir nuevo comercial...",
    className: "flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:border-[#2d5a43] outline-none transition-all",
    onKeyDown: function onKeyDown(e) {
      if (e.key === 'Enter' && e.target.value.trim()) {
        var val = e.target.value.trim().toUpperCase();
        var currentList = config.system.commercials || [];
        var exists = currentList.some(function (comm) {
          return (_typeof(comm) === 'object' ? comm.name : comm) === val;
        });
        if (!exists) {
          handleChange('system', 'commercials', [].concat(_toConsumableArray(currentList), [{
            name: val,
            active: true
          }]));
          e.target.value = '';
        }
      }
    }
  }), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      var input = document.getElementById('new-commercial-input');
      var val = input.value.trim().toUpperCase();
      var currentList = config.system.commercials || [];
      var exists = currentList.some(function (comm) {
        return (_typeof(comm) === 'object' ? comm.name : comm) === val;
      });
      if (val && !exists) {
        handleChange('system', 'commercials', [].concat(_toConsumableArray(currentList), [{
          name: val,
          active: true
        }]));
        input.value = '';
      }
    },
    className: "bg-[#2d5a43] text-white px-6 rounded-xl font-bold text-sm hover:bg-[#1e3a2c] transition-all"
  }, "A\xF1adir")), function () {
    var allCommercials = (config.system.commercials || []).map(function (comm, idx) {
      var isObject = _typeof(comm) === 'object' && comm !== null;
      return {
        comm: comm,
        originalIdx: idx,
        name: isObject ? comm.name : comm,
        isActive: isObject ? comm.active !== false : true,
        isObject: isObject
      };
    });
    var activeCommercials = allCommercials.filter(function (c) {
      return c.isActive;
    });
    var inactiveCommercials = allCommercials.filter(function (c) {
      return !c.isActive;
    });
    var renderComm = function renderComm(_ref6) {
      var comm = _ref6.comm,
        idx = _ref6.originalIdx,
        name = _ref6.name,
        isActive = _ref6.isActive,
        isObject = _ref6.isObject;
      return /*#__PURE__*/React.createElement("div", {
        key: idx,
        className: "border p-3 rounded-xl flex items-center justify-between gap-4 transition-all group ".concat(isActive ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-75')
      }, editingCommercialIdx === idx ? /*#__PURE__*/React.createElement("div", {
        className: "flex-1 flex gap-2 items-center"
      }, /*#__PURE__*/React.createElement("input", {
        type: "text",
        value: editingCommercialName,
        onChange: function onChange(e) {
          return setEditingCommercialName(e.target.value.toUpperCase());
        },
        className: "flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 focus:border-[#2d5a43] outline-none shadow-sm",
        autoFocus: true,
        onKeyDown: function onKeyDown(e) {
          if (e.key === 'Enter') {
            var val = editingCommercialName.trim();
            if (val) {
              var newList = _toConsumableArray(config.system.commercials);
              var currentObj = _typeof(newList[idx]) === 'object' ? newList[idx] : {
                name: newList[idx],
                active: true
              };
              newList[idx] = _objectSpread(_objectSpread({}, currentObj), {}, {
                name: val
              });
              handleChange('system', 'commercials', newList);
            }
            setEditingCommercialIdx(null);
          } else if (e.key === 'Escape') {
            setEditingCommercialIdx(null);
          }
        }
      }), /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          var val = editingCommercialName.trim();
          if (val) {
            var newList = _toConsumableArray(config.system.commercials);
            var currentObj = _typeof(newList[idx]) === 'object' ? newList[idx] : {
              name: newList[idx],
              active: true
            };
            newList[idx] = _objectSpread(_objectSpread({}, currentObj), {}, {
              name: val
            });
            handleChange('system', 'commercials', newList);
          }
          setEditingCommercialIdx(null);
        },
        className: "bg-[#2d5a43] text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-[#1e3a2c] flex items-center gap-1.5 whitespace-nowrap"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: "check",
        size: 14
      }), " Guardar"), /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          return setEditingCommercialIdx(null);
        },
        className: "bg-slate-100 text-slate-600 px-3 py-2 rounded-lg text-xs font-bold hover:bg-slate-200 flex items-center gap-1.5 whitespace-nowrap"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: "x",
        size: 14
      }), " Cancelar")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-3 flex-1 min-w-0"
      }, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          var newList = _toConsumableArray(config.system.commercials);
          if (isObject) {
            newList[idx] = _objectSpread(_objectSpread({}, comm), {}, {
              active: !isActive
            });
          } else {
            newList[idx] = {
              name: comm,
              active: false
            };
          }
          handleChange('system', 'commercials', newList);
        },
        className: "relative w-12 h-6 rounded-full transition-colors flex items-center shrink-0 ".concat(isActive ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-300 hover:bg-slate-400'),
        title: isActive ? "Marcar como Inactivo" : "Marcar como Activo"
      }, /*#__PURE__*/React.createElement("div", {
        className: "absolute left-0.5 w-5 h-5 bg-white rounded-full transition-transform transform shadow-sm ".concat(isActive ? 'translate-x.6' : 'translate-x-0'),
        style: {
          transform: isActive ? 'translateX(1.3rem)' : 'translateX(0)'
        }
      })), /*#__PURE__*/React.createElement("span", {
        className: "text-sm font-bold truncate ".concat(isActive ? 'text-slate-700' : 'text-slate-400 line-through')
      }, name), !isActive && /*#__PURE__*/React.createElement("span", {
        className: "text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase shrink-0"
      }, "Inactivo")), /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-1 shrink-0"
      }, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          setEditingCommercialIdx(idx);
          setEditingCommercialName(name);
        },
        className: "text-slate-400 hover:text-[#2d5a43] transition-colors p-2 rounded-lg hover:bg-emerald-50",
        title: "Editar"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: "pencil",
        size: 16
      })), /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          if (window.confirm("\xBFEst\xE1s seguro de eliminar a ".concat(name, "?"))) {
            var newList = config.system.commercials.filter(function (_, i) {
              return i !== idx;
            });
            handleChange('system', 'commercials', newList);
          }
        },
        className: "text-slate-400 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-red-50",
        title: "Eliminar"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: "trash-2",
        size: 16
      })))));
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 gap-8 items-start"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 mb-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-2 h-2 rounded-full bg-emerald-500"
    }), /*#__PURE__*/React.createElement("h5", {
      className: "text-[10px] font-bold text-slate-500 uppercase tracking-widest"
    }, "Activos")), activeCommercials.length > 0 ? activeCommercials.map(renderComm) : /*#__PURE__*/React.createElement("div", {
      className: "text-center p-6 border-2 border-dashed border-slate-100 rounded-xl text-xs text-slate-400 italic"
    }, "No hay comerciales activos")), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 mb-2"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-2 h-2 rounded-full bg-slate-300"
    }), /*#__PURE__*/React.createElement("h5", {
      className: "text-[10px] font-bold text-slate-500 uppercase tracking-widest"
    }, "Inactivos")), inactiveCommercials.length > 0 ? inactiveCommercials.map(renderComm) : /*#__PURE__*/React.createElement("div", {
      className: "text-center p-6 border-2 border-dashed border-slate-100 rounded-xl text-xs text-slate-400 italic"
    }, "No hay comerciales inactivos")));
  }()))) : activeHotel === 'services' ? /*#__PURE__*/React.createElement("div", {
    className: "w-full space-y-8 animate-fade-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white border border-slate-200 rounded-3xl shadow-sm p-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex justify-between items-center mb-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-bold text-slate-800 tracking-tight"
  }, "Inventario de Desplegables"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-bold uppercase tracking-widest"
  }, "A\xF1ade o edita servicios")), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      var _config$common;
      return handleChange('common', 'services', [].concat(_toConsumableArray(((_config$common = config.common) === null || _config$common === void 0 ? void 0 : _config$common.services) || []), [{
        label: "Nuevo Servicio",
        pax: 1,
        isService: true
      }]));
    },
    className: "bg-[#2d5a43] text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-[#1e3a2c] transition-all flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "plus",
    className: "w-4 h-4"
  }), "A\xF1adir Servicio")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, (((_config$common2 = config.common) === null || _config$common2 === void 0 ? void 0 : _config$common2.services) || []).map(function (srv, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      className: "flex flex-wrap md:flex-nowrap gap-3 items-center bg-slate-50 p-4 rounded-xl border border-slate-100"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex-1 min-w-[200px]"
    }, /*#__PURE__*/React.createElement("label", {
      className: "text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-1"
    }, "Nombre"), /*#__PURE__*/React.createElement("input", {
      type: "text",
      value: srv.label,
      onChange: function onChange(e) {
        var arr = _toConsumableArray(config.common.services);
        arr[idx].label = e.target.value;
        handleChange('common', 'services', arr);
      },
      className: "w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:border-[#2d5a43] outline-none"
    })), /*#__PURE__*/React.createElement("div", {
      className: "w-24"
    }, /*#__PURE__*/React.createElement("label", {
      className: "text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-1"
    }, "Pax / Uds"), /*#__PURE__*/React.createElement("input", {
      type: "number",
      min: "0",
      value: srv.pax,
      onChange: function onChange(e) {
        var arr = _toConsumableArray(config.common.services);
        arr[idx].pax = Number(e.target.value) || 0;
        handleChange('common', 'services', arr);
      },
      className: "w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-center focus:border-[#2d5a43] outline-none"
    })), /*#__PURE__*/React.createElement("div", {
      className: "w-32"
    }, /*#__PURE__*/React.createElement("label", {
      className: "text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-1"
    }, "Tipo"), /*#__PURE__*/React.createElement("select", {
      value: srv.isService ? 'true' : 'false',
      onChange: function onChange(e) {
        var arr = _toConsumableArray(config.common.services);
        arr[idx].isService = e.target.value === 'true';
        handleChange('common', 'services', arr);
      },
      className: "w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:border-[#2d5a43] outline-none"
    }, /*#__PURE__*/React.createElement("option", {
      value: "false"
    }, "Habitaci\xF3n"), /*#__PURE__*/React.createElement("option", {
      value: "true"
    }, "Servicio Extra"))), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        var arr = config.common.services.filter(function (_, i) {
          return i !== idx;
        });
        handleChange('common', 'services', arr);
      },
      className: "mt-5 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all",
      title: "Eliminar"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "trash-2",
      className: "w-5 h-5"
    })));
  }), (!((_config$common3 = config.common) !== null && _config$common3 !== void 0 && _config$common3.services) || config.common.services.length === 0) && /*#__PURE__*/React.createElement("div", {
    className: "text-center py-8 text-slate-400 font-bold text-sm"
  }, "No hay servicios registrados.")))) : activeHotel === 'clauses' ? /*#__PURE__*/React.createElement("div", {
    className: "w-full space-y-8 animate-fade-in"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-slate-900 uppercase"
  }, "Textos Legales"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-400"
  }, "Configuraci\xF3n global de las cl\xE1usulas para todos los presupuestos y confirmaciones.")), /*#__PURE__*/React.createElement("div", {
    className: "mt-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 mb-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-2 bg-slate-100 rounded-lg"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "file-text",
    className: "w-5 h-5 text-slate-600"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-lg font-bold text-slate-800 tracking-tight"
  }, "Cl\xE1usulas y Condiciones"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-bold uppercase tracking-widest"
  }, "Textos legales para el final del presupuesto"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 border border-slate-200 rounded-3xl p-6 md:p-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-4 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-3"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "info",
    className: "w-4 h-4 text-indigo-500 mt-0.5 shrink-0"
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-indigo-700 leading-relaxed"
  }, /*#__PURE__*/React.createElement("strong", null, "Variables disponibles:"), " Puedes usar ", /*#__PURE__*/React.createElement("code", null, '{PLAN_PAGOS}'), " (condiciones de pago de la ficha de cada grupo: porcentajes, importes y fechas), ", /*#__PURE__*/React.createElement("code", null, '{RELEASE_30}'), " (fecha 30 d\xEDas antes de la entrada) o ", /*#__PURE__*/React.createElement("code", null, '{DEP_30}'), " (30% del presupuesto). Puedes a\xF1adir tantas cl\xE1usulas como consideres necesarias.")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, (config['common'].clauses || []).map(function (clause, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      className: "bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative group hover:border-indigo-200 transition-all"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        var newClauses = _toConsumableArray(config['common'].clauses);
        newClauses.splice(idx, 1);
        handleChange('common', 'clauses', newClauses);
      },
      className: "absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors bg-white p-2 rounded-xl opacity-0 group-hover:opacity-100 shadow-sm border border-slate-100",
      title: "Eliminar cl\xE1usula"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "trash-2",
      size: 16
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-4 mb-4 pr-12"
    }, /*#__PURE__*/React.createElement("span", {
      className: "w-8 h-8 shrink-0 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center font-black text-indigo-600 text-xs"
    }, idx + 1), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 flex gap-3"
    }, /*#__PURE__*/React.createElement("input", {
      type: "text",
      value: clause.title,
      placeholder: "T\xEDtulo de la cl\xE1usula (ej. Cupo y Disponibilidad)",
      onChange: function onChange(e) {
        var newClauses = _toConsumableArray(config['common'].clauses);
        newClauses[idx].title = e.target.value;
        handleChange('common', 'clauses', newClauses);
      },
      className: "flex-1 bg-transparent border-b border-slate-200 py-1 text-sm font-black text-slate-800 outline-none focus:border-indigo-500 transition-colors"
    }), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleTranslateClause(idx, 'clauses', 'common');
      },
      className: "bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-xl text-[10px] font-black hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-2"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "languages",
      className: "w-3.5 h-3.5"
    }), "TRADUCIR"))), /*#__PURE__*/React.createElement("textarea", {
      rows: "3",
      value: clause.body,
      placeholder: "Contenido descriptivo de la cl\xE1usula...",
      onChange: function onChange(e) {
        var newClauses = _toConsumableArray(config['common'].clauses);
        newClauses[idx].body = e.target.value;
        handleChange('common', 'clauses', newClauses);
      },
      className: "w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-slate-600 text-sm outline-none focus:border-indigo-400 transition-all resize-none ml-12 w-[calc(100%-3rem)] font-medium"
    }));
  }), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      var current = config['common'].clauses || [];
      handleChange('common', 'clauses', [].concat(_toConsumableArray(current), [{
        title: "Nueva Cláusula",
        body: ""
      }]));
    },
    className: "w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-[#2d5a43] hover:text-[#2d5a43] hover:bg-emerald-50/50 transition-all text-sm"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "plus",
    className: "w-4 h-4"
  }), "A\xF1adir Nueva Cl\xE1usula"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return handleChange('common', "clauses", BUDGET_MODEL_TEMPLATES);
    },
    className: "w-full flex items-center justify-center gap-2 py-3 mt-2 bg-indigo-50 text-indigo-600 rounded-2xl font-bold hover:bg-indigo-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "refresh-cw",
    className: "w-3 h-3"
  }), " Cargar Modelo Est\xE1ndar (Presupuesto)")))), /*#__PURE__*/React.createElement("div", {
    className: "mt-8 pt-8 border-t border-slate-100"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 mb-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-2 bg-emerald-50 rounded-lg"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "check-square",
    className: "w-5 h-5 text-emerald-600"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-lg font-bold text-slate-800 tracking-tight"
  }, "Cl\xE1usulas de Confirmaci\xF3n"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-bold uppercase tracking-widest"
  }, "Textos legales para la carta de confirmaci\xF3n"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 border border-emerald-100 rounded-[2rem] p-6 md:p-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, (config['common'].confirmationClauses || []).map(function (clause, idx) {
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      className: "bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative group hover:border-emerald-200 transition-all"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        var nc = _toConsumableArray(config['common'].confirmationClauses || []);
        nc.splice(idx, 1);
        handleChange('common', 'confirmationClauses', nc);
      },
      className: "absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors bg-white p-2 rounded-xl opacity-0 group-hover:opacity-100 shadow-sm border border-slate-100",
      title: "Eliminar cl\xE1usula"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "trash-2",
      size: 16
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-4 mb-4 pr-12"
    }, /*#__PURE__*/React.createElement("span", {
      className: "w-8 h-8 shrink-0 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center font-black text-emerald-700 text-xs"
    }, idx + 1), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 flex gap-3"
    }, /*#__PURE__*/React.createElement("input", {
      type: "text",
      value: clause.title,
      placeholder: "T\xEDtulo (ej. Firma y Aceptaci\xF3n)",
      onChange: function onChange(e) {
        var nc = _toConsumableArray(config['common'].confirmationClauses || []);
        nc[idx].title = e.target.value;
        handleChange('common', 'confirmationClauses', nc);
      },
      className: "flex-1 bg-transparent border-b border-slate-200 py-1 text-sm font-black text-slate-800 outline-none focus:border-emerald-500 transition-colors"
    }), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return handleTranslateClause(idx, 'confirmationClauses', 'common');
      },
      className: "bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[10px] font-black hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-2"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "languages",
      className: "w-3.5 h-3.5"
    }), "TRADUCIR"))), /*#__PURE__*/React.createElement("textarea", {
      rows: "3",
      value: clause.body,
      placeholder: "Contenido de la cl\xE1usula...",
      onChange: function onChange(e) {
        var nc = _toConsumableArray(config['common'].confirmationClauses || []);
        nc[idx].body = e.target.value;
        handleChange('common', 'confirmationClauses', nc);
      },
      className: "w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-slate-600 text-sm outline-none focus:border-emerald-400 transition-all resize-none ml-12 w-[calc(100%-3rem)] font-medium"
    }));
  }), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      var current = config['common'].confirmationClauses || [];
      handleChange('common', 'confirmationClauses', [].concat(_toConsumableArray(current), [{
        title: "Nueva Cláusula Conf.",
        body: ""
      }]));
    },
    className: "w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-emerald-200 rounded-2xl text-emerald-500 font-bold hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-sm"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "plus",
    className: "w-4 h-4"
  }), "A\xF1adir Cl\xE1usula de Confirmaci\xF3n"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-2 mt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return handleChange('common', "confirmationClauses", CONF_MODEL_TEMPLATES);
    },
    className: "flex items-center justify-center gap-2 py-3 bg-emerald-50 text-emerald-600 rounded-2xl font-bold hover:bg-emerald-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "refresh-cw",
    className: "w-3 h-3"
  }), " Cargar Modelo Est\xE1ndar"), /*#__PURE__*/React.createElement("button", {
    onClick: handleResetAllGroups,
    className: "flex items-center justify-center gap-2 py-3 bg-rose-50 text-rose-600 rounded-2xl font-bold hover:bg-rose-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "alert-triangle",
    className: "w-3 h-3"
  }), " Resetear Todos los Grupos")))))) : activeHotel === 'system' ? /*#__PURE__*/React.createElement("div", {
    className: "w-full space-y-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#2d5a43] p-8 rounded-3xl text-white shadow-lg relative overflow-hidden"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "cpu",
    className: "absolute right-[-10px] bottom-[-10px] w-32 h-32 opacity-10"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-bold text-lg mb-2 flex items-center gap-2"
  }, "Motor IA Estrat\xE9gica", /*#__PURE__*/React.createElement("span", {
    className: "bg-emerald-400 text-[#2d5a43] px-2 py-0.5 rounded text-[8px] uppercase tracking-widest"
  }, "Activo")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-emerald-50 opacity-70 mb-6"
  }, "Configuraci\xF3n del conector para an\xE1lisis de riesgos y proyecciones."), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-emerald-200 uppercase tracking-widest mb-1"
  }, "Modelo Seleccionado"), /*#__PURE__*/React.createElement("select", {
    value: config.system.geminiModel,
    onChange: function onChange(e) {
      return handleChange('system', 'geminiModel', e.target.value);
    },
    className: "w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white font-bold outline-none focus:bg-white/20 transition-all"
  }, /*#__PURE__*/React.createElement("option", {
    className: "text-slate-800",
    value: "gemini-2.0-flash"
  }, "Gemini 2.0 Flash (M\xE1s r\xE1pido)"), /*#__PURE__*/React.createElement("option", {
    className: "text-slate-800",
    value: "gemini-1.5-pro"
  }, "Gemini 1.5 Pro (Alta Precisi\xF3n)"), /*#__PURE__*/React.createElement("option", {
    className: "text-slate-800",
    value: "gemini-1.5-flash"
  }, "Gemini 1.5 Flash (Est\xE1ndar)"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-emerald-200 uppercase tracking-widest mb-1"
  }, "Credenciales de Gemini"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-emerald-50/90 bg-white/10 border border-white/20 rounded-xl px-4 py-3 leading-relaxed"
  }, "Gestionadas exclusivamente en servidor mediante Google Cloud Secret Manager (", /*#__PURE__*/React.createElement("code", {
    className: "font-mono"
  }, "GEMINI_KEY"), ") y Cloud Functions autenticadas. No se almacenan claves API en el navegador ni en Firestore."))))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-6 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col justify-center"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1"
  }, "Autenticaci\xF3n de Acceso"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 leading-relaxed"
  }, "El PIN compartido ha sido retirado. Todos los accesos se gestionan exclusivamente mediante cuentas individuales en Firebase Authentication.")), /*#__PURE__*/React.createElement("div", {
    className: "p-6 bg-slate-900 rounded-3xl text-white flex flex-col justify-center"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1"
  }, "Backup Cloud"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs opacity-70 leading-relaxed"
  }, "Los cambios se guardan autom\xE1ticamente en tu servidor Firestore de nivel industrial."))), /*#__PURE__*/React.createElement("div", {
    className: "bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-bold text-slate-800 text-sm flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "users",
    size: 16,
    className: "text-[#2d5a43]"
  }), "Usuarios Autorizados NexusGroups"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-400"
  }, "Cuentas con acceso a la plataforma.")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return window.location.assign('Usuarios.html');
    },
    className: "text-[10px] bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold px-3 py-1.5 rounded-xl border border-emerald-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "shield-check",
    size: 13
  }), "Administrar Accesos")))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("h2", null, "Datos fiscales"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Nombre comercial"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].tradeName || (activeHotel === 'cumbria' ? 'Cumbria Spa&Hotel' : activeHotel === 'guadiana' ? 'Sercotel Guadiana' : ''),
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'tradeName', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all",
    placeholder: "Nombre que aparece en documentos y correos"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Raz\xF3n Social"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].company,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'company', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "NIF / CIF"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].nif,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'nif', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Inscripci\xF3n Registro Mercantil"), /*#__PURE__*/React.createElement("textarea", {
    rows: "2",
    value: config[activeHotel].legal,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'legal', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all resize-none"
  })), /*#__PURE__*/React.createElement("h2", null, "Datos bancarios"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 gap-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Entidad Bancaria"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].bank || "",
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'bank', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all",
    placeholder: "Nombre del Banco"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "IBAN de Cobro"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].iban,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'iban', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-emerald-700 font-bold focus:border-[#2d5a43] outline-none transition-all tracking-tighter text-sm"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "SWIFT / BIC"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].swift || "",
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'swift', e.target.value.toUpperCase().replace(/\s+/g, ''));
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:border-[#2d5a43] outline-none transition-all tracking-wider text-sm",
    placeholder: "Ej.: ERSVES22"
  })), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Enlace TPV fijo (opcional)"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 mb-2 ml-1"
  }, "D\xE9jalo vac\xEDo: los cobros se hacen con el enlace PayGold de cada grupo. Solo se usar\xEDa si un grupo no tiene enlace propio."), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].paymentGateway || "",
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'paymentGateway', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all text-xs",
    placeholder: "https://..."
  })))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("h2", null, "Direcci\xF3n y contacto"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Direcci\xF3n F\xEDsica"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].address,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'address', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-span-1"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "C.P."), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].cp,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'cp', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  })), /*#__PURE__*/React.createElement("div", {
    className: "col-span-1"
  }, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Ciudad"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].city,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'city', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Email"), /*#__PURE__*/React.createElement("input", {
    type: "email",
    value: config[activeHotel].email,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'email', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Tel\xE9fono"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].tel,
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'tel', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1"
  }, "Web Oficial"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: config[activeHotel].web || "",
    onChange: function onChange(e) {
      return handleChange(activeHotel, 'web', e.target.value);
    },
    className: "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all"
  }))))))), /*#__PURE__*/React.createElement("footer", {
    className: "mt-12 pt-8 border-t border-slate-200 flex justify-between items-center opacity-40"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] font-bold uppercase tracking-widest"
  }, "Nexus Groups Deployment v1.2"), /*#__PURE__*/React.createElement("img", {
    src: "Nexus Groups/Nexus_Groups_ICO-removebg-preview.png",
    className: "h-8 w-8 grayscale"
  }))));
};
var root = ReactDOM.createRoot(document.getElementById('root'));
root.render(/*#__PURE__*/React.createElement(App, null));
