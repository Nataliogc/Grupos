"use strict";

function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _regeneratorValues(e) { if (null != e) { var t = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], r = 0; if (t) return t.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) return { next: function next() { return e && r >= e.length && (e = void 0), { value: e && e[r++], done: !e }; } }; } throw new TypeError(_typeof(e) + " is not iterable"); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useMemo = _React.useMemo,
  useRef = _React.useRef;
var _Recharts = Recharts,
  ResponsiveContainer = _Recharts.ResponsiveContainer,
  AreaChart = _Recharts.AreaChart,
  Area = _Recharts.Area,
  XAxis = _Recharts.XAxis,
  YAxis = _Recharts.YAxis,
  CartesianGrid = _Recharts.CartesianGrid,
  Tooltip = _Recharts.Tooltip,
  PieChart = _Recharts.PieChart,
  Pie = _Recharts.Pie,
  Cell = _Recharts.Cell,
  Legend = _Recharts.Legend,
  BarChart = _Recharts.BarChart,
  Bar = _Recharts.Bar;

// LucideIcon cargado desde js/icons.js (window.LucideIcon)

// --- FIREBASE ---
// Inicialización cargada desde js/firebase-init.js
var db = window.db;

// --- UTILIDADES ---
var safeParseAmount = NexusUtils.parseNum;
var fmt = NexusUtils.formatCurrency;
var formatDate = function formatDate(val) {
  if (!val) return "";
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return "";
    var d = String(val.getDate()).padStart(2, "0");
    var m = String(val.getMonth() + 1).padStart(2, "0");
    var y = val.getFullYear();
    return "".concat(d, "/").concat(m, "/").concat(y);
  }
  return NexusUtils.formatDate ? NexusUtils.formatDate(val) : String(val);
};
var _isCreditoGroup = function isCreditoGroup(g) {
  if (!g) return false;
  if (g.isCredito === true || g.isCredito === "true") return true;
  if (g.Es_Credito === true || g.Es_Credito === "true" || g["Es_Credito"] === true || g["Es_Credito"] === "true") return true;
  if (g.Com_Es_Credito === true || g.Com_Es_Credito === "true" || g["Com_Es_Credito"] === true || g["Com_Es_Credito"] === "true") return true;
  var fp = String(g.Forma_Pago || g["Forma de Pago"] || g.Com_Forma_Pago || "").toUpperCase();
  if (fp.includes("CREDIT") || fp.includes("CRÉDIT")) return true;
  if (Array.isArray(g.records)) {
    return g.records.some(function (r) {
      return _isCreditoGroup(r);
    });
  }
  return false;
};
var pensionsCache = new WeakMap();
var getGroupPaymentPlans = function getGroupPaymentPlans(g) {
  if (!g) return [];
  var records = Array.isArray(g.records) && g.records.length > 0 ? g.records : [g];
  var normalizeHotelKey = function normalizeHotelKey(rec) {
    var h = String((rec === null || rec === void 0 ? void 0 : rec.Hotel_Asignado) || (rec === null || rec === void 0 ? void 0 : rec.Hotel) || "General").trim().toUpperCase();
    if (h.includes("CUMB")) return "CUMBRIA";
    if (h.includes("GUAD")) return "GUADIANA";
    return h || "GENERAL";
  };
  var bestByHotel = new Map();
  var considerPlan = function considerPlan(hotelKey, rawPlan) {
    if (!rawPlan || rawPlan === "[]") return;
    try {
      var plan = typeof rawPlan === "string" ? JSON.parse(rawPlan) : rawPlan;
      if (!Array.isArray(plan) || plan.length === 0) return;
      var paidAmt = 0;
      var totalAmt = 0;
      var allCobrado = true;
      plan.forEach(function (p) {
        var amt = parseFloat(p.amount) || 0;
        totalAmt += amt;
        if (p.status === "Cobrado" || p.status === "Pagado") {
          paidAmt += amt;
        } else if (amt > 0.05) {
          allCobrado = false;
        }
      });
      var prev = bestByHotel.get(hotelKey);
      if (!prev || paidAmt > prev.paidAmt + 0.01 || Math.abs(paidAmt - prev.paidAmt) <= 0.01 && allCobrado && !prev.allCobrado || Math.abs(paidAmt - prev.paidAmt) <= 0.01 && allCobrado === prev.allCobrado && totalAmt > prev.totalAmt) {
        bestByHotel.set(hotelKey, {
          plan: plan,
          paidAmt: paidAmt,
          totalAmt: totalAmt,
          allCobrado: allCobrado
        });
      }
    } catch (e) {}
  };
  records.forEach(function (rec) {
    if (rec) considerPlan(normalizeHotelKey(rec), rec.PaymentPlan_JSON);
  });
  if (g.PaymentPlan_JSON && g.PaymentPlan_JSON !== "[]") {
    considerPlan(normalizeHotelKey(g), g.PaymentPlan_JSON);
  }
  var merged = [];
  bestByHotel.forEach(function (entry) {
    merged.push.apply(merged, _toConsumableArray(entry.plan));
  });
  return merged;
};
var getGroupFinancialInfo = function getGroupFinancialInfo(g) {
  if (!g) return {
    total: 0,
    paid: 0,
    pending: 0,
    planPaid: 0,
    planTotal: 0,
    allMilestonesCobrado: false
  };
  var records = Array.isArray(g.records) && g.records.length > 0 ? g.records : [g];
  var roomingTotal = 0;
  var bestRoomingCount = 0;
  var roomingCandidates = _toConsumableArray(records);
  if (g.RoomingList_JSON && !records.includes(g)) roomingCandidates.push(g);
  roomingCandidates.forEach(function (rec) {
    if (rec && rec.RoomingList_JSON && rec.RoomingList_JSON !== "[]") {
      try {
        var rList = typeof rec.RoomingList_JSON === "string" ? JSON.parse(rec.RoomingList_JSON) : rec.RoomingList_JSON;
        if (Array.isArray(rList) && rList.length > 0) {
          var candidateTotal = 0;
          rList.forEach(function (item) {
            candidateTotal += parseFloat(item.total) || 0;
          });
          if (rList.length > bestRoomingCount || rList.length === bestRoomingCount && candidateTotal > roomingTotal) {
            bestRoomingCount = rList.length;
            roomingTotal = candidateTotal;
          }
        }
      } catch (e) {}
    }
  });
  var planTotal = 0;
  var planPaid = 0;
  var hasMilestones = false;
  var allMilestonesCobrado = true;
  var mergedPlan = getGroupPaymentPlans(g);
  if (mergedPlan.length > 0) {
    hasMilestones = true;
    mergedPlan.forEach(function (p) {
      var amt = parseFloat(p.amount) || 0;
      planTotal += amt;
      if (p.status === "Cobrado" || p.status === "Pagado") {
        planPaid += amt;
      } else if (amt > 0.05) {
        allMilestonesCobrado = false;
      }
    });
  }
  var manualPaid = records.reduce(function (max, r) {
    return Math.max(max, safeParseAmount(r.Com_Pagado || 0));
  }, 0);
  var paid = Math.max(hasMilestones ? planPaid : 0, manualPaid);
  var total = 0;
  if (roomingTotal > 0) {
    total = roomingTotal;
  } else {
    var facturable = records.reduce(function (sum, r) {
      return sum + safeParseAmount(r.Total_Importe_Facturable || 0);
    }, 0);
    if (facturable > 0) {
      total = facturable;
    } else if (planTotal > 0) {
      total = planTotal;
    } else {
      total = records.reduce(function (sum, r) {
        return sum + safeParseAmount(r["Importe(*)"] || r["Importe"] || 0);
      }, 0);
    }
  }
  var pending = Math.max(0, total - paid);
  if (hasMilestones && allMilestonesCobrado && planPaid > 0 || planTotal > 0 && paid >= planTotal - 0.05 || total > 0 && paid >= total - 0.05 || manualPaid > 0 && total > 0 && manualPaid >= total - 0.05) {
    pending = 0;
  }
  return {
    total: total,
    paid: paid,
    pending: pending,
    planPaid: planPaid,
    planTotal: planTotal,
    allMilestonesCobrado: allMilestonesCobrado
  };
};
var isDashboardBudget = function isDashboardBudget(g) {
  return g.isBudget === true || [g.Reserva, g.Com_Id, g.uid, g.id].some(function (id) {
    return /^PRES-/i.test(String(id || "").trim());
  }) || [g.Estado, g.Com_Estado_Interno, g["Segment."]].some(function (state) {
    return /PRESUP/i.test(state || "");
  });
};
var Dashboard = function Dashboard(_ref) {
  var _internalReportModal$, _internalReportModal$2, _internalReportModal$3, _internalReportModal$4, _internalReportModal$5;
  var arrivals = _ref.arrivals,
    stats = _ref.stats,
    alerts = _ref.alerts,
    timeRange = _ref.timeRange,
    onRangeChange = _ref.onRangeChange,
    data = _ref.data;
  var _React$useState = React.useState("todos"),
    _React$useState2 = _slicedToArray(_React$useState, 2),
    selectedHotel = _React$useState2[0],
    setSelectedHotel = _React$useState2[1];
  var _React$useState3 = React.useState("todos"),
    _React$useState4 = _slicedToArray(_React$useState3, 2),
    selectedComercial = _React$useState4[0],
    setSelectedComercial = _React$useState4[1];
  var _React$useState5 = React.useState(null),
    _React$useState6 = _slicedToArray(_React$useState5, 2),
    selectedEmailAlert = _React$useState6[0],
    setSelectedEmailAlert = _React$useState6[1];
  var _React$useState7 = React.useState("preview"),
    _React$useState8 = _slicedToArray(_React$useState7, 2),
    emailModalTab = _React$useState8[0],
    setEmailModalTab = _React$useState8[1];
  var _React$useState9 = React.useState(null),
    _React$useState0 = _slicedToArray(_React$useState9, 2),
    internalReportModal = _React$useState0[0],
    setInternalReportModal = _React$useState0[1];
  var _React$useState1 = React.useState("preview"),
    _React$useState10 = _slicedToArray(_React$useState1, 2),
    internalReportTab = _React$useState10[0],
    setInternalReportTab = _React$useState10[1];
  var _React$useState11 = React.useState(null),
    _React$useState12 = _slicedToArray(_React$useState11, 2),
    toastInfo = _React$useState12[0],
    setToastInfo = _React$useState12[1];
  var _React$useState13 = React.useState(function () {
      try {
        return JSON.parse(localStorage.getItem("nexus_notified_alerts") || "{}");
      } catch (e) {
        return {};
      }
    }),
    _React$useState14 = _slicedToArray(_React$useState13, 2),
    notifiedAlerts = _React$useState14[0],
    setNotifiedAlerts = _React$useState14[1];
  var _React$useState15 = React.useState(function () {
      try {
        return JSON.parse(localStorage.getItem("nexus_notified_internal_alerts") || "{}");
      } catch (e) {
        return {};
      }
    }),
    _React$useState16 = _slicedToArray(_React$useState15, 2),
    notifiedInternalAlerts = _React$useState16[0],
    setNotifiedInternalAlerts = _React$useState16[1];

  // Sincronizar notificaciones al cliente y alertas internas con Firestore y data
  React.useEffect(function () {
    if (data && Array.isArray(data) && data.length > 0) {
      setNotifiedAlerts(function (prev) {
        var merged = _objectSpread({}, prev);
        data.forEach(function (r) {
          var rKey = String(r.Reserva || r.Com_Id || r._docId || "").replace(/^#/, "");
          if (r.notificadoClienteAt || r.Ultima_Notificacion_Cliente) {
            merged[rKey] = r.notificadoClienteAt || r.Ultima_Notificacion_Cliente && r.Ultima_Notificacion_Cliente.fecha || new Date().toISOString();
          }
        });
        try {
          localStorage.setItem("nexus_notified_alerts", JSON.stringify(merged));
        } catch (e) {}
        return merged;
      });
      setNotifiedInternalAlerts(function (prev) {
        var merged = _objectSpread({}, prev);
        data.forEach(function (r) {
          var rKey = String(r.Reserva || r.Com_Id || r._docId || "").replace(/^#/, "");
          if (r.notificadoInternoAt || r.Ultima_Alerta_Interna) {
            merged[rKey] = r.notificadoInternoAt || r.Ultima_Alerta_Interna && r.Ultima_Alerta_Interna.fecha || new Date().toISOString();
          }
        });
        try {
          localStorage.setItem("nexus_notified_internal_alerts", JSON.stringify(merged));
        } catch (e) {}
        return merged;
      });
    }
  }, [data]);
  React.useEffect(function () {
    if (toastInfo) {
      var t = setTimeout(function () {
        return setToastInfo(null);
      }, 4500);
      return function () {
        return clearTimeout(t);
      };
    }
  }, [toastInfo]);

  // Helper robusto para parsear fechas de diversas fuentes
  var parseDate = function parseDate(val) {
    if (!val) return null;
    if (val instanceof Date) return val;
    if (val && _typeof(val) === 'object' && typeof val.toDate === 'function') {
      return val.toDate();
    }
    var str = String(val).trim();
    if (!str) return null;
    if (!isNaN(str) && str.length > 4 && !str.includes("/") && !str.includes("-")) {
      var excelEpoch = new Date(1899, 11, 30);
      excelEpoch.setDate(excelEpoch.getDate() + parseInt(str));
      return excelEpoch;
    }
    var parts = str.split(/[\/-]/);
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      }
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    var d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
  };
  var formatDateTimeDisplay = function formatDateTimeDisplay(val) {
    if (!val) return "";
    if (typeof val === "string") {
      var trimmed = val.trim();
      if (/^\d{2}\/\d{2}\/\d{4}(\s+\d{2}:\d{2})?$/.test(trimmed)) {
        return trimmed;
      }
    }
    var d = null;
    if (val instanceof Date) {
      d = val;
    } else if (val && _typeof(val) === "object" && typeof val.toDate === "function") {
      d = val.toDate();
    } else {
      d = parseDate(val) || new Date(val);
    }
    if (!d || isNaN(d.getTime())) {
      if (typeof val === "string" && val.length > 5) return val;
      return "";
    }
    var day = String(d.getDate()).padStart(2, "0");
    var month = String(d.getMonth() + 1).padStart(2, "0");
    var year = d.getFullYear();
    var hours = String(d.getHours()).padStart(2, "0");
    var mins = String(d.getMinutes()).padStart(2, "0");
    return "".concat(day, "/").concat(month, "/").concat(year, " ").concat(hours, ":").concat(mins);
  };
  var getGroupNotificationStatus = function getGroupNotificationStatus(group) {
    var clientNotifsMap = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    var internalNotifsMap = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    if (!group) return {
      client: null,
      internal: null
    };
    var resKey = String(group.Reserva || group.Com_Id || group._docId || "").replace(/^#/, "");

    // 1. Notificación al Cliente
    var clientDate = null;
    var clientDetail = null;
    if (group.Ultima_Notificacion_Cliente) {
      var unc = typeof group.Ultima_Notificacion_Cliente === "string" ? JSON.parse(group.Ultima_Notificacion_Cliente) : group.Ultima_Notificacion_Cliente;
      clientDate = unc.fecha || unc.date || unc.dateFormatted;
      clientDetail = unc;
    } else if (group.notificadoClienteAt) {
      clientDate = group.notificadoClienteAt;
    } else if (clientNotifsMap[resKey]) {
      clientDate = clientNotifsMap[resKey];
    } else if (group.Notificaciones_Cliente) {
      try {
        var list = typeof group.Notificaciones_Cliente === "string" ? JSON.parse(group.Notificaciones_Cliente) : group.Notificaciones_Cliente;
        if (Array.isArray(list) && list.length > 0) {
          clientDate = list[0].fecha || list[0].dateFormatted;
          clientDetail = list[0];
        }
      } catch (e) {}
    }
    if (!clientDate && (group.tracking || group.Com_CRM_History)) {
      try {
        var trList = Array.isArray(group.tracking || group.Com_CRM_History) ? group.tracking || group.Com_CRM_History : JSON.parse(group.tracking || group.Com_CRM_History || "[]");
        var match = trList.find(function (t) {
          return t && (t.type === "notificacion_cliente" || t.text && t.text.includes("Notificación al Cliente"));
        });
        if (match) {
          clientDate = match.date || match.fecha;
          clientDetail = match;
        }
      } catch (e) {}
    }

    // 2. Alertas Internas Enviadas
    var internalDate = null;
    var internalDetail = null;
    if (group.Ultima_Alerta_Interna) {
      var uai = typeof group.Ultima_Alerta_Interna === "string" ? JSON.parse(group.Ultima_Alerta_Interna) : group.Ultima_Alerta_Interna;
      internalDate = uai.fecha || uai.date || uai.dateFormatted;
      internalDetail = uai;
    } else if (group.notificadoInternoAt) {
      internalDate = group.notificadoInternoAt;
    } else if (internalNotifsMap[resKey]) {
      internalDate = internalNotifsMap[resKey];
    } else if (group.Notificaciones_Internas) {
      try {
        var _list = typeof group.Notificaciones_Internas === "string" ? JSON.parse(group.Notificaciones_Internas) : group.Notificaciones_Internas;
        if (Array.isArray(_list) && _list.length > 0) {
          internalDate = _list[0].fecha || _list[0].dateFormatted;
          internalDetail = _list[0];
        }
      } catch (e) {}
    }
    if (!internalDate && (group.tracking || group.Com_CRM_History)) {
      try {
        var _trList = Array.isArray(group.tracking || group.Com_CRM_History) ? group.tracking || group.Com_CRM_History : JSON.parse(group.tracking || group.Com_CRM_History || "[]");
        var _match = _trList.find(function (t) {
          return t && (t.type === "control_interno" || t.text && t.text.includes("Control Interno"));
        });
        if (_match) {
          internalDate = _match.date || _match.fecha;
          internalDetail = _match;
        }
      } catch (e) {}
    }
    return {
      client: clientDate ? {
        raw: clientDate,
        formatted: formatDateTimeDisplay(clientDate),
        detail: clientDetail
      } : null,
      internal: internalDate ? {
        raw: internalDate,
        formatted: formatDateTimeDisplay(internalDate),
        detail: internalDetail
      } : null
    };
  };
  var getPaymentNotice = function getPaymentNotice(g) {
    var today = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : new Date();
    var fin = getGroupFinancialInfo(g);
    if (fin.pending <= 0.05 || fin.total > 0 && fin.paid >= fin.total - 0.05 || fin.allMilestonesCobrado) {
      return null;
    }
    var day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var plan = getGroupPaymentPlans(g);
    var milestones = (Array.isArray(plan) ? plan : []).filter(function (p) {
      return p.status !== 'Cobrado' && p.status !== 'Pagado' && (parseFloat(p.amount) || 0) > 0.05 && parseDate(p.date);
    }).sort(function (a, b) {
      return parseDate(a.date) - parseDate(b.date);
    });
    var milestone = milestones[0];
    if (!milestone) return null;
    var date = parseDate(milestone.date);
    var days = Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - day) / 86400000);
    return {
      date: milestone.date,
      days: days,
      label: days < 0 ? 'Pago pendiente vencido' : days === 0 ? 'Pago con vencimiento hoy' : 'Próximo vencimiento de pago'
    };
  };

  // Consolidación de grupos por Reserva para evitar avisos duplicados por líneas múltiples
  var consolidatedData = React.useMemo(function () {
    if (!data || data.length === 0) return [];
    var normalizeId = function normalizeId(id) {
      var _window$NexusUtils;
      return typeof window !== "undefined" && (_window$NexusUtils = window.NexusUtils) !== null && _window$NexusUtils !== void 0 && _window$NexusUtils.normalizeId ? window.NexusUtils.normalizeId(id) : String(id || "").trim().replace(/\.0$/, "").replace(/[\/\\]/g, "-");
    };
    var groupMap = new Map();
    data.forEach(function (row) {
      if (!row) return;
      var resId = normalizeId(row.Reserva || row.Com_Id || row.id || row._docId);
      if (!resId) return;
      if (!groupMap.has(resId)) {
        groupMap.set(resId, _objectSpread(_objectSpread({}, row), {}, {
          id: resId,
          Reserva: row.Reserva || resId,
          records: [row]
        }));
      } else {
        var existing = groupMap.get(resId);
        existing.records.push(row);
        if (row.Hotel_Asignado) existing.Hotel_Asignado = row.Hotel_Asignado;
        if (row.Hotel) existing.Hotel = row.Hotel;
        if (row.Logistica_Rooming) existing.Logistica_Rooming = true;
        if (row.Logistica_MenuMP) existing.Logistica_MenuMP = true;
        if (row.Logistica_MenuPC) existing.Logistica_MenuPC = true;
        if (row.PaymentPlan_JSON && row.PaymentPlan_JSON !== "[]") {
          if (!existing.PaymentPlan_JSON || existing.PaymentPlan_JSON === "[]") {
            existing.PaymentPlan_JSON = row.PaymentPlan_JSON;
          } else {
            try {
              var currPlan = JSON.parse(row.PaymentPlan_JSON);
              var currPaid = (Array.isArray(currPlan) ? currPlan : []).filter(function (p) {
                return p.status === "Cobrado" || p.status === "Pagado";
              }).reduce(function (sum, p) {
                return sum + (parseFloat(p.amount) || 0);
              }, 0);
              var existPlan = JSON.parse(existing.PaymentPlan_JSON);
              var existPaid = (Array.isArray(existPlan) ? existPlan : []).filter(function (p) {
                return p.status === "Cobrado" || p.status === "Pagado";
              }).reduce(function (sum, p) {
                return sum + (parseFloat(p.amount) || 0);
              }, 0);
              if (currPaid > existPaid) {
                existing.PaymentPlan_JSON = row.PaymentPlan_JSON;
              }
            } catch (e) {}
          }
        }
        if (row.RoomingList_JSON && (!existing.RoomingList_JSON || existing.RoomingList_JSON === "[]")) {
          existing.RoomingList_JSON = row.RoomingList_JSON;
        }
        if (row.RoomingList_JSON && row.RoomingList_JSON !== "[]") {
          try {
            var rl = typeof row.RoomingList_JSON === "string" ? JSON.parse(row.RoomingList_JSON) : row.RoomingList_JSON;
            if (Array.isArray(rl) && rl.length > 0) {
              var _rl$find;
              var rlHotel = (_rl$find = rl.find(function (it) {
                return it.hotel;
              })) === null || _rl$find === void 0 ? void 0 : _rl$find.hotel;
              if (rlHotel) existing.Hotel_Asignado = rlHotel;
              var inDates = rl.map(function (it) {
                return it.dateIn || it.date;
              }).filter(Boolean).sort();
              if (inDates.length > 0 && inDates[0]) {
                existing.activeInDate = inDates[0];
              }
            }
          } catch (e) {}
        }
        if (!existing.Com_Comercial && row.Com_Comercial) existing.Com_Comercial = row.Com_Comercial;
        if (!existing.Comercial && row.Comercial) existing.Comercial = row.Comercial;
        if (!existing["Nombre del Grupo"] && row["Nombre del Grupo"]) existing["Nombre del Grupo"] = row["Nombre del Grupo"];
        if (row.Es_Credito === true || row.Com_Es_Credito === true) existing.Es_Credito = true;
      }
    });
    return Array.from(groupMap.values());
  }, [data]);

  // Filtrado por hotel seleccionado
  var filteredGroups = React.useMemo(function () {
    if (selectedHotel === "todos") return consolidatedData;
    return consolidatedData.filter(function (g) {
      var hotel = (g.Hotel_Asignado || g.Hotel || "").toLowerCase();
      if (selectedHotel === "guadiana") return hotel.includes("guad") || hotel.includes("guadiana");
      if (selectedHotel === "cumbria") return hotel.includes("cumb") || hotel.includes("cumbria");
      return true;
    });
  }, [consolidatedData, selectedHotel]);

  // Cálculo de contadores para las pestañas de hotel (sobre el total sin filtrar por hotel)
  var counts = React.useMemo(function () {
    var total = 0;
    var cumbria = 0;
    var guadiana = 0;
    var now = new Date();
    var startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    var fiveDaysFromNow = new Date(startOfToday);
    fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);
    var fifteenDaysFromNow = new Date(startOfToday);
    fifteenDaysFromNow.setDate(fifteenDaysFromNow.getDate() + 15);
    var twentyDaysFromNow = new Date(startOfToday);
    twentyDaysFromNow.setDate(twentyDaysFromNow.getDate() + 20);
    consolidatedData.forEach(function (g) {
      if (selectedComercial !== "todos") {
        var cName = (g.Com_Comercial || g.Comercial || "").trim().toUpperCase();
        if (selectedComercial === "sin_asignar") {
          if (cName) return;
        } else if (cName !== selectedComercial.trim().toUpperCase()) {
          return;
        }
      }
      var isBudget = isDashboardBudget(g);
      var status = ((g.Com_Estado_Interno || g["Segment."] || "") + " " + (g.Estado || "")).toUpperCase();
      var isCancelled = ["CANCEL", "ANUL", "BAJA", "DESESTIMADO", "GASTOS", "DESGLOSADO"].some(function (s) {
        return status.includes(s);
      }) || g.excludeFromStatistics === true;
      var departureDate = parseDate(g.Salida || g.Entrada);
      var isPast = departureDate && departureDate < startOfToday;
      if (isCancelled || isPast) return;
      var entryDate = parseDate(g.Entrada);
      if (!entryDate || isNaN(entryDate.getTime())) return;
      var entryDay = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate());
      var daysToArrival = Math.round((entryDay - startOfToday) / (1000 * 60 * 60 * 24));
      // Solo alertas con menos de 20 días de aviso (días para la llegada < 20)
      if (daysToArrival >= 20) return;
      var isTentative = isBudget || status.includes("BLOQ") || status.includes("OPCI") || status.includes("TENTAT") || status.includes("TANTEO");
      var isConfirmed = !isTentative && (status.includes("CONFIRM") || status.includes("OK") || status.includes("GARANT") || status.includes("RESERVA") || status.includes("GRUPO"));
      var fin = getGroupFinancialInfo(g);
      var totalAmt = fin.total;
      var paid = fin.paid;
      var pending = fin.pending;
      var hasAlert = false;
      var isCredito = _isCreditoGroup(g);

      // 1. Financial (ignorar si es crédito)
      if (!isBudget && !isCredito && (isConfirmed || isTentative) && pending > 0.1) {
        try {
          var notice = getPaymentNotice(g, startOfToday);
          if (notice && notice.days <= 5) hasAlert = true;
        } catch (e) {}
      }

      // 2. Release (sólo para reservas NO confirmadas y que no sean crédito)
      var dRel = parseDate(g.Com_Vencimiento_Rel);
      if (!hasAlert && !isBudget && !isConfirmed && !isCredito && pending > 0.1 && dRel && dRel <= fiveDaysFromNow) {
        hasAlert = true;
      }

      // 3. Logistics
      if (!hasAlert && isConfirmed && entryDate && entryDate >= startOfToday && entryDate <= fifteenDaysFromNow) {
        if (!g.Logistica_Rooming) hasAlert = true;
        var regime = (g["Régimen"] || "").toUpperCase();
        if (regime.includes("MP") && !g.Logistica_MenuMP) hasAlert = true;
        if (regime.includes("PC") && !g.Logistica_MenuPC) hasAlert = true;
      }

      // 4. CRM
      var dFollow = parseDate(g.Com_Seguimiento);
      if (!hasAlert && dFollow && dFollow <= endOfToday) {
        hasAlert = true;
      }

      // 5. Tentativa Urgente (< 20 días para la llegada)
      if (!hasAlert && isTentative && entryDate && entryDate >= startOfToday && entryDate < twentyDaysFromNow) {
        hasAlert = true;
      }
      if (hasAlert) {
        total++;
        var hotel = (g.Hotel_Asignado || g.Hotel || "").toLowerCase();
        if (hotel.includes("cumb")) cumbria++;else if (hotel.includes("guad") || hotel.includes("guadiana")) guadiana++;
      }
    });
    return {
      total: total,
      cumbria: cumbria,
      guadiana: guadiana
    };
  }, [consolidatedData, selectedComercial]);

  // 1. Todas las alertas consolidadas para el hotel seleccionado (sin duplicar grupos)
  var allHotelAlerts = React.useMemo(function () {
    var alertsList = [];
    var seenReservas = new Set();
    var now = new Date();
    var startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var fiveDaysFromNow = new Date(startOfToday);
    fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);
    var fifteenDaysFromNow = new Date(startOfToday);
    fifteenDaysFromNow.setDate(fifteenDaysFromNow.getDate() + 15);
    var twentyDaysFromNow = new Date(startOfToday);
    twentyDaysFromNow.setDate(twentyDaysFromNow.getDate() + 20);
    filteredGroups.forEach(function (g) {
      var resId = String(g.Reserva || g.Com_Id || g.id || "").trim();
      if (!resId || seenReservas.has(resId)) return;
      seenReservas.add(resId);
      var isBudget = isDashboardBudget(g);
      var status = ((g.Com_Estado_Interno || g["Segment."] || "") + " " + (g.Estado || "")).toUpperCase();
      var isCancelled = ["CANCEL", "ANUL", "BAJA", "DESESTIMADO", "GASTOS", "DESGLOSADO", "CADUC"].some(function (s) {
        return status.includes(s);
      }) || g.excludeFromStatistics === true;
      var departureDate = parseDate(g.Salida || g.Entrada);
      var isPast = departureDate && departureDate < startOfToday;
      if (isCancelled || isPast) return;
      var entryDate = parseDate(g.Entrada);
      if (!entryDate || isNaN(entryDate.getTime())) return;
      var entryDay = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate());
      var daysToArrival = Math.round((entryDay - startOfToday) / (1000 * 60 * 60 * 24));
      // Solo alertas con menos de 20 días de aviso (días a la llegada < 20)
      if (daysToArrival >= 20) return;
      var isTentative = isBudget || status.includes("BLOQ") || status.includes("OPCI") || status.includes("TENTAT") || status.includes("TANTEO");
      var isConfirmed = !isTentative && (status.includes("CONF") || status.includes("OK") || status.includes("GARANT") || status.includes("RESERVA") || status.includes("GRUPO"));
      var fin = getGroupFinancialInfo(g);
      var pending = fin.pending;
      var isCredito = _isCreditoGroup(g);

      // Recopilar TODOS los avisos que aplican a este grupo
      var groupAlerts = [];

      // 1. Alertas Financieras (ignorar si es crédito)
      if (!isBudget && !isCredito && (isConfirmed || isTentative) && pending > 0.1) {
        try {
          var notice = getPaymentNotice(g, startOfToday);
          if (notice && notice.days <= 5) {
            groupAlerts.push({
              categoryKey: "financial",
              categoryName: "Financiera",
              icon: "alert-triangle",
              label: notice.label,
              detail: "".concat(notice.label, ": ").concat(fmt(pending), " pendiente. Fecha de vencimiento: ").concat(formatDate(notice.date)),
              text: "".concat(notice.label, ": ").concat(fmt(pending), " pendiente. Fecha de vencimiento: ").concat(formatDate(notice.date)),
              type: notice.days < 0 ? "danger" : "warning",
              priority: 1
            });
          }
        } catch (e) {}
      }

      // 2. Release / Plazo de Confirmación (independiente del saldo y forma de pago)
      if (!isBudget && !isConfirmed) {
        var dRel = parseDate(g.Com_Vencimiento_Rel);
        if (dRel && dRel <= fiveDaysFromNow) {
          var diffTime = dRel - startOfToday;
          var diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          var isOverdue = dRel < startOfToday;
          groupAlerts.push({
            categoryKey: "release",
            categoryName: "Confirmación",
            icon: "clock",
            label: isOverdue ? "Plazo de confirmación vencido" : diffDays === 0 ? "Confirmación vence hoy" : "Confirmación próxima a vencer",
            detail: isOverdue ? "Confirmaci\xF3n pendiente: el plazo venci\xF3 hace ".concat(Math.abs(diffDays), " d\xEDas (").concat(formatDate(dRel), ")") : diffDays === 0 ? "Confirmaci\xF3n pendiente: el plazo vence hoy (".concat(formatDate(dRel), ")") : "Confirmaci\xF3n pendiente: el plazo vence en ".concat(diffDays, " d\xEDas (").concat(formatDate(dRel), ")"),
            text: isOverdue ? "Confirmaci\xF3n pendiente: el plazo venci\xF3 hace ".concat(Math.abs(diffDays), " d\xEDas (").concat(formatDate(dRel), ")") : diffDays === 0 ? "Confirmaci\xF3n pendiente: el plazo vence hoy (".concat(formatDate(dRel), ")") : "Confirmaci\xF3n pendiente: el plazo vence en ".concat(diffDays, " d\xEDas (").concat(formatDate(dRel), ")"),
            type: isOverdue ? "danger" : "warning",
            priority: 2
          });
        }
      }

      // 3. Tentativas Urgentes (< 20 días para la llegada)
      if (isTentative && entryDate && entryDate >= startOfToday && entryDate < twentyDaysFromNow) {
        var _diffDays = Math.ceil((entryDate - startOfToday) / (1000 * 60 * 60 * 24));
        var urgency = _diffDays <= 7 ? "danger" : _diffDays <= 14 ? "warning" : "info";
        groupAlerts.push({
          categoryKey: "tentative",
          categoryName: isBudget ? "Presupuesto" : "Tentativa",
          icon: "calendar-clock",
          label: isBudget ? "Presupuesto" : _diffDays <= 7 ? "Llegada Crítica" : _diffDays <= 14 ? "Confirmar Pronto" : "Confirmar Antes de Plazo",
          detail: "Entrada en ".concat(_diffDays, " d\xEDa").concat(_diffDays !== 1 ? 's' : '', " (").concat(formatDate(entryDate), ") \u2014 ").concat(isBudget ? "Presupuesto pendiente" : "aún en Tentativa"),
          text: "Entrada en ".concat(_diffDays, " d\xEDa").concat(_diffDays !== 1 ? 's' : '', " (").concat(formatDate(entryDate), ") \u2014 ").concat(isBudget ? "Presupuesto pendiente" : "aún en Tentativa"),
          type: urgency,
          priority: 3
        });
      }

      // 4. Datos Operativos Faltantes (solo grupos confirmados próximos a llegada)
      if (isConfirmed && entryDate && entryDate >= startOfToday && entryDate <= fifteenDaysFromNow) {
        var missingDetails = [];
        if (!g.Logistica_Rooming) {
          missingDetails.push({
            text: "Falta Rooming List",
            icon: "file-text"
          });
        }
        var regime = (g["Régimen"] || "").toUpperCase();
        if (regime.includes("MP") && !g.Logistica_MenuMP) {
          missingDetails.push({
            text: "Falta Menú MP",
            icon: "utensils"
          });
        }
        if (regime.includes("PC") && !g.Logistica_MenuPC) {
          missingDetails.push({
            text: "Falta Menú PC",
            icon: "utensils"
          });
        }
        if (missingDetails.length > 0) {
          groupAlerts.push({
            categoryKey: "logistics",
            categoryName: "Datos Faltantes",
            icon: "file-warning",
            label: "Datos Faltantes",
            detail: missingDetails.map(function (d) {
              return d.text;
            }).join(", "),
            text: missingDetails.map(function (d) {
              return d.text;
            }).join(", "),
            subDetails: missingDetails,
            type: "warning",
            priority: 4
          });
        }
      }

      // 5. CRM Tasks / Seguimientos
      var dFollow = parseDate(g.Com_Seguimiento);
      var followDay = dFollow && new Date(dFollow.getFullYear(), dFollow.getMonth(), dFollow.getDate());
      if (followDay && followDay <= fifteenDaysFromNow) {
        var isPastDue = dFollow < startOfToday;
        var isToday = followDay.getTime() === startOfToday.getTime();
        var daysUntil = Math.round((followDay - startOfToday) / (1000 * 60 * 60 * 24));
        groupAlerts.push({
          categoryKey: "crm",
          categoryName: "Seguimiento CRM",
          icon: "phone-call",
          label: isPastDue ? "CRM Retrasado" : isToday ? "CRM Hoy" : "CRM Próximo",
          detail: isPastDue ? "Planificado para el ".concat(formatDate(dFollow)) : isToday ? "Programado para hoy (".concat(formatDate(dFollow), ")") : "Seguimiento en ".concat(daysUntil, " d\xEDa").concat(daysUntil === 1 ? "" : "s", " (").concat(formatDate(dFollow), ")"),
          text: isPastDue ? "Planificado para el ".concat(formatDate(dFollow)) : isToday ? "Programado para hoy (".concat(formatDate(dFollow), ")") : "Seguimiento en ".concat(daysUntil, " d\xEDa").concat(daysUntil === 1 ? "" : "s", " (").concat(formatDate(dFollow), ")"),
          type: isPastDue ? "danger" : "info",
          priority: 5
        });
      }
      if (groupAlerts.length === 0) return;

      // Ordenar por prioridad: el grupo se ubicará en la columna de mayor urgencia
      groupAlerts.sort(function (a, b) {
        return a.priority - b.priority;
      });
      var primary = groupAlerts[0];

      // Construir lista unificada de avisos para la tarjeta
      var combinedDetails = [];
      groupAlerts.forEach(function (a) {
        if (a.subDetails && a.subDetails.length > 0) {
          a.subDetails.forEach(function (sd) {
            combinedDetails.push({
              icon: sd.icon || a.icon,
              category: a.categoryName,
              text: groupAlerts.length > 1 ? "[".concat(a.categoryName, "] ").concat(sd.text) : sd.text,
              rawText: sd.text,
              type: a.type
            });
          });
        } else {
          combinedDetails.push({
            icon: a.icon,
            category: a.categoryName,
            text: groupAlerts.length > 1 ? "[".concat(a.categoryName, "] ").concat(a.text) : a.text,
            rawText: a.text,
            type: a.type
          });
        }
      });
      alertsList.push({
        group: g,
        primaryCategory: primary.categoryKey,
        icon: primary.icon,
        label: primary.label,
        detail: primary.detail,
        details: combinedDetails,
        allAlerts: groupAlerts,
        alertCount: groupAlerts.length,
        type: primary.type
      });
    });
    return alertsList;
  }, [filteredGroups]);

  // Grupos que el Excel del PMS da por ANULADOS pero que en Nexus siguen activos.
  // Van aparte de las columnas; solo los que entran en los próximos 20 días.
  var excelCancelledActive = React.useMemo(function () {
    var list = [];
    var seen = new Set();
    var now = new Date();
    var startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var cancelWords = ["CANCEL", "ANUL", "BAJA", "DESESTIMADO", "GASTOS", "DESGLOSADO", "CADUC"];
    (filteredGroups || []).forEach(function (g) {
      var resId = String(g.Reserva || g.Com_Id || g.id || "").trim();
      if (!resId || seen.has(resId)) return;
      var excelStatus = String(g.Estado || "").toUpperCase();
      if (!excelStatus.includes("ANUL") && g._diff !== "cancelled") return;
      var internal = String(g.Com_Estado_Interno || g["Segment."] || "").toUpperCase();
      if (cancelWords.some(function (w) {
        return internal.includes(w);
      })) return;
      // Solo grupos reales con entrada próxima: de hoy a 20 días (mismo plazo que el resto de alertas).
      var entry = parseDate(g.Entrada);
      if (!entry || isNaN(entry.getTime())) return;
      var entryDay = new Date(entry.getFullYear(), entry.getMonth(), entry.getDate());
      var daysToArrival = Math.round((entryDay - startOfToday) / (1000 * 60 * 60 * 24));
      if (daysToArrival < 0 || daysToArrival >= 20) return;
      if (selectedComercial !== "todos") {
        var com = (g.Com_Comercial || g.Comercial || "").trim().toUpperCase();
        if (selectedComercial === "sin_asignar" ? !!com : com !== selectedComercial.trim().toUpperCase()) return;
      }
      seen.add(resId);
      list.push({
        group: g,
        internal: internal || "ACTIVO"
      });
    });
    return list.sort(function (a, b) {
      return (parseDate(a.group.Entrada) || 0) - (parseDate(b.group.Entrada) || 0);
    });
  }, [filteredGroups, selectedComercial]);

  // ── Limpieza de registros que NO son grupos (filas de segmentos/tarifas de importaciones antiguas) ──
  var currentNexusUser = (typeof window.getNexusCurrentUser === "function" ? window.getNexusCurrentUser() : null) || null;
  var isNexusAdmin = ["administrador", "admin"].includes(String((currentNexusUser === null || currentNexusUser === void 0 ? void 0 : currentNexusUser.role) || "").toLowerCase());
  var _React$useState17 = React.useState(false),
    _React$useState18 = _slicedToArray(_React$useState17, 2),
    junkModalOpen = _React$useState18[0],
    setJunkModalOpen = _React$useState18[1];
  var _React$useState19 = React.useState({}),
    _React$useState20 = _slicedToArray(_React$useState19, 2),
    junkSelected = _React$useState20[0],
    setJunkSelected = _React$useState20[1];
  var _React$useState21 = React.useState(false),
    _React$useState22 = _slicedToArray(_React$useState21, 2),
    junkDeleting = _React$useState22[0],
    setJunkDeleting = _React$useState22[1];
  var junkGroupDocs = React.useMemo(function () {
    var hasItems = function hasItems(raw) {
      if (!raw || raw === "[]" || raw === "{}") return false;
      try {
        var v = typeof raw === "string" ? JSON.parse(raw) : raw;
        return Array.isArray(v) ? v.length > 0 : !!(v && Object.keys(v).length);
      } catch (e) {
        return true;
      }
    };
    var validDate = function validDate(v) {
      var d = parseDate(v);
      return !!(d && !isNaN(d.getTime()) && d.getFullYear() > 1900);
    };
    return (data || []).filter(function (row) {
      if (!row || !row._docId) return false;
      var res = String(row.Reserva || row._docId || "");
      if (/^PRES-/i.test(res)) return false; // presupuestos: nunca
      if (validDate(row.Entrada) || validDate(row.Salida)) return false; // tiene fechas: es un grupo
      if (hasItems(row.RoomingList_JSON) || hasItems(row.DailyDistribution_JSON)) return false; // tiene habitaciones
      if (hasItems(row.PaymentPlan_JSON) || hasItems(row.MealSchedule_JSON)) return false; // tiene cobros o comidas
      return true;
    }).sort(function (a, b) {
      return String(a._docId).localeCompare(String(b._docId));
    });
  }, [data]);
  var openJunkModal = function openJunkModal() {
    var sel = {};
    junkGroupDocs.forEach(function (r) {
      sel[r._docId] = true;
    });
    setJunkSelected(sel);
    setJunkModalOpen(true);
  };
  var deleteJunkGroups = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var targets, backup, blob, a, _loop, i, _t;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            targets = junkGroupDocs.filter(function (r) {
              return junkSelected[r._docId];
            });
            if (targets.length) {
              _context2.n = 1;
              break;
            }
            return _context2.a(2);
          case 1:
            if (window.confirm("Se borrar\xE1n DEFINITIVAMENTE ".concat(targets.length, " registro(s) de la colecci\xF3n de grupos.\n\nAntes se descargar\xE1 una copia de seguridad (JSON). \xBFContinuar?"))) {
              _context2.n = 2;
              break;
            }
            return _context2.a(2);
          case 2:
            setJunkDeleting(true);
            _context2.p = 3;
            // Copia de seguridad local antes de borrar
            backup = JSON.stringify(targets.map(function (r) {
              return _objectSpread({}, r);
            }), null, 2);
            blob = new Blob([backup], {
              type: "application/json"
            });
            a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "backup-registros-no-grupos-".concat(new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-"), ".json");
            document.body.appendChild(a);
            a.click();
            a.remove();
            _loop = /*#__PURE__*/_regenerator().m(function _loop() {
              var batch;
              return _regenerator().w(function (_context) {
                while (1) switch (_context.n) {
                  case 0:
                    batch = db.batch();
                    targets.slice(i, i + 400).forEach(function (r) {
                      return batch.delete(db.collection("groups").doc(r._docId));
                    });
                    _context.n = 1;
                    return batch.commit();
                  case 1:
                    return _context.a(2);
                }
              }, _loop);
            });
            i = 0;
          case 4:
            if (!(i < targets.length)) {
              _context2.n = 6;
              break;
            }
            return _context2.d(_regeneratorValues(_loop()), 5);
          case 5:
            i += 400;
            _context2.n = 4;
            break;
          case 6:
            setJunkModalOpen(false);
            setToastInfo("\uD83E\uDDF9 ".concat(targets.length, " registro(s) que no eran grupos borrados. Copia de seguridad descargada."));
            _context2.n = 8;
            break;
          case 7:
            _context2.p = 7;
            _t = _context2.v;
            console.error("[Limpieza registros no-grupo]", _t);
            alert("No se ha podido completar el borrado: " + (_t.message || _t) + "\nNo se ha borrado nada de lo que falló; revisa la copia descargada.");
          case 8:
            _context2.p = 8;
            setJunkDeleting(false);
            return _context2.f(8);
          case 9:
            return _context2.a(2);
        }
      }, _callee, null, [[3, 7, 8, 9]]);
    }));
    return function deleteJunkGroups() {
      return _ref2.apply(this, arguments);
    };
  }();

  // 2. Lista de comerciales y contador de alertas por comercial para el hotel actual
  var _React$useMemo = React.useMemo(function () {
      var countsMap = {
        total: allHotelAlerts.length,
        _sin_asignar: 0
      };
      var nameSet = new Set();
      allHotelAlerts.forEach(function (item) {
        var com = (item.group.Com_Comercial || item.group.Comercial || "").trim().toUpperCase();
        if (!com) {
          countsMap["_sin_asignar"] = (countsMap["_sin_asignar"] || 0) + 1;
        } else {
          countsMap[com] = (countsMap[com] || 0) + 1;
          nameSet.add(com);
        }
      });

      // Asegurar que comerciales existentes en los datos también estén disponibles en la lista
      (consolidatedData || []).forEach(function (g) {
        var com = (g.Com_Comercial || g.Comercial || "").trim().toUpperCase();
        if (com) nameSet.add(com);
      });
      var list = Array.from(nameSet).sort(function (a, b) {
        return a.localeCompare(b, "es", {
          sensitivity: "base"
        });
      });
      return {
        commercialList: list,
        commercialCounts: countsMap
      };
    }, [allHotelAlerts, consolidatedData]),
    commercialList = _React$useMemo.commercialList,
    commercialCounts = _React$useMemo.commercialCounts;

  // 3. Cálculo de las 5 columnas filtradas según el comercial seleccionado
  var columnsData = React.useMemo(function () {
    var financialAlerts = [];
    var releaseAlerts = [];
    var logisticsAlerts = [];
    var crmAlerts = [];
    var tentativeAlerts = [];
    var filtered = allHotelAlerts.filter(function (item) {
      if (selectedComercial === "todos") return true;
      var com = (item.group.Com_Comercial || item.group.Comercial || "").trim().toUpperCase();
      if (selectedComercial === "sin_asignar") return !com;
      return com === selectedComercial.trim().toUpperCase();
    });
    filtered.forEach(function (item) {
      if (item.primaryCategory === "financial") financialAlerts.push(item);else if (item.primaryCategory === "release") releaseAlerts.push(item);else if (item.primaryCategory === "tentative") tentativeAlerts.push(item);else if (item.primaryCategory === "logistics") logisticsAlerts.push(item);else if (item.primaryCategory === "crm") crmAlerts.push(item);
    });

    // Ordenamiento por prioridad/fecha
    financialAlerts.sort(function (a, b) {
      var aDate = parseDate(a.group.Entrada);
      var bDate = parseDate(b.group.Entrada);
      if (!aDate) return 1;
      if (!bDate) return -1;
      return aDate - bDate;
    });
    releaseAlerts.sort(function (a, b) {
      var aDate = parseDate(a.group.Com_Vencimiento_Rel);
      var bDate = parseDate(b.group.Com_Vencimiento_Rel);
      if (!aDate) return 1;
      if (!bDate) return -1;
      return aDate - bDate;
    });
    logisticsAlerts.sort(function (a, b) {
      var aDate = parseDate(a.group.Entrada);
      var bDate = parseDate(b.group.Entrada);
      if (!aDate) return 1;
      if (!bDate) return -1;
      return aDate - bDate;
    });
    crmAlerts.sort(function (a, b) {
      var aDate = parseDate(a.group.Com_Seguimiento);
      var bDate = parseDate(b.group.Com_Seguimiento);
      if (!aDate) return 1;
      if (!bDate) return -1;
      return aDate - bDate;
    });
    tentativeAlerts.sort(function (a, b) {
      var aDate = parseDate(a.group.Entrada);
      var bDate = parseDate(b.group.Entrada);
      if (!aDate) return 1;
      if (!bDate) return -1;
      return aDate - bDate;
    });

    // Listas para el informe por correo: un grupo aparece en TODAS las secciones en las que
    // tiene un aviso (no solo en la de mayor urgencia), mostrando el detalle de esa sección.
    var report = {
      financial: [],
      release: [],
      logistics: [],
      crm: [],
      tentative: []
    };
    filtered.forEach(function (item) {
      (item.allAlerts || []).forEach(function (a) {
        if (!report[a.categoryKey]) return;
        report[a.categoryKey].push(_objectSpread(_objectSpread({}, item), {}, {
          icon: a.icon,
          label: a.label,
          detail: a.detail,
          details: a.subDetails && a.subDetails.length ? a.subDetails : null,
          type: a.type
        }));
      });
    });
    var byDate = function byDate(field) {
      return function (a, b) {
        var aDate = parseDate(a.group[field]);
        var bDate = parseDate(b.group[field]);
        if (!aDate) return 1;
        if (!bDate) return -1;
        return aDate - bDate;
      };
    };
    report.financial.sort(byDate("Entrada"));
    report.release.sort(byDate("Com_Vencimiento_Rel"));
    report.logistics.sort(byDate("Entrada"));
    report.crm.sort(byDate("Com_Seguimiento"));
    report.tentative.sort(byDate("Entrada"));
    return {
      financialAlerts: financialAlerts,
      releaseAlerts: releaseAlerts,
      logisticsAlerts: logisticsAlerts,
      crmAlerts: crmAlerts,
      tentativeAlerts: tentativeAlerts,
      reportAlerts: report
    };
  }, [allHotelAlerts, selectedComercial]);

  // Correos del equipo: salen del directorio de usuarios (Usuarios y accesos), que se copia a
  // settings/main.system.staffDirectory al abrir esa pantalla. "Administración" es solo un buzón receptor.
  var ADMIN_EMAIL = "administracion@encumbria.es";
  var FALLBACK_STAFF_EMAILS = {
    sergio: "ssanchez@hotelguadiana.es",
    natalio: "comunicaciones@hotelguadiana.es",
    oscar: "osanchez@hotelguadiana.es",
    diana: "jrecepcion@hotelguadiana.es"
  };
  var _React$useState23 = React.useState([]),
    _React$useState24 = _slicedToArray(_React$useState23, 2),
    staffDirectory = _React$useState24[0],
    setStaffDirectory = _React$useState24[1];
  React.useEffect(function () {
    if (!window.db) return;
    window.db.collection("settings").doc("main").get().then(function (doc) {
      var _doc$data;
      var list = doc.exists && ((_doc$data = doc.data()) === null || _doc$data === void 0 || (_doc$data = _doc$data.system) === null || _doc$data === void 0 ? void 0 : _doc$data.staffDirectory) || [];
      setStaffDirectory(Array.isArray(list) ? list.filter(function (u) {
        return u && u.email && u.name;
      }) : []);
    }).catch(function () {});
  }, []);
  var plainName = function plainName(t) {
    return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  };
  var getStaffEmail = function getStaffEmail(name) {
    var n = plainName(name);
    if (!n) return "";
    var first = n.split(/\s+/)[0];
    var found = staffDirectory.find(function (u) {
      return plainName(u.name) === n;
    }) || staffDirectory.find(function (u) {
      return plainName(u.name).split(/\s+/)[0] === first;
    });
    if (found) return found.email;
    var key = Object.keys(FALLBACK_STAFF_EMAILS).find(function (k) {
      return n.includes(k);
    });
    return key ? FALLBACK_STAFF_EMAILS[key] : "";
  };
  var STAFF_PRESETS = React.useMemo(function () {
    // Isabel (buzón de Administración) ya sale como "Administración": no se repite por nombre
    var people = staffDirectory.filter(function (u) {
      return u.active !== false && u.role !== "reception" && String(u.email || "").toLowerCase() !== ADMIN_EMAIL;
    });
    var staff = people.length > 0 ? people.map(function (u) {
      return {
        label: "\uD83D\uDC64 ".concat(String(u.name).split(/\s+/)[0]),
        email: u.email,
        desc: u.roleLabel || "Equipo"
      };
    }) : [{
      label: "👤 Sergio",
      email: FALLBACK_STAFF_EMAILS.sergio,
      desc: "Dirección / Comercial"
    }, {
      label: "👤 Natalio",
      email: FALLBACK_STAFF_EMAILS.natalio,
      desc: "Administración"
    }, {
      label: "👤 Diana",
      email: FALLBACK_STAFF_EMAILS.diana,
      desc: "Comercial"
    }];
    var teamEmails = Array.from(new Set([ADMIN_EMAIL].concat(_toConsumableArray(staff.map(function (p) {
      return p.email;
    }))).map(function (e) {
      return String(e).toLowerCase();
    })));
    return [{
      label: "🏢 Administración",
      email: ADMIN_EMAIL,
      desc: "Buzón de administración"
    }].concat(_toConsumableArray(staff), [{
      label: "👥 Todo el Equipo",
      email: teamEmails.join(", "),
      desc: "Equipo Completo"
    }]);
  }, [staffDirectory]);
  var availableCommercials = commercialList;
  var handleOpenInternalReportModal = function handleOpenInternalReportModal() {
    var initialSectionKey = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;
    var defaultSections = {
      financial: initialSectionKey ? initialSectionKey === "financial" : true,
      release: initialSectionKey ? initialSectionKey === "release" : true,
      logistics: initialSectionKey ? initialSectionKey === "logistics" : true,
      crm: initialSectionKey ? initialSectionKey === "crm" : true,
      tentative: initialSectionKey ? initialSectionKey === "tentative" : true
    };
    var hotelLabel = selectedHotel === "guadiana" ? "Sercotel Guadiana" : selectedHotel === "cumbria" ? "Cumbria Spa & Hotel" : "Todos los Hoteles";
    var todayStr = new Date().toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
    setInternalReportTab("preview");
    var activeCom = selectedComercial !== "todos" && selectedComercial !== "sin_asignar" ? selectedComercial : "todos";
    var defaultRecipient = activeCom !== "todos" ? getStaffEmail(activeCom) || ADMIN_EMAIL : ADMIN_EMAIL;
    setInternalReportModal({
      filterComercial: activeCom,
      sections: defaultSections,
      emailTo: defaultRecipient,
      subject: "[CONTROL INTERNO] Resumen de Alertas Operativas - ".concat(hotelLabel, " - ").concat(todayStr),
      customBody: null
    });
  };
  var handleOpenSectionReportModal = function handleOpenSectionReportModal(title) {
    var sectionKey = "financial";
    var t = (title || "").toLowerCase();
    if (t.includes("rel")) sectionKey = "release";else if (t.includes("dato") || t.includes("falt") || t.includes("logist")) sectionKey = "logistics";else if (t.includes("crm") || t.includes("seg")) sectionKey = "crm";else if (t.includes("tent")) sectionKey = "tentative";
    handleOpenInternalReportModal(sectionKey);
  };
  var internalReportFilterKey = internalReportModal ? [internalReportModal.filterComercial || "todos", (_internalReportModal$ = internalReportModal.sections) !== null && _internalReportModal$ !== void 0 && _internalReportModal$.financial ? "1" : "0", (_internalReportModal$2 = internalReportModal.sections) !== null && _internalReportModal$2 !== void 0 && _internalReportModal$2.release ? "1" : "0", (_internalReportModal$3 = internalReportModal.sections) !== null && _internalReportModal$3 !== void 0 && _internalReportModal$3.logistics ? "1" : "0", (_internalReportModal$4 = internalReportModal.sections) !== null && _internalReportModal$4 !== void 0 && _internalReportModal$4.crm ? "1" : "0", (_internalReportModal$5 = internalReportModal.sections) !== null && _internalReportModal$5 !== void 0 && _internalReportModal$5.tentative ? "1" : "0"].join("-") : "";
  var isInternalReportOpen = !!internalReportModal;
  var reportData = React.useMemo(function () {
    if (!internalReportModal) return null;
    var hotelLabel = selectedHotel === "guadiana" ? "Sercotel Guadiana" : selectedHotel === "cumbria" ? "Cumbria Spa & Hotel" : "Todos los Hoteles";
    var filterCom = (internalReportModal.filterComercial || "todos").toLowerCase();
    var filterAlerts = function filterAlerts(list) {
      if (!list) return [];
      if (filterCom === "todos") return list;
      return list.filter(function (a) {
        var _a$group;
        var com = (((_a$group = a.group) === null || _a$group === void 0 ? void 0 : _a$group.Com_Comercial) || "").toLowerCase();
        return com.includes(filterCom);
      });
    };
    var sectionDefs = [{
      id: "financial",
      title: "Alertas Financieras (Pagos y Vencimientos)",
      shortTitle: "Financieras",
      icon: "credit-card",
      colorClass: "rose",
      badgeColor: "bg-rose-100 text-rose-700 border-rose-200",
      headerBg: "#ffe4e6",
      headerColor: "#9f1239",
      alerts: internalReportModal.sections.financial ? filterAlerts(columnsData.reportAlerts.financial) : []
    }, {
      id: "release",
      title: "Reservas pendientes de confirmar",
      shortTitle: "Confirmaciones",
      icon: "clock",
      colorClass: "amber",
      badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
      headerBg: "#fef3c7",
      headerColor: "#92400e",
      alerts: internalReportModal.sections.release ? filterAlerts(columnsData.reportAlerts.release) : []
    }, {
      id: "logistics",
      title: "Datos Operativos Faltantes",
      shortTitle: "Datos Faltantes",
      icon: "file-warning",
      colorClass: "orange",
      badgeColor: "bg-orange-100 text-orange-800 border-orange-200",
      headerBg: "#ffedd5",
      headerColor: "#9a3412",
      alerts: internalReportModal.sections.logistics ? filterAlerts(columnsData.reportAlerts.logistics) : []
    }, {
      id: "crm",
      title: "Seguimientos CRM y Tareas Comerciales",
      shortTitle: "Seguimientos CRM",
      icon: "phone-call",
      colorClass: "indigo",
      badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
      headerBg: "#e0e7ff",
      headerColor: "#3730a3",
      alerts: internalReportModal.sections.crm ? filterAlerts(columnsData.reportAlerts.crm) : []
    }, {
      id: "tentative",
      title: "Tentativas Urgentes (< 20 días a llegada)",
      shortTitle: "Tentativas Urgentes",
      icon: "calendar-clock",
      colorClass: "violet",
      badgeColor: "bg-violet-100 text-violet-800 border-violet-200",
      headerBg: "#ede9fe",
      headerColor: "#5b21b6",
      alerts: internalReportModal.sections.tentative ? filterAlerts(columnsData.reportAlerts.tentative) : []
    }];
    var totalAlerts = 0;
    var totalFinancialPending = 0;
    sectionDefs.forEach(function (s) {
      totalAlerts += s.alerts.length;
      if (s.id === "financial") {
        s.alerts.forEach(function (a) {
          var fin = getGroupFinancialInfo(a.group);
          totalFinancialPending += fin.pending || 0;
        });
      }
    });
    return {
      hotelLabel: hotelLabel,
      filterComercial: internalReportModal.filterComercial,
      sections: sectionDefs,
      totalAlerts: totalAlerts,
      totalFinancialPending: totalFinancialPending,
      dateStr: new Date().toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      }),
      timeStr: new Date().toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit"
      })
    };
  }, [isInternalReportOpen, internalReportFilterKey, columnsData, selectedHotel]);
  var getGroupDailyPensions = function getGroupDailyPensions(g) {
    if (!g || _typeof(g) !== "object") return {
      hasMeals: false,
      isRoomOnly: false,
      regimeLabel: "Sin definir",
      days: [],
      summaryText: ""
    };
    if (pensionsCache.has(g)) return pensionsCache.get(g);
    var dIn = parseDate(g.Entrada);
    var dOut = parseDate(g.Salida);
    var rawPax = parseInt(g["Pax."] || g.Pax || 0, 10) || 0;
    var rawReg = String(g["Régimen"] || g.Regimen || g.regimen || g.regime || "").trim().toUpperCase();
    var notes = (String(g.Com_Notas || "") + " " + String(g.Notas || "")).toLowerCase();
    if (!dIn || isNaN(dIn.getTime()) || !dOut || isNaN(dOut.getTime())) {
      var res = {
        hasMeals: false,
        isRoomOnly: false,
        regimeLabel: rawReg || "Sin régimen",
        days: [],
        summaryText: "Estancia sin fechas confirmadas"
      };
      pensionsCache.set(g, res);
      return res;
    }
    var start = new Date(dIn.getFullYear(), dIn.getMonth(), dIn.getDate());
    var end = new Date(dOut.getFullYear(), dOut.getMonth(), dOut.getDate());
    var nights = Math.max(0, Math.round((end - start) / 86400000));
    var totalDays = nights === 0 ? 1 : nights + 1;

    // Determine base regime
    var baseRegimeType = "OTHER";
    var regimeLabel = rawReg || "Sin Régimen";
    if (rawReg.includes("PC") || rawReg.includes("COMPLET") || rawReg.includes("FULL")) {
      baseRegimeType = "PC";
      regimeLabel = "Pensión Completa (PC)";
    } else if (rawReg.includes("MP") || rawReg.includes("MEDIA") || rawReg.includes("HALF")) {
      baseRegimeType = "MP";
      regimeLabel = "Media Pensión (MP)";
    } else if (rawReg.includes("TI") || rawReg.includes("TODO INC") || rawReg.includes("ALL INC")) {
      baseRegimeType = "TI";
      regimeLabel = "Todo Incluido (TI)";
    } else if (rawReg.includes("AD") || rawReg.includes("HD") || rawReg.includes("DESAYUN") || rawReg.includes("B&B")) {
      baseRegimeType = "AD";
      regimeLabel = "Alojamiento y Desayuno (AD)";
    } else if (rawReg.includes("HA") || rawReg.includes("SOLO") || rawReg.includes("SÓLO") || rawReg.includes("RO")) {
      baseRegimeType = "HA";
      regimeLabel = "Solo Alojamiento (SA)";
    }

    // Daily distribution or rooming extra services
    var dailyDist = {};
    if (g.DailyDistribution_JSON) {
      try {
        dailyDist = typeof g.DailyDistribution_JSON === "string" ? JSON.parse(g.DailyDistribution_JSON) : g.DailyDistribution_JSON;
        if (!dailyDist || _typeof(dailyDist) !== "object") dailyDist = {};
      } catch (e) {}
    }
    var preParsedServices = [];
    if (g.RoomingList_JSON) {
      var rawR = typeof g.RoomingList_JSON === "string" ? g.RoomingList_JSON : "";
      if (Array.isArray(g.RoomingList_JSON) || rawR.includes("isService") || rawR.includes("servicio")) {
        try {
          var parsedList = Array.isArray(g.RoomingList_JSON) ? g.RoomingList_JSON : JSON.parse(rawR);
          if (Array.isArray(parsedList)) {
            parsedList.forEach(function (item) {
              if (item && (item.isService || item.servicio && !item.tipo && !item.hab)) {
                var sDate = item.dateIn || item.serviceDate || item.fecha || item.date;
                var parsedD = sDate ? parseDate(sDate) : null;
                var sType = String(item.type || item.servicio || item.name || "").trim();
                if (parsedD && sType) {
                  preParsedServices.push({
                    year: parsedD.getFullYear(),
                    month: parsedD.getMonth(),
                    date: parsedD.getDate(),
                    name: sType,
                    pax: parseInt(item.pax, 10)
                  });
                }
              }
            });
          }
        } catch (e) {}
      }
    }
    var startsWithDinner = /(entra\s+con\s+cena|primer\s+servicio\s+cena|comienza\s+con\s+cena)/i.test(notes);
    var startsWithLunch = /(entra\s+con\s+almuerzo|entra\s+con\s+comida|primer\s+servicio\s+almuerzo|primer\s+servicio\s+comida)/i.test(notes);
    var mpUsesLunch = notes.includes("almuerzo") && !notes.includes("cena");
    var dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    var days = [];
    var totalMealsCount = 0;
    var _loop2 = function _loop2() {
      var cur = new Date(start);
      cur.setDate(cur.getDate() + i);
      var curYear = cur.getFullYear();
      var curMonth = cur.getMonth();
      var curDate = cur.getDate();
      var isoKey = "".concat(curYear, "-").concat(String(curMonth + 1).padStart(2, "0"), "-").concat(String(curDate).padStart(2, "0"));
      var dFmt = "".concat(String(curDate).padStart(2, "0"), "/").concat(String(curMonth + 1).padStart(2, "0"));
      var dayName = dayNames[cur.getDay()];
      var dayLabel = "".concat(dFmt, " (").concat(dayName, ")");
      var isArrival = i === 0;
      var isDeparture = i === nights;
      var isIntermediate = !isArrival && !isDeparture;
      var dayDist = dailyDist[isoKey] || null;
      var dayRegime = baseRegimeType;
      var dayPax = rawPax;
      if (dayDist) {
        if (dayDist.pax !== undefined && dayDist.pax !== null && !isNaN(dayDist.pax)) {
          dayPax = parseInt(dayDist.pax, 10);
        }
        if (dayDist.regimen) {
          var dr = String(dayDist.regimen).toUpperCase();
          if (dr.includes("PC")) dayRegime = "PC";else if (dr.includes("MP")) dayRegime = "MP";else if (dr.includes("AD") || dr.includes("HD")) dayRegime = "AD";else if (dr.includes("HA")) dayRegime = "HA";
        }
      }
      var meals = [];
      if (dayRegime === "PC" || dayRegime === "TI") {
        if (nights === 0) {
          meals.push({
            name: "Almuerzo",
            pax: dayPax
          });
          meals.push({
            name: "Cena",
            pax: dayPax
          });
        } else if (isArrival) {
          if (startsWithLunch) {
            meals.push({
              name: "Almuerzo",
              pax: dayPax
            });
            meals.push({
              name: "Cena",
              pax: dayPax
            });
          } else if (startsWithDinner) {
            meals.push({
              name: "Cena",
              pax: dayPax
            });
          } else {
            meals.push({
              name: "Almuerzo",
              pax: dayPax
            });
            meals.push({
              name: "Cena",
              pax: dayPax
            });
          }
        } else if (isIntermediate) {
          meals.push({
            name: "Desayuno",
            pax: dayPax
          });
          meals.push({
            name: "Almuerzo",
            pax: dayPax
          });
          meals.push({
            name: "Cena",
            pax: dayPax
          });
        } else if (isDeparture) {
          meals.push({
            name: "Desayuno",
            pax: dayPax
          });
          if (startsWithDinner) {
            meals.push({
              name: "Almuerzo",
              pax: dayPax
            });
          }
        }
      } else if (dayRegime === "MP") {
        var mainMeal = dayDist && dayDist.mpMeal ? dayDist.mpMeal.toLowerCase().includes("almuerzo") ? "Almuerzo" : "Cena" : mpUsesLunch ? "Almuerzo" : "Cena";
        if (nights === 0) {
          meals.push({
            name: mainMeal,
            pax: dayPax
          });
        } else if (isArrival) {
          meals.push({
            name: mainMeal,
            pax: dayPax
          });
        } else if (isIntermediate) {
          meals.push({
            name: "Desayuno",
            pax: dayPax
          });
          meals.push({
            name: mainMeal,
            pax: dayPax
          });
        } else if (isDeparture) {
          meals.push({
            name: "Desayuno",
            pax: dayPax
          });
        }
      } else if (dayRegime === "AD") {
        if (nights === 0) {
          meals.push({
            name: "Desayuno",
            pax: dayPax
          });
        } else if (!isArrival) {
          meals.push({
            name: "Desayuno",
            pax: dayPax
          });
        }
      }

      // Pre-parsed extra rooming services for this day
      preParsedServices.forEach(function (s) {
        if (s.year === curYear && s.month === curMonth && s.date === curDate) {
          var sPax = !isNaN(s.pax) && s.pax > 0 ? s.pax : dayPax;
          if (!meals.some(function (m) {
            return m.name.toLowerCase() === s.name.toLowerCase();
          })) {
            meals.push({
              name: s.name,
              pax: sPax,
              isExtra: true
            });
          }
        }
      });

      // Sort meals chronologically
      var order = {
        "Desayuno": 1,
        "Almuerzo": 2,
        "Cena": 3
      };
      meals.sort(function (a, b) {
        return (order[a.name] || 4) - (order[b.name] || 4);
      });
      totalMealsCount += meals.length;
      var mealsText = meals.map(function (m) {
        return "".concat(m.name, " (").concat(m.pax, " pax)");
      }).join(", ");
      days.push({
        date: cur,
        isoKey: isoKey,
        dayLabel: dayLabel,
        meals: meals,
        mealsText: mealsText
      });
    };
    for (var i = 0; i < totalDays; i++) {
      _loop2();
    }
    var hasMeals = totalMealsCount > 0;
    var isRoomOnly = baseRegimeType === "HA" && !hasMeals;
    var summaryText = days.filter(function (d) {
      return d.meals.length > 0;
    }).map(function (d) {
      return "".concat(d.dayLabel, ": ").concat(d.mealsText);
    }).join(" | ");
    var result = {
      hasMeals: hasMeals,
      isRoomOnly: isRoomOnly,
      regimeLabel: regimeLabel,
      totalMealsCount: totalMealsCount,
      days: days,
      summaryText: summaryText
    };
    pensionsCache.set(g, result);
    return result;
  };
  var generateInternalReportText = function generateInternalReportText(rep) {
    if (!rep) return "";
    var lines = [];
    lines.push("================================================================================");
    lines.push("INFORME INTERNO DE CONTROL OPERATIVO Y ALERTAS");
    lines.push("\xC1mbito: ".concat(rep.hotelLabel, " | Fecha: ").concat(rep.dateStr, " ").concat(rep.timeStr));
    lines.push("Filtro Comercial: ".concat(rep.filterComercial === "todos" ? "Todos los Comerciales" : rep.filterComercial));
    lines.push("Total Alertas Activas: ".concat(rep.totalAlerts));
    if (rep.totalFinancialPending > 0) {
      lines.push("Total Importe Pendiente Reclamado: ".concat(fmt(rep.totalFinancialPending)));
    }
    lines.push("================================================================================\n");
    lines.push("[RESUMEN POR SECCIONES]");
    rep.sections.forEach(function (sec, idx) {
      lines.push("  ".concat(idx + 1, ". ").concat(sec.title, ": ").concat(sec.alerts.length, " caso(s)"));
    });
    lines.push("");
    rep.sections.forEach(function (sec, sIdx) {
      if (sec.alerts.length === 0) return;
      lines.push("--------------------------------------------------------------------------------");
      lines.push("".concat(sIdx + 1, ". ").concat(sec.title.toUpperCase(), " (").concat(sec.alerts.length, ")"));
      lines.push("--------------------------------------------------------------------------------");
      sec.alerts.forEach(function (alert) {
        var g = alert.group || {};
        var resId = String(g.Reserva || g.Com_Id || "").replace(/^#/, "");
        var name = g["Nombre del Grupo"] || "Grupo sin nombre";
        var hotel = (g.Hotel_Asignado || g.Hotel || "").toLowerCase().includes("cumb") ? "Cumbria Spa & Hotel" : "Sercotel Guadiana";
        var com = g.Com_Comercial || "Sin asignar";
        var pax = g["Pax."] || g.Pax || 0;
        var entrada = formatDate(g.Entrada) || "---";
        var salida = formatDate(g.Salida) || "---";
        var fin = getGroupFinancialInfo(g);
        var pensions = getGroupDailyPensions(g);
        lines.push("\u2022 [Reserva #".concat(resId, "] ").concat(name.toUpperCase()));
        lines.push("  Hotel: ".concat(hotel, " | Comercial: ").concat(com, " | Pax: ").concat(pax));
        lines.push("  Estancia: ".concat(entrada, " \u2794 ").concat(salida));
        if (pensions.hasMeals && pensions.days.length > 0) {
          lines.push("  Previsi\xF3n Pensiones (".concat(pensions.regimeLabel, "):"));
          pensions.days.forEach(function (d) {
            if (d.meals.length > 0) {
              lines.push("    \u2022 ".concat(d.dayLabel, ": ").concat(d.mealsText));
            }
          });
        } else if (pensions.isRoomOnly) {
          lines.push("  Previsi\xF3n Pensiones: Solo Alojamiento (sin comidas)");
        }
        if (sec.id === "financial" || sec.id === "release") {
          lines.push("  Importes: Total: ".concat(fmt(fin.total), " | Pagado: ").concat(fmt(fin.paid), " | PENDIENTE: ").concat(fmt(fin.pending)));
        }
        if (sec.id === "logistics" && alert.details) {
          lines.push("  Faltante: ".concat(alert.details.map(function (d) {
            return d.text;
          }).join(", ")));
        } else {
          lines.push("  Alerta: ".concat(alert.detail || alert.label));
        }
        lines.push("");
      });
    });
    lines.push("================================================================================");
    lines.push("Por favor gestionar las actuaciones correspondientes a la mayor brevedad.");
    lines.push("Dirección de Operaciones & Departamento de Administración");
    lines.push("================================================================================");
    return lines.join("\n");
  };
  var generateInternalReportHtml = function generateInternalReportHtml(rep) {
    if (!rep) return "";
    var sectionsHtml = rep.sections.filter(function (s) {
      return s.alerts.length > 0;
    }).map(function (sec) {
      var rowsHtml = sec.alerts.map(function (alert) {
        var g = alert.group || {};
        var resId = String(g.Reserva || g.Com_Id || "").replace(/^#/, "");
        var name = g["Nombre del Grupo"] || "Grupo sin nombre";
        var isCumbria = (g.Hotel_Asignado || g.Hotel || "").toLowerCase().includes("cumb");
        var hotelName = isCumbria ? "Cumbria" : "Guadiana";
        var com = g.Com_Comercial || "Sin asignar";
        var pax = g["Pax."] || g.Pax || 0;
        var entrada = formatDate(g.Entrada) || "---";
        var salida = formatDate(g.Salida) || "---";
        var fin = getGroupFinancialInfo(g);
        var pensions = getGroupDailyPensions(g);
        var pensionsHtml = "";
        if (pensions.hasMeals && pensions.days.length > 0) {
          var activeDays = pensions.days.filter(function (d) {
            return d.meals.length > 0;
          });
          var mealChips = activeDays.map(function (d) {
            var mealNames = d.meals.map(function (m) {
              return "".concat(m.name, " (").concat(m.pax, "p)");
            }).join(", ");
            return "<span style=\"display: inline-block; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 1.5px 6px; margin: 1px 3px 1px 0; font-size: 10px; font-weight: 700; color: #1e293b; white-space: nowrap;\">\uD83D\uDCC5 ".concat(d.dayLabel, ": <span style=\"color: #475569; font-weight: 600;\">").concat(mealNames, "</span></span>");
          }).join(" ");
          pensionsHtml = "\n                <div style=\"margin-top: 4px; display: inline-block; max-width: 100%; padding: 2.5px 8px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 5px; font-size: 10px; line-height: 1.4;\">\n                  <strong style=\"color: #0f172a; text-transform: uppercase; font-size: 9.5px; letter-spacing: 0.3px; margin-right: 5px;\">\uD83C\uDF7D\uFE0F ".concat(pensions.regimeLabel, ":</strong>\n                  ").concat(mealChips, "\n                </div>\n              ");
        } else if (pensions.isRoomOnly) {
          pensionsHtml = "\n                <div style=\"margin-top: 4px; display: inline-block; max-width: 100%; padding: 2px 8px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 5px; font-size: 10px; color: #64748b; font-style: italic;\">\n                  \uD83C\uDF7D\uFE0F <strong>R\xE9gimen:</strong> Solo Alojamiento (sin servicios de pensi\xF3n contratados)\n                </div>\n              ";
        }
        var alertDetailText = sec.id === "logistics" && alert.details ? alert.details.map(function (d) {
          return d.text;
        }).join(" • ") : alert.detail || alert.label;
        return "\n              <tr style=\"border-bottom: 1px solid #e2e8f0; background-color: #ffffff;\">\n                <td valign=\"top\" style=\"padding: 8px 10px; vertical-align: top; width: 1%; white-space: nowrap;\">\n                  <table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n                    <tr>\n                      <td bgcolor=\"#0f172a\" style=\"background-color: #0f172a; color: #ffffff; font-size: 11px; font-weight: 800; font-family: monospace; padding: 2px 6px; border-radius: 4px; text-align: center; white-space: nowrap;\">\n                        #".concat(resId, "\n                      </td>\n                    </tr>\n                  </table>\n                  <div style=\"font-size: 9.5px; color: #64748b; font-weight: 700; margin-top: 3px; white-space: nowrap;\">\n                    \uD83C\uDFE8 ").concat(hotelName, "\n                  </div>\n                </td>\n                <td valign=\"top\" style=\"padding: 8px 12px; vertical-align: top; width: auto;\">\n                  <div style=\"display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px;\">\n                    <span style=\"font-size: 13.5px; font-weight: 800; color: #0f172a; line-height: 1.25;\">\n                      ").concat(name, "\n                    </span>\n                    <span style=\"font-size: 11px; color: #64748b; font-weight: 600; white-space: nowrap;\">\n                      \uD83D\uDCC5 ").concat(entrada, " \u2794 ").concat(salida, " &nbsp;|&nbsp; \uD83D\uDC65 ").concat(pax, " pax\n                    </span>\n                  </div>\n                  ").concat(pensionsHtml, "\n                  <div style=\"margin-top: 4px; display: inline-block; max-width: 100%; background-color: #fff1f2; border-left: 3px solid ").concat(sec.headerColor, "; padding: 3px 8px; font-size: 11px; font-weight: 700; color: #9f1239; border-radius: 0 4px 4px 0; line-height: 1.35;\">\n                    \u26A0\uFE0F ").concat(alertDetailText, "\n                  </div>\n                </td>\n                <td valign=\"top\" align=\"right\" style=\"padding: 8px 12px; vertical-align: top; text-align: right; width: 1%; white-space: nowrap;\">\n                  <div style=\"text-align: right; line-height: 1;\">\n                    <span style=\"display: inline-block; background-color: #e2e8f0; color: #334155; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 4px; white-space: nowrap;\">\uD83D\uDC64 ").concat(com, "</span>\n                  </div>\n                  <div style=\"clear: both; height: 0; line-height: 0; font-size: 0;\">&nbsp;</div>\n                  ").concat(sec.id === "financial" || sec.id === "release" ? "\n                  <div style=\"font-size: 13px; font-weight: 900; color: #be123c; margin-top: 4px; white-space: nowrap;\">\n                    Pend: ".concat(fmt(fin.pending), "\n                  </div>\n                  <div style=\"font-size: 9.5px; color: #64748b; margin-top: 1px; white-space: nowrap;\">\n                    Total: ").concat(fmt(fin.total), " | <span style=\"color: #059669; font-weight: 700;\">Cob: ").concat(fmt(fin.paid), "</span>\n                  </div>\n                  ") : '', "\n                </td>\n              </tr>\n            ");
      }).join("");
      return "\n            <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" align=\"left\" style=\"width: 100%; margin-bottom: 24px; background-color: #ffffff; border: 1px solid #cbd5e1; border-collapse: collapse; text-align: left;\">\n              <colgroup>\n                <col style=\"width: 1%; white-space: nowrap;\" />\n                <col style=\"width: auto;\" />\n                <col style=\"width: 1%; white-space: nowrap;\" />\n              </colgroup>\n              <tr>\n                <td colspan=\"3\" bgcolor=\"".concat(sec.headerBg, "\" style=\"background-color: ").concat(sec.headerBg, "; border-bottom: 2px solid ").concat(sec.headerColor, "; padding: 10px 14px;\">\n                  <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n                    <tr>\n                      <td valign=\"middle\" style=\"font-size: 13px; font-weight: 800; color: ").concat(sec.headerColor, "; text-transform: uppercase; letter-spacing: 0.5px;\">\n                        ").concat(sec.title, "\n                      </td>\n                      <td valign=\"middle\" align=\"right\" style=\"text-align: right; font-size: 11.5px; font-weight: 800; color: ").concat(sec.headerColor, "; white-space: nowrap; padding-left: 12px;\">\n                        <span style=\"background-color: #ffffff; border: 1px solid ").concat(sec.headerColor, "; padding: 2px 9px; border-radius: 12px; display: inline-block;\">\n                          ").concat(sec.alerts.length, " caso(s)\n                        </span>\n                      </td>\n                    </tr>\n                  </table>\n                </td>\n              </tr>\n              <tr bgcolor=\"#f1f5f9\" style=\"background-color: #f1f5f9; border-bottom: 1px solid #cbd5e1; font-size: 10px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.5px;\">\n                <td style=\"padding: 7px 10px; width: 1%; white-space: nowrap;\">Localizador</td>\n                <td style=\"padding: 7px 12px; width: auto;\">Grupo &amp; Requerimiento</td>\n                <td align=\"right\" style=\"padding: 7px 12px; text-align: right; width: 1%; white-space: nowrap;\">").concat(sec.id === "financial" || sec.id === "release" ? "Comercial / Saldo" : "Comercial", "</td>\n              </tr>\n              ").concat(rowsHtml, "\n            </table>\n          ");
    }).join("");
    return "\n<div style=\"text-align: left; margin: 0; padding: 10px 0;\">\n  <!--[if mso]>\n  <table role=\"presentation\" width=\"100%\" align=\"left\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\"><tr><td align=\"left\">\n  <![endif]-->\n  <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" align=\"left\" style=\"width: 100%; max-width: 100%; margin: 0; background-color: #ffffff; border: 1px solid #cbd5e1; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; border-collapse: collapse; text-align: left;\">\n    <!-- Header Banner: Fondo solido azul oscuro para compatibilidad total con Outlook -->\n    <tr>\n      <td bgcolor=\"#0f172a\" style=\"background-color: #0f172a; padding: 20px 24px;\">\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n          <tr>\n            <td valign=\"middle\" style=\"vertical-align: middle;\">\n              <table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n                <tr>\n                  <td bgcolor=\"#d97706\" style=\"background-color: #d97706; color: #ffffff; font-size: 9.5px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 3px 8px; border-radius: 4px; white-space: nowrap;\">\n                    CONTROL INTERNO OPERATIVO\n                  </td>\n                </tr>\n              </table>\n              <div style=\"font-size: 18px; font-weight: 800; color: #ffffff; margin-top: 8px; line-height: 1.25;\">\n                Informe de Alertas Operativas y Actuaciones Cr\xEDticas\n              </div>\n              <div style=\"font-size: 11.5px; color: #94a3b8; font-weight: 600; margin-top: 4px;\">\n                Establecimiento: <strong style=\"color: #38bdf8;\">".concat(rep.hotelLabel, "</strong> &nbsp;|&nbsp; Fecha: ").concat(rep.dateStr, " (").concat(rep.timeStr, ")\n              </div>\n              <div style=\"font-size: 11.5px; color: #cbd5e1; margin-top: 2px;\">\n                Filtro Comercial: <strong>").concat(rep.filterComercial === "todos" ? "Todos los Comerciales" : rep.filterComercial, "</strong>\n              </div>\n            </td>\n            <td valign=\"middle\" align=\"right\" width=\"115\" style=\"vertical-align: middle; text-align: right; width: 115px;\">\n              <table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" align=\"right\">\n                <tr>\n                  <td bgcolor=\"#1e293b\" style=\"background-color: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 8px 14px; text-align: center; white-space: nowrap;\">\n                    <div style=\"font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase;\">Total Alertas</div>\n                    <div style=\"font-size: 24px; font-weight: 900; color: #f59e0b; line-height: 1.1;\">").concat(rep.totalAlerts, "</div>\n                  </td>\n                </tr>\n              </table>\n            </td>\n          </tr>\n        </table>\n      </td>\n    </tr>\n\n    <!-- Financial Alert Highlight Banner si procede -->\n    ").concat(rep.totalFinancialPending > 0 ? "\n    <tr>\n      <td bgcolor=\"#fff1f2\" style=\"background-color: #fff1f2; border-bottom: 2px solid #fecdd3; padding: 12px 24px;\">\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n          <tr>\n            <td style=\"font-size: 12px; font-weight: 800; color: #be123c;\">\n              \uD83D\uDCB0 TOTAL PENDIENTE DE COBRO EN ALERTAS FINANCIERAS:\n            </td>\n            <td align=\"right\" style=\"text-align: right; font-size: 16px; font-weight: 900; color: #9f1239; white-space: nowrap;\">\n              ".concat(fmt(rep.totalFinancialPending), "\n            </td>\n          </tr>\n        </table>\n      </td>\n    </tr>") : '', "\n\n    <!-- Body Content con las tablas de secciones -->\n    <tr>\n      <td bgcolor=\"#f8fafc\" style=\"background-color: #f8fafc; padding: 20px 16px;\">\n        ").concat(sectionsHtml || "\n          <div style=\"text-align: center; padding: 30px; color: #64748b; font-size: 13px; font-weight: 700;\">\n            \u2705 No hay alertas activas en las secciones seleccionadas para este filtro.\n          </div>\n        ", "\n      </td>\n    </tr>\n\n    <!-- Footer Oficial -->\n    <tr>\n      <td bgcolor=\"#ffffff\" style=\"background-color: #ffffff; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 11px; color: #64748b; text-align: center;\">\n        <strong>Nexus Groups Gold Edition</strong> \u2022 M\xF3dulo de Control Interno de Operaciones y Seguimiento Comercial\n      </td>\n    </tr>\n  </table>\n  <!--[if mso]>\n  </td></tr></table>\n  <![endif]-->\n</div>\n        ");
  };
  var internalReportHtml = React.useMemo(function () {
    return generateInternalReportHtml(reportData);
  }, [reportData]);
  var internalReportText = React.useMemo(function () {
    return generateInternalReportText(reportData);
  }, [reportData]);
  var handleCopyReportRichEmail = function handleCopyReportRichEmail() {
    if (!reportData) return;
    var htmlContent = internalReportHtml;
    var plainText = (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.customBody) || internalReportText;
    var fullPlain = "Para: ".concat((internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.emailTo) || "", "\nAsunto: ").concat((internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.subject) || "", "\n\n").concat(plainText);
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      try {
        var blobHtml = new Blob([htmlContent], {
          type: "text/html"
        });
        var blobText = new Blob([fullPlain], {
          type: "text/plain"
        });
        navigator.clipboard.write([new ClipboardItem({
          "text/html": blobHtml,
          "text/plain": blobText
        })]).then(function () {
          recordInternalReportInFirestore(reportData);
          setToastInfo("✨ ¡Informe visual copiado! Pégalo en Outlook o Gmail con formato y tablas.");
        }).catch(function () {
          navigator.clipboard.writeText(fullPlain).then(function () {
            recordInternalReportInFirestore(reportData);
            setToastInfo("📋 Informe en texto copiado al portapapeles.");
          });
        });
      } catch (e) {
        navigator.clipboard.writeText(fullPlain).then(function () {
          recordInternalReportInFirestore(reportData);
          setToastInfo("📋 Informe en texto copiado al portapapeles.");
        });
      }
    } else {
      navigator.clipboard.writeText(fullPlain).then(function () {
        recordInternalReportInFirestore(reportData);
        setToastInfo("📋 Informe en texto copiado al portapapeles.");
      });
    }
  };
  var handleCopyReportText = function handleCopyReportText() {
    if (!reportData) return;
    var bodyText = (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.customBody) || internalReportText;
    var fullPlain = "Para: ".concat((internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.emailTo) || "", "\nAsunto: ").concat((internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.subject) || "", "\n\n").concat(bodyText);
    navigator.clipboard.writeText(fullPlain).then(function () {
      recordInternalReportInFirestore(reportData);
      setToastInfo("📋 Texto del informe copiado al portapapeles.");
    }).catch(function () {
      setToastInfo("❌ Error al copiar texto.");
    });
  };

  // Abre el correo CON FORMATO VISUAL: descarga un borrador .eml (HTML) que Outlook abre como mensaje nuevo
  // listo para enviar (cabecera X-Unsent). Además deja el formato visual copiado como respaldo.
  var openVisualEmailDraft = function openVisualEmailDraft(_ref3) {
    var to = _ref3.to,
      subject = _ref3.subject,
      html = _ref3.html,
      plain = _ref3.plain;
    var b64 = function b64(str) {
      var bytes = new TextEncoder().encode(str || "");
      var bin = "";
      for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(bin).replace(/.{1,76}/g, "$&\r\n");
    };
    var encSubject = "=?UTF-8?B?".concat(btoa(String.fromCharCode.apply(String, _toConsumableArray(new TextEncoder().encode(subject || "")))), "?=");
    var boundary = "nexus_" + Date.now().toString(36);
    var fullHtml = /<html/i.test(html || "") ? html : "<!DOCTYPE html><html><head><meta charset=\"utf-8\"></head><body>".concat(html || "", "</body></html>");
    var eml = ["To: ".concat(to || ""), "Subject: ".concat(encSubject), "X-Unsent: 1", "MIME-Version: 1.0", "Content-Type: multipart/alternative; boundary=\"".concat(boundary, "\""), "", "--".concat(boundary), "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(plain || ""), "--".concat(boundary), "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(fullHtml), "--".concat(boundary, "--"), ""].join("\r\n");
    var blob = new Blob([eml], {
      type: "message/rfc822"
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    var safeName = String(subject || "correo").replace(/(?:[\0-\x1F!-,\/:-@\[-\^`\{-\xA9\xAB-\xB1\xB4\xB6-\xB8\xBB\xBF\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u036F\u0375\u0378\u0379\u037E\u0380-\u0385\u0387\u038B\u038D\u03A2\u03F6\u0482-\u0489\u0530\u0557\u0558\u055A-\u055F\u0589-\u05CF\u05EB-\u05EE\u05F3-\u061F\u064B-\u065F\u066A-\u066D\u0670\u06D4\u06D6-\u06E4\u06E7-\u06ED\u06FD\u06FE\u0700-\u070F\u0711\u0730-\u074C\u07A6-\u07B0\u07B2-\u07BF\u07EB-\u07F3\u07F6-\u07F9\u07FB-\u07FF\u0816-\u0819\u081B-\u0823\u0825-\u0827\u0829-\u083F\u0859-\u085F\u086B-\u086F\u0888\u0890-\u089F\u08CA-\u0903\u093A-\u093C\u093E-\u094F\u0951-\u0957\u0962-\u0965\u0970\u0981-\u0984\u098D\u098E\u0991\u0992\u09A9\u09B1\u09B3-\u09B5\u09BA-\u09BC\u09BE-\u09CD\u09CF-\u09DB\u09DE\u09E2-\u09E5\u09F2\u09F3\u09FA\u09FB\u09FD-\u0A04\u0A0B-\u0A0E\u0A11\u0A12\u0A29\u0A31\u0A34\u0A37\u0A3A-\u0A58\u0A5D\u0A5F-\u0A65\u0A70\u0A71\u0A75-\u0A84\u0A8E\u0A92\u0AA9\u0AB1\u0AB4\u0ABA-\u0ABC\u0ABE-\u0ACF\u0AD1-\u0ADF\u0AE2-\u0AE5\u0AF0-\u0AF8\u0AFA-\u0B04\u0B0D\u0B0E\u0B11\u0B12\u0B29\u0B31\u0B34\u0B3A-\u0B3C\u0B3E-\u0B5B\u0B5E\u0B62-\u0B65\u0B70\u0B78-\u0B82\u0B84\u0B8B-\u0B8D\u0B91\u0B96-\u0B98\u0B9B\u0B9D\u0BA0-\u0BA2\u0BA5-\u0BA7\u0BAB-\u0BAD\u0BBA-\u0BCF\u0BD1-\u0BE5\u0BF3-\u0C04\u0C0D\u0C11\u0C29\u0C3A-\u0C3C\u0C3E-\u0C57\u0C5B\u0C5E\u0C5F\u0C62-\u0C65\u0C70-\u0C77\u0C7F\u0C81-\u0C84\u0C8D\u0C91\u0CA9\u0CB4\u0CBA-\u0CBC\u0CBE-\u0CDB\u0CDF\u0CE2-\u0CE5\u0CF0\u0CF3-\u0D03\u0D0D\u0D11\u0D3B\u0D3C\u0D3E-\u0D4D\u0D4F-\u0D53\u0D57\u0D62-\u0D65\u0D79\u0D80-\u0D84\u0D97-\u0D99\u0DB2\u0DBC\u0DBE\u0DBF\u0DC7-\u0DE5\u0DF0-\u0E00\u0E31\u0E34-\u0E3F\u0E47-\u0E4F\u0E5A-\u0E80\u0E83\u0E85\u0E8B\u0EA4\u0EA6\u0EB1\u0EB4-\u0EBC\u0EBE\u0EBF\u0EC5\u0EC7-\u0ECF\u0EDA\u0EDB\u0EE0-\u0EFF\u0F01-\u0F1F\u0F34-\u0F3F\u0F48\u0F6D-\u0F87\u0F8D-\u0FFF\u102B-\u103E\u104A-\u104F\u1056-\u1059\u105E-\u1060\u1062-\u1064\u1067-\u106D\u1071-\u1074\u1082-\u108D\u108F\u109A-\u109F\u10C6\u10C8-\u10CC\u10CE\u10CF\u10FB\u1249\u124E\u124F\u1257\u1259\u125E\u125F\u1289\u128E\u128F\u12B1\u12B6\u12B7\u12BF\u12C1\u12C6\u12C7\u12D7\u1311\u1316\u1317\u135B-\u1368\u137D-\u137F\u1390-\u139F\u13F6\u13F7\u13FE-\u1400\u166D\u166E\u1680\u169B-\u169F\u16EB-\u16ED\u16F9-\u16FF\u1712-\u171E\u1732-\u173F\u1752-\u175F\u176D\u1771-\u177F\u17B4-\u17D6\u17D8-\u17DB\u17DD-\u17DF\u17EA-\u17EF\u17FA-\u180F\u181A-\u181F\u1879-\u187F\u1885\u1886\u18A9\u18AB-\u18AF\u18F6-\u18FF\u191F-\u1945\u196E\u196F\u1975-\u197F\u19AC-\u19AF\u19CA-\u19CF\u19DB-\u19FF\u1A17-\u1A1F\u1A55-\u1A7F\u1A8A-\u1A8F\u1A9A-\u1AA6\u1AA8-\u1B04\u1B34-\u1B44\u1B4D-\u1B4F\u1B5A-\u1B82\u1BA1-\u1BAD\u1BE6-\u1BFF\u1C24-\u1C3F\u1C4A-\u1C4C\u1C7E\u1C7F\u1C8B-\u1C8F\u1CBB\u1CBC\u1CC0-\u1CE8\u1CED\u1CF4\u1CF7-\u1CF9\u1CFB-\u1CFF\u1DC0-\u1DFF\u1F16\u1F17\u1F1E\u1F1F\u1F46\u1F47\u1F4E\u1F4F\u1F58\u1F5A\u1F5C\u1F5E\u1F7E\u1F7F\u1FB5\u1FBD\u1FBF-\u1FC1\u1FC5\u1FCD-\u1FCF\u1FD4\u1FD5\u1FDC-\u1FDF\u1FED-\u1FF1\u1FF5\u1FFD-\u206F\u2072\u2073\u207A-\u207E\u208A-\u208F\u209D-\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A-\u245F\u249C-\u24E9\u2500-\u2775\u2794-\u2BFF\u2CE5-\u2CEA\u2CEF-\u2CF1\u2CF4-\u2CFC\u2CFE\u2CFF\u2D26\u2D28-\u2D2C\u2D2E\u2D2F\u2D68-\u2D6E\u2D70-\u2D7F\u2D97-\u2D9F\u2DA7\u2DAF\u2DB7\u2DBF\u2DC7\u2DCF\u2DD7\u2DDF-\u2E2E\u2E30-\u3004\u3008-\u3020\u302A-\u3030\u3036\u3037\u303D-\u3040\u3097-\u309C\u30A0\u30FB\u3100-\u3104\u3130\u318F-\u3191\u3196-\u319F\u31C0-\u31EF\u3200-\u321F\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA48D-\uA4CF\uA4FE\uA4FF\uA60D-\uA60F\uA62C-\uA63F\uA66F-\uA67E\uA69E\uA69F\uA6F0-\uA716\uA720\uA721\uA789\uA78A\uA7DD-\uA7F0\uA802\uA806\uA80B\uA823-\uA82F\uA836-\uA83F\uA874-\uA881\uA8B4-\uA8CF\uA8DA-\uA8F1\uA8F8-\uA8FA\uA8FC\uA8FF\uA926-\uA92F\uA947-\uA95F\uA97D-\uA983\uA9B3-\uA9CE\uA9DA-\uA9DF\uA9E5\uA9FF\uAA29-\uAA3F\uAA43\uAA4C-\uAA4F\uAA5A-\uAA5F\uAA77-\uAA79\uAA7B-\uAA7D\uAAB0\uAAB2-\uAAB4\uAAB7\uAAB8\uAABE\uAABF\uAAC1\uAAC3-\uAADA\uAADE\uAADF\uAAEB-\uAAF1\uAAF5-\uAB00\uAB07\uAB08\uAB0F\uAB10\uAB17-\uAB1F\uAB27\uAB2F\uAB5B\uAB6A-\uAB6F\uABE3-\uABEF\uABFA-\uABFF\uD7A4-\uD7AF\uD7C7-\uD7CA\uD7FC-\uD7FF\uE000-\uF8FF\uFA6E\uFA6F\uFADA-\uFAFF\uFB07-\uFB12\uFB18-\uFB1C\uFB1E\uFB29\uFB37\uFB3D\uFB3F\uFB42\uFB45\uFBB2-\uFBD2\uFD3E-\uFD4F\uFD90\uFD91\uFDC8-\uFDEF\uFDFC-\uFE6F\uFE75\uFEFD-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65\uFFBF-\uFFC1\uFFC8\uFFC9\uFFD0\uFFD1\uFFD8\uFFD9\uFFDD-\uFFFF]|\uD800[\uDC0C\uDC27\uDC3B\uDC3E\uDC4E\uDC4F\uDC5E-\uDC7F\uDCFB-\uDD06\uDD34-\uDD3F\uDD79-\uDD89\uDD8C-\uDE7F\uDE9D-\uDE9F\uDED1-\uDEE0\uDEFC-\uDEFF\uDF24-\uDF2C\uDF4B-\uDF4F\uDF76-\uDF7F\uDF9E\uDF9F\uDFC4-\uDFC7\uDFD0\uDFD6-\uDFFF]|\uD801[\uDC9E\uDC9F\uDCAA-\uDCAF\uDCD4-\uDCD7\uDCFC-\uDCFF\uDD28-\uDD2F\uDD64-\uDD6F\uDD7B\uDD8B\uDD93\uDD96\uDDA2\uDDB2\uDDBA\uDDBD-\uDDBF\uDDF4-\uDDFF\uDF37-\uDF3F\uDF56-\uDF5F\uDF68-\uDF7F\uDF86\uDFB1\uDFBB-\uDFFF]|\uD802[\uDC06\uDC07\uDC09\uDC36\uDC39-\uDC3B\uDC3D\uDC3E\uDC56\uDC57\uDC77\uDC78\uDC9F-\uDCA6\uDCB0-\uDCDF\uDCF3\uDCF6-\uDCFA\uDD1C-\uDD1F\uDD3A-\uDD3F\uDD5A-\uDD7F\uDDB8-\uDDBB\uDDD0\uDDD1\uDE01-\uDE0F\uDE14\uDE18\uDE36-\uDE3F\uDE49-\uDE5F\uDE7F\uDEA0-\uDEBF\uDEC8\uDEE5-\uDEEA\uDEF0-\uDEFF\uDF36-\uDF3F\uDF56\uDF57\uDF73-\uDF77\uDF92-\uDFA8\uDFB0-\uDFFF]|\uD803[\uDC49-\uDC7F\uDCB3-\uDCBF\uDCF3-\uDCF9\uDD24-\uDD2F\uDD3A-\uDD3F\uDD66-\uDD6E\uDD86-\uDE5F\uDE7F\uDEAA-\uDEAF\uDEB2-\uDEC1\uDEC8-\uDEFF\uDF28-\uDF2F\uDF46-\uDF50\uDF55-\uDF6F\uDF82-\uDFAF\uDFCC-\uDFDF\uDFF7-\uDFFF]|\uD804[\uDC00-\uDC02\uDC38-\uDC51\uDC70\uDC73\uDC74\uDC76-\uDC82\uDCB0-\uDCCF\uDCE9-\uDCEF\uDCFA-\uDD02\uDD27-\uDD35\uDD40-\uDD43\uDD45\uDD46\uDD48-\uDD4F\uDD73-\uDD75\uDD77-\uDD82\uDDB3-\uDDC0\uDDC5-\uDDCF\uDDDB\uDDDD-\uDDE0\uDDF5-\uDDFF\uDE12\uDE2C-\uDE3E\uDE41-\uDE7F\uDE87\uDE89\uDE8E\uDE9E\uDEA9-\uDEAF\uDEDF-\uDEEF\uDEFA-\uDF04\uDF0D\uDF0E\uDF11\uDF12\uDF29\uDF31\uDF34\uDF3A-\uDF3C\uDF3E-\uDF4F\uDF51-\uDF5C\uDF62-\uDF7F\uDF8A\uDF8C\uDF8D\uDF8F\uDFB6\uDFB8-\uDFD0\uDFD2\uDFD4-\uDFFF]|\uD805[\uDC35-\uDC46\uDC4B-\uDC4F\uDC5A-\uDC5E\uDC62-\uDC7F\uDCB0-\uDCC3\uDCC6\uDCC8-\uDCCF\uDCDA-\uDD7F\uDDAF-\uDDD7\uDDDC-\uDDFF\uDE30-\uDE43\uDE45-\uDE4F\uDE5A-\uDE7F\uDEAB-\uDEB7\uDEB9-\uDEBF\uDECA-\uDECF\uDEE4-\uDEFF\uDF1B-\uDF2F\uDF3C-\uDF3F\uDF47-\uDFFF]|\uD806[\uDC2C-\uDC9F\uDCF3-\uDCFE\uDD07\uDD08\uDD0A\uDD0B\uDD14\uDD17\uDD30-\uDD3E\uDD40\uDD42-\uDD4F\uDD5A-\uDD9F\uDDA8\uDDA9\uDDD1-\uDDE0\uDDE2\uDDE4-\uDDFF\uDE01-\uDE0A\uDE33-\uDE39\uDE3B-\uDE4F\uDE51-\uDE5B\uDE8A-\uDE9C\uDE9E-\uDEAF\uDEF9-\uDFBF\uDFE1-\uDFEF\uDFFA-\uDFFF]|\uD807[\uDC09\uDC2F-\uDC3F\uDC41-\uDC4F\uDC6D-\uDC71\uDC90-\uDCFF\uDD07\uDD0A\uDD31-\uDD45\uDD47-\uDD4F\uDD5A-\uDD5F\uDD66\uDD69\uDD8A-\uDD97\uDD99-\uDD9F\uDDAA-\uDDAF\uDDDC-\uDDDF\uDDEA-\uDEDF\uDEF3-\uDF01\uDF03\uDF11\uDF34-\uDF4F\uDF5A-\uDFAF\uDFB1-\uDFBF\uDFD5-\uDFFF]|\uD808[\uDF9A-\uDFFF]|\uD809[\uDC6F-\uDC7F\uDD44-\uDFFF]|[\uD80A\uD812-\uD817\uD819\uD824-\uD82A\uD82D\uD82E\uD830-\uD832\uD836\uD83D\uD83F\uD87C\uD87D\uD87F\uD88E-\uDBFF][\uDC00-\uDFFF]|\uD80B[\uDC00-\uDF8F\uDFF1-\uDFFF]|\uD80D[\uDC30-\uDC40\uDC47-\uDC5F]|\uD810[\uDFFB-\uDFFF]|\uD811[\uDE47-\uDFFF]|\uD818[\uDC00-\uDCFF\uDD1E-\uDD2F\uDD3A-\uDFFF]|\uD81A[\uDE39-\uDE3F\uDE5F\uDE6A-\uDE6F\uDEBF\uDECA-\uDECF\uDEEE-\uDEFF\uDF30-\uDF3F\uDF44-\uDF4F\uDF5A\uDF62\uDF78-\uDF7C\uDF90-\uDFFF]|\uD81B[\uDC00-\uDD3F\uDD6D-\uDD6F\uDD7A-\uDE3F\uDE97-\uDE9F\uDEB9\uDEBA\uDED4-\uDEFF\uDF4B-\uDF4F\uDF51-\uDF92\uDFA0-\uDFDF\uDFE2\uDFE4-\uDFF1\uDFF7-\uDFFF]|\uD823[\uDCD6-\uDCFE\uDD1F-\uDD7F\uDDF3-\uDFFF]|\uD82B[\uDC00-\uDFEF\uDFF4\uDFFC\uDFFF]|\uD82C[\uDD23-\uDD31\uDD33-\uDD4F\uDD53\uDD54\uDD56-\uDD63\uDD68-\uDD6F\uDEFC-\uDFFF]|\uD82F[\uDC6B-\uDC6F\uDC7D-\uDC7F\uDC89-\uDC8F\uDC9A-\uDFFF]|\uD833[\uDC00-\uDCEF\uDCFA-\uDFFF]|\uD834[\uDC00-\uDEBF\uDED4-\uDEDF\uDEF4-\uDF5F\uDF79-\uDFFF]|\uD835[\uDC55\uDC9D\uDCA0\uDCA1\uDCA3\uDCA4\uDCA7\uDCA8\uDCAD\uDCBA\uDCBC\uDCC4\uDD06\uDD0B\uDD0C\uDD15\uDD1D\uDD3A\uDD3F\uDD45\uDD47-\uDD49\uDD51\uDEA6\uDEA7\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3\uDFCC\uDFCD]|\uD837[\uDC00-\uDEFF\uDF1F-\uDF24\uDF2B-\uDFFF]|\uD838[\uDC00-\uDC2F\uDC6E-\uDCFF\uDD2D-\uDD36\uDD3E\uDD3F\uDD4A-\uDD4D\uDD4F-\uDE8F\uDEAE-\uDEBF\uDEEC-\uDEEF\uDEFA-\uDFFF]|\uD839[\uDC00-\uDCCF\uDCEC-\uDCEF\uDCFA-\uDDCF\uDDEE\uDDEF\uDDFB-\uDEBF\uDEDF\uDEE3\uDEE6\uDEEE\uDEEF\uDEF5-\uDEFD\uDF00-\uDFDF\uDFE7\uDFEC\uDFEF\uDFFF]|\uD83A[\uDCC5\uDCC6\uDCD0-\uDCFF\uDD44-\uDD4A\uDD4C-\uDD4F\uDD5A-\uDFFF]|\uD83B[\uDC00-\uDC70\uDCAC\uDCB0\uDCB5-\uDD00\uDD2E\uDD3E-\uDDFF\uDE04\uDE20\uDE23\uDE25\uDE26\uDE28\uDE33\uDE38\uDE3A\uDE3C-\uDE41\uDE43-\uDE46\uDE48\uDE4A\uDE4C\uDE50\uDE53\uDE55\uDE56\uDE58\uDE5A\uDE5C\uDE5E\uDE60\uDE63\uDE65\uDE66\uDE6B\uDE73\uDE78\uDE7D\uDE7F\uDE8A\uDE9C-\uDEA0\uDEA4\uDEAA\uDEBC-\uDFFF]|\uD83C[\uDC00-\uDCFF\uDD0D-\uDFFF]|\uD83E[\uDC00-\uDFEF\uDFFA-\uDFFF]|\uD869[\uDEE0-\uDEFF]|\uD86E[\uDC1E\uDC1F]|\uD873[\uDEAE\uDEAF]|\uD87A[\uDFE1-\uDFEF]|\uD87B[\uDE5E-\uDFFF]|\uD87E[\uDE1E-\uDFFF]|\uD884[\uDF4B-\uDF4F]|\uD88D[\uDC7A-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF])/g, "").trim().slice(0, 80) || "correo";
    a.href = url;
    a.download = "".concat(safeName, ".eml");
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      return URL.revokeObjectURL(url);
    }, 10000);
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        navigator.clipboard.write([new ClipboardItem({
          "text/html": new Blob([html || ""], {
            type: "text/html"
          }),
          "text/plain": new Blob([plain || ""], {
            type: "text/plain"
          })
        })]).catch(function () {});
      }
    } catch (e) {}
  };
  var handleExecuteSendReport = function handleExecuteSendReport() {
    if (!reportData) return;
    var bodyText = (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.customBody) || internalReportText;
    var to = (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.emailTo) || ADMIN_EMAIL;
    var sub = (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.subject) || "[CONTROL INTERNO] Resumen de Alertas Operativas - ".concat(reportData.hotelLabel);
    openVisualEmailDraft({
      to: to,
      subject: sub,
      html: internalReportHtml,
      plain: bodyText
    });
    setToastInfo("🚀 Borrador con formato visual descargado: ábrelo para enviarlo desde Outlook (también está copiado para pegar).");
    recordInternalReportInFirestore(reportData);
    setInternalReportModal(null);
  };
  var recordInternalReportInFirestore = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(repData) {
      var now, nowIso, recipient, updatedInternal, groupsToRecord, seen, _i, _groupsToRecord, item;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.n) {
          case 0:
            if (!(!repData || !window.db)) {
              _context3.n = 1;
              break;
            }
            return _context3.a(2);
          case 1:
            try {
              now = new Date();
              nowIso = now.toISOString();
              recipient = (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.emailTo) || ADMIN_EMAIL;
              updatedInternal = _objectSpread({}, notifiedInternalAlerts);
              groupsToRecord = [];
              seen = new Set();
              (repData.sections || []).forEach(function (sec) {
                (sec.alerts || []).forEach(function (a) {
                  var g = a.group || {};
                  var resId = String(g.Reserva || g.Com_Id || g._docId || "").replace(/^#/, "");
                  if (resId && !seen.has(resId)) {
                    seen.add(resId);
                    groupsToRecord.push({
                      group: g,
                      resId: resId,
                      title: sec.shortTitle || sec.title
                    });
                    updatedInternal[resId] = nowIso;
                  }
                });
              });
              setNotifiedInternalAlerts(updatedInternal);
              try {
                localStorage.setItem("nexus_notified_internal_alerts", JSON.stringify(updatedInternal));
              } catch (e) {}
              for (_i = 0, _groupsToRecord = groupsToRecord; _i < _groupsToRecord.length; _i++) {
                item = _groupsToRecord[_i];
                recordNotificationInFirestore({
                  resId: item.resId,
                  grupoName: item.group["Nombre del Grupo"] || "",
                  mode: "internal",
                  isInternal: true,
                  columnTitle: "Informe Interno (".concat(item.title, ")"),
                  subject: (internalReportModal === null || internalReportModal === void 0 ? void 0 : internalReportModal.subject) || "Informe Interno de Control Operativo",
                  emailTo: recipient,
                  group: item.group,
                  body: "Grupo incluido en Informe General de Alertas Operativas enviado a ".concat(recipient)
                }, "informe_interno");
              }
            } catch (e) {
              console.error("Error al registrar informe interno:", e);
            }
          case 2:
            return _context3.a(2);
        }
      }, _callee2);
    }));
    return function recordInternalReportInFirestore(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var formatBodyToOutlookHtml = function formatBodyToOutlookHtml(bodyText) {
    if (!bodyText) return "";
    var blocks = String(bodyText).trim().split(/\n\s*\n/);
    return blocks.map(function (block) {
      var lines = block.split('\n').map(function (l) {
        return l.trim();
      }).filter(Boolean);
      if (!lines.length) return "";
      var isBulletList = lines.every(function (l) {
        return l.startsWith('•') || l.startsWith('-') || l.startsWith('*');
      });
      if (isBulletList) {
        var itemsHtml = lines.map(function (line) {
          var text = line.replace(/^[•\-\*]\s*/, "");
          return "<tr><td valign=\"top\" style=\"vertical-align: top; width: 14px; font-size: 13px; line-height: 1.6; color: #64748b; padding: 2px 0;\">\u2022</td><td valign=\"top\" style=\"vertical-align: top; font-size: 12.5px; line-height: 1.6; color: #334155; padding: 2px 0;\">".concat(text, "</td></tr>");
        }).join("");
        return "<table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"margin: 6px 0 14px 0; border-collapse: collapse;\">".concat(itemsHtml, "</table>");
      }
      if (lines.length === 1 && lines[0] === lines[0].toUpperCase() && lines[0].length > 4 && !lines[0].includes(':')) {
        return "<div style=\"font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; margin: 16px 0 6px 0;\">".concat(lines[0], "</div>");
      }
      var innerHtml = lines.join('<br style="mso-data-placement:same-cell;"/>');
      return "<p style=\"margin: 0 0 14px 0; font-size: 12.5px; line-height: 1.65; color: #334155;\">".concat(innerHtml, "</p>");
    }).join("");
  };
  var generateRichHtmlEmail = function generateRichHtmlEmail(data) {
    var _data$alert;
    if (!data) return "";
    var fin = data.fin || {
      total: 0,
      paid: 0,
      pending: 0
    };
    var hasFin = fin.total > 0 || fin.pending > 0;
    var isInternal = data.mode === "internal";
    return "\n<div style=\"text-align: left; margin: 0; padding: 10px 0;\">\n  <!--[if mso]>\n  <table role=\"presentation\" width=\"640\" align=\"left\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\"><tr><td align=\"left\">\n  <![endif]-->\n  <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" align=\"left\" style=\"width: 100%; max-width: 640px; margin: 0; color: #1e293b; background-color: #ffffff; border: 1px solid #cbd5e1; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; border-collapse: collapse; text-align: left;\">\n    <!-- Header Banner: Fondo solido azul oscuro para compatibilidad con Outlook -->\n    <tr>\n      <td bgcolor=\"#0f172a\" style=\"background-color: #0f172a; padding: 20px 24px;\">\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n          <tr>\n            <td valign=\"middle\" style=\"vertical-align: middle;\">\n              ".concat(isInternal ? "\n              <table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n                <tr>\n                  <td bgcolor=\"#d97706\" style=\"background-color: #d97706; color: #ffffff; font-size: 9.5px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 2px 7px; border-radius: 4px;\">\n                    CONTROL INTERNO OPERATIVO\n                  </td>\n                </tr>\n              </table>" : '', "\n              <div style=\"font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; text-transform: uppercase; margin-top: ").concat(isInternal ? '6px' : '0', ";\">\n                ").concat(data.hotelOfficial, "\n              </div>\n              <div style=\"font-size: 11px; color: #94a3b8; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; margin-top: 3px;\">\n                ").concat(isInternal ? "Aviso a Comercial / Administración" : "Dpto. Reservas y Gestión de Grupos", "\n              </div>\n            </td>\n            <td valign=\"middle\" align=\"right\" style=\"vertical-align: middle; text-align: right;\">\n              <table role=\"presentation\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" align=\"right\">\n                <tr>\n                  <td bgcolor=\"#1e293b\" style=\"background-color: #1e293b; border: 1px solid #334155; padding: 5px 12px; border-radius: 16px; font-size: 11px; font-weight: 700; color: #f8fafc;\">\n                    Ref #").concat(data.resId, "\n                  </td>\n                </tr>\n              </table>\n            </td>\n          </tr>\n        </table>\n      </td>\n    </tr>\n\n    <!-- Group Summary Bar -->\n    <tr>\n      <td bgcolor=\"#f8fafc\" style=\"background-color: #f8fafc; padding: 12px 24px; border-bottom: 1px solid #e2e8f0;\">\n        <div style=\"font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 3px;\">\n          ").concat(data.grupoName, "\n        </div>\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"font-size: 11.5px; color: #64748b;\">\n          <tr>\n            <td>\n              <strong>Estancia:</strong> ").concat(data.entrada || "---", " \u2794 ").concat(data.salida || "---", "\n            </td>\n            <td align=\"right\" style=\"text-align: right;\">\n              <strong>Ocupaci\xF3n:</strong> ").concat(data.pax || 0, " pax &nbsp;|&nbsp; <strong>Comercial:</strong> ").concat(data.comercial || "---", "\n            </td>\n          </tr>\n        </table>\n      </td>\n    </tr>\n\n    <!-- Content Container -->\n    <tr>\n      <td bgcolor=\"#ffffff\" style=\"background-color: #ffffff; padding: 22px 24px; font-size: 13px; line-height: 1.65; color: #334155;\">\n        \n        ").concat(hasFin ? "\n        <!-- Financial Metrics Grid: clean separate borders without empty spacer cells -->\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"width: 100%; margin-bottom: 18px; border-collapse: separate; border-spacing: 8px 0;\">\n          <tr>\n            <td bgcolor=\"#f8fafc\" width=\"33%\" style=\"background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 8px; text-align: center;\">\n              <div style=\"font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;\">Total Contratado</div>\n              <div style=\"font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 3px;\">".concat(fmt(fin.total), "</div>\n            </td>\n            <td bgcolor=\"#ecfdf5\" width=\"33%\" style=\"background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 10px 8px; text-align: center;\">\n              <div style=\"font-size: 9px; font-weight: 800; color: #059669; text-transform: uppercase; letter-spacing: 0.5px;\">Abonado / Confirmado</div>\n              <div style=\"font-size: 14px; font-weight: 800; color: #047857; margin-top: 3px;\">").concat(fmt(fin.paid), "</div>\n            </td>\n            <td bgcolor=\"#fff1f2\" width=\"33%\" style=\"background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 10px 8px; text-align: center;\">\n              <div style=\"font-size: 9px; font-weight: 800; color: #e11d48; text-transform: uppercase; letter-spacing: 0.5px;\">Pendiente de Cobro</div>\n              <div style=\"font-size: 14px; font-weight: 800; color: #be123c; margin-top: 3px;\">").concat(fmt(fin.pending), "</div>\n            </td>\n          </tr>\n        </table>") : '', "\n\n        <!-- Callout Box: border-collapse: collapse with explicit zero-borders on top, right, bottom to eliminate ghost outlines in Outlook -->\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"width: 100%; margin-bottom: 18px; border-collapse: collapse; border: none;\">\n          <tr>\n            <td bgcolor=\"#fef2f2\" style=\"background-color: #fef2f2; border-left: 4px solid #ef4444; border-top: none; border-right: none; border-bottom: none; padding: 10px 14px;\">\n              <div style=\"font-size: 10px; font-weight: 800; color: #991b1b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px;\">\n                ").concat(isInternal ? "Actuación Crítica Detectada" : "Situación / Requerimiento", "\n              </div>\n              <div style=\"font-size: 12px; font-weight: 700; color: #7f1d1d;\">\n                ").concat(((_data$alert = data.alert) === null || _data$alert === void 0 ? void 0 : _data$alert.detail) || "Revisión operativa de las condiciones acordadas.", "\n              </div>\n            </td>\n          </tr>\n        </table>\n\n        <!-- Body text: semantic paragraphs & bullet tables for 100% Outlook & Word email compatibility -->\n        <div style=\"margin-bottom: 20px; color: #334155; font-size: 12.5px; line-height: 1.65;\">\n          ").concat(formatBodyToOutlookHtml(data.body), "\n        </div>\n\n        <!-- Bank Details Card si no es interno -->\n        ").concat(!isInternal && data.includeBankDetails && data.hotelIban ? "\n        <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin-top: 20px;\">\n          <tr>\n            <td bgcolor=\"#0f172a\" style=\"background-color: #0f172a; border-radius: 8px; padding: 16px 20px; color: #ffffff;\">\n              <div style=\"font-size: 10px; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;\">\n                \uD83D\uDCB3 Datos Oficiales para Transferencia Bancaria\n              </div>\n              <table role=\"presentation\" width=\"100%\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"font-size: 11.5px; color: #f8fafc;\">\n                <tr>\n                  <td width=\"100\" style=\"padding: 2px 0; color: #94a3b8;\"><strong>Entidad:</strong></td>\n                  <td style=\"padding: 2px 0; font-weight: 700; color: #ffffff;\">".concat(data.hotelBank, "</td>\n                </tr>\n                <tr>\n                  <td style=\"padding: 2px 0; color: #94a3b8;\"><strong>IBAN:</strong></td>\n                  <td style=\"padding: 2px 0; font-weight: 800; font-family: monospace; font-size: 13px; color: #38bdf8; letter-spacing: 1px;\">").concat(data.hotelIban, "</td>\n                </tr>\n                <tr>\n                  <td style=\"padding: 2px 0; color: #94a3b8;\"><strong>Beneficiario:</strong></td>\n                  <td style=\"padding: 2px 0; font-weight: 700; color: #ffffff;\">").concat(data.hotelOfficial, "</td>\n                </tr>\n                <tr>\n                  <td style=\"padding: 2px 0; color: #94a3b8;\"><strong>Concepto:</strong></td>\n                  <td style=\"padding: 2px 0; font-weight: 800; color: #facc15;\">Reserva #").concat(data.resId, " - ").concat(data.grupoName, "</td>\n                </tr>\n              </table>\n            </td>\n          </tr>\n        </table>") : '', "\n\n      </td>\n    </tr>\n\n    <!-- Footer -->\n    <tr>\n      <td bgcolor=\"#f8fafc\" style=\"background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 24px; font-size: 11px; color: #64748b; text-align: center;\">\n        <strong>").concat(data.hotelOfficial, "</strong> \u2022 ").concat(isInternal ? "Sistema de Control Interno Operativo" : "Dpto. Reservas y Gestión de Grupos", " \u2022 Nexus Groups\n      </td>\n    </tr>\n  </table>\n  <!--[if mso]>\n  </td></tr></table>\n  <![endif]-->\n</div>");
  };
  var handleOpenEmailModal = function handleOpenEmailModal(alert, columnTitle) {
    var mode = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : "client";
    var g = alert.group || {};
    var resId = String(g.Reserva || g.Com_Id || "").replace(/^#/, "");
    var grupoName = g["Nombre del Grupo"] || "Grupo sin nombre";
    var hotel = (g.Hotel_Asignado || g.Hotel || "").toLowerCase();
    var isCumbria = hotel.includes("cumb");
    var hotelOfficial = isCumbria ? "Cumbria Spa & Hotel" : "Sercotel Guadiana";
    var hotelBank = isCumbria ? "Caja Rural de Castilla-La Mancha" : "Globalcaja";
    var hotelIban = isCumbria ? "ES19 3081 0601 0850 0004 8966" : "ES30 3190 3953 1851 8526 3521";
    var hotelLogo = isCumbria ? "Logos/Cumbria Spa&Hotel.jpg" : "Logos/Sercotel Guadiana.jpg";
    var fin = getGroupFinancialInfo(g);
    var entrada = formatDate(g.Entrada);
    var salida = formatDate(g.Salida);
    var pax = g["Pax."] || g.Pax || 0;
    var comercial = g.Com_Comercial || "Sin asignar";

    // Detección inteligente de email del cliente
    var clientEmail = g.Com_Email_Contacto || g.Email || g.Fiscal_Email || "";
    if (!clientEmail) {
      var textToSearch = "".concat(grupoName, " ").concat(g["Empresa/Agencia"] || "");
      var match = textToSearch.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (match) clientEmail = match[0];
    }

    // Email del comercial asignado o administración por defecto
    var staffEmail = getStaffEmail(comercial) || ADMIN_EMAIL;
    var isFinanciera = columnTitle.toLowerCase().includes("financ");
    var isRelease = /release|pendientes de confirmar/i.test(columnTitle);
    var isDatos = columnTitle.toLowerCase().includes("dato");
    var isCrm = columnTitle.toLowerCase().includes("crm") || columnTitle.toLowerCase().includes("seguimiento");
    var internalSubject = "[CONTROL INTERNO] ".concat(columnTitle, " - Reserva #").concat(resId, " (").concat(grupoName, ") - ").concat(hotelOfficial);
    var internalBody = "PARA: ".concat(comercial, " / Administraci\xF3n\nASUNTO: Control Interno - ").concat(columnTitle, "\nESTABLECIMIENTO: ").concat(hotelOfficial, "\n\nDATOS DE LA RESERVA:\n\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\n\u2022 Localizador:    #").concat(resId, "\n\u2022 Grupo:          ").concat(grupoName, "\n\u2022 Estancia:       ").concat(entrada || "---", " \u2794 ").concat(salida || "---", "\n\u2022 Ocupaci\xF3n:      ").concat(pax, " personas\n\u2022 Comercial:      ").concat(comercial, "\n\u2022 Email Cliente:  ").concat(clientEmail || "No especificado", "\n\nACTUACI\xD3N REQUERIDA (").concat(columnTitle.toUpperCase(), "):\n\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\n").concat(alert.details && alert.details.length > 1 ? alert.details.map(function (d) {
      return "\u2022 ".concat(d.text);
    }).join("\n") : alert.detail || "Revisión operativa de la situación acordada.", "\n\nESTADO ECON\xD3MICO:\n\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\n\u2022 Total Contratado:  ").concat(fmt(fin.total), "\n\u2022 Abonado / Confirm: ").concat(fmt(fin.paid), "\n\u2022 PENDIENTE:         ").concat(fmt(fin.pending), "\n\nPor favor revisar con urgencia las actuaciones necesarias para mantener la operativa al d\xEDa.");
    var clientSubject = "";
    var clientBody = "";
    if (isFinanciera) {
      var notice = getPaymentNotice(g);
      var deadline = notice ? formatDate(notice.date) : "Sin fecha indicada";
      var paymentState = (notice === null || notice === void 0 ? void 0 : notice.label) || "Pago pendiente";
      var situation = (notice === null || notice === void 0 ? void 0 : notice.days) < 0 ? "A fecha de hoy, consta pendiente de regularizaci\xF3n el importe de ".concat(fmt(fin.pending), ", cuyo plazo de pago ha vencido.") : (notice === null || notice === void 0 ? void 0 : notice.days) === 0 ? "Les recordamos que hoy vence el plazo de pago del importe pendiente de ".concat(fmt(fin.pending), ".") : "Les recordamos que el pr\xF3ximo ".concat(deadline, " vence el plazo de pago del importe pendiente de ").concat(fmt(fin.pending), ".");
      var request = (notice === null || notice === void 0 ? void 0 : notice.days) < 0 ? "a la mayor brevedad posible" : (notice === null || notice === void 0 ? void 0 : notice.days) === 0 ? "a lo largo del día de hoy" : "antes de la fecha de vencimiento indicada";
      clientSubject = "".concat(paymentState, " \u2013 Reserva #").concat(resId, " | ").concat(grupoName);
      clientBody = "Estimado/a cliente:\n\nNos ponemos en contacto desde el Departamento de Reservas y Grupos de ".concat(hotelOfficial, " en relaci\xF3n con la reserva del grupo \u201C").concat(grupoName, "\u201D (Localizador #").concat(resId, "), con estancia prevista del ").concat(entrada || "---", " al ").concat(salida || "---", ".\n\nESTADO ECON\xD3MICO DE LA RESERVA\n\n\u2022 Importe total contratado: ").concat(fmt(fin.total), "\n\u2022 Importe abonado y confirmado: ").concat(fmt(fin.paid), "\n\u2022 Importe pendiente de pago: ").concat(fmt(fin.pending), "\n\u2022 Fecha de vencimiento: ").concat(deadline, "\n\n").concat(situation, "\n\nLes rogamos que procedan al abono del importe pendiente ").concat(request, ", de acuerdo con las condiciones econ\xF3micas establecidas para la reserva.\n\nDATOS PARA TRANSFERENCIA BANCARIA\n\n\u2022 Entidad bancaria: ").concat(hotelBank, "\n\u2022 IBAN: ").concat(hotelIban, "\n\u2022 Beneficiario: ").concat(hotelOfficial, "\n\u2022 Concepto: Reserva #").concat(resId, " \u2013 ").concat(grupoName, "\n\nUna vez realizada la transferencia, les agradecer\xEDamos que nos remitieran el justificante bancario respondiendo a este mismo correo, para poder actualizar el estado de la reserva.\n\nSi el pago ya hubiera sido efectuado, pueden ignorar este aviso y enviarnos \xFAnicamente el justificante para su comprobaci\xF3n.\n\nQuedamos a su disposici\xF3n para cualquier consulta.\n\nUn cordial saludo,\n").concat(comercial, "\n").concat(hotelOfficial);
    } else if (isRelease) {
      var _deadline = formatDate(g.Com_Vencimiento_Rel) || "la fecha límite acordada";
      clientSubject = "Aviso de pr\xF3ximo vencimiento \u2013 Grupo ".concat(grupoName, " | Ref. #").concat(resId);
      clientBody = "Estimado/a cliente:\n\nNos ponemos en contacto desde ".concat(hotelOfficial, " en relaci\xF3n con la reserva del grupo \"").concat(grupoName, "\" (Ref. #").concat(resId, "), con entrada prevista el ").concat(entrada || "la fecha acordada", ".\n\nLes recordamos que el pr\xF3ximo ").concat(_deadline, " finaliza el plazo establecido para la confirmaci\xF3n definitiva de la reserva.\n\nA partir de dicha fecha, y conforme a las condiciones aceptadas, la reserva se considerar\xE1 confirmada y quedar\xE1 sujeta a los gastos de cancelaci\xF3n, reducci\xF3n de habitaciones, no show y dem\xE1s condiciones previstas para el grupo.\n\nSi necesitan realizar alguna modificaci\xF3n, ajuste o cancelaci\xF3n antes de la entrada en gastos, les rogamos que nos lo comuniquen por escrito antes de la fecha indicada.\n\nEn caso contrario, no ser\xE1 necesario realizar ninguna gesti\xF3n adicional y la reserva continuar\xE1 conforme a las condiciones acordadas.\n\nQuedamos a su disposici\xF3n para cualquier consulta.\n\nAtentamente,\n").concat(comercial, "\n").concat(hotelOfficial);
    } else if (isDatos) {
      var _alert$details;
      var missing = ((_alert$details = alert.details) !== null && _alert$details !== void 0 && _alert$details.length ? alert.details.map(function (d) {
        return d.text;
      }) : [alert.detail]).filter(Boolean);
      var onlyRooming = missing.length === 1 && /rooming/i.test(missing[0]);
      var missingItems = missing.map(function (text) {
        return "\u2022 ".concat(text.replace(/^Falta\s+/i, ""));
      }).join("\n");
      var _request = onlyRooming ? "Le agradeceríamos que nos enviara la rooming list (listado de huéspedes y distribución de habitaciones) a la mayor brevedad posible, respondiendo a este correo." : missing.length === 1 ? "Est\xE1 pendiente de recibir: ".concat(missing[0].replace(/^Falta\s+/i, ""), ".\n\nLe agradecer\xEDamos que nos enviara esta informaci\xF3n a la mayor brevedad posible, respondiendo a este correo.") : "Est\xE1 pendiente de recibir la siguiente informaci\xF3n:\n".concat(missingItems, "\n\nLe agradecer\xEDamos que nos enviara esta informaci\xF3n a la mayor brevedad posible, respondiendo a este correo.");
      clientSubject = onlyRooming ? "Solicitud de rooming list \u2013 Grupo ".concat(grupoName, " | Localizador #").concat(resId) : "Solicitud de Informaci\xF3n Pendiente - Reserva #".concat(resId, " (").concat(grupoName, ") - ").concat(hotelOfficial);
      clientBody = onlyRooming ? "Estimado/a cliente:\n\nNos ponemos en contacto desde el Departamento de Reservas y Grupos de ".concat(hotelOfficial, " para ultimar la organizaci\xF3n de la llegada del grupo \u201C").concat(grupoName, "\u201D (Localizador #").concat(resId, "), con entrada prevista el ").concat(entrada || "la fecha acordada", ".\n\nPara poder preparar correctamente la distribuci\xF3n de habitaciones y agilizar el proceso de llegada, les agradecer\xEDamos que nos enviaran la rooming list definitiva a la mayor brevedad posible.\n\nEl listado deber\xE1 incluir, al menos:\n\n\u2022 Nombre y apellidos de los hu\xE9spedes.\n\u2022 Distribuci\xF3n por habitaciones.\n\u2022 Tipo de habitaci\xF3n asignado.\n\u2022 Cualquier observaci\xF3n relevante para la estancia.\n\nPueden remitirnos la informaci\xF3n respondiendo directamente a este correo.\n\nSi ya nos hubieran enviado la rooming list, pueden ignorar este aviso.\n\nQuedamos a su disposici\xF3n para cualquier consulta.\n\nUn cordial saludo,\n").concat(comercial, "\n").concat(hotelOfficial) : "Estimado/a cliente,\n\nNos ponemos en contacto desde el Departamento de Reservas de ".concat(hotelOfficial, " para ultimar los preparativos de la llegada del grupo \"").concat(grupoName, "\" (Localizador #").concat(resId, "), con fecha de entrada el ").concat(entrada || "próximamente", ".\n\n").concat(_request, "\n\nAtentamente,\n").concat(comercial, "\n").concat(hotelOfficial);
    } else if (isCrm) {
      clientSubject = "Seguimiento de propuesta \u2013 ".concat(grupoName, " | Ref. #").concat(resId);
      clientBody = "Estimado/a cliente:\n\nNos ponemos en contacto desde el Departamento de Reservas y Grupos de ".concat(hotelOfficial, " para realizar seguimiento de la propuesta enviada para el grupo \u201C").concat(grupoName, "\u201D (Ref. #").concat(resId, "), con estancia prevista del ").concat(entrada || "---", " al ").concat(salida || "---", ".\n\nNos gustar\xEDa saber si han tenido ocasi\xF3n de revisar la propuesta y las condiciones ofrecidas.\n\nSi necesitan realizar alg\xFAn ajuste en el n\xFAmero de habitaciones, distribuci\xF3n, r\xE9gimen de alojamiento o servicios incluidos, estaremos encantados de revisar la propuesta para adaptarla a sus necesidades.\n\nEn caso de estar interesados en continuar con la reserva, pueden confirm\xE1rnoslo respondiendo directamente a este correo para que podamos proceder con los siguientes pasos.\n\nLa propuesta permanece sujeta a disponibilidad en el momento de su confirmaci\xF3n y al plazo de validez indicado en la oferta.\n\nQuedamos a su disposici\xF3n para cualquier consulta o modificaci\xF3n que necesiten.\n\nUn cordial saludo,\n").concat(comercial);
    } else {
      clientSubject = "Gesti\xF3n Urgente: Pr\xF3xima Llegada - Reserva #".concat(resId, " (").concat(grupoName, ") - ").concat(hotelOfficial);
      clientBody = "Estimado/a cliente,\n\nNos ponemos en contacto desde ".concat(hotelOfficial, " en relaci\xF3n a la reserva tentativa para el grupo \"").concat(grupoName, "\" (Ref: #").concat(resId, "), con fecha de entrada muy pr\xF3xima (").concat(entrada || "en los próximos días", ").\n\nSituaci\xF3n actual: ").concat(alert.detail, "\n\nDada la cercan\xEDa de la fecha de llegada, le rogamos nos confirme en firme si continuar\xE1n con la reserva antes de liberar el bloqueo de plazas.\n\nAtentamente,\n").concat(comercial, "\n").concat(hotelOfficial);
    }
    var isInternalMode = mode === "internal";
    setEmailModalTab("preview");
    setSelectedEmailAlert({
      alert: alert,
      columnTitle: columnTitle,
      mode: isInternalMode ? "internal" : "client",
      group: g,
      resId: resId,
      grupoName: grupoName,
      hotelOfficial: hotelOfficial,
      hotelLogo: hotelLogo,
      hotelBank: hotelBank,
      hotelIban: hotelIban,
      includeBankDetails: isFinanciera,
      fin: fin,
      entrada: entrada,
      salida: salida,
      pax: pax,
      comercial: comercial,
      clientEmail: clientEmail,
      staffEmail: staffEmail,
      emailTo: isInternalMode ? staffEmail : clientEmail,
      subject: isInternalMode ? internalSubject : clientSubject,
      body: isInternalMode ? internalBody : clientBody,
      internalSubject: internalSubject,
      internalBody: internalBody,
      clientSubject: clientSubject,
      clientBody: clientBody
    });
  };
  var recordNotificationInFirestore = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(data) {
      var channel,
        now,
        fmtDate,
        dateShort,
        isClient,
        notifType,
        notifSubject,
        notifRecipient,
        logText,
        newTrackingEntry,
        newNotifItem,
        targetDocIds,
        g,
        matchedDocs,
        _iterator,
        _step,
        docId,
        snap,
        baseQuery,
        qSnap,
        batch,
        targetId,
        payload,
        _args4 = arguments,
        _t2,
        _t3,
        _t4,
        _t5;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            channel = _args4.length > 1 && _args4[1] !== undefined ? _args4[1] : "email";
            if (!(!data || !window.db)) {
              _context4.n = 1;
              break;
            }
            return _context4.a(2);
          case 1:
            _context4.p = 1;
            now = new Date();
            fmtDate = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
            dateShort = String(now.getDate()).padStart(2, '0') + '/' + String(now.getMonth() + 1).padStart(2, '0') + '/' + now.getFullYear();
            isClient = data.mode === "client" || !data.mode && !data.isInternal;
            notifType = data.columnTitle || "Aviso Operativo";
            notifSubject = data.subject || "Notificación de Alerta";
            notifRecipient = data.emailTo || "Cliente";
            logText = isClient ? "\u2709\uFE0F Notificaci\xF3n al Cliente [".concat(notifType, "]: ").concat(notifSubject, "\nPara: ").concat(notifRecipient || "(No especificado)") : "\uD83D\uDD12 Control Interno [".concat(notifType, "]: ").concat(notifSubject, "\nPara: ").concat(notifRecipient || "(No especificado)");
            newTrackingEntry = {
              id: Date.now(),
              date: fmtDate,
              type: isClient ? "notificacion_cliente" : "control_interno",
              channel: channel,
              subject: notifSubject,
              recipient: notifRecipient,
              columnTitle: notifType,
              text: logText
            };
            newNotifItem = {
              id: Date.now(),
              fecha: now.toISOString(),
              dateFormatted: fmtDate,
              dateShort: dateShort,
              tipo: notifType,
              asunto: notifSubject,
              destinatario: notifRecipient,
              canal: channel,
              modo: data.mode || "client",
              resumen: data.body ? data.body.length > 250 ? data.body.slice(0, 250) + "..." : data.body : ""
            }; // Identificar todos los posibles IDs del documento en Firestore
            targetDocIds = new Set();
            g = data.group || {};
            if (g._docId) targetDocIds.add(String(g._docId).trim());
            if (data.resId) {
              targetDocIds.add(String(data.resId).trim().replace(/^#/, ''));
            }
            if (g.Reserva) {
              targetDocIds.add(String(g.Reserva).trim().replace(/^#/, ''));
            }
            if (g.Com_Id) {
              targetDocIds.add(String(g.Com_Id).trim().replace(/^#/, ''));
            }
            matchedDocs = [];
            _iterator = _createForOfIteratorHelper(targetDocIds);
            _context4.p = 2;
            _iterator.s();
          case 3:
            if ((_step = _iterator.n()).done) {
              _context4.n = 8;
              break;
            }
            docId = _step.value;
            _context4.p = 4;
            _context4.n = 5;
            return db.collection("groups").doc(docId).get();
          case 5:
            snap = _context4.v;
            if (snap.exists) matchedDocs.push(snap);
            _context4.n = 7;
            break;
          case 6:
            _context4.p = 6;
            _t2 = _context4.v;
          case 7:
            _context4.n = 3;
            break;
          case 8:
            _context4.n = 10;
            break;
          case 9:
            _context4.p = 9;
            _t3 = _context4.v;
            _iterator.e(_t3);
          case 10:
            _context4.p = 10;
            _iterator.f();
            return _context4.f(10);
          case 11:
            if (!(matchedDocs.length === 0 && data.resId)) {
              _context4.n = 15;
              break;
            }
            _context4.p = 12;
            baseQuery = typeof window.getNexusGroupsQuery === "function" ? window.getNexusGroupsQuery(db) : db.collection("groups");
            _context4.n = 13;
            return baseQuery.where("Reserva", "==", data.resId).get();
          case 13:
            qSnap = _context4.v;
            qSnap.forEach(function (d) {
              return matchedDocs.push(d);
            });
            _context4.n = 15;
            break;
          case 14:
            _context4.p = 14;
            _t4 = _context4.v;
          case 15:
            if (!(matchedDocs.length > 0)) {
              _context4.n = 17;
              break;
            }
            batch = db.batch();
            matchedDocs.forEach(function (snap) {
              var existingData = snap.data() || {};
              var existingTracking = [];
              try {
                var raw = existingData.tracking || existingData.Com_CRM_History || '[]';
                existingTracking = Array.isArray(raw) ? raw : JSON.parse(raw);
              } catch (e) {
                existingTracking = [];
              }
              var existingNotifs = [];
              try {
                var rawN = existingData.Notificaciones_Cliente || '[]';
                existingNotifs = Array.isArray(rawN) ? rawN : JSON.parse(rawN);
              } catch (e) {}
              var existingInternalNotifs = [];
              try {
                var rawI = existingData.Notificaciones_Internas || '[]';
                existingInternalNotifs = Array.isArray(rawI) ? rawI : JSON.parse(rawI);
              } catch (e) {}
              var updatedTracking = [newTrackingEntry].concat(_toConsumableArray(existingTracking.filter(function (t) {
                return t.id !== newTrackingEntry.id;
              })));
              var updatedClientNotifs = isClient ? [newNotifItem].concat(_toConsumableArray(existingNotifs.filter(function (n) {
                return n.id !== newNotifItem.id;
              }))) : existingNotifs;
              var updatedInternalNotifs = !isClient ? [newNotifItem].concat(_toConsumableArray(existingInternalNotifs.filter(function (n) {
                return n.id !== newNotifItem.id;
              }))) : existingInternalNotifs;
              var payload = {
                tracking: JSON.stringify(updatedTracking),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
              };
              if (isClient) {
                payload.Notificaciones_Cliente = JSON.stringify(updatedClientNotifs);
                payload.Ultima_Notificacion_Cliente = newNotifItem;
                payload.notificadoClienteAt = now.toISOString();
              } else {
                payload.Notificaciones_Internas = JSON.stringify(updatedInternalNotifs);
                payload.Ultima_Alerta_Interna = newNotifItem;
                payload.notificadoInternoAt = now.toISOString();
              }
              batch.set(snap.ref, payload, {
                merge: true
              });
            });
            _context4.n = 16;
            return batch.commit();
          case 16:
            _context4.n = 18;
            break;
          case 17:
            if (!data.resId) {
              _context4.n = 18;
              break;
            }
            targetId = String(data.resId).trim().replace(/^#/, '');
            payload = {
              tracking: JSON.stringify([newTrackingEntry]),
              updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            if (isClient) {
              payload.Notificaciones_Cliente = JSON.stringify([newNotifItem]);
              payload.Ultima_Notificacion_Cliente = newNotifItem;
              payload.notificadoClienteAt = now.toISOString();
            } else {
              payload.Notificaciones_Internas = JSON.stringify([newNotifItem]);
              payload.Ultima_Alerta_Interna = newNotifItem;
              payload.notificadoInternoAt = now.toISOString();
            }
            _context4.n = 18;
            return db.collection("groups").doc(targetId).set(payload, {
              merge: true
            });
          case 18:
            _context4.n = 20;
            break;
          case 19:
            _context4.p = 19;
            _t5 = _context4.v;
            console.error("Error al registrar notificación en Firestore:", _t5);
          case 20:
            return _context4.a(2);
        }
      }, _callee3, null, [[12, 14], [4, 6], [2, 9, 10, 11], [1, 19]]);
    }));
    return function recordNotificationInFirestore(_x2) {
      return _ref5.apply(this, arguments);
    };
  }();
  var handleExecuteOpenEmail = function handleExecuteOpenEmail(data) {
    if (!data) return;
    var isInternal = data.mode === "internal";
    var nowIso = new Date().toISOString();
    if (isInternal) {
      var updated = _objectSpread(_objectSpread({}, notifiedInternalAlerts), {}, _defineProperty({}, data.resId, nowIso));
      setNotifiedInternalAlerts(updated);
      try {
        localStorage.setItem("nexus_notified_internal_alerts", JSON.stringify(updated));
      } catch (e) {}
    } else {
      var _updated = _objectSpread(_objectSpread({}, notifiedAlerts), {}, _defineProperty({}, data.resId, nowIso));
      setNotifiedAlerts(_updated);
      try {
        localStorage.setItem("nexus_notified_alerts", JSON.stringify(_updated));
      } catch (e) {}
    }

    // Registrar en base de datos para la ficha del grupo
    recordNotificationInFirestore(data, "email");
    openVisualEmailDraft({
      to: data.emailTo || "",
      subject: data.subject || "",
      html: generateRichHtmlEmail(data),
      plain: data.body || ""
    });
    setToastInfo(isInternal ? "\uD83D\uDD12 Alerta interna enviada y registrada para #".concat(data.resId, " (").concat(data.grupoName, ").") : "\u2705 Gestor de correo abierto para #".concat(data.resId, " (").concat(data.grupoName, "). Registrado en la ficha del grupo."));
    setSelectedEmailAlert(null);
  };
  var handleCopyRichEmail = function handleCopyRichEmail(data) {
    if (!data) return;
    var htmlContent = generateRichHtmlEmail(data);
    var plainText = "Para: ".concat(data.emailTo || "(No especificado)", "\nAsunto: ").concat(data.subject, "\n\n").concat(data.body);
    var markAsNotified = function markAsNotified() {
      var isInternal = data.mode === "internal";
      var nowIso = new Date().toISOString();
      if (isInternal) {
        var updated = _objectSpread(_objectSpread({}, notifiedInternalAlerts), {}, _defineProperty({}, data.resId, nowIso));
        setNotifiedInternalAlerts(updated);
        try {
          localStorage.setItem("nexus_notified_internal_alerts", JSON.stringify(updated));
        } catch (e) {}
      } else {
        var _updated2 = _objectSpread(_objectSpread({}, notifiedAlerts), {}, _defineProperty({}, data.resId, nowIso));
        setNotifiedAlerts(_updated2);
        try {
          localStorage.setItem("nexus_notified_alerts", JSON.stringify(_updated2));
        } catch (e) {}
      }
      // Registrar en base de datos para la ficha del grupo
      recordNotificationInFirestore(data, "email");
    };
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      try {
        var blobHtml = new Blob([htmlContent], {
          type: "text/html"
        });
        var blobText = new Blob([plainText], {
          type: "text/plain"
        });
        navigator.clipboard.write([new ClipboardItem({
          "text/html": blobHtml,
          "text/plain": blobText
        })]).then(function () {
          markAsNotified();
          setToastInfo("\u2728 \xA1Plantilla visual copiada! P\xE9gala directamente en Outlook o Gmail con formato y dise\xF1o.");
        }).catch(function (err) {
          console.warn("ClipboardItem write error, falling back to text:", err);
          navigator.clipboard.writeText(plainText).then(function () {
            markAsNotified();
            setToastInfo("\uD83D\uDCCB Texto copiado al portapapeles y registrado para #".concat(data.resId, "."));
          });
        });
      } catch (err) {
        navigator.clipboard.writeText(plainText).then(function () {
          markAsNotified();
          setToastInfo("\uD83D\uDCCB Texto copiado al portapapeles y registrado para #".concat(data.resId, "."));
        });
      }
    } else {
      navigator.clipboard.writeText(plainText).then(function () {
        markAsNotified();
        setToastInfo("\uD83D\uDCCB Texto copiado al portapapeles y registrado para #".concat(data.resId, "."));
      });
    }
  };
  var handleCopyEmailText = function handleCopyEmailText(data) {
    if (!data) return;
    var fullText = "Para: ".concat(data.emailTo || "(No especificado)", "\nAsunto: ").concat(data.subject, "\n\n").concat(data.body);
    navigator.clipboard.writeText(fullText).then(function () {
      var isInternal = data.mode === "internal";
      var nowIso = new Date().toISOString();
      if (isInternal) {
        var updated = _objectSpread(_objectSpread({}, notifiedInternalAlerts), {}, _defineProperty({}, data.resId, nowIso));
        setNotifiedInternalAlerts(updated);
        try {
          localStorage.setItem("nexus_notified_internal_alerts", JSON.stringify(updated));
        } catch (e) {}
      } else {
        var _updated3 = _objectSpread(_objectSpread({}, notifiedAlerts), {}, _defineProperty({}, data.resId, nowIso));
        setNotifiedAlerts(_updated3);
        try {
          localStorage.setItem("nexus_notified_alerts", JSON.stringify(_updated3));
        } catch (e) {}
      }

      // Registrar en base de datos para la ficha del grupo
      recordNotificationInFirestore(data, "email");
      setToastInfo(isInternal ? "\uD83D\uDCCB Alerta interna copiada y registrada para #".concat(data.resId, ".") : "\uD83D\uDCCB Texto copiado al portapapeles y registrado en la ficha de #".concat(data.resId, "."));
    }).catch(function () {
      setToastInfo("❌ No se pudo copiar al portapapeles automáticamente.");
    });
  };
  var handleCopyIban = function handleCopyIban(iban) {
    if (!iban) return;
    var clean = iban.replace(/\s+/g, "");
    navigator.clipboard.writeText(clean).then(function () {
      setToastInfo("\uD83D\uDCB3 IBAN copiado al portapapeles: ".concat(clean));
    }).catch(function () {
      setToastInfo("\uD83D\uDCB3 IBAN: ".concat(iban));
    });
  };
  var AlertColumn = function AlertColumn(_ref6) {
    var title = _ref6.title,
      icon = _ref6.icon,
      colorClass = _ref6.colorClass,
      alerts = _ref6.alerts;
    var theme = {
      rose: {
        bg: "bg-rose-50/50",
        border: "border-rose-100",
        text: "text-rose-700",
        iconBg: "bg-rose-100 text-rose-600",
        bubble: "bg-rose-600 text-white",
        cardHover: "hover:border-rose-300 hover:shadow-rose-100/50"
      },
      amber: {
        bg: "bg-amber-50/50",
        border: "border-amber-100",
        text: "text-amber-800",
        iconBg: "bg-amber-100 text-amber-600",
        bubble: "bg-amber-500 text-white",
        cardHover: "hover:border-amber-300 hover:shadow-amber-100/50"
      },
      orange: {
        bg: "bg-orange-50/50",
        border: "border-orange-100",
        text: "text-orange-800",
        iconBg: "bg-orange-100 text-orange-600",
        bubble: "bg-orange-500 text-white",
        cardHover: "hover:border-orange-300 hover:shadow-orange-100/50"
      },
      indigo: {
        bg: "bg-indigo-50/50",
        border: "border-indigo-100",
        text: "text-indigo-800",
        iconBg: "bg-indigo-100 text-indigo-600",
        bubble: "bg-indigo-600 text-white",
        cardHover: "hover:border-indigo-300 hover:shadow-indigo-100/50"
      },
      violet: {
        bg: "bg-violet-50/50",
        border: "border-violet-100",
        text: "text-violet-800",
        iconBg: "bg-violet-100 text-violet-600",
        bubble: "bg-violet-600 text-white",
        cardHover: "hover:border-violet-300 hover:shadow-violet-100/50"
      }
    }[colorClass];
    return /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col rounded-[2rem] border ".concat(theme.border, " ").concat(theme.bg, " p-5 min-h-[500px] shadow-sm")
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-center mb-6"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-9 h-9 rounded-xl flex items-center justify-center shadow-inner ".concat(theme.iconBg)
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: icon,
      size: 16,
      strokeWidth: 2.5
    })), /*#__PURE__*/React.createElement("h3", {
      className: "text-xs font-black text-slate-800 uppercase tracking-wider"
    }, title)), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1.5"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: function onClick() {
        return handleOpenSectionReportModal(title);
      },
      disabled: alerts.length === 0,
      className: "flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ".concat(alerts.length === 0 ? "opacity-30 cursor-not-allowed bg-slate-100 text-slate-400" : "bg-white/90 hover:bg-white text-slate-700 hover:text-slate-950 shadow-2xs hover:shadow-xs border border-slate-200/80 hover:border-slate-400"),
      title: "Generar informe interno de la secci\xF3n ".concat(title)
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "mail",
      size: 11,
      className: "text-slate-600"
    }), /*#__PURE__*/React.createElement("span", {
      className: "hidden sm:inline"
    }, "Enviar")), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] font-black px-2.5 py-1 rounded-full ".concat(theme.bubble)
    }, alerts.length))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col gap-4"
    }, alerts.map(function (alert, idx) {
      var _notifStatus$client$d, _notifStatus$internal;
      var g = alert.group;
      var rawHotel = (g.Hotel_Asignado || g.Hotel || "").toLowerCase();
      var isCumbria = rawHotel.includes("cumb") && !rawHotel.includes("guad");
      var notifStatus = getGroupNotificationStatus(g, notifiedAlerts, notifiedInternalAlerts);
      var effectiveIn = g.activeInDate || g.Entrada;
      if (!g.activeInDate && g.RoomingList_JSON && g.RoomingList_JSON !== "[]") {
        try {
          var rl = typeof g.RoomingList_JSON === "string" ? JSON.parse(g.RoomingList_JSON) : g.RoomingList_JSON;
          if (Array.isArray(rl) && rl.length > 0) {
            var dIn = rl.map(function (it) {
              return it.dateIn || it.date;
            }).filter(Boolean).sort()[0];
            if (dIn) effectiveIn = dIn;
          }
        } catch (e) {}
      }
      var entryDate = parseDate(effectiveIn);
      var daysToArrival = null;
      if (entryDate && !isNaN(entryDate.getTime())) {
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var entryDay = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate());
        daysToArrival = Math.round((entryDay - today) / (1000 * 60 * 60 * 24));
      }
      return /*#__PURE__*/React.createElement("div", {
        key: idx,
        onClick: function onClick() {
          try {
            localStorage.setItem("nexus_return_reserva", g.Reserva);
          } catch (_) {}
          window.location.href = "Gestion-de-Grupos.html?reserva=".concat(encodeURIComponent(g.Reserva), "&returnTo=").concat(encodeURIComponent(window.location.href));
        },
        className: "bg-white p-4 rounded-[1.5rem] border border-slate-100/80 cursor-pointer shadow-sm hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 ".concat(theme.cardHover, " flex flex-col gap-2 relative group")
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex justify-between items-start gap-2"
      }, /*#__PURE__*/React.createElement("img", {
        src: isCumbria ? "Logos/Cumbria Spa&Hotel.jpg" : "Logos/Sercotel Guadiana.jpg",
        alt: "Hotel Logo",
        className: "h-4 max-w-[80px] object-contain opacity-70 group-hover:opacity-100 transition-opacity mt-0.5"
      }), /*#__PURE__*/React.createElement("div", {
        className: "flex flex-col items-end gap-1 shrink-0"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-1.5"
      }, daysToArrival !== null && /*#__PURE__*/React.createElement("span", {
        className: "text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs whitespace-nowrap leading-none ".concat(daysToArrival < 0 ? "bg-slate-100 text-slate-500 border border-slate-200" : daysToArrival === 0 ? "bg-rose-600 text-white font-black animate-pulse" : daysToArrival === 1 ? "bg-rose-500 text-white font-black" : daysToArrival <= 3 ? "bg-rose-50 text-rose-700 border border-rose-200 font-black" : daysToArrival <= 7 ? "bg-amber-50 text-amber-700 border border-amber-200 font-bold" : "bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold")
      }, daysToArrival < 0 ? "Lleg\xF3 hace ".concat(Math.abs(daysToArrival), "d") : daysToArrival === 0 ? "¡Llega hoy!" : daysToArrival === 1 ? "Falta 1 día" : "Faltan ".concat(daysToArrival, " d\xEDas")), /*#__PURE__*/React.createElement("span", {
        className: "text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none"
      }, formatDate(g.Entrada))))), /*#__PURE__*/React.createElement("div", {
        className: "mt-1"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-start justify-between gap-1.5"
      }, /*#__PURE__*/React.createElement("h4", {
        className: "font-bold text-slate-800 text-xs leading-snug group-hover:text-emerald-700 transition-colors uppercase line-clamp-2",
        title: g["Nombre del Grupo"]
      }, g["Nombre del Grupo"] || "Grupo sin nombre"), alert.alertCount > 1 && /*#__PURE__*/React.createElement("span", {
        className: "shrink-0 px-2 py-0.5 rounded-full text-[8.5px] font-black bg-amber-500 text-white shadow-2xs whitespace-nowrap",
        title: "Este grupo tiene ".concat(alert.alertCount, " avisos acumulados combinados en esta ficha")
      }, alert.alertCount, " avisos")), /*#__PURE__*/React.createElement("div", {
        className: "flex justify-between items-center mt-1"
      }, /*#__PURE__*/React.createElement("span", {
        className: "text-[8px] font-black text-slate-300 uppercase tracking-widest bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded"
      }, "#", g.Reserva), g.Com_Comercial && /*#__PURE__*/React.createElement("span", {
        className: "text-[8px] font-bold text-slate-400 uppercase tracking-wider"
      }, "\uD83D\uDC64 ", g.Com_Comercial))), /*#__PURE__*/React.createElement("div", {
        className: "mt-2 border-t border-slate-50 pt-2 flex flex-col gap-1.5"
      }, alert.details ? alert.details.map(function (det, dIdx) {
        return /*#__PURE__*/React.createElement("div", {
          key: dIdx,
          className: "flex items-start gap-1.5 text-[9px] font-bold text-slate-600 leading-tight"
        }, /*#__PURE__*/React.createElement(LucideIcon, {
          name: det.icon,
          size: 11,
          className: "".concat(theme.text, " shrink-0 mt-0.5"),
          strokeWidth: 2.5
        }), /*#__PURE__*/React.createElement("span", {
          className: "line-clamp-2",
          title: det.text
        }, det.text));
      }) : /*#__PURE__*/React.createElement("div", {
        className: "flex items-start gap-1.5 text-[9px] font-bold text-slate-600 leading-tight"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: alert.icon,
        size: 11,
        className: "".concat(theme.text, " shrink-0 mt-0.5"),
        strokeWidth: 2.5
      }), /*#__PURE__*/React.createElement("span", {
        className: "line-clamp-2",
        title: alert.detail
      }, alert.detail))), (notifStatus.client || notifStatus.internal) && /*#__PURE__*/React.createElement("div", {
        className: "mt-1 pt-1.5 border-t border-slate-100 flex flex-col gap-1"
      }, notifStatus.client && /*#__PURE__*/React.createElement("div", {
        className: "flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg bg-emerald-50/80 border border-emerald-200/70 text-emerald-800 text-[8.5px] font-bold shadow-2xs transition hover:bg-emerald-100/70",
        title: "Notificaci\xF3n enviada al cliente: ".concat(notifStatus.client.formatted).concat((_notifStatus$client$d = notifStatus.client.detail) !== null && _notifStatus$client$d !== void 0 && _notifStatus$client$d.destinatario ? " \u2022 Para: ".concat(notifStatus.client.detail.destinatario) : '')
      }, /*#__PURE__*/React.createElement("span", {
        className: "flex items-center gap-1 shrink-0"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: "mail-check",
        size: 11,
        className: "text-emerald-600 shrink-0"
      }), /*#__PURE__*/React.createElement("span", {
        className: "uppercase tracking-wider"
      }, "Cliente Notificado:")), /*#__PURE__*/React.createElement("span", {
        className: "font-black text-emerald-900 tabular-nums truncate text-right"
      }, notifStatus.client.formatted)), notifStatus.internal && /*#__PURE__*/React.createElement("div", {
        className: "flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg bg-indigo-50/80 border border-indigo-200/70 text-indigo-800 text-[8.5px] font-bold shadow-2xs transition hover:bg-indigo-100/70",
        title: "Alerta interna enviada: ".concat(notifStatus.internal.formatted).concat((_notifStatus$internal = notifStatus.internal.detail) !== null && _notifStatus$internal !== void 0 && _notifStatus$internal.destinatario ? " \u2022 Para: ".concat(notifStatus.internal.detail.destinatario) : '')
      }, /*#__PURE__*/React.createElement("span", {
        className: "flex items-center gap-1 shrink-0"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: "bell-ring",
        size: 11,
        className: "text-indigo-600 shrink-0"
      }), /*#__PURE__*/React.createElement("span", {
        className: "uppercase tracking-wider"
      }, "Alerta Interna:")), /*#__PURE__*/React.createElement("span", {
        className: "font-black text-indigo-900 tabular-nums truncate text-right"
      }, notifStatus.internal.formatted))), /*#__PURE__*/React.createElement("div", {
        className: "mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-2"
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: function onClick(e) {
          e.stopPropagation();
          handleOpenEmailModal(alert, title);
        },
        className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-wider border transition-all duration-200 shadow-2xs group/btn cursor-pointer ".concat(notifStatus.client ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" : notifStatus.internal ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100" : "bg-slate-50 hover:bg-slate-900 hover:text-white text-slate-700 border-slate-200/80 hover:border-slate-900 hover:shadow-xs"),
        title: notifStatus.client && notifStatus.internal ? "Cliente: ".concat(notifStatus.client.formatted, " | Interna: ").concat(notifStatus.internal.formatted, ". Clic para redactar nuevo email.") : notifStatus.client ? "Cliente notificado el ".concat(notifStatus.client.formatted, ". Clic para redactar nuevo email.") : notifStatus.internal ? "Alerta interna enviada el ".concat(notifStatus.internal.formatted, ". Clic para redactar email.") : "Redactar y abrir email con detalles confirmados y pagos"
      }, /*#__PURE__*/React.createElement(LucideIcon, {
        name: notifStatus.client ? "check-circle" : notifStatus.internal ? "bell" : "mail",
        size: 12,
        className: notifStatus.client ? "text-emerald-600" : notifStatus.internal ? "text-indigo-600" : "text-slate-500 group-hover/btn:text-white transition-colors"
      }), /*#__PURE__*/React.createElement("span", null, notifStatus.client && notifStatus.internal ? "Notificado (Todo)" : notifStatus.client ? "Notificado" : notifStatus.internal ? "Alerta Enviada" : "Enviar Email")), /*#__PURE__*/React.createElement("span", {
        className: "text-[9px] font-bold text-slate-400 group-hover:text-slate-600 transition-colors"
      }, "#", g.Reserva)));
    }), alerts.length === 0 && /*#__PURE__*/React.createElement("div", {
      className: "flex flex-col items-center justify-center py-16 px-4 bg-white/50 border border-dashed border-slate-200 rounded-[1.5rem] opacity-70"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-3 shadow-inner"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "check",
      size: 18,
      strokeWidth: 3
    })), /*#__PURE__*/React.createElement("p", {
      className: "text-[9px] font-black uppercase text-slate-500 tracking-wider text-center"
    }, "Todo al d\xEDa"), /*#__PURE__*/React.createElement("p", {
      className: "text-[8px] text-slate-400 text-center mt-0.5"
    }, "Sin actuaciones pendientes"))));
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "space-y-8 animate-fade-in relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden mb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute right-0 top-0 opacity-10 translate-x-10 -translate-y-10"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "bell",
    size: 300
  })), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 max-w-2xl"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] bg-emerald-500/10 px-3 py-1.5 rounded-full"
  }, "Centro de Operaciones"), /*#__PURE__*/React.createElement("h2", {
    className: "text-3xl font-black tracking-tight mt-4 mb-2"
  }, "Panel de Alertas y Actuaciones Cr\xEDticas"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-slate-300 font-medium leading-relaxed"
  }, "Supervisa vencimientos financieros, plazos de confirmaci\xF3n, informaci\xF3n log\xEDstica ausente y tareas CRM pendientes. Filtra por establecimiento y abre las fichas correspondientes con un clic."))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-between gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex bg-slate-100/80 p-1.5 rounded-[2rem] border border-slate-200/50 w-fit gap-1.5 shadow-sm"
  }, [{
    id: "todos",
    label: "Todos los Hoteles",
    icon: "hotel"
  }, {
    id: "guadiana",
    label: "Sercotel Guadiana",
    logo: "Logos/Sercotel Guadiana.jpg"
  }, {
    id: "cumbria",
    label: "Cumbria Spa & Hotel",
    logo: "Logos/Cumbria Spa&Hotel.jpg"
  }].map(function (hotel) {
    var active = selectedHotel === hotel.id;
    return /*#__PURE__*/React.createElement("button", {
      key: hotel.id,
      onClick: function onClick() {
        return setSelectedHotel(hotel.id);
      },
      className: "flex items-center gap-2 px-4 py-2.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-wider transition-all duration-300 ".concat(active ? "bg-white text-slate-900 shadow-md scale-102 border border-slate-100" : "text-slate-500 hover:text-slate-800 hover:bg-white/40")
    }, hotel.logo ? /*#__PURE__*/React.createElement("img", {
      src: hotel.logo,
      className: "h-4 object-contain",
      alt: hotel.label
    }) : /*#__PURE__*/React.createElement(LucideIcon, {
      name: hotel.icon,
      size: 14
    }), hotel.label, /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-1.5 ".concat(active ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-600")
    }, hotel.id === "todos" ? counts.total : hotel.id === "guadiana" ? counts.guadiana : counts.cumbria));
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center bg-slate-100/80 p-1.5 rounded-[2rem] border border-slate-200/50 w-fit gap-1 shadow-sm flex-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 px-3 py-1 text-slate-400 select-none"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "user",
    size: 13,
    className: "text-indigo-600"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase tracking-wider text-slate-600 hidden sm:inline"
  }, "Comercial:")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setSelectedComercial("todos");
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ".concat(selectedComercial === "todos" ? "bg-slate-900 text-white shadow-md scale-102" : "text-slate-600 hover:text-slate-900 hover:bg-white/60"),
    title: "Mostrar alertas de todos los comerciales"
  }, /*#__PURE__*/React.createElement("span", null, "Todos"), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] px-1.5 py-0.2 rounded-full font-bold ml-0.5 ".concat(selectedComercial === "todos" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600")
  }, commercialCounts.total)), commercialList.map(function (comName) {
    var active = selectedComercial.toUpperCase() === comName.toUpperCase();
    var count = commercialCounts[comName.toUpperCase()] || 0;
    return /*#__PURE__*/React.createElement("button", {
      key: comName,
      type: "button",
      onClick: function onClick() {
        return setSelectedComercial(active ? "todos" : comName);
      },
      className: "flex items-center gap-1.5 px-3 py-1.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ".concat(active ? "bg-indigo-600 text-white shadow-md scale-102" : count > 0 ? "text-slate-700 hover:text-slate-950 hover:bg-white/60" : "text-slate-400 hover:text-slate-700 hover:bg-white/40 opacity-75"),
      title: "Filtrar alertas de ".concat(comName, " (").concat(count, " alertas activas)")
    }, /*#__PURE__*/React.createElement("span", null, comName), /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] px-1.5 py-0.2 rounded-full font-bold ml-0.5 ".concat(active ? "bg-white/20 text-white" : count > 0 ? "bg-indigo-100 text-indigo-700" : "bg-slate-200 text-slate-400")
    }, count));
  }), commercialCounts["_sin_asignar"] > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setSelectedComercial(selectedComercial === "sin_asignar" ? "todos" : "sin_asignar");
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ".concat(selectedComercial === "sin_asignar" ? "bg-rose-600 text-white shadow-md scale-102" : "text-rose-700 hover:bg-rose-50"),
    title: "Filtrar grupos sin comercial asignado"
  }, /*#__PURE__*/React.createElement("span", null, "Sin Asignar"), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] px-1.5 py-0.2 rounded-full font-bold ml-0.5 ".concat(selectedComercial === "sin_asignar" ? "bg-white/20 text-white" : "bg-rose-100 text-rose-800")
  }, commercialCounts["_sin_asignar"])))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return handleOpenInternalReportModal();
    },
    className: "flex items-center gap-2.5 px-5 py-2.5 rounded-[2rem] bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 hover:from-slate-800 hover:to-indigo-900 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-slate-900/20 hover:shadow-xl hover:scale-102 active:scale-98 transition-all cursor-pointer border border-indigo-500/30",
    title: "Generar informe de control interno con todas las alertas clasificadas por secciones para enviar a los comerciales o administraci\xF3n"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "mail",
    size: 13
  })), /*#__PURE__*/React.createElement("span", null, "Enviar Informe Interno de Alertas"), /*#__PURE__*/React.createElement("span", {
    className: "bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs"
  }, columnsData.financialAlerts.length + columnsData.releaseAlerts.length + columnsData.logisticsAlerts.length + columnsData.crmAlerts.length + columnsData.tentativeAlerts.length))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-3 gap-3.5"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://nataliogc.github.io/menus-eventos/admin.html",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-orange-400 shadow-2xs hover:shadow-md transition-all duration-300 flex items-center gap-3.5 group cursor-pointer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-orange-600 group-hover:text-white transition-all shadow-inner"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "utensils",
    size: 18,
    strokeWidth: 2.2
  })), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-xs font-black text-slate-800 uppercase tracking-wider group-hover:text-orange-600 transition-colors"
  }, "Men\xFAs Eventos"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-medium truncate"
  }, "Banquetes, bodas y celebraciones")), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "external-link",
    size: 14,
    className: "text-slate-300 group-hover:text-orange-600 shrink-0 transition-colors"
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://nataliogc.github.io/Menus-Turisticos/",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all duration-300 flex items-center gap-3.5 group cursor-pointer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-inner"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "map",
    size: 18,
    strokeWidth: 2.2
  })), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-xs font-black text-slate-800 uppercase tracking-wider group-hover:text-emerald-600 transition-colors"
  }, "Men\xFAs Tur\xEDsticos"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-medium truncate"
  }, "Compositor de men\xFAs para grupos")), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "external-link",
    size: 14,
    className: "text-slate-300 group-hover:text-emerald-600 shrink-0 transition-colors"
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://nataliogc.github.io/menus-cocteles/",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-violet-400 shadow-2xs hover:shadow-md transition-all duration-300 flex items-center gap-3.5 group cursor-pointer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-violet-600 group-hover:text-white transition-all shadow-inner"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "martini",
    size: 18,
    strokeWidth: 2.2
  })), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "text-xs font-black text-slate-800 uppercase tracking-wider group-hover:text-violet-600 transition-colors"
  }, "Men\xFAs C\xF3cteles"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-slate-400 font-medium truncate"
  }, "C\xF3cteles, aperitivos y copas")), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "external-link",
    size: 14,
    className: "text-slate-300 group-hover:text-violet-600 shrink-0 transition-colors"
  }))), isNexusAdmin && junkGroupDocs.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] font-bold text-slate-600"
  }, "Hay ", /*#__PURE__*/React.createElement("b", null, junkGroupDocs.length), " registro(s) guardados como grupo que no lo son (sin fechas, habitaciones, cobros ni comidas): filas de segmentos o tarifas de importaciones antiguas."), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: openJunkModal,
    className: "shrink-0 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-950 text-white text-[10px] font-black uppercase tracking-wider cursor-pointer"
  }, "\uD83E\uDDF9 Revisar y limpiar")), junkModalOpen && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4",
    onClick: function onClick() {
      return !junkDeleting && setJunkModalOpen(false);
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "px-6 py-4 border-b border-slate-100"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-sm font-black text-slate-800 uppercase tracking-wider"
  }, "Limpiar registros que no son grupos"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-500 mt-1"
  }, "Solo aparecen registros sin fecha de entrada ni salida, sin habitaciones, sin plan de cobros y sin comidas. Los presupuestos (PRES-) nunca se incluyen. Desmarca lo que quieras conservar.")), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 overflow-auto px-6 py-3"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-[11px]"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", {
    className: "text-left text-slate-400 uppercase text-[9px]"
  }, /*#__PURE__*/React.createElement("th", {
    className: "py-1 w-8"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: junkGroupDocs.every(function (r) {
      return junkSelected[r._docId];
    }),
    onChange: function onChange(e) {
      var v = e.target.checked;
      var sel = {};
      junkGroupDocs.forEach(function (r) {
        sel[r._docId] = v;
      });
      setJunkSelected(sel);
    }
  })), /*#__PURE__*/React.createElement("th", {
    className: "py-1"
  }, "Documento"), /*#__PURE__*/React.createElement("th", {
    className: "py-1"
  }, "Nombre"), /*#__PURE__*/React.createElement("th", {
    className: "py-1"
  }, "Estado"), /*#__PURE__*/React.createElement("th", {
    className: "py-1"
  }, "Hotel"))), /*#__PURE__*/React.createElement("tbody", {
    className: "divide-y divide-slate-100"
  }, junkGroupDocs.map(function (r) {
    return /*#__PURE__*/React.createElement("tr", {
      key: r._docId
    }, /*#__PURE__*/React.createElement("td", {
      className: "py-1.5"
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      checked: !!junkSelected[r._docId],
      onChange: function onChange(e) {
        return setJunkSelected(function (prev) {
          return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, r._docId, e.target.checked));
        });
      }
    })), /*#__PURE__*/React.createElement("td", {
      className: "py-1.5 font-mono text-slate-700"
    }, r._docId), /*#__PURE__*/React.createElement("td", {
      className: "py-1.5 font-bold text-slate-800"
    }, r["Nombre del Grupo"] || r["Empresa/Agencia"] || r.Reserva || "—"), /*#__PURE__*/React.createElement("td", {
      className: "py-1.5 text-slate-500"
    }, r.Estado || r.Com_Estado_Interno || "—"), /*#__PURE__*/React.createElement("td", {
      className: "py-1.5 text-slate-500"
    }, r.Hotel_Asignado || r.Hotel || "—"));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: junkDeleting,
    onClick: function onClick() {
      return setJunkModalOpen(false);
    },
    className: "px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: junkDeleting || !junkGroupDocs.some(function (r) {
      return junkSelected[r._docId];
    }),
    onClick: deleteJunkGroups,
    className: "px-4 py-2 rounded-full text-xs font-black text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 cursor-pointer"
  }, junkDeleting ? "Borrando..." : "Borrar ".concat(junkGroupDocs.filter(function (r) {
    return junkSelected[r._docId];
  }).length, " seleccionados"))))), excelCancelledActive.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-5 rounded-[2rem] border-2 border-red-500 bg-red-50 p-5 shadow-lg shadow-red-100"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow animate-pulse"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "octagon-alert",
    size: 20,
    strokeWidth: 2.5
  })), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-sm font-black text-red-800 uppercase tracking-wider"
  }, "Anulados en el Excel \xB7 siguen activos en Nexus \xB7 entrada pr\xF3xima (", excelCancelledActive.length, ")"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] font-semibold text-red-700"
  }, "El PMS los da por anulados, pero en Nexus siguen vivos. Rev\xEDsalos: an\xFAlalos en la ficha o aclara el estado con el cliente."))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3"
  }, excelCancelledActive.map(function (_ref7) {
    var g = _ref7.group,
      internal = _ref7.internal;
    return /*#__PURE__*/React.createElement("div", {
      key: g.Reserva || g.id,
      onClick: function onClick() {
        try {
          localStorage.setItem("nexus_return_reserva", g.Reserva);
        } catch (_) {}
        window.location.href = "Gestion-de-Grupos.html?reserva=".concat(encodeURIComponent(g.Reserva), "&returnTo=").concat(encodeURIComponent(window.location.href));
      },
      className: "bg-white rounded-2xl border border-red-200 hover:border-red-500 hover:shadow-md p-3 cursor-pointer transition-all"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between gap-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-black text-slate-800 truncate"
    }, g["Nombre del Grupo"] || g["Empresa/Agencia"] || g.Reserva), /*#__PURE__*/React.createElement("span", {
      className: "shrink-0 text-[9px] font-black px-2 py-0.5 rounded-full bg-red-600 text-white"
    }, "ANULADO EXCEL")), /*#__PURE__*/React.createElement("div", {
      className: "mt-1 flex items-center justify-between text-[10px] text-slate-500 font-bold"
    }, /*#__PURE__*/React.createElement("span", null, "#", g.Reserva, " \xB7 ", formatDate(parseDate(g.Entrada))), /*#__PURE__*/React.createElement("span", {
      className: "text-red-700"
    }, "Nexus: ", internal)), (g.Com_Comercial || g.Comercial) && /*#__PURE__*/React.createElement("div", {
      className: "mt-0.5 text-[10px] text-slate-400 font-bold"
    }, g.Com_Comercial || g.Comercial));
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 items-start"
  }, /*#__PURE__*/React.createElement(AlertColumn, {
    title: "Alertas Financieras",
    icon: "credit-card",
    colorClass: "rose",
    alerts: columnsData.financialAlerts
  }), /*#__PURE__*/React.createElement(AlertColumn, {
    title: "Reservas pendientes de confirmar",
    icon: "clock",
    colorClass: "amber",
    alerts: columnsData.releaseAlerts
  }), /*#__PURE__*/React.createElement(AlertColumn, {
    title: "Datos Faltantes",
    icon: "file-warning",
    colorClass: "orange",
    alerts: columnsData.logisticsAlerts
  }), /*#__PURE__*/React.createElement(AlertColumn, {
    title: "Seguimientos CRM",
    icon: "phone-call",
    colorClass: "indigo",
    alerts: columnsData.crmAlerts
  }), /*#__PURE__*/React.createElement(AlertColumn, {
    title: "Tentativas Urgentes",
    icon: "calendar-clock",
    colorClass: "violet",
    alerts: columnsData.tentativeAlerts
  })), toastInfo && /*#__PURE__*/React.createElement("div", {
    className: "fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in max-w-md"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "check-circle",
    size: 18,
    className: "text-emerald-400 shrink-0"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-slate-100 leading-snug"
  }, toastInfo), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setToastInfo(null);
    },
    className: "text-slate-400 hover:text-white ml-auto text-xs p-1 cursor-pointer"
  }, "\u2715")), selectedEmailAlert && ReactDOM.createPortal(/*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 pt-2 sm:pt-3 overflow-hidden animate-fade-in",
    onClick: function onClick() {
      return setSelectedEmailAlert(null);
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-2xl w-[96vw] max-w-5xl h-[92vh] max-h-[92vh] flex flex-col overflow-hidden animate-slide-up",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "px-6 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-inner shrink-0"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "mail",
    size: 20,
    className: "text-amber-400"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-sm font-black tracking-wide uppercase text-white"
  }, "Notificaci\xF3n Oficial"), /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 uppercase tracking-wider"
  }, selectedEmailAlert.columnTitle)), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-300 font-medium"
  }, selectedEmailAlert.hotelOfficial, " \u2022 Reserva #", selectedEmailAlert.resId, " (", selectedEmailAlert.grupoName, ")"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return handleExecuteOpenEmail(selectedEmailAlert);
    },
    className: "flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-xs shadow-md shadow-emerald-500/30 hover:scale-102 active:scale-98 transition-all cursor-pointer group",
    title: "Abre tu gestor de correo nativo (Outlook, etc.)"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "send",
    size: 14,
    className: "transition-transform group-hover:translate-x-0.5"
  }), /*#__PURE__*/React.createElement("span", null, "Enviar Notificaci\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "bg-black/40 p-1 rounded-xl border border-white/10 flex items-center gap-1 text-xs"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setEmailModalTab("preview");
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ".concat(emailModalTab === "preview" ? "bg-white text-slate-900 shadow-md scale-102" : "text-slate-300 hover:text-white")
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "eye",
    size: 13
  }), /*#__PURE__*/React.createElement("span", null, "Vista Dise\xF1ada")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setEmailModalTab("edit");
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ".concat(emailModalTab === "edit" ? "bg-white text-slate-900 shadow-md scale-102" : "text-slate-300 hover:text-white")
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "edit-3",
    size: 13
  }), /*#__PURE__*/React.createElement("span", null, "Modo Editor"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setSelectedEmailAlert(null);
    },
    className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors text-xs font-bold cursor-pointer ml-1",
    title: "Cerrar modal"
  }, "\u2715"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 border-b border-slate-200/80 px-6 py-3 space-y-2.5"
  }, function () {
    var g = selectedEmailAlert.group || {};
    var status = getGroupNotificationStatus(g, notifiedAlerts, notifiedInternalAlerts);
    if (!status.client && !status.internal) return null;
    return /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 flex-wrap text-[10px] pb-1"
    }, status.client && /*#__PURE__*/React.createElement("span", {
      className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100/90 text-emerald-800 font-bold border border-emerald-300 shadow-2xs"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "mail-check",
      size: 11,
      className: "text-emerald-600"
    }), /*#__PURE__*/React.createElement("span", null, "Cliente notificado el: ", /*#__PURE__*/React.createElement("strong", null, status.client.formatted))), status.internal && /*#__PURE__*/React.createElement("span", {
      className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-100/90 text-indigo-800 font-bold border border-indigo-300 shadow-2xs"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "bell-ring",
      size: 11,
      className: "text-indigo-600"
    }), /*#__PURE__*/React.createElement("span", null, "Alerta interna enviada el: ", /*#__PURE__*/React.createElement("strong", null, status.internal.formatted))));
  }(), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-xl"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      setSelectedEmailAlert(_objectSpread(_objectSpread({}, selectedEmailAlert), {}, {
        mode: "internal",
        emailTo: selectedEmailAlert.staffEmail || ADMIN_EMAIL,
        subject: selectedEmailAlert.internalSubject,
        body: selectedEmailAlert.internalBody
      }));
    },
    className: "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ".concat(selectedEmailAlert.mode === "internal" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:text-slate-900")
  }, "\uD83D\uDD12 Control Interno (Comercial/Admin)"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      setSelectedEmailAlert(_objectSpread(_objectSpread({}, selectedEmailAlert), {}, {
        mode: "client",
        emailTo: selectedEmailAlert.clientEmail || "",
        subject: selectedEmailAlert.clientSubject,
        body: selectedEmailAlert.clientBody
      }));
    },
    className: "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ".concat(selectedEmailAlert.mode === "client" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900")
  }, "\u2709\uFE0F Redactar al Cliente")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1 flex-wrap"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-black uppercase text-slate-400"
  }, "Para:"), [{
    label: "🏢 Admin",
    email: ADMIN_EMAIL
  }, {
    label: "👤 Sergio",
    email: "ssanchez@hotelguadiana.es"
  }, {
    label: "👤 Natalio",
    email: "comunicaciones@hotelguadiana.es"
  }].concat(_toConsumableArray(selectedEmailAlert.comercial && selectedEmailAlert.comercial !== "Sin asignar" ? [{
    label: "\uD83D\uDC64 ".concat(selectedEmailAlert.comercial),
    email: selectedEmailAlert.staffEmail
  }] : []), _toConsumableArray(selectedEmailAlert.clientEmail ? [{
    label: "🏢 Cliente",
    email: selectedEmailAlert.clientEmail
  }] : [])).map(function (chip, cIdx) {
    return /*#__PURE__*/React.createElement("button", {
      key: cIdx,
      type: "button",
      onClick: function onClick() {
        return setSelectedEmailAlert(_objectSpread(_objectSpread({}, selectedEmailAlert), {}, {
          emailTo: chip.email
        }));
      },
      className: "text-[9px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer ".concat(selectedEmailAlert.emailTo === chip.email ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100")
    }, chip.label);
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sm:col-span-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase text-slate-500 tracking-wider"
  }, "Destinatario (Para):"), !selectedEmailAlert.emailTo && /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-bold text-rose-600 animate-pulse"
  }, "\u26A0\uFE0F Email requerido")), /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("input", {
    type: "email",
    value: selectedEmailAlert.emailTo,
    onChange: function onChange(e) {
      return setSelectedEmailAlert(_objectSpread(_objectSpread({}, selectedEmailAlert), {}, {
        emailTo: e.target.value
      }));
    },
    placeholder: "ejemplo@hotelguadiana.es",
    className: "w-full pl-8 pr-3 py-1.5 bg-white border rounded-xl text-xs font-bold outline-none transition-all ".concat(!selectedEmailAlert.emailTo ? "border-rose-300 bg-rose-50/50 text-rose-900 focus:border-rose-500 focus:bg-white" : "border-slate-200 text-slate-800 focus:border-indigo-500")
  }), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "mail",
    size: 13,
    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "sm:col-span-7"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1"
  }, "Asunto del Correo:"), /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: selectedEmailAlert.subject,
    onChange: function onChange(e) {
      return setSelectedEmailAlert(_objectSpread(_objectSpread({}, selectedEmailAlert), {}, {
        subject: e.target.value
      }));
    },
    className: "w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition-all"
  }), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "file-text",
    size: 13,
    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
  }))))), emailModalTab === "preview" ? /*#__PURE__*/React.createElement("div", {
    className: "p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 custom-scrollbar bg-slate-100/70"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-lg border border-slate-200/90 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-5 sm:p-6 text-white relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, selectedEmailAlert.hotelLogo && /*#__PURE__*/React.createElement("img", {
    src: selectedEmailAlert.hotelLogo,
    alt: "Logo Hotel",
    className: "h-9 max-w-[120px] object-contain bg-white/95 px-2 py-1 rounded-xl shadow-xs"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-base sm:text-lg font-black uppercase tracking-wide text-white"
  }, selectedEmailAlert.hotelOfficial), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] font-bold text-slate-300 uppercase tracking-wider"
  }, "Departamento de Reservas y Grupos"))), /*#__PURE__*/React.createElement("div", {
    className: "text-right shrink-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "inline-block bg-white/10 backdrop-blur-xs border border-white/20 px-3 py-1 rounded-full text-xs font-mono font-bold text-white shadow-xs"
  }, "Ref #", selectedEmailAlert.resId), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-slate-400 mt-1 font-medium"
  }, new Date().toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 border-b border-slate-100 px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-black text-slate-800 text-sm"
  }, selectedEmailAlert.grupoName), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100"
  }, selectedEmailAlert.pax, " pax")), /*#__PURE__*/React.createElement("div", {
    className: "text-slate-500 font-semibold text-[11px]"
  }, "Estancia: ", /*#__PURE__*/React.createElement("strong", {
    className: "text-slate-700"
  }, selectedEmailAlert.entrada || "---"), " \u2794 ", /*#__PURE__*/React.createElement("strong", {
    className: "text-slate-700"
  }, selectedEmailAlert.salida || "---"))), /*#__PURE__*/React.createElement("div", {
    className: "p-6 space-y-5"
  }, (selectedEmailAlert.fin.total > 0 || selectedEmailAlert.fin.pending > 0) && /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-3 gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs text-center"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-black text-slate-400 uppercase tracking-wider block"
  }, "Total Presupuesto"), /*#__PURE__*/React.createElement("span", {
    className: "text-base font-black text-slate-800 block mt-0.5"
  }, fmt(selectedEmailAlert.fin.total)), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-medium text-slate-400 block mt-0.5"
  }, "Contratado")), /*#__PURE__*/React.createElement("div", {
    className: "bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200 shadow-2xs text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-center gap-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-black text-emerald-700 uppercase tracking-wider"
  }, "Abonado / Confirmado"), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "check-circle",
    size: 11,
    className: "text-emerald-600"
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-base font-black text-emerald-700 block mt-0.5"
  }, fmt(selectedEmailAlert.fin.paid)), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-medium text-emerald-600/80 block mt-0.5"
  }, "Cobros registrados")), /*#__PURE__*/React.createElement("div", {
    className: "bg-rose-50/80 p-3.5 rounded-2xl border border-rose-200 shadow-2xs text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-center gap-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-black text-rose-700 uppercase tracking-wider"
  }, "Pendiente de Cobro"), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "alert-triangle",
    size: 11,
    className: "text-rose-600"
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-base font-black text-rose-700 block mt-0.5"
  }, fmt(selectedEmailAlert.fin.pending)), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-bold text-rose-600/80 block mt-0.5"
  }, "Vencimiento pendiente"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-rose-50/70 border-l-4 border-rose-500 rounded-r-2xl p-3.5 flex items-start gap-3"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "alert-circle",
    size: 16,
    className: "text-rose-600 shrink-0 mt-0.5"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black text-rose-800 uppercase tracking-wider block"
  }, "Situaci\xF3n Requerida"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-rose-900 mt-0.5 leading-relaxed"
  }, selectedEmailAlert.alert.detail))), /*#__PURE__*/React.createElement("div", {
    className: "text-xs sm:text-[13px] text-slate-700 leading-relaxed space-y-2 whitespace-pre-line bg-slate-50/50 p-4 rounded-2xl border border-slate-100 font-normal"
  }, selectedEmailAlert.body), selectedEmailAlert.mode === "client" && selectedEmailAlert.includeBankDetails && selectedEmailAlert.hotelIban && /*#__PURE__*/React.createElement("div", {
    className: "bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-4 sm:p-5 text-white shadow-md border border-slate-700"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between gap-2 mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "credit-card",
    size: 16,
    className: "text-sky-400"
  }), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] font-black uppercase tracking-wider text-sky-300"
  }, "Datos Oficiales para Transferencia Bancaria")), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/10"
  }, selectedEmailAlert.hotelBank)), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-black/30 p-2.5 rounded-xl border border-white/10 flex items-center justify-between gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] font-bold text-slate-400 uppercase tracking-wider block"
  }, "C\xF3digo IBAN Oficial"), /*#__PURE__*/React.createElement("span", {
    className: "font-mono font-black text-sm sm:text-base text-sky-400 tracking-wider"
  }, selectedEmailAlert.hotelIban)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return handleCopyIban(selectedEmailAlert.hotelIban);
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 hover:text-white font-bold text-[10px] border border-sky-400/30 transition-all cursor-pointer shrink-0"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "copy",
    size: 12
  }), /*#__PURE__*/React.createElement("span", null, "Copiar IBAN"))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-slate-400 block text-[9px] uppercase font-bold"
  }, "Beneficiario"), /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-slate-200"
  }, selectedEmailAlert.hotelOfficial)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-slate-400 block text-[9px] uppercase font-bold"
  }, "Concepto Imprescindible"), /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-amber-300"
  }, "Reserva #", selectedEmailAlert.resId, " - ", selectedEmailAlert.grupoName))))), /*#__PURE__*/React.createElement("div", {
    className: "border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-500"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "font-bold text-slate-800"
  }, selectedEmailAlert.comercial), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-slate-400"
  }, "Departamento de Reservas y Grupos \u2022 ", selectedEmailAlert.hotelOfficial)), /*#__PURE__*/React.createElement("div", {
    className: "text-right text-[10px] text-slate-400 font-bold"
  }, "Nexus Groups Gold Edition"))))) : /*#__PURE__*/React.createElement("div", {
    className: "p-5 sm:p-6 overflow-y-auto flex-1 custom-scrollbar space-y-3 bg-white"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-xs font-black uppercase tracking-wider text-slate-700"
  }, "Editor del Cuerpo del Mensaje"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-400 mt-0.5"
  }, "Puedes personalizar o redactar libremente cualquier parte del correo antes de abrirlo o copiarlo.")), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100"
  }, "Formato Texto con Separadores")), /*#__PURE__*/React.createElement("textarea", {
    rows: 14,
    value: selectedEmailAlert.body,
    onChange: function onChange(e) {
      return setSelectedEmailAlert(_objectSpread(_objectSpread({}, selectedEmailAlert), {}, {
        body: e.target.value
      }));
    },
    className: "w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-[12px] leading-relaxed text-slate-800 font-medium font-mono outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none custom-scrollbar",
    placeholder: "Redacta el mensaje aqu\xED..."
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-3.5 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 w-full sm:w-auto flex-wrap"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return handleCopyRichEmail(selectedEmailAlert);
    },
    className: "flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 font-black text-xs transition-all shadow-2xs cursor-pointer",
    title: "Copia el correo con dise\xF1o para pegar en Outlook o Gmail"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "sparkles",
    size: 14,
    className: "text-indigo-600"
  }), /*#__PURE__*/React.createElement("span", null, "Copiar Formato Visual")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return handleCopyEmailText(selectedEmailAlert);
    },
    className: "flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors shadow-2xs cursor-pointer",
    title: "Copia el texto plano con separadores"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "copy",
    size: 14,
    className: "text-slate-500"
  }), /*#__PURE__*/React.createElement("span", null, "Copiar Texto"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 w-full sm:w-auto justify-end"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setSelectedEmailAlert(null);
    },
    className: "px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
  }, "Cerrar"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return handleExecuteOpenEmail(selectedEmailAlert);
    },
    className: "flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-md shadow-emerald-500/20 hover:scale-102 active:scale-98 transition-all cursor-pointer w-full sm:w-auto"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "send",
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, "Abrir en Gestor de Correo")))))), document.body), internalReportModal && ReactDOM.createPortal(/*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 pt-2 sm:pt-3 overflow-hidden animate-fade-in",
    onClick: function onClick() {
      return setInternalReportModal(null);
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-2xl w-[98vw] max-w-[1550px] h-[94vh] max-h-[94vh] flex flex-col overflow-hidden animate-slide-up",
    onClick: function onClick(e) {
      return e.stopPropagation();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shadow-inner shrink-0"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "mail",
    size: 20
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-sm font-black tracking-wide uppercase text-white"
  }, "Informe Interno de Control Operativo"), /*#__PURE__*/React.createElement("span", {
    className: "px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase tracking-wider"
  }, (reportData === null || reportData === void 0 ? void 0 : reportData.totalAlerts) || 0, " Alertas")), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-300 font-medium"
  }, reportData === null || reportData === void 0 ? void 0 : reportData.hotelLabel, " \u2022 Destinado a Comerciales y Administraci\xF3n"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleExecuteSendReport,
    className: "flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-xs shadow-md shadow-emerald-500/30 hover:scale-102 active:scale-98 transition-all cursor-pointer group",
    title: "Abre tu gestor de correo nativo (Outlook, etc.) con el informe"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "send",
    size: 14,
    className: "transition-transform group-hover:translate-x-0.5"
  }), /*#__PURE__*/React.createElement("span", null, "Enviar Alertas")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleCopyReportRichEmail,
    className: "flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-400/40 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 hover:text-white font-bold text-xs transition-all cursor-pointer",
    title: "Copia el informe con dise\xF1o y tablas de colores para pegar directamente en Outlook o Gmail"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "sparkles",
    size: 13,
    className: "text-amber-300"
  }), /*#__PURE__*/React.createElement("span", {
    className: "hidden sm:inline"
  }, "Copiar Formato")), /*#__PURE__*/React.createElement("div", {
    className: "bg-black/40 p-1 rounded-xl border border-white/10 flex items-center gap-1 text-xs"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setInternalReportTab("preview");
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ".concat(internalReportTab === "preview" ? "bg-white text-slate-900 shadow-md scale-102" : "text-slate-300 hover:text-white")
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "eye",
    size: 13
  }), /*#__PURE__*/React.createElement("span", null, "Vista Dise\xF1ada")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      if (internalReportModal.customBody === null && reportData) {
        setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
          customBody: internalReportText
        }));
      }
      setInternalReportTab("edit");
    },
    className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-black transition-all cursor-pointer ".concat(internalReportTab === "edit" ? "bg-white text-slate-900 shadow-md scale-102" : "text-slate-300 hover:text-white")
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "edit-3",
    size: 13
  }), /*#__PURE__*/React.createElement("span", null, "Modo Editor"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setInternalReportModal(null);
    },
    className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors text-xs font-bold cursor-pointer ml-1",
    title: "Cerrar modal"
  }, "\u2715"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-slate-50 border-b border-slate-200/80 px-6 py-3 space-y-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 flex-wrap"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase text-slate-400 tracking-wider mr-1"
  }, "Destinatarios R\xE1pidos:"), function () {
    // Selección múltiple: cada persona se marca/desmarca; "Todo el Equipo" marca o vacía a todos
    var splitEmails = function splitEmails(v) {
      return String(v || "").split(/[,;]/).map(function (e) {
        return e.trim().toLowerCase();
      }).filter(Boolean);
    };
    var current = splitEmails(internalReportModal.emailTo);
    var isSelected = function isSelected(p) {
      var target = splitEmails(p.email);
      return target.length > 0 && target.every(function (e) {
        return current.includes(e);
      });
    };
    var togglePreset = function togglePreset(p) {
      var target = splitEmails(p.email);
      var isTeam = target.length > 1;
      var next;
      if (isSelected(p)) {
        next = isTeam ? [] : current.filter(function (e) {
          return !target.includes(e);
        });
      } else {
        next = Array.from(new Set([].concat(_toConsumableArray(current), _toConsumableArray(target))));
      }
      setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
        emailTo: next.join(", ")
      }));
    };
    return STAFF_PRESETS.map(function (p, idx) {
      return /*#__PURE__*/React.createElement("button", {
        key: idx,
        type: "button",
        onClick: function onClick() {
          return togglePreset(p);
        },
        className: "text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ".concat(isSelected(p) ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"),
        title: p.desc
      }, isSelected(p) ? "✓ " : "", p.label);
    });
  }()), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sm:col-span-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: internalReportModal.emailTo,
    onChange: function onChange(e) {
      return setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
        emailTo: e.target.value
      }));
    },
    placeholder: ADMIN_EMAIL,
    className: "w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition-all"
  }), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "mail",
    size: 13,
    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "sm:col-span-7"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: internalReportModal.subject,
    onChange: function onChange(e) {
      return setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
        subject: e.target.value
      }));
    },
    className: "w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition-all"
  }), /*#__PURE__*/React.createElement(LucideIcon, {
    name: "file-text",
    size: 13,
    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 flex-wrap"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase text-slate-400 tracking-wider mr-1"
  }, "Secciones a Incluir:"), [{
    key: "financial",
    label: "💳 Financieras",
    count: columnsData.reportAlerts.financial.length,
    color: "text-rose-700 bg-rose-50 border-rose-200"
  }, {
    key: "release",
    label: "⏰ Confirmaciones",
    count: columnsData.reportAlerts.release.length,
    color: "text-amber-700 bg-amber-50 border-amber-200"
  }, {
    key: "logistics",
    label: "📄 Datos Faltantes",
    count: columnsData.reportAlerts.logistics.length,
    color: "text-orange-700 bg-orange-50 border-orange-200"
  }, {
    key: "crm",
    label: "📞 CRM",
    count: columnsData.reportAlerts.crm.length,
    color: "text-indigo-700 bg-indigo-50 border-indigo-200"
  }, {
    key: "tentative",
    label: "⏱️ Tentativas",
    count: columnsData.reportAlerts.tentative.length,
    color: "text-violet-700 bg-violet-50 border-violet-200"
  }].map(function (sec) {
    var isChecked = internalReportModal.sections[sec.key];
    return /*#__PURE__*/React.createElement("button", {
      key: sec.key,
      type: "button",
      onClick: function onClick() {
        return setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
          customBody: null,
          sections: _objectSpread(_objectSpread({}, internalReportModal.sections), {}, _defineProperty({}, sec.key, !isChecked))
        }));
      },
      className: "flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ".concat(isChecked ? "".concat(sec.color, " font-black shadow-2xs") : "bg-slate-100 text-slate-400 border-slate-200 opacity-60 hover:opacity-100")
    }, /*#__PURE__*/React.createElement("span", null, isChecked ? "☑" : "☐"), /*#__PURE__*/React.createElement("span", null, sec.label), /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] px-1 py-0.2 rounded-full bg-white/70"
    }, sec.count));
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 ml-auto"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-black uppercase text-slate-400 tracking-wider"
  }, "Comercial:"), /*#__PURE__*/React.createElement("select", {
    value: internalReportModal.filterComercial,
    onChange: function onChange(e) {
      return setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
        filterComercial: e.target.value,
        customBody: null
      }));
    },
    className: "text-[11px] font-bold bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
  }, /*#__PURE__*/React.createElement("option", {
    value: "todos"
  }, "Todos los Comerciales"), availableCommercials.map(function (com, cIdx) {
    return /*#__PURE__*/React.createElement("option", {
      key: cIdx,
      value: com
    }, com);
  }))))), internalReportTab === "preview" ? /*#__PURE__*/React.createElement("div", {
    className: "p-4 sm:p-6 overflow-y-auto flex-1 custom-scrollbar bg-slate-100/70"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-full mx-auto shadow-md rounded-2xl overflow-hidden bg-white",
    dangerouslySetInnerHTML: {
      __html: internalReportHtml
    }
  })) : /*#__PURE__*/React.createElement("div", {
    className: "p-5 sm:p-6 overflow-y-auto flex-1 custom-scrollbar space-y-3 bg-white"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-xs font-black uppercase tracking-wider text-slate-700"
  }, "Editor del Informe de Control Interno"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-400 mt-0.5"
  }, "Edita libremente el texto del informe antes de copiarlo o abrirlo en tu gestor de correo.")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
        customBody: internalReportText
      }));
    },
    className: "text-[10px] font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
  }, "Restablecer Texto Original")), /*#__PURE__*/React.createElement("textarea", {
    rows: 16,
    value: internalReportModal.customBody !== null ? internalReportModal.customBody : internalReportText || "",
    onChange: function onChange(e) {
      return setInternalReportModal(_objectSpread(_objectSpread({}, internalReportModal), {}, {
        customBody: e.target.value
      }));
    },
    className: "w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-[12px] leading-relaxed text-slate-800 font-medium font-mono outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none custom-scrollbar",
    placeholder: "Generando informe..."
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 w-full sm:w-auto flex-wrap"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleCopyReportRichEmail,
    className: "flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 font-black text-xs transition-all shadow-2xs cursor-pointer",
    title: "Copia el informe con dise\xF1o y tablas de colores para pegar directamente en Outlook o Gmail"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "sparkles",
    size: 14,
    className: "text-indigo-600"
  }), /*#__PURE__*/React.createElement("span", null, "Copiar Formato Visual")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleCopyReportText,
    className: "flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors shadow-2xs cursor-pointer",
    title: "Copia el texto estructurado del informe"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "copy",
    size: 14,
    className: "text-slate-500"
  }), /*#__PURE__*/React.createElement("span", null, "Copiar Texto"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 w-full sm:w-auto justify-end"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function onClick() {
      return setInternalReportModal(null);
    },
    className: "px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
  }, "Cerrar"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleExecuteSendReport,
    className: "flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-md shadow-emerald-500/20 hover:scale-102 active:scale-98 transition-all cursor-pointer w-full sm:w-auto",
    title: "Abre tu gestor de correo nativo (Outlook, Thunderbird, etc.) con el informe"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "send",
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, "Abrir en Gestor de Correo")))))), document.body), /*#__PURE__*/React.createElement("footer", {
    className: "text-center py-12"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[9px] font-black text-slate-300 uppercase tracking-[0.5em]"
  }, "Nexus Gold Edition V2.5.203 \u2022 System Normal \u2022 Refreshed at", " ", new Date().toLocaleTimeString())));
};
var GroupsManager = function GroupsManager(_ref8) {
  var data = _ref8.data,
    onUpdateStatus = _ref8.onUpdateStatus,
    onDeleteGroup = _ref8.onDeleteGroup;
  var _React$useState25 = React.useState(""),
    _React$useState26 = _slicedToArray(_React$useState25, 2),
    searchTerm = _React$useState26[0],
    setSearchTerm = _React$useState26[1];
  var filteredData = data.filter(function (group) {
    var res = String(group["Reserva"] || "").toUpperCase();
    var uid = String(group.uid || group.id || "").toUpperCase();
    var inSt = String(group["Com_Estado_Interno"] || "").toUpperCase();
    var ext = String(group["Estado"] || "").toUpperCase();
    var seg = String(group["Segment."] || "").toUpperCase();
    var isBudget = group.isBudget === true || res.startsWith("PRES-") || uid.startsWith("PRES-") || ext.includes("PRESUP") || inSt.includes("PRESUP") || seg.includes("PRESUP");
    if (isBudget && (inSt.includes("CADUC") || inSt.includes("DESESTIM") || inSt.includes("CANCEL") || inSt.includes("ANUL") || inSt.includes("BAJA") || ext.includes("CADUC") || ext.includes("DESESTIM") || ext.includes("CANCEL") || ext.includes("ANUL") || ext.includes("BAJA"))) {
      return false;
    }
    var term = searchTerm.toLowerCase();
    var name = (group["Nombre del Grupo"] || "").toLowerCase();
    var agency = (group["Empresa/Agencia"] || "").toLowerCase();
    var reserva = (group["Reserva"] || "").toString().toLowerCase();
    return name.includes(term) || agency.includes(term) || reserva.includes(term);
  });
  var getStatusProps = function getStatusProps(status) {
    var s = (status || "").toUpperCase();
    if (s.includes("ANUL") || s.includes("CANC") || s.includes("BAJA") || s.includes("DESESTIMADO") || s.includes("CADUC")) return {
      label: s.includes("CADUC") ? "Caducado" : s.includes("CANC") ? "Cancelado" : "Desestimado",
      text: "text-rose-500 bg-rose-50",
      border: "border-rose-100"
    };
    if (s.includes("CONFIRM") || s.includes("GARANT") || s.includes("RESERVA")) return {
      label: "Confirmado",
      text: "text-emerald-500 bg-emerald-50",
      border: "border-emerald-100"
    };
    if (s.includes("BLOQ") || s.includes("OPCI") || s.includes("TENTATI")) return {
      label: "Tentativa",
      text: "text-blue-500 bg-blue-50",
      border: "border-blue-100"
    };
    if (s.includes("PROSPEC") || s.includes("PENDIE")) return {
      label: "Prospect",
      text: "text-amber-500 bg-amber-50",
      border: "border-amber-100"
    };
    if (s.includes("SEGUIMIENTO")) return {
      label: "Seguimiento",
      text: "text-indigo-500 bg-indigo-50",
      border: "border-indigo-100"
    };
    if (s.includes("ENVIADO")) return {
      label: "Enviado",
      text: "text-blue-500 bg-blue-50",
      border: "border-blue-100"
    };
    if (s.includes("PRESUPUESTO")) return {
      label: "Presupuesto",
      text: "text-purple-500 bg-purple-50",
      border: "border-purple-100"
    };
    return {
      label: status,
      text: "text-slate-500 bg-slate-50",
      border: "border-slate-100"
    };
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "animate-fade-in space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100 gap-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-bold text-slate-800"
  }, "Directorio de Grupos"), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-500 text-sm italic"
  }, "Accede a las herramientas de an\xE1lisis y facturaci\xF3n.")), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3 w-full md:w-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative w-full md:w-64"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "search",
    className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
  }), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "Buscar por nombre, agencia o reserva...",
    className: "w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-[#2d5a43] transition-colors",
    value: searchTerm,
    onChange: function onChange(e) {
      return setSearchTerm(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return window.location.href = "Gestion-de-Grupos.html";
    },
    className: "bg-[#2d5a43] text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-[#1e3a2c] transition-all text-sm shrink-0"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "table",
    className: "w-4 h-4"
  }), "Gestor"))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
  }, filteredData.map(function (group, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between group hover:border-[#2d5a43]/30 transition-all relative overflow-hidden h-full"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-2 right-2 flex gap-1 z-10"
    }, /*#__PURE__*/React.createElement("select", {
      className: "px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border-none outline-none cursor-pointer shadow-sm ".concat(getStatusProps(group["Estado"] || group["Com_Estado_Interno"]).text),
      value: group["Estado"] || group["Com_Estado_Interno"] || "",
      onChange: function onChange(e) {
        return onUpdateStatus(group.id || group.Reserva, e.target.value);
      }
    }, /*#__PURE__*/React.createElement("option", {
      value: "PRESUPUESTO"
    }, "Presupuesto"), /*#__PURE__*/React.createElement("option", {
      value: "ENVIADO"
    }, "Enviado"), /*#__PURE__*/React.createElement("option", {
      value: "SEGUIMIENTO"
    }, "Seguimiento"), /*#__PURE__*/React.createElement("option", {
      value: "CONFIRMADO"
    }, "Confirmado"), /*#__PURE__*/React.createElement("option", {
      value: "CANCELADO"
    }, "Cancelado"), /*#__PURE__*/React.createElement("option", {
      value: "DESESTIMADO"
    }, "Desestimado")), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return onDeleteGroup(group.id || group.Reserva);
      },
      className: "w-6 h-6 flex items-center justify-center bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm",
      title: "Desestimar Grupo"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "trash-2",
      size: 12
    }))), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 mt-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex justify-between items-start mb-2"
    }, /*#__PURE__*/React.createElement("img", {
      src: (group["Hotel_Asignado"] || "").includes("Cumb") ? "Logos/Cumbria Spa&Hotel.jpg" : "Logos/Sercotel Guadiana.jpg",
      alt: "Logo",
      className: "h-6 object-contain"
    })), /*#__PURE__*/React.createElement("div", {
      className: "mb-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[9px] font-bold text-slate-400 uppercase block mb-0.5"
    }, formatDate(group["Entrada"])), /*#__PURE__*/React.createElement("h4", {
      className: "font-bold text-slate-800 mb-1 cursor-pointer hover:text-[#2d5a43] transition-colors text-xs leading-tight line-clamp-2",
      onClick: function onClick() {
        var resId = group["Reserva"];
        try {
          localStorage.setItem("nexus_return_reserva", resId);
        } catch (_) {}
        window.location.href = "Gestion-de-Grupos.html?reserva=".concat(encodeURIComponent(resId), "&returnTo=").concat(encodeURIComponent(window.location.href));
      },
      title: group["Nombre del Grupo"]
    }, group["Nombre del Grupo"]), /*#__PURE__*/React.createElement("p", {
      className: "text-[9px] text-slate-400"
    }, group["Empresa/Agencia"])), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 gap-2 mb-2 bg-slate-50 p-2 rounded-xl"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-center"
    }, /*#__PURE__*/React.createElement("p", {
      className: "text-[7px] font-bold text-slate-400 uppercase tracking-tighter"
    }, "Revenue (PMS)"), /*#__PURE__*/React.createElement("p", {
      className: "font-bold text-slate-700 text-xs"
    }, fmt(safeParseAmount(group["Importe(*)"] || 0)))), group.Com_ProformaTotal && /*#__PURE__*/React.createElement("div", {
      className: "text-center border-l border-slate-200"
    }, /*#__PURE__*/React.createElement("p", {
      className: "text-[7px] font-bold text-emerald-500 uppercase tracking-tighter"
    }, "Proforma"), /*#__PURE__*/React.createElement("p", {
      className: "font-bold text-emerald-700 text-xs"
    }, fmt(safeParseAmount(group.Com_ProformaTotal)))), /*#__PURE__*/React.createElement("div", {
      className: "text-center border-l border-slate-200"
    }, /*#__PURE__*/React.createElement("p", {
      className: "text-[7px] font-bold text-slate-400 uppercase tracking-tighter"
    }, "Pax"), /*#__PURE__*/React.createElement("p", {
      className: "font-bold text-slate-700 text-xs"
    }, group["Pax."] || 0))), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-1 mb-2"
    }, group["Com_Estado_Interno"] && /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1 text-[8px] px-1.5 py-0.5 rounded border max-w-full ".concat(getStatusProps(group["Com_Estado_Interno"]).text, " ").concat(getStatusProps(group["Com_Estado_Interno"]).text.replace("bg-", "border-").replace("text-", "border-"))
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "briefcase",
      className: "w-2.5 h-2.5 shrink-0"
    }), /*#__PURE__*/React.createElement("span", {
      className: "font-bold"
    }, group["Com_Estado_Interno"])), group["Com_Vencimiento_Rel"] && /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-1 text-[8px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded border border-purple-100 max-w-full"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "clock",
      className: "w-2.5 h-2.5 shrink-0"
    }), /*#__PURE__*/React.createElement("span", null, "Rel:", " ", /*#__PURE__*/React.createElement("span", {
      className: "font-bold"
    }, formatDate(group["Com_Vencimiento_Rel"]))))), group["Com_Notas"] && /*#__PURE__*/React.createElement("div", {
      className: "mb-2 text-[8px] bg-yellow-50 text-yellow-800 p-1.5 rounded-lg border border-yellow-100 flex items-start gap-1 leading-tight"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "alert-circle",
      className: "w-3 h-3 shrink-0 text-yellow-600"
    }), /*#__PURE__*/React.createElement("span", {
      className: "line-clamp-2",
      title: group["Com_Notas"]
    }, group["Com_Notas"]))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 pt-2 border-t border-slate-50 mt-auto"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        window.NexusSelectedGroupStorage.setItem("selectedGroup", JSON.stringify(group));
        window.location.href = "Fac Prof.html";
      },
      className: "flex-1 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg font-bold text-[9px] hover:bg-slate-50 transition-all flex items-center justify-center gap-1"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "file-text",
      className: "w-3 h-3"
    }), "Proforma"), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return window.location.href = "Gestion-de-Grupos.html";
      },
      className: "p-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all flex items-center justify-center"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "pencil",
      className: "w-3 h-3"
    }))));
  }), filteredData.length === 0 && /*#__PURE__*/React.createElement("p", {
    className: "col-span-full text-center py-20 text-slate-400"
  }, "No se encontraron grupos coincidiendo con tu b\xFAsqueda.")));
};
var BudgetManager = function BudgetManager(_ref9) {
  var data = _ref9.data,
    onUpdateStatus = _ref9.onUpdateStatus,
    onDeleteGroup = _ref9.onDeleteGroup;
  var _React$useState27 = React.useState(""),
    _React$useState28 = _slicedToArray(_React$useState27, 2),
    searchTerm = _React$useState28[0],
    setSearchTerm = _React$useState28[1];
  var _React$useState29 = React.useState("TODOS"),
    _React$useState30 = _slicedToArray(_React$useState29, 2),
    statusFilter = _React$useState30[0],
    setStatusFilter = _React$useState30[1];
  var budgetData = data.filter(function (g) {
    var isBudget = String(g.Reserva || "").startsWith("PRES-") || (g.Estado || "").toUpperCase().includes("PRESUPUESTO") || (g.Com_Estado_Interno || "").toUpperCase().includes("PRESUPUESTO") || (g.Com_Estado_Interno || "").toUpperCase().includes("ENVIADO") || (g.Com_Estado_Interno || "").toUpperCase().includes("SEGUIMIENTO");
    if (!isBudget) return false;
    var term = searchTerm.toLowerCase();
    var name = (g["Nombre del Grupo"] || "").toLowerCase();
    var agency = (g["Empresa/Agencia"] || "").toLowerCase();
    var reserva = (g["Reserva"] || "").toString().toLowerCase();
    var matchesSearch = name.includes(term) || agency.includes(term) || reserva.includes(term);
    var matchesStatus = statusFilter === "TODOS" || (g.Com_Estado_Interno || g.Estado || "").toUpperCase().includes(statusFilter);
    return matchesSearch && matchesStatus;
  });
  var getBudgetStatusProps = function getBudgetStatusProps(statusRaw) {
    var s = (statusRaw || "").toString().toUpperCase();
    if (s.includes("CONFIRM")) return {
      color: "bg-emerald-500",
      text: "bg-emerald-50 text-emerald-600",
      icon: "check-circle",
      label: "CONFIRMADO"
    };
    if (s.includes("DESESTIMADO") || s.includes("CANCEL") || s.includes("ANUL")) return {
      color: "bg-slate-400",
      text: "bg-slate-50 text-slate-500",
      icon: "x-circle",
      label: "DESESTIMADO"
    };
    if (s.includes("SEGUIMIENTO")) return {
      color: "bg-indigo-500",
      text: "bg-indigo-50 text-indigo-600",
      icon: "phone-forwarded",
      label: "SEGUIMIENTO"
    };
    if (s.includes("ENVIADO")) return {
      color: "bg-blue-500",
      text: "bg-blue-50 text-blue-600",
      icon: "mail",
      label: "ENVIADO"
    };
    return {
      color: "bg-amber-500",
      text: "bg-amber-50 text-amber-600",
      icon: "clock",
      label: "PENDIENTE"
    };
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "animate-fade-in space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl font-black text-slate-800 tracking-tight"
  }, "Seguimiento de Presupuestos"), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-400 text-xs font-bold uppercase tracking-widest mt-1"
  }, "Control comercial y conversi\xF3n de leads")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-3 w-full md:w-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1 md:w-64"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "search",
    className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
  }), /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "Buscar presupuesto...",
    className: "w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-indigo-500 transition-all font-medium",
    value: searchTerm,
    onChange: function onChange(e) {
      return setSearchTerm(e.target.value);
    }
  })), /*#__PURE__*/React.createElement("select", {
    value: statusFilter,
    onChange: function onChange(e) {
      return setStatusFilter(e.target.value);
    },
    className: "px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest outline-none focus:border-indigo-500 text-slate-600"
  }, /*#__PURE__*/React.createElement("option", {
    value: "TODOS"
  }, "Todos los Estados"), /*#__PURE__*/React.createElement("option", {
    value: "PENDIENTE"
  }, "Pendientes"), /*#__PURE__*/React.createElement("option", {
    value: "ENVIADO"
  }, "Enviados"), /*#__PURE__*/React.createElement("option", {
    value: "SEGUIMIENTO"
  }, "En Seguimiento"), /*#__PURE__*/React.createElement("option", {
    value: "CONFIRMADO"
  }, "Confirmados"), /*#__PURE__*/React.createElement("option", {
    value: "DESESTIMADO"
  }, "Desestimados")), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return window.location.href = "AltaEmail.html";
    },
    className: "bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-indigo-700 transition-all text-xs uppercase tracking-widest shadow-lg shadow-indigo-100"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "plus",
    className: "w-4 h-4"
  }), "Nuevo"))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
  }, budgetData.map(function (budget, i) {
    var st = getBudgetStatusProps(budget.Com_Estado_Interno || budget.Estado);
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "bg-white p-5 rounded-3xl shadow-sm border border-slate-100 hover:border-indigo-200 transition-all flex flex-col group relative overflow-hidden h-fit"
    }, /*#__PURE__*/React.createElement("div", {
      className: "absolute top-2 right-2 flex gap-1 z-10"
    }, /*#__PURE__*/React.createElement("select", {
      className: "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border-none outline-none cursor-pointer shadow-sm ".concat(getStatusProps(budget.Com_Estado_Interno || budget.Estado).text),
      value: budget.Com_Estado_Interno || budget.Estado || "",
      onChange: function onChange(e) {
        return onUpdateStatus(budget.id || budget.Reserva, e.target.value);
      }
    }, /*#__PURE__*/React.createElement("option", {
      value: "PRESUPUESTO"
    }, "Presupuesto"), /*#__PURE__*/React.createElement("option", {
      value: "ENVIADO"
    }, "Enviado"), /*#__PURE__*/React.createElement("option", {
      value: "SEGUIMIENTO"
    }, "Seguimiento"), /*#__PURE__*/React.createElement("option", {
      value: "CONFIRMADO"
    }, "Confirmado"), /*#__PURE__*/React.createElement("option", {
      value: "CANCELADO"
    }, "Cancelado"), /*#__PURE__*/React.createElement("option", {
      value: "DESESTIMADO"
    }, "Desestimado")), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        return onDeleteGroup(budget.id || budget.Reserva);
      },
      className: "w-8 h-8 flex items-center justify-center bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all shadow-sm",
      title: "Desestimar Presupuesto"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "trash-2",
      size: 14
    }))), /*#__PURE__*/React.createElement("div", {
      className: "flex items-start gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ".concat(st.text, " border border-current opacity-20")
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: st.icon,
      size: 20
    })), /*#__PURE__*/React.createElement("div", {
      className: "flex-1 min-w-0"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5"
    }, "ID: ", budget.Reserva), /*#__PURE__*/React.createElement("h4", {
      className: "text-xs font-black text-slate-800 uppercase leading-tight line-clamp-2"
    }, budget["Nombre del Grupo"]))), /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 gap-4 mb-6"
    }, /*#__PURE__*/React.createElement("div", {
      className: "grid grid-cols-2 gap-4 mb-4 bg-slate-50 p-3 rounded-2xl"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-center"
    }, /*#__PURE__*/React.createElement("p", {
      className: "text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1"
    }, "Importe Est."), /*#__PURE__*/React.createElement("p", {
      className: "text-sm font-black text-indigo-700"
    }, fmt(safeParseAmount(budget["Importe(*)"] || budget.Com_ProformaTotal || 0)))), /*#__PURE__*/React.createElement("div", {
      className: "text-center border-l border-slate-200"
    }, /*#__PURE__*/React.createElement("p", {
      className: "text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1"
    }, "Personas"), /*#__PURE__*/React.createElement("p", {
      className: "text-sm font-black text-slate-700"
    }, budget["Pax."] || 0)))), /*#__PURE__*/React.createElement("div", {
      className: "space-y-3 mb-6 flex-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3 text-slate-500"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "building-2",
      size: 14,
      className: "shrink-0"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] font-bold uppercase"
    }, budget["Empresa/Agencia"] || "Contacto Directo")), /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3 text-slate-500"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "users",
      size: 14,
      className: "shrink-0"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] font-bold uppercase"
    }, budget["Pax."], " Pax \u2022 ", budget["Régimen"])), budget.Com_Email_Contacto && /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3 text-slate-400"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "mail",
      size: 14,
      className: "shrink-0"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] font-bold lowercase italic"
    }, budget.Com_Email_Contacto))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 pt-4 border-t border-slate-50"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        window.location.href = "Gestion-de-Grupos.html?reserva=" + encodeURIComponent(budget.Reserva) + "&returnTo=" + encodeURIComponent(window.location.href);
      },
      className: "px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center shadow-lg shadow-emerald-100",
      title: "Abrir en Panel de Gesti\xF3n"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "external-link",
      size: 14
    })), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        try {
          window.NexusSelectedGroupStorage.setItem("selectedGroup", JSON.stringify(budget));
          console.log("Guardado en localStorage p/ edición:", budget.Reserva);
        } catch (e) {
          console.warn("LocalStorage bloqueado:", e);
        }
        window.location.href = "AltaEmail.html?edit=" + encodeURIComponent(budget.Reserva);
      },
      className: "flex-1 py-2.5 bg-slate-50 border border-slate-100 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-2"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "edit-3",
      size: 14
    }), "Editar"), /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        window.NexusSelectedGroupStorage.setItem("selectedGroup", JSON.stringify(budget));
        window.location.href = "Fac Prof.html";
      },
      className: "px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center shadow-lg shadow-indigo-100",
      title: "Ver Proforma"
    }, /*#__PURE__*/React.createElement(LucideIcon, {
      name: "file-text",
      size: 14
    }))));
  }), budgetData.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "col-span-full py-32 text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center gap-4 opacity-20"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "clipboard-x",
    size: 64
  }), /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-black uppercase tracking-[0.3em]"
  }, "No hay presupuestos en esta secci\xF3n")))));
};
var App = function App() {
  var VALID_TABS = ["dashboard", "groups", "budgets", "invoices", "settings"];
  var _useState = useState(function () {
      try {
        if (window.location.hash === "#inicio") return "dashboard";
        var stored = sessionStorage.getItem("nexus_admin_active_tab");
        if (stored && VALID_TABS.includes(stored)) return stored;
        return "dashboard";
      } catch (_) {
        return "dashboard";
      }
    }),
    _useState2 = _slicedToArray(_useState, 2),
    activeTab = _useState2[0],
    setActiveTab = _useState2[1];
  useEffect(function () {
    if (!VALID_TABS.includes(activeTab)) {
      setActiveTab("dashboard");
      return;
    }
    try {
      sessionStorage.setItem("nexus_admin_active_tab", activeTab);
    } catch (_) {}
  }, [activeTab]);
  var _useState3 = useState([]),
    _useState4 = _slicedToArray(_useState3, 2),
    data = _useState4[0],
    setData = _useState4[1];
  var _useState5 = useState([]),
    _useState6 = _slicedToArray(_useState5, 2),
    arrivals = _useState6[0],
    setArrivals = _useState6[1];
  var _useState7 = useState(30),
    _useState8 = _slicedToArray(_useState7, 2),
    timeRange = _useState8[0],
    setTimeRange = _useState8[1];
  var _useState9 = useState({
      revenue: "0€",
      groups: 0,
      pending: 0,
      pax: 0
    }),
    _useState0 = _slicedToArray(_useState9, 2),
    stats = _useState0[0],
    setStats = _useState0[1];
  var _useState1 = useState(null),
    _useState10 = _slicedToArray(_useState1, 2),
    successToast = _useState10[0],
    setSuccessToast = _useState10[1];
  var handleUpdateStatus = /*#__PURE__*/function () {
    var _ref0 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(groupId, newStatus) {
      var docId, _t6;
      return _regenerator().w(function (_context5) {
        while (1) switch (_context5.p = _context5.n) {
          case 0:
            _context5.p = 0;
            docId = String(groupId || "").trim().replace(/\.0$/, "").replace(/[\/\\]/g, "-");
            _context5.n = 1;
            return db.collection("groups").doc(docId).set({
              Estado: newStatus,
              updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, {
              merge: true
            });
          case 1:
            setSuccessToast("Estado actualizado a ".concat(newStatus));
            setTimeout(function () {
              return setSuccessToast(null);
            }, 3000);
            _context5.n = 3;
            break;
          case 2:
            _context5.p = 2;
            _t6 = _context5.v;
            console.error("Error updating status:", _t6);
          case 3:
            return _context5.a(2);
        }
      }, _callee4, null, [[0, 2]]);
    }));
    return function handleUpdateStatus(_x3, _x4) {
      return _ref0.apply(this, arguments);
    };
  }();
  var handleDeleteGroup = /*#__PURE__*/function () {
    var _ref1 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5(groupId) {
      var docId, _t7;
      return _regenerator().w(function (_context6) {
        while (1) switch (_context6.p = _context6.n) {
          case 0:
            if (!window.confirm("¿Estás seguro de que deseas desestimar este grupo?")) {
              _context6.n = 4;
              break;
            }
            _context6.p = 1;
            docId = String(groupId || "").trim().replace(/\.0$/, "").replace(/[\/\\]/g, "-");
            _context6.n = 2;
            return db.collection("groups").doc(docId).set({
              Estado: "DESESTIMADO",
              updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, {
              merge: true
            });
          case 2:
            setSuccessToast("Grupo desestimado correctamente");
            setTimeout(function () {
              return setSuccessToast(null);
            }, 3000);
            _context6.n = 4;
            break;
          case 3:
            _context6.p = 3;
            _t7 = _context6.v;
            console.error("Error deleting group:", _t7);
          case 4:
            return _context6.a(2);
        }
      }, _callee5, null, [[1, 3]]);
    }));
    return function handleDeleteGroup(_x5) {
      return _ref1.apply(this, arguments);
    };
  }();

  // Detectar redireccion desde AltaEmail con petición enviada
  useEffect(function () {
    setTimeout(function () {
      return setSuccessToast(null);
    }, 5000);
  }, []);
  var getStatusProps = function getStatusProps(statusRaw) {
    var s = (statusRaw || "").toString().toUpperCase();
    if (s.includes("CONFIRM") || s.includes("GARANT") || s.includes("RESERVA")) return {
      color: "bg-emerald-500",
      text: "bg-emerald-50 text-emerald-600",
      label: s || "CONFIRMADO"
    };
    if (s.includes("BLOQ") || s.includes("OPCI") || s.includes("TIEMPO") || s.includes("TENTATI")) return {
      color: "bg-indigo-500",
      text: "bg-indigo-50 text-indigo-600",
      label: s || "BLOQUEADO"
    };
    if (s.includes("ENVIAD") || s.includes("COTIZ") || s.includes("OFERT")) return {
      color: "bg-blue-400",
      text: "bg-blue-50 text-blue-600",
      label: s || "ENVIADO"
    };
    if (s.includes("ANUL") || s.includes("CANC") || s.includes("BAJA") || s.includes("DESESTIMADO")) return {
      color: "bg-red-400 opacity-60",
      text: "bg-red-50 text-red-500",
      label: s || "CANCELADO"
    };
    if (s.includes("SEGUIMIENTO")) return {
      color: "bg-indigo-500",
      text: "bg-indigo-50 text-indigo-600",
      label: s || "SEGUIMIENTO"
    };
    if (s.includes("PROSPEC") || s.includes("PENDIE") || s.includes("PRESUPUESTO")) return {
      color: "bg-amber-500",
      text: "bg-amber-50 text-amber-600",
      label: s || "PROSPECTO"
    };
    return {
      color: "bg-slate-400",
      text: "bg-slate-50 text-slate-500",
      label: s || "ACTIVO"
    };
  };

  // Generar Alertas Dinámicas
  var alerts = useMemo(function () {
    var list = [];
    var now = new Date();
    var sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(now.getDate() + 7);
    var fortyEightHours = 48 * 60 * 60 * 1000;

    // 1. Alerta de Vencimiento de Proformas (basado en Com_Vencimiento_Rel)
    data.forEach(function (g) {
      var groupName = g["Nombre del Grupo"] || g["Reserva"] || "Grupo";
      var arrival = g["Entrada"] ? g["Entrada"] instanceof Date ? g["Entrada"] : new Date(g["Entrada"]) : null;
      var status = ((g["Status"] || "") + " " + (g["Estado"] || "") + " " + (g["Com_Estado_Interno"] || "")).toUpperCase();
      var isCancelled = ["CANCEL", "ANUL", "BAJA", "DESESTIMADO", "GASTOS"].some(function (s) {
        return status.includes(s);
      });
      var departureStr = g["Salida"] || g["Entrada"] || "";
      var todayStr = new Date().toISOString().split("T")[0];
      var isPast = departureStr && departureStr < todayStr;
      if (isCancelled || isPast) return;
      var isCredito = _isCreditoGroup(g);
      var isConfirmed = ["CONFIRM", "OK", "GARANT", "RESERVA", "GRUPO"].some(function (s) {
        return status.includes(s);
      });
      var fin = getGroupFinancialInfo(g);
      var totalAmt = fin.total;
      var paidAmt = fin.paid;
      var pendingAmt = fin.pending;
      var needsReleaseCheck = !isConfirmed && !isCredito && pendingAmt > 0.1;

      // Alert 1: Release Urgente (< 7 días)
      if (needsReleaseCheck) {
        var dRel = null;
        if (g["Com_Vencimiento_Rel"]) {
          var val = g["Com_Vencimiento_Rel"];
          var num = parseFloat(val);
          if (!isNaN(num) && num > 40000 && num < 60000) dRel = new Date(Math.round((num - 25569) * 86400 * 1000));else dRel = new Date(val);
        }
        if (dRel && !isNaN(dRel.getTime())) {
          var diff = dRel - now;
          if (diff > 0 && diff < fortyEightHours) {
            list.push({
              label: "Release 48h: ".concat(groupName),
              icon: "Clock",
              type: "danger",
              group: g
            });
          } else if (dRel <= sevenDaysFromNow) {
            list.push({
              label: "Vence Release: ".concat(groupName),
              icon: "Clock",
              type: "warning",
              group: g
            });
          }
        }
      }

      // Alert 2: Seguimiento Pendiente
      var dFollow = null;
      if (g["Com_Seguimiento"]) {
        var _val = g["Com_Seguimiento"];
        var _num = parseFloat(_val);
        if (!isNaN(_num) && _num > 40000 && _num < 60000) dFollow = new Date(Math.round((_num - 25569) * 86400 * 1000));else dFollow = new Date(_val);
      }
      if (dFollow && !isNaN(dFollow.getTime()) && dFollow <= now) {
        list.push({
          label: "Seguimiento: ".concat(groupName),
          icon: "Phone",
          type: "info",
          group: g
        });
      }

      // Alert 3: Pagos Pendientes (ignorar si es crédito o ya pagado)
      if (!isCredito && pendingAmt > 0.1 && !fin.allMilestonesCobrado) {
        try {
          var plan = getGroupPaymentPlans(g);
          var hasPending = plan.some(function (p) {
            var pDate = p.date ? parseDate(p.date) : null;
            return p.status !== "Cobrado" && p.status !== "Pagado" && (parseFloat(p.amount) || 0) > 0.05 && pDate && !isNaN(pDate.getTime()) && pDate <= now;
          });
          if (hasPending) {
            list.push({
              label: "Pago Atrasado: ".concat(groupName),
              icon: "AlertTriangle",
              type: "danger",
              group: g
            });
          }
        } catch (e) {}
      }

      // Alert 4: Tentativa próxima a llegada
      var isTentative = (g["Estado"] || "").toLowerCase().includes("tentat") || (g["Com_Estado_Interno"] || "").toLowerCase().includes("tentat");
      var entryDate = arrival;
      if (isTentative && entryDate && !isNaN(entryDate.getTime()) && entryDate <= sevenDaysFromNow) {
        list.push({
          label: "Confirmar Urgente: ".concat(groupName),
          icon: "Calendar",
          type: "warning",
          group: g
        });
      }

      // Alert 5: Presupuesto sin comercial (Sin valorar)
      var gStatus = (g.Com_Estado_Interno || g.Estado || "").toLowerCase();
      var gCom = (g.Com_Comercial || "").trim();
      var isBudget = gStatus.includes("presup") || gStatus.includes("pend") || String(g.Reserva || "").startsWith("PRES-");
      if (isBudget && !gCom) {
        list.push({
          label: "Sin Comercial: ".concat(groupName),
          icon: "UserPlus",
          type: "danger",
          group: g
        });
      }
    });

    // 5. Alerta de Sincronización Reciente (Global)
    var recentCount = data.filter(function (g) {
      if (!g.updatedAt) return false;
      var updateDate = g.updatedAt.toDate ? g.updatedAt.toDate() : new Date(g.updatedAt);
      return now - updateDate < 15 * 60 * 1000;
    }).length;
    if (recentCount > 0) {
      list.push({
        label: "".concat(recentCount, " registros sincronizados"),
        icon: "RefreshCw",
        type: "success",
        group: null
      });
    }
    return list.slice(0, 5); // Mostrar top 5 más urgentes
  }, [data]);
  useEffect(function () {
    var subscribeGroups = typeof window.nexusListenGroups === "function" ? function (next) {
      return window.nexusListenGroups(db, next);
    } : function (next) {
      return db.collection("groups").onSnapshot(next);
    };
    var unsubscribe = subscribeGroups(function (snapshot) {
      var parsed = [];
      snapshot.forEach(function (doc) {
        var row = doc.data();
        row._docId = doc.id;
        if (!row.Reserva) row.Reserva = doc.id;
        // Normalización de Segmentos
        var seg = (row["Segment."] || "").toString().trim().toUpperCase();
        if (seg === "GRTANTEO" || seg === "GRUPO TANTEO") {
          row["Segment."] = "GRUPO TANTEO";
        }
        parsed.push(row);
      });
      if (parsed.length > 0) {
        setData(parsed);

        // 1. Helper de Procesamiento
        var _parseDate = function _parseDate(val) {
          if (!val) return new Date(8640000000000000);
          if (val instanceof Date) return val;
          var str = String(val);

          // Caso: Excel Date Number (Ej: 45690)
          if (!isNaN(str) && str.length > 4 && !str.includes("/") && !str.includes("-")) {
            var excelEpoch = new Date(1899, 11, 30);
            excelEpoch.setDate(excelEpoch.getDate() + parseInt(str));
            return excelEpoch;
          }
          var parts = str.split(/[\/-]/);
          if (parts.length === 3) {
            // YYYY-MM-DD
            if (parts[0].length === 4) return new Date(parts[0], parts[1] - 1, parts[2]);
            // DD-MM-YYYY
            return new Date(parts[2], parts[1] - 1, parts[0]);
          }
          var d = new Date(str);
          return isNaN(d.getTime()) ? new Date(8640000000000000) : d;
        };

        // 2. Calcular Alerts Reales
        var totalRev = 0;
        var now = new Date();
        var sevenDaysFromNow = new Date(now);
        sevenDaysFromNow.setDate(now.getDate() + 7);
        var realAlerts = [];
        parsed.forEach(function (g) {
          var val = g["Importe(*)"] || g["Importe"] || g["Total_Importe_Facturable"] || "0";
          totalRev += safeParseAmount(val);
          var groupName = g["Nombre del Grupo"] || g["Reserva"] || "Grupo";
          var arrival = _parseDate(g["Entrada"]);
          var status = ((g["Status"] || "") + " " + (g["Estado"] || "") + " " + (g["Com_Estado_Interno"] || "")).toUpperCase();
          var isCancelled = ["CANCEL", "ANUL", "BAJA", "DESESTIMADO", "GASTOS"].some(function (s) {
            return status.includes(s);
          });
          var departureStr = g["Salida"] || g["Entrada"] || "";
          var todayStr = now.toISOString().split("T")[0];
          var isPast = departureStr && departureStr < todayStr;
          if (isCancelled || isPast) return;
          var isCredito = _isCreditoGroup(g);
          var isConfirmed = ["CONFIRM", "OK", "GARANT", "RESERVA", "GRUPO"].some(function (s) {
            return status.includes(s);
          });
          var fin = getGroupFinancialInfo(g);
          var totalAmt = fin.total;
          var paidAmt = fin.paid;
          var pendingAmt = fin.pending;
          var needsReleaseCheck = !isConfirmed && !isCredito && pendingAmt > 0.1;

          // Alert 1: Release Urgente (< 7 días)
          if (needsReleaseCheck) {
            var comRel = g.Com_Vencimiento_Rel ? _parseDate(g.Com_Vencimiento_Rel) : null;
            if (comRel && !isNaN(comRel.getTime()) && comRel <= sevenDaysFromNow) {
              realAlerts.push({
                label: "Vence Release: ".concat(groupName),
                icon: "Clock",
                type: "warning"
              });
            }
          }

          // Alert 2: Seguimiento Pendiente
          var followUp = g.Com_Seguimiento ? _parseDate(g.Com_Seguimiento) : null;
          if (followUp && !isNaN(followUp.getTime()) && followUp <= now) {
            realAlerts.push({
              label: "Seguimiento: ".concat(groupName),
              icon: "Phone",
              type: "info"
            });
          }

          // Alert 3: Pagos Pendientes (ignorar si es crédito o ya pagado)
          if (!isCredito && pendingAmt > 0.1 && !fin.allMilestonesCobrado) {
            try {
              var plan = getGroupPaymentPlans(g);
              var hasPending = plan.some(function (p) {
                var pDate = _parseDate(p.date);
                return p.status !== "Cobrado" && p.status !== "Pagado" && (parseFloat(p.amount) || 0) > 0.05 && pDate && !isNaN(pDate.getTime()) && pDate <= now;
              });
              if (hasPending) {
                realAlerts.push({
                  label: "Pago Atrasado: ".concat(groupName),
                  icon: "AlertTriangle",
                  type: "danger",
                  group: g
                });
              }
            } catch (e) {}
          }

          // Alert 4: Tentativa próxima a llegada
          var isTentative = (g["Estado"] || "").toLowerCase().includes("tentat") || (g["Com_Estado_Interno"] || "").toLowerCase().includes("tentat");
          if (isTentative && arrival <= sevenDaysFromNow) {
            realAlerts.push({
              label: "Confirmar Urgente: ".concat(groupName),
              icon: "Calendar",
              type: "warning",
              group: g
            });
          }
        });

        // setAlerts(realAlerts.slice(0, 5)); // Mostrar top 5 - Eliminado porque alerts es useMemo

        var getGroupDate = function getGroupDate(g) {
          return _parseDate(g["Entrada"] || g["ENTRADA"] || g["Fecha Entrada"] || g["Com_Entrada"]);
        };
        var months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
        var currentMonthIdx = now.getMonth();
        var currentYear = now.getFullYear();
        var groupsByMonth = {};
        parsed.forEach(function (g) {
          var entryDate = getGroupDate(g);
          var status = ((g["Estado"] || "") + " " + (g["Com_Estado_Interno"] || "")).toLowerCase();
          var isCancelled = ["CANCEL", "ANUL", "GASTOS", "DESESTIMADO", "BAJA"].some(function (s) {
            return status.includes(s);
          });
          if (entryDate && !isNaN(entryDate.getTime()) && !isCancelled) {
            var y = entryDate.getFullYear();
            var m = entryDate.getMonth();
            var key = "".concat(y, "-").concat(m);
            groupsByMonth[key] = (groupsByMonth[key] || 0) + 1;
          }
        });
        var trendData = [];
        // Generar previsión para los próximos 9 meses
        for (var i = 0; i < 9; i++) {
          var d = new Date(currentYear, currentMonthIdx + i, 1);
          var y = d.getFullYear();
          var m = d.getMonth();
          var key = "".concat(y, "-").concat(m);
          trendData.push({
            name: "".concat(months[m], " ").concat(y.toString().slice(-2)),
            val: groupsByMonth[key] || 0
          });
        }
        var unattendedCount = 0;
        var processedGroups = new Set();
        parsed.forEach(function (p) {
          var resId = p["Reserva"] || p["Nombre del Grupo"];
          if (!processedGroups.has(resId)) {
            processedGroups.add(resId);
            var status = ((p["Estado"] || "") + " " + (p["Com_Estado_Interno"] || "")).toLowerCase();
            var com = (p["Com_Comercial"] || "").trim();
            var isBudget = status.includes("presup") || status.includes("pend") || String(resId).startsWith("PRES-");
            var isCancelled = ["cancel", "anul", "baja", "desestimado", "gastos"].some(function (s) {
              return status.includes(s);
            });
            if (isBudget && !com && !isCancelled) {
              unattendedCount++;
            }
          }
        });
        setStats({
          revenue: new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "EUR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }).format(totalRev),
          groups: new Set(parsed.map(function (p) {
            return p["Nombre del Grupo"] || p["Reserva"];
          })).size,
          pending: parsed.filter(function (p) {
            var status = ((p["Estado"] || "") + " " + (p["Com_Estado_Interno"] || "")).toLowerCase() + " " + (p["Segment."] || "").toLowerCase();
            var isCancelled = ["CANCEL", "ANUL", "GASTOS", "DESESTIMADO", "BAJA", "DESCART", "RECHAZ"].some(function (s) {
              return status.toUpperCase().includes(s);
            });
            if (isCancelled) return false;
            var val = p["Importe(*)"] || p["Importe"] || p["Total_Importe_Facturable"] || "0";
            var rawVal = String(val).trim();
            var isZero = rawVal === "" || rawVal === "0" || rawVal === "0,00" || rawVal === "0.00" || Number(rawVal) === 0;
            return (status.includes("presup") || status.includes("pend") || String(p["Reserva"]).startsWith("PRES.")) && isZero;
          }).length,
          pax: parsed.reduce(function (acc, curr) {
            return acc + (parseInt(curr["Pax."]) || 0);
          }, 0),
          releaseAlerts: realAlerts.filter(function (a) {
            return a.label.includes("Release");
          }).length,
          followUpAlerts: realAlerts.filter(function (a) {
            return a.label.includes("Seguimiento");
          }).length,
          unattendedQuotes: unattendedCount,
          trendData: trendData
        });

        // 4. Calcular Próximas Llegadas
        var startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);
        var endOfRange = new Date(startOfToday);
        endOfRange.setDate(startOfToday.getDate() + timeRange);
        var arrivalsList = parsed.filter(function (p) {
          var entryDate = getGroupDate(p);
          var status = ((p["Estado"] || "") + " " + (p["Com_Estado_Interno"] || "")).toUpperCase();
          var isCancelled = ["CANCEL", "ANUL", "BAJA", "DESESTIMADO", "GASTOS"].some(function (s) {
            return status.includes(s);
          });
          // Ensure entryDate is valid and within range
          return entryDate && !isNaN(entryDate.getTime()) && entryDate >= startOfToday && entryDate <= endOfRange && !isCancelled;
        }).sort(function (a, b) {
          return getGroupDate(a) - getGroupDate(b);
        }).slice(0, 30);
        setArrivals(arrivalsList);
      }
    });
    return function () {
      return unsubscribe();
    };
  }, [timeRange]);
  useEffect(function () {
    // Ya no es necesario llamar a lucide.createIcons() globalmente
    // porque usamos el componente LucideIcon que lo maneja de forma segura
  }, [activeTab, data]);
  return /*#__PURE__*/React.createElement("div", {
    className: "min-h-screen"
  }, successToast && /*#__PURE__*/React.createElement("div", {
    className: "fixed top-6 right-6 z-50 flex items-start gap-3 bg-white border-2 border-emerald-400 rounded-2xl shadow-2xl shadow-emerald-100 px-6 py-4 max-w-sm animate-fade-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0 text-emerald-600"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "check-circle",
    size: 22
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 min-w-0"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-black text-emerald-700 uppercase tracking-widest mb-0.5"
  }, "\xA1Petici\xF3n Procesada!"), /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-semibold text-slate-800 truncate"
  }, successToast), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-slate-400 mt-0.5"
  }, "La solicitud de presupuesto se ha enviado correctamente.")), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setSuccessToast(null);
    },
    className: "text-slate-300 hover:text-slate-500 transition-colors shrink-0 mt-0.5"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "x",
    size: 16
  }))), /*#__PURE__*/React.createElement("main", {
    className: "p-8 md:p-12"
  }, (activeTab === "dashboard" || !VALID_TABS.includes(activeTab)) && /*#__PURE__*/React.createElement(Dashboard, {
    arrivals: arrivals,
    stats: stats,
    alerts: alerts,
    data: data,
    timeRange: timeRange,
    onRangeChange: setTimeRange
  }), activeTab === "groups" && /*#__PURE__*/React.createElement(GroupsManager, {
    data: data,
    onUpdateStatus: handleUpdateStatus,
    onDeleteGroup: handleDeleteGroup
  }), activeTab === "budgets" && /*#__PURE__*/React.createElement(BudgetManager, {
    data: data,
    onUpdateStatus: handleUpdateStatus,
    onDeleteGroup: handleDeleteGroup
  }), (activeTab === "invoices" || activeTab === "settings") && /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center justify-center h-[60vh] animate-fade-in text-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100"
  }, /*#__PURE__*/React.createElement(LucideIcon, {
    name: "construction",
    className: "w-8 h-8 text-[#2d5a43]"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "text-xl font-bold text-slate-800"
  }, "Acceso a m\xF3dulo externo"), /*#__PURE__*/React.createElement("p", {
    className: "text-slate-500 mb-8 max-w-sm"
  }, "Esta secci\xF3n utiliza las herramientas din\xE1micas del gestor. Redirigiendo..."), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return window.location.href = activeTab === "invoices" ? "Proformas.html" : "Gestion-de-Grupos.html";
    },
    className: "bg-slate-900 px-8 py-4 rounded-2xl text-white font-bold hover:bg-slate-800 transition-all shadow-xl"
  }, "Abrir", " ", activeTab === "invoices" ? "Módulo de Facturación" : "Gestor de Grupos"))));
};
var root = ReactDOM.createRoot(document.getElementById("root"));
root.render(/*#__PURE__*/React.createElement(App, null));
