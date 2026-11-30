"use strict";

function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/**
 * ═════════════════════════════════════════════════════════════════════════════
 * NEXUS GROUPS — SERVICIO CLIENTE DE PAYGOLD REDSYS (MULTI-APP)
 * ═════════════════════════════════════════════════════════════════════════════
 * Compatible con:
 * - Nexus Groups
 * - MesaChef
 * - Spa
 */

(function (root) {
  "use strict";

  function authenticatedFetch(_x, _x2) {
    return _authenticatedFetch.apply(this, arguments);
  }
  function _authenticatedFetch() {
    _authenticatedFetch = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(url, options) {
      var _root$firebase;
      var user, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.n) {
          case 0:
            user = (_root$firebase = root.firebase) === null || _root$firebase === void 0 ? void 0 : _root$firebase.auth().currentUser;
            if (user) {
              _context2.n = 1;
              break;
            }
            throw new Error("Inicia sesión para generar un enlace de pago.");
          case 1:
            _context2.n = 2;
            return user.getIdToken();
          case 2:
            _t2 = _context2.v;
            options.headers.Authorization = "Bearer " + _t2;
            return _context2.a(2, fetch(url, options));
        }
      }, _callee2);
    }));
    return _authenticatedFetch.apply(this, arguments);
  }
  var CLOUD_FUNCTION_URL = "https://createpaygold-nls6pa6unq-uc.a.run.app";

  // Aviso si la reserva ya tiene enlaces de pago sin cobrar (permite continuar)
  function confirmPendingLinks(data) {
    var fmtEur = function fmtEur(n) {
      return Number(n || 0).toLocaleString('es-ES', {
        style: 'currency',
        currency: 'EUR'
      });
    };
    var fmtDate = function fmtDate(v) {
      return v ? new Date(v).toLocaleDateString('es-ES') : 'sin fecha';
    };
    var lines = (data.pending || []).map(function (p) {
      return '  • Pedido ' + p.orderId + ' — ' + fmtEur(p.amount) + ' — caduca el ' + fmtDate(p.expiresAt);
    });
    return window.confirm('⚠️ ' + (data.error || 'Esta reserva ya tiene enlaces de pago pendientes.') + '\n\n' + lines.join('\n') + '\n\nSi generas otro, el cliente tendrá varios enlaces válidos a la vez: indícale cuál debe pagar.' + '\n(Normal si han cambiado los servicios o es otro de los pagos previstos.)\n\n¿Generar el nuevo enlace igualmente?');
  }
  var PayGoldService = {
    /**
     * Detecta la clave del hotel ('cumbria' o 'guadiana')
     */
    getHotelKey: function getHotelKey(hotelRaw) {
      if (!hotelRaw) return 'cumbria';
      var s = String(hotelRaw).toLowerCase();
      if (s.includes('guad')) return 'guadiana';
      return 'cumbria';
    },
    /**
     * Indica si el hotel tiene PayGold activo en el sistema
     */
    isHotelReady: function isHotelReady(hotelKey) {
      var k = this.getHotelKey(hotelKey);
      if (k === 'cumbria') return true;
      // Guadiana: TPV nuevo (168381036) en PRUEBAS. Para probar, añadir ?paygoldTest=1 a la dirección
      // (el servidor solo deja generar al propietario mientras esté en pruebas). Al pasar a real: return true.
      try {
        return /[?&]paygoldTest=1\b/.test(window.location.search);
      } catch (_) {
        return false;
      }
    },
    /**
     * Formatea el código de pedido Redsys (DS_MERCHANT_ORDER):
     * Los 4 primeros caracteres deben ser dígitos numéricos.
     * Para Grupos añade "GRUPO" (ej. "77593GRUPO").
     */
    formatOrderNumber: function formatOrderNumber(reservaId, app) {
      if (!reservaId) return "";
      var clean = String(reservaId).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      var matchDigits = clean.match(/^\d+/);
      var digits = matchDigits ? matchDigits[0] : "";
      var rest = clean.substring(digits.length);
      if (digits.length < 4) {
        digits = digits.padStart(4, '0');
      }
      var appTag = String(app || 'grupos').toLowerCase();
      var tag = '';
      if (appTag.includes('grupo')) {
        if (!rest.includes('GRUPO') && !digits.includes('GRUPO')) tag = 'GRUPO';
      } else if (appTag.includes('mesa') || appTag.includes('evento')) {
        if (!rest.includes('EVENTO') && !rest.includes('MESA')) tag = 'EVENTO';
      } else if (appTag.includes('spa') || appTag.includes('circuito')) {
        if (!rest.includes('CIRCUITO') && !rest.includes('SPA')) tag = 'CIRCUITO';
      }
      var combined = digits + rest + tag;
      if (combined.length > 12) {
        var maxTail = 12 - digits.length;
        if (maxTail > 0) {
          combined = digits + (rest + tag).slice(0, maxTail);
        } else {
          combined = digits.slice(0, 12);
        }
      }
      return combined;
    },
    /**
     * Calcula el resumen de importes (total, pagado, pendiente) dando prioridad
     * al Plan de Pagos previsto cuando existe, o a los overrides proporcionados.
     */
    getPaymentSummary: function getPaymentSummary(groupRecord, overrides) {
      if (!groupRecord) {
        return {
          total: 0,
          paid: 0,
          pendingTotal: 0,
          plan: [],
          nextPendingTramo: null
        };
      }
      var plan = [];
      try {
        plan = JSON.parse(groupRecord.PaymentPlan_JSON || "[]");
        if (!Array.isArray(plan)) plan = [];
      } catch (e) {
        plan = [];
      }
      var planTotal = plan.reduce(function (sum, p) {
        return sum + (parseFloat(p.amount) || 0);
      }, 0);
      var planPaid = plan.reduce(function (sum, p) {
        if (p.status === "Cobrado" || p.status === "Pagado") {
          return sum + (parseFloat(p.amount) || 0);
        }
        return sum;
      }, 0);
      var hasOverrideTotal = overrides && typeof overrides.total === "number" && !isNaN(overrides.total);
      var hasOverridePaid = overrides && typeof overrides.paid === "number" && !isNaN(overrides.paid);
      var fallbackTotal = parseFloat(groupRecord.Com_Total || groupRecord.total || groupRecord["Importe(*)"] || 0);
      var total = hasOverrideTotal ? overrides.total : plan.length > 0 && planTotal > 0 ? planTotal : fallbackTotal;
      var fallbackPaid = parseFloat(groupRecord.Com_Pagado || 0);
      var paid = hasOverridePaid ? overrides.paid : plan.length > 0 ? planPaid : fallbackPaid;
      var pendingTotal = Math.max(0, Math.round((total - paid) * 100) / 100);
      var nextPendingTramo = plan.find(function (p) {
        return p.status !== "Cobrado" && p.status !== "Pagado" && (parseFloat(p.amount) || 0) > 0;
      }) || null;
      return {
        total: total,
        paid: paid,
        pendingTotal: pendingTotal,
        plan: plan,
        nextPendingTramo: nextPendingTramo
      };
    },
    /**
     * Calcula las opciones sugeridas de pago para un grupo:
     * - Próximo tramo del plan de pagos (si existe y no está pagado)
     * - Saldo total pendiente (según pagos previstos)
     */
    getSuggestedAmounts: function getSuggestedAmounts(groupRecord, overrides) {
      if (!groupRecord) return [];
      var summary = this.getPaymentSummary(groupRecord, overrides);
      var total = summary.total;
      var paid = summary.paid;
      var pendingTotal = summary.pendingTotal;
      var nextPendingTramo = summary.nextPendingTramo;
      var options = [];
      if (nextPendingTramo) {
        var tramoAmt = parseFloat(nextPendingTramo.amount || 0);
        if (tramoAmt > 0) {
          options.push({
            id: "tramo",
            label: "".concat(nextPendingTramo.label || 'Depósito', " (").concat(nextPendingTramo.percent || '', "%)"),
            amount: tramoAmt,
            description: "Tramo del Plan de Pagos: ".concat(tramoAmt.toFixed(2), " \u20AC"),
            defaultDate: nextPendingTramo.date || ""
          });
        }
      } else if (total > 0 && paid === 0) {
        // Si no hay plan pero es nuevo, sugerir 30% como primer depósito
        var dep30 = Math.round(total * 0.30 * 100) / 100;
        options.push({
          id: "dep30",
          label: "Primer Depósito (30%)",
          amount: dep30,
          description: "30% de garant\xEDa: ".concat(dep30.toFixed(2), " \u20AC")
        });
      }

      // Total pendiente
      if (pendingTotal > 0) {
        options.push({
          id: "pending",
          label: "Saldo Pendiente Total (".concat(pendingTotal.toFixed(2), " \u20AC)"),
          amount: pendingTotal,
          description: "Total restante por abonar: ".concat(pendingTotal.toFixed(2), " \u20AC")
        });
      }

      // Opción personalizada
      options.push({
        id: "custom",
        label: "Importe Personalizado",
        amount: 0,
        description: "Introducir manualmente el importe a cobrar"
      });
      return options;
    },
    /**
     * Solicita a la Cloud Function la generación del enlace PayGold
     * Válido para Nexus Groups, MesaChef o Spa
     */
    generateLink: function () {
      var _generateLink = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(params) {
        var hotelKey, amount, refId, cleanConcept, cleanDepositLabel, bodyPayload, response, data, acknowledged, _t;
        return _regenerator().w(function (_context) {
          while (1) switch (_context.p = _context.n) {
            case 0:
              hotelKey = this.getHotelKey(params.hotel || params.Hotel_Asignado);
              amount = parseFloat(params.amount);
              if (!(isNaN(amount) || amount <= 0)) {
                _context.n = 1;
                break;
              }
              throw new Error("El importe a cobrar debe ser superior a 0,00 €.");
            case 1:
              if (!(hotelKey === 'guadiana' && !this.isHotelReady('guadiana'))) {
                _context.n = 2;
                break;
              }
              throw new Error("Los enlaces de pago de Sercotel Guadiana están en modo pruebas. Todavía no se pueden enviar a clientes.");
            case 2:
              refId = String(params.referenceId || params.groupId || params.reservaId || "").trim();
              cleanConcept = String(params.concept || "Reserva ".concat(refId, " - ").concat(params.groupName || '')).replace(/%/g, ' pct').replace(/[<>"'\\]/g, '').trim();
              cleanDepositLabel = String(params.depositLabel || "").replace(/%/g, ' pct').replace(/[<>"'\\]/g, '').trim();
              bodyPayload = {
                app: params.app || "grupos",
                // 'grupos', 'mesachef', 'spa'
                hotel: hotelKey,
                amountEuros: amount,
                groupId: refId,
                referenceId: refId,
                orderSuffix: params.orderSuffix || "",
                concept: cleanConcept,
                customerEmail: params.customerEmail || "",
                customerMobile: params.customerMobile || "",
                customerName: params.customerName || "",
                expiryDate: params.expiryDate || "",
                depositLabel: cleanDepositLabel
              };
              data = {}, acknowledged = false;
            case 3:
              _context.n = 4;
              return authenticatedFetch(CLOUD_FUNCTION_URL, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(Object.assign({}, bodyPayload, {
                  acknowledgePending: acknowledged
                }))
              });
            case 4:
              response = _context.v;
              data = {};
              _context.p = 5;
              _context.n = 6;
              return response.json();
            case 6:
              data = _context.v;
              _context.n = 8;
              break;
            case 7:
              _context.p = 7;
              _t = _context.v;
              data = {};
            case 8:
              if (!(response.status === 409 && data.errorCode === 'PENDING_LINKS' && !acknowledged)) {
                _context.n = 10;
                break;
              }
              if (confirmPendingLinks(data)) {
                _context.n = 9;
                break;
              }
              throw new Error('Generación cancelada: la reserva ya tenía un enlace de pago pendiente.');
            case 9:
              acknowledged = true;
              return _context.a(3, 11);
            case 10:
              return _context.a(3, 12);
            case 11:
              _context.n = 3;
              break;
            case 12:
              if (!(!response.ok || !data.success)) {
                _context.n = 13;
                break;
              }
              throw new Error(data.error || "Error Redsys ".concat(data.errorCode || 'desconocido'));
            case 13:
              return _context.a(2, {
                paymentUrl: data.paymentUrl,
                orderId: data.orderId,
                amountEuros: data.amountEuros,
                expiresAt: data.expiresAt,
                app: data.app || bodyPayload.app
              });
          }
        }, _callee, this, [[5, 7]]);
      }));
      function generateLink(_x3) {
        return _generateLink.apply(this, arguments);
      }
      return generateLink;
    }()
  };
  root.PayGoldService = PayGoldService;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PayGoldService;
  }
})(typeof window !== "undefined" ? window : globalThis);
