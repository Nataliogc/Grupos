"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* Move complete reservation documents together, without merging another group. */
(function (root) {
  function changeReservationId(_x) {
    return _changeReservationId.apply(this, arguments);
  }
  function _changeReservationId() {
    _changeReservationId = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(_ref) {
      var db, oldId, newId, normalizeId, timestamp, previous, next, collection, snapshot, sources, primary, destinations, related;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.n) {
          case 0:
            db = _ref.db, oldId = _ref.oldId, newId = _ref.newId, normalizeId = _ref.normalizeId, timestamp = _ref.timestamp;
            previous = normalizeId(oldId);
            next = normalizeId(newId);
            if (!(!next || /[/\\]/.test(next) || next === "." || next === "..")) {
              _context2.n = 1;
              break;
            }
            throw new Error("Introduce un localizador válido, sin barras.");
          case 1:
            if (!(previous === next)) {
              _context2.n = 2;
              break;
            }
            throw new Error("El nuevo localizador coincide con el actual.");
          case 2:
            collection = db.collection("groups");
            _context2.n = 3;
            return collection.get();
          case 3:
            snapshot = _context2.v;
            sources = snapshot.docs.filter(function (doc) {
              return normalizeId(doc.data().Reserva || doc.id) === previous;
            });
            if (sources.length) {
              _context2.n = 4;
              break;
            }
            throw new Error("No se encuentra la reserva original. Actualiza la página.");
          case 4:
            if (!snapshot.docs.some(function (doc) {
              return normalizeId(doc.data().Reserva || doc.id) === next;
            })) {
              _context2.n = 5;
              break;
            }
            throw new Error("Ese localizador ya pertenece a otro grupo. No se ha modificado nada.");
          case 5:
            primary = sources.find(function (doc) {
              return doc.id === previous;
            }) || sources[0];
            destinations = sources.map(function (doc) {
              return collection.doc(doc === primary ? next : "".concat(next, "__").concat(doc.id));
            });
            related = snapshot.docs.filter(function (doc) {
              return !sources.includes(doc) && (["parentSeriesId", "sourceQuoteId"].some(function (key) {
                return normalizeId(doc.data()[key]) === previous;
              }) || (doc.data().childReservationIds || []).some(function (id) {
                return normalizeId(id) === previous;
              }));
            });
            if (!(sources.length * 2 + related.length > 450)) {
              _context2.n = 6;
              break;
            }
            throw new Error("La reserva contiene demasiados registros para cambiarla en una sola operación.");
          case 6:
            return _context2.a(2, db.runTransaction(/*#__PURE__*/function () {
              var _ref2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(transaction) {
                var current, targets, links, records;
                return _regenerator().w(function (_context) {
                  while (1) switch (_context.n) {
                    case 0:
                      _context.n = 1;
                      return Promise.all(sources.map(function (doc) {
                        return transaction.get(doc.ref);
                      }));
                    case 1:
                      current = _context.v;
                      _context.n = 2;
                      return Promise.all(destinations.map(function (ref) {
                        return transaction.get(ref);
                      }));
                    case 2:
                      targets = _context.v;
                      _context.n = 3;
                      return Promise.all(related.map(function (doc) {
                        return transaction.get(doc.ref);
                      }));
                    case 3:
                      links = _context.v;
                      if (!targets.some(function (doc) {
                        return doc.exists;
                      })) {
                        _context.n = 4;
                        break;
                      }
                      throw new Error("El localizador de destino ya existe. No se ha modificado nada.");
                    case 4:
                      if (!current.some(function (doc) {
                        return !doc.exists || normalizeId(doc.data().Reserva || doc.id) !== previous;
                      })) {
                        _context.n = 5;
                        break;
                      }
                      throw new Error("La reserva ha cambiado. Actualiza la página e inténtalo de nuevo.");
                    case 5:
                      records = current.map(function (doc, index) {
                        var docData = doc.data();
                        var payload = _objectSpread(_objectSpread({}, docData), {}, {
                          Reserva: next,
                          updatedAt: timestamp()
                        });
                        delete payload._docId;
                        if (normalizeId(payload.uid) === previous || payload.uid === doc.id) payload.uid = destinations[index].id;
                        var isPrevBudget = String(previous).toUpperCase().startsWith("PRES-") || String(docData.Estado || "").toUpperCase().includes("PRESUP") || String(docData.Com_Estado_Interno || "").toUpperCase().includes("PRESUP");
                        if (isPrevBudget && !String(next).toUpperCase().startsWith("PRES-")) {
                          // El origen es el presupuesto que se convierte, no el anterior del que se duplicó
                          var ownQuote = /^(PRES|COT)-/i.test(String(previous)) ? previous : null;
                          payload.Presupuesto_Origen = ownQuote || payload.Presupuesto_Origen || docData.Presupuesto_Origen || docData.Reserva || previous;
                          payload.sourceQuoteId = ownQuote || payload.sourceQuoteId || docData.sourceQuoteId || docData.Reserva || previous;
                          if (payload.Com_Estado_Interno === "PRESUPUESTO" || !payload.Com_Estado_Interno) {
                            payload.Com_Estado_Interno = "CONFIRMADO";
                          }
                          if (payload.Estado === "Presupuesto" || !payload.Estado) {
                            payload.Estado = "Confirmado";
                          }
                        }
                        var tracking = payload.tracking || [];
                        if (typeof tracking === "string") {
                          try {
                            tracking = JSON.parse(tracking);
                          } catch (_) {
                            tracking = [{
                              text: tracking
                            }];
                          }
                        }
                        if (!Array.isArray(tracking)) tracking = [{
                          text: JSON.stringify(tracking)
                        }];
                        payload.tracking = JSON.stringify([].concat(_toConsumableArray(tracking), [{
                          id: Date.now(),
                          date: new Date().toISOString(),
                          text: "Cambio de localizador: ".concat(previous, " \u2192 ").concat(next)
                        }]));
                        transaction.set(destinations[index], payload);
                        if (isPrevBudget && !String(next).toUpperCase().startsWith("PRES-")) {
                          // El presupuesto original queda intacto y guardado en base de datos como referencia inmutable
                          var budgetTracking = docData.tracking || [];
                          if (typeof budgetTracking === "string") {
                            try {
                              budgetTracking = JSON.parse(budgetTracking);
                            } catch (_) {
                              budgetTracking = [{
                                text: budgetTracking
                              }];
                            }
                          }
                          if (!Array.isArray(budgetTracking)) budgetTracking = [{
                            text: JSON.stringify(budgetTracking)
                          }];
                          budgetTracking.unshift({
                            id: Date.now(),
                            date: new Date().toISOString(),
                            text: "Presupuesto confirmado y asignado a reserva definitiva: ".concat(next)
                          });
                          transaction.set(doc.ref, _objectSpread(_objectSpread({}, docData), {}, {
                            Com_Estado_Interno: "CONFIRMADO",
                            Estado: "Confirmado",
                            convertedToReservation: next,
                            updatedAt: timestamp(),
                            tracking: JSON.stringify(budgetTracking)
                          }));
                        } else {
                          transaction.delete(doc.ref);
                        }
                        return _objectSpread(_objectSpread({}, payload), {}, {
                          _docId: destinations[index].id
                        });
                      });
                      links.forEach(function (doc) {
                        if (!doc.exists) return;
                        var value = doc.data();
                        var updates = {};
                        ["parentSeriesId", "sourceQuoteId"].forEach(function (key) {
                          if (normalizeId(value[key]) === previous) updates[key] = next;
                        });
                        if (Array.isArray(value.childReservationIds)) {
                          updates.childReservationIds = value.childReservationIds.map(function (id) {
                            return normalizeId(id) === previous ? next : id;
                          });
                        }
                        if (Object.keys(updates).length) transaction.update(doc.ref, updates);
                      });
                      return _context.a(2, {
                        id: next,
                        records: records
                      });
                  }
                }, _callee);
              }));
              return function (_x2) {
                return _ref2.apply(this, arguments);
              };
            }()));
        }
      }, _callee2);
    }));
    return _changeReservationId.apply(this, arguments);
  }
  root.changeReservationId = changeReservationId;
})(typeof window === "undefined" ? module.exports : window);
