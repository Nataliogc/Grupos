"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
/* Agency Deposit & Credit Management Service */
(function (root) {
    function normalizeAgencyKey(name) {
        if (!name || typeof name !== "string")
            return "";
        return name
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "");
    }
    function roundMoney(num) {
        return Math.round((Number(num || 0) + Number.EPSILON) * 100) / 100;
    }
    function getAgencyDeposit(db, agencyName) {
        return __awaiter(this, void 0, void 0, function () {
            var key, doc, data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        key = normalizeAgencyKey(agencyName);
                        if (!key)
                            return [2 /*return*/, null];
                        return [4 /*yield*/, db.collection("agency_deposits").doc(key).get()];
                    case 1:
                        doc = _a.sent();
                        if (!doc.exists) {
                            return [2 /*return*/, {
                                    agencyKey: key,
                                    agencyName: agencyName.trim(),
                                    currentBalance: 0,
                                    totalDeposited: 0,
                                    totalConsumed: 0,
                                    exists: false
                                }];
                        }
                        data = doc.data();
                        return [2 /*return*/, {
                                agencyKey: key,
                                agencyName: data.agencyName || agencyName.trim(),
                                currentBalance: roundMoney(data.currentBalance || 0),
                                totalDeposited: roundMoney(data.totalDeposited || 0),
                                totalConsumed: roundMoney(data.totalConsumed || 0),
                                updatedAt: data.updatedAt || null,
                                exists: true
                            }];
                }
            });
        });
    }
    function getAllAgencyDeposits(db) {
        return __awaiter(this, void 0, void 0, function () {
            var snap, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, db.collection("agency_deposits").get()];
                    case 1:
                        snap = _a.sent();
                        result = [];
                        snap.docs.forEach(function (d) {
                            var data = d.data();
                            result.push({
                                agencyKey: d.id,
                                agencyName: data.agencyName || d.id,
                                currentBalance: roundMoney(data.currentBalance || 0),
                                totalDeposited: roundMoney(data.totalDeposited || 0),
                                totalConsumed: roundMoney(data.totalConsumed || 0),
                                updatedAt: data.updatedAt || null
                            });
                        });
                        return [2 /*return*/, result.sort(function (a, b) { return b.currentBalance - a.currentBalance; })];
                }
            });
        });
    }
    function getAgencyMovements(db_1, agencyName_1) {
        return __awaiter(this, arguments, void 0, function (db, agencyName, limit) {
            var key, agencyRef, query, snap, list;
            if (limit === void 0) { limit = 100; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        key = normalizeAgencyKey(agencyName);
                        if (!key)
                            return [2 /*return*/, []];
                        agencyRef = db.collection("agency_deposits").doc(key);
                        query = agencyRef.collection("movements");
                        if (typeof query.orderBy === "function") {
                            query = query.orderBy("timestamp", "desc");
                        }
                        if (typeof query.limit === "function" && limit > 0) {
                            query = query.limit(limit);
                        }
                        return [4 /*yield*/, query.get()];
                    case 1:
                        snap = _a.sent();
                        list = snap.docs.map(function (d) { return (__assign({ id: d.id }, d.data())); });
                        return [2 /*return*/, list.sort(function (a, b) { return String(b.timestamp || "").localeCompare(String(a.timestamp || "")); })];
                }
            });
        });
    }
    function registerDepositPayment(_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var cleanAgency, key, numAmount, ts, dateStr, agencyRef;
            var _this = this;
            var db = _b.db, agencyName = _b.agencyName, amount = _b.amount, date = _b.date, _c = _b.paymentMethod, paymentMethod = _c === void 0 ? "Transferencia" : _c, _d = _b.reference, reference = _d === void 0 ? "" : _d, _e = _b.concept, concept = _e === void 0 ? "Depósito inicial / Recarga de saldo" : _e, _f = _b.notes, notes = _f === void 0 ? "" : _f, _g = _b.createdBy, createdBy = _g === void 0 ? "Sistema" : _g, _h = _b.timestamp, timestamp = _h === void 0 ? function () { return new Date().toISOString(); } : _h;
            return __generator(this, function (_j) {
                cleanAgency = (agencyName || "").trim();
                key = normalizeAgencyKey(cleanAgency);
                if (!key)
                    throw new Error("Debes indicar un nombre de agencia válido.");
                numAmount = roundMoney(amount);
                if (numAmount <= 0)
                    throw new Error("El importe del depósito debe ser mayor que 0.");
                ts = timestamp();
                dateStr = date || ts.split("T")[0];
                agencyRef = db.collection("agency_deposits").doc(key);
                return [2 /*return*/, db.runTransaction(function (transaction) { return __awaiter(_this, void 0, void 0, function () {
                        var docSnap, existing, currentBal, totalDep, totalCons, agencyData, movRef, movementData;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, transaction.get(agencyRef)];
                                case 1:
                                    docSnap = _a.sent();
                                    existing = docSnap.exists ? docSnap.data() : null;
                                    currentBal = roundMoney(((existing === null || existing === void 0 ? void 0 : existing.currentBalance) || 0) + numAmount);
                                    totalDep = roundMoney(((existing === null || existing === void 0 ? void 0 : existing.totalDeposited) || 0) + numAmount);
                                    totalCons = roundMoney((existing === null || existing === void 0 ? void 0 : existing.totalConsumed) || 0);
                                    agencyData = {
                                        agencyKey: key,
                                        agencyName: (existing === null || existing === void 0 ? void 0 : existing.agencyName) || cleanAgency,
                                        currentBalance: currentBal,
                                        totalDeposited: totalDep,
                                        totalConsumed: totalCons,
                                        updatedAt: ts
                                    };
                                    transaction.set(agencyRef, agencyData, { merge: true });
                                    movRef = agencyRef.collection("movements").doc();
                                    movementData = {
                                        id: movRef.id,
                                        type: "DEPOSIT_IN",
                                        amount: numAmount,
                                        concept: concept || "Ingreso de depósito",
                                        reference: reference.trim(),
                                        paymentMethod: paymentMethod.trim(),
                                        balanceAfter: currentBal,
                                        date: dateStr,
                                        timestamp: ts,
                                        createdBy: createdBy,
                                        notes: notes.trim()
                                    };
                                    transaction.set(movRef, movementData);
                                    return [2 /*return*/, {
                                            success: true,
                                            agencyKey: key,
                                            newBalance: currentBal,
                                            movement: movementData
                                        }];
                            }
                        });
                    }); })];
            });
        });
    }
    /* Descontar reserva individual (habitaciones sueltas, particulares, estancias de varios días) */
    function deductIndividualReservation(_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var cleanAgency, key, numAmount, ts, dateStr, agencyRef;
            var _this = this;
            var db = _b.db, agencyName = _b.agencyName, amount = _b.amount, _c = _b.reservationId, reservationId = _c === void 0 ? "" : _c, _d = _b.guestName, guestName = _d === void 0 ? "" : _d, _e = _b.hotel, hotel = _e === void 0 ? "" : _e, _f = _b.checkIn, checkIn = _f === void 0 ? "" : _f, _g = _b.checkOut, checkOut = _g === void 0 ? "" : _g, _h = _b.roomType, roomType = _h === void 0 ? "" : _h, _j = _b.nights, nights = _j === void 0 ? 1 : _j, _k = _b.rooms, rooms = _k === void 0 ? 1 : _k, _l = _b.notes, notes = _l === void 0 ? "" : _l, _m = _b.timestamp, timestamp = _m === void 0 ? function () { return new Date().toISOString(); } : _m;
            return __generator(this, function (_o) {
                cleanAgency = (agencyName || "").trim();
                key = normalizeAgencyKey(cleanAgency);
                if (!key)
                    throw new Error("Debes indicar la agencia.");
                numAmount = roundMoney(amount);
                if (numAmount <= 0)
                    throw new Error("El importe a descontar debe ser mayor que 0.");
                ts = timestamp();
                dateStr = ts.split("T")[0];
                agencyRef = db.collection("agency_deposits").doc(key);
                return [2 /*return*/, db.runTransaction(function (transaction) { return __awaiter(_this, void 0, void 0, function () {
                        var agencySnap, agencyData, currentBal, newBal, newCons, movRef, stayParts, stayDetail, titular, hotelLabel, concept, movementData;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, transaction.get(agencyRef)];
                                case 1:
                                    agencySnap = _a.sent();
                                    if (!agencySnap.exists) {
                                        throw new Error("La agencia \"".concat(cleanAgency, "\" no tiene cuenta de dep\u00F3sito."));
                                    }
                                    agencyData = agencySnap.data();
                                    currentBal = roundMoney(agencyData.currentBalance || 0);
                                    if (currentBal < numAmount) {
                                        throw new Error("Saldo insuficiente en el dep\u00F3sito de ".concat(cleanAgency, ". Saldo disponible: ").concat(currentBal.toFixed(2), " \u20AC, importe a descontar: ").concat(numAmount.toFixed(2), " \u20AC."));
                                    }
                                    newBal = roundMoney(currentBal - numAmount);
                                    newCons = roundMoney((agencyData.totalConsumed || 0) + numAmount);
                                    transaction.update(agencyRef, {
                                        currentBalance: newBal,
                                        totalConsumed: newCons,
                                        updatedAt: ts
                                    });
                                    movRef = agencyRef.collection("movements").doc();
                                    stayParts = [];
                                    if (checkIn && checkOut)
                                        stayParts.push("".concat(checkIn, " \u2192 ").concat(checkOut));
                                    else if (checkIn)
                                        stayParts.push("Entrada: ".concat(checkIn));
                                    if (nights && Number(nights) > 1)
                                        stayParts.push("".concat(nights, " noches"));
                                    if (rooms && Number(rooms) > 1)
                                        stayParts.push("".concat(rooms, " hab."));
                                    if (roomType)
                                        stayParts.push(roomType);
                                    stayDetail = stayParts.length ? " (".concat(stayParts.join(" · "), ")") : "";
                                    titular = guestName ? guestName.trim() : (reservationId ? "Reserva #".concat(reservationId) : "Habitación individual");
                                    hotelLabel = hotel ? " [".concat(hotel.trim(), "]") : "";
                                    concept = "Habitaci\u00F3n Indiv: ".concat(titular).concat(hotelLabel).concat(stayDetail);
                                    movementData = {
                                        id: movRef.id,
                                        type: "INDIVIDUAL_RESERVATION",
                                        isIndividual: true,
                                        amount: -numAmount,
                                        reservationId: (reservationId || "").trim(),
                                        guestName: (guestName || "").trim(),
                                        hotel: (hotel || "").trim(),
                                        checkIn: checkIn || "",
                                        checkOut: checkOut || "",
                                        roomType: (roomType || "").trim(),
                                        nights: Number(nights) || 1,
                                        rooms: Number(rooms) || 1,
                                        concept: concept,
                                        balanceAfter: newBal,
                                        date: dateStr,
                                        timestamp: ts,
                                        notes: (notes || "").trim()
                                    };
                                    transaction.set(movRef, movementData);
                                    return [2 /*return*/, {
                                            success: true,
                                            agencyKey: key,
                                            newBalance: newBal,
                                            movement: movementData
                                        }];
                            }
                        });
                    }); })];
            });
        });
    }
    /* Descontar reserva de grupo existente en el sistema */
    function applyDepositToReservation(_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var cleanAgency, key, cleanResId, numAmount, ts, dateStr, agencyRef, groupRef;
            var _this = this;
            var db = _b.db, agencyName = _b.agencyName, reservationId = _b.reservationId, amount = _b.amount, _c = _b.groupName, groupName = _c === void 0 ? "" : _c, _d = _b.notes, notes = _d === void 0 ? "" : _d, _e = _b.timestamp, timestamp = _e === void 0 ? function () { return new Date().toISOString(); } : _e;
            return __generator(this, function (_f) {
                cleanAgency = (agencyName || "").trim();
                key = normalizeAgencyKey(cleanAgency);
                if (!key)
                    throw new Error("Debes especificar la agencia.");
                cleanResId = String(reservationId || "").trim();
                if (!cleanResId)
                    throw new Error("Debes indicar el localizador de la reserva.");
                numAmount = roundMoney(amount);
                if (numAmount <= 0)
                    throw new Error("El importe a descontar debe ser mayor que 0.");
                ts = timestamp();
                dateStr = ts.split("T")[0];
                agencyRef = db.collection("agency_deposits").doc(key);
                groupRef = db.collection("groups").doc(cleanResId);
                return [2 /*return*/, db.runTransaction(function (transaction) { return __awaiter(_this, void 0, void 0, function () {
                        var _a, agencySnap, groupSnap, agencyData, currentBal, newBal, newCons, groupData, resolvedGroupName, movRef, movementData, prevPaid, newPaid, plan, existingPendingDeposit;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, Promise.all([
                                        transaction.get(agencyRef),
                                        transaction.get(groupRef)
                                    ])];
                                case 1:
                                    _a = __read.apply(void 0, [_b.sent(), 2]), agencySnap = _a[0], groupSnap = _a[1];
                                    if (!agencySnap.exists) {
                                        throw new Error("La agencia \"".concat(cleanAgency, "\" no tiene cuenta de dep\u00F3sito activa."));
                                    }
                                    agencyData = agencySnap.data();
                                    currentBal = roundMoney(agencyData.currentBalance || 0);
                                    if (currentBal < numAmount) {
                                        throw new Error("Saldo insuficiente en el dep\u00F3sito de la agencia. Saldo disponible: ".concat(currentBal.toFixed(2), " \u20AC, importe a descontar: ").concat(numAmount.toFixed(2), " \u20AC."));
                                    }
                                    newBal = roundMoney(currentBal - numAmount);
                                    newCons = roundMoney((agencyData.totalConsumed || 0) + numAmount);
                                    transaction.update(agencyRef, {
                                        currentBalance: newBal,
                                        totalConsumed: newCons,
                                        updatedAt: ts
                                    });
                                    groupData = groupSnap.exists ? groupSnap.data() : {};
                                    resolvedGroupName = groupName || groupData.Nombre_Grupo || groupData["Nombre del Grupo"] || "";
                                    movRef = agencyRef.collection("movements").doc();
                                    movementData = {
                                        id: movRef.id,
                                        type: "RESERVATION_CHARGE",
                                        amount: -numAmount,
                                        reservationId: cleanResId,
                                        groupName: resolvedGroupName,
                                        concept: "Cargo a reserva ".concat(cleanResId).concat(resolvedGroupName ? " (".concat(resolvedGroupName, ")") : ""),
                                        balanceAfter: newBal,
                                        date: dateStr,
                                        timestamp: ts,
                                        notes: notes.trim()
                                    };
                                    transaction.set(movRef, movementData);
                                    prevPaid = 0;
                                    newPaid = numAmount;
                                    if (groupSnap.exists) {
                                        prevPaid = roundMoney(parseFloat(groupData.Com_Pagado || 0) || 0);
                                        newPaid = roundMoney(prevPaid + numAmount);
                                        plan = [];
                                        try {
                                            plan = JSON.parse(groupData.PaymentPlan_JSON || "[]");
                                            if (!Array.isArray(plan))
                                                plan = [];
                                        }
                                        catch (e) {
                                            plan = [];
                                        }
                                        existingPendingDeposit = plan.find(function (p) {
                                            return p.status !== "Cobrado" &&
                                                p.status !== "Pagado" &&
                                                (p.label === "Depósito" || p.label === "Primer Pago" || p.label === "Depósito Inicial");
                                        });
                                        if (existingPendingDeposit && Math.abs(parseFloat(existingPendingDeposit.amount) - numAmount) < 0.05) {
                                            existingPendingDeposit.status = "Cobrado";
                                            existingPendingDeposit.paid = numAmount;
                                            existingPendingDeposit.paymentMethod = "Depósito Agencia";
                                            existingPendingDeposit.date = dateStr;
                                        }
                                        else {
                                            plan.unshift({
                                                id: "dep-agencia-" + Date.now(),
                                                label: "Cobro Depósito Agencia",
                                                amount: numAmount.toFixed(2),
                                                percent: 0,
                                                paid: numAmount,
                                                date: dateStr,
                                                status: "Cobrado",
                                                paymentMethod: "Depósito Agencia",
                                                notes: notes.trim()
                                            });
                                        }
                                        transaction.update(groupRef, {
                                            Com_Pagado: newPaid.toFixed(2),
                                            PaymentPlan_JSON: JSON.stringify(plan),
                                            depositDeducted: roundMoney((parseFloat(groupData.depositDeducted || 0) || 0) + numAmount),
                                            updatedAt: ts
                                        });
                                    }
                                    return [2 /*return*/, {
                                            success: true,
                                            reservationId: cleanResId,
                                            newAgencyBalance: newBal,
                                            paidAdded: numAmount,
                                            totalPaid: newPaid,
                                            movement: movementData
                                        }];
                            }
                        });
                    }); })];
            });
        });
    }
    function refundDepositToAgency(_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var cleanAgency, key, numAmount, ts, dateStr, agencyRef, cleanResId, groupRef;
            var _this = this;
            var db = _b.db, agencyName = _b.agencyName, reservationId = _b.reservationId, amount = _b.amount, _c = _b.reason, reason = _c === void 0 ? "Cancelación o ajuste de reserva" : _c, _d = _b.timestamp, timestamp = _d === void 0 ? function () { return new Date().toISOString(); } : _d;
            return __generator(this, function (_e) {
                cleanAgency = (agencyName || "").trim();
                key = normalizeAgencyKey(cleanAgency);
                if (!key)
                    throw new Error("Debes especificar la agencia.");
                numAmount = roundMoney(amount);
                if (numAmount <= 0)
                    throw new Error("El importe a reembolsar debe ser mayor que 0.");
                ts = timestamp();
                dateStr = ts.split("T")[0];
                agencyRef = db.collection("agency_deposits").doc(key);
                cleanResId = String(reservationId || "").trim();
                groupRef = cleanResId ? db.collection("groups").doc(cleanResId) : null;
                return [2 /*return*/, db.runTransaction(function (transaction) { return __awaiter(_this, void 0, void 0, function () {
                        var agencySnap, agencyData, currentBal, newBal, newCons, groupSnap, groupData, resolvedGroupName, movRef, movementData, prevPaid, newPaid, plan;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, transaction.get(agencyRef)];
                                case 1:
                                    agencySnap = _a.sent();
                                    if (!agencySnap.exists) {
                                        throw new Error("La agencia \"".concat(cleanAgency, "\" no tiene cuenta de dep\u00F3sito."));
                                    }
                                    agencyData = agencySnap.data();
                                    currentBal = roundMoney(agencyData.currentBalance || 0);
                                    newBal = roundMoney(currentBal + numAmount);
                                    newCons = roundMoney(Math.max(0, (agencyData.totalConsumed || 0) - numAmount));
                                    transaction.update(agencyRef, {
                                        currentBalance: newBal,
                                        totalConsumed: newCons,
                                        updatedAt: ts
                                    });
                                    groupSnap = null;
                                    groupData = {};
                                    if (!groupRef) return [3 /*break*/, 3];
                                    return [4 /*yield*/, transaction.get(groupRef)];
                                case 2:
                                    groupSnap = _a.sent();
                                    if (groupSnap.exists)
                                        groupData = groupSnap.data();
                                    _a.label = 3;
                                case 3:
                                    resolvedGroupName = groupData.Nombre_Grupo || groupData["Nombre del Grupo"] || "";
                                    movRef = agencyRef.collection("movements").doc();
                                    movementData = {
                                        id: movRef.id,
                                        type: "RESERVATION_REFUND",
                                        amount: numAmount,
                                        reservationId: cleanResId,
                                        groupName: resolvedGroupName,
                                        concept: "Reintegro ".concat(cleanResId ? "reserva ".concat(cleanResId) : "").concat(resolvedGroupName ? " (".concat(resolvedGroupName, ")") : "", ": ").concat(reason),
                                        balanceAfter: newBal,
                                        date: dateStr,
                                        timestamp: ts,
                                        reason: reason.trim()
                                    };
                                    transaction.set(movRef, movementData);
                                    if (groupSnap && groupSnap.exists) {
                                        prevPaid = roundMoney(parseFloat(groupData.Com_Pagado || 0) || 0);
                                        newPaid = roundMoney(Math.max(0, prevPaid - numAmount));
                                        plan = [];
                                        try {
                                            plan = JSON.parse(groupData.PaymentPlan_JSON || "[]");
                                            if (!Array.isArray(plan))
                                                plan = [];
                                        }
                                        catch (e) {
                                            plan = [];
                                        }
                                        plan.unshift({
                                            id: "refund-agencia-" + Date.now(),
                                            label: "Reintegro a Depósito Agencia",
                                            amount: (-numAmount).toFixed(2),
                                            percent: 0,
                                            paid: -numAmount,
                                            date: dateStr,
                                            status: "Reembolsado",
                                            notes: reason.trim()
                                        });
                                        transaction.update(groupRef, {
                                            Com_Pagado: newPaid.toFixed(2),
                                            PaymentPlan_JSON: JSON.stringify(plan),
                                            depositDeducted: roundMoney(Math.max(0, (parseFloat(groupData.depositDeducted || 0) || 0) - numAmount)),
                                            updatedAt: ts
                                        });
                                    }
                                    return [2 /*return*/, {
                                            success: true,
                                            reservationId: cleanResId,
                                            newAgencyBalance: newBal,
                                            refundedAmount: numAmount,
                                            movement: movementData
                                        }];
                            }
                        });
                    }); })];
            });
        });
    }
    /* Devolver dinero a la agencia (sale del depósito): el saldo BAJA */
    function returnBalanceToAgency(_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var cleanAgency, key, numAmount, ts, dateStr, agencyRef;
            var _this = this;
            var db = _b.db, agencyName = _b.agencyName, amount = _b.amount, _c = _b.reason, reason = _c === void 0 ? "Devolución de saldo a la agencia" : _c, _d = _b.paymentMethod, paymentMethod = _d === void 0 ? "Transferencia" : _d, _e = _b.reference, reference = _e === void 0 ? "" : _e, _f = _b.timestamp, timestamp = _f === void 0 ? function () { return new Date().toISOString(); } : _f;
            return __generator(this, function (_g) {
                cleanAgency = (agencyName || "").trim();
                key = normalizeAgencyKey(cleanAgency);
                if (!key)
                    throw new Error("Debes especificar la agencia.");
                numAmount = roundMoney(amount);
                if (numAmount <= 0)
                    throw new Error("El importe a devolver debe ser mayor que 0.");
                ts = timestamp();
                dateStr = ts.split("T")[0];
                agencyRef = db.collection("agency_deposits").doc(key);
                return [2 /*return*/, db.runTransaction(function (transaction) { return __awaiter(_this, void 0, void 0, function () {
                        var agencySnap, agencyData, currentBal, newBal, movRef, movementData;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, transaction.get(agencyRef)];
                                case 1:
                                    agencySnap = _a.sent();
                                    if (!agencySnap.exists) {
                                        throw new Error("La agencia \"".concat(cleanAgency, "\" no tiene cuenta de dep\u00F3sito."));
                                    }
                                    agencyData = agencySnap.data();
                                    currentBal = roundMoney(agencyData.currentBalance || 0);
                                    if (numAmount > currentBal + 0.005) {
                                        throw new Error("No se puede devolver m\u00E1s del saldo disponible (".concat(currentBal.toFixed(2), " \u20AC)."));
                                    }
                                    newBal = roundMoney(currentBal - numAmount);
                                    transaction.update(agencyRef, {
                                        currentBalance: newBal,
                                        totalReturned: roundMoney((agencyData.totalReturned || 0) + numAmount),
                                        updatedAt: ts
                                    });
                                    movRef = agencyRef.collection("movements").doc();
                                    movementData = {
                                        id: movRef.id,
                                        type: "BALANCE_RETURN",
                                        amount: -numAmount,
                                        concept: "Devoluci\u00F3n a la agencia: ".concat(reason),
                                        reference: String(reference || "").trim(),
                                        paymentMethod: String(paymentMethod || "").trim(),
                                        balanceAfter: newBal,
                                        date: dateStr,
                                        timestamp: ts,
                                        reason: String(reason || "").trim()
                                    };
                                    transaction.set(movRef, movementData);
                                    return [2 /*return*/, { success: true, newAgencyBalance: newBal, returnedAmount: numAmount, movement: movementData }];
                            }
                        });
                    }); })];
            });
        });
    }
    /* Anular un reintegro registrado por error (solo reintegros sin reserva asociada) */
    function annulRefundMovement(_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var cleanAgency, key, ts, dateStr, agencyRef, origRef;
            var _this = this;
            var db = _b.db, agencyName = _b.agencyName, movementId = _b.movementId, _c = _b.timestamp, timestamp = _c === void 0 ? function () { return new Date().toISOString(); } : _c;
            return __generator(this, function (_d) {
                cleanAgency = (agencyName || "").trim();
                key = normalizeAgencyKey(cleanAgency);
                if (!key)
                    throw new Error("Debes especificar la agencia.");
                if (!movementId)
                    throw new Error("Falta el movimiento a anular.");
                ts = timestamp();
                dateStr = ts.split("T")[0];
                agencyRef = db.collection("agency_deposits").doc(key);
                origRef = agencyRef.collection("movements").doc(movementId);
                return [2 /*return*/, db.runTransaction(function (transaction) { return __awaiter(_this, void 0, void 0, function () {
                        var _a, agencySnap, origSnap, orig, amt, agencyData, newBal, movRef, movementData;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, Promise.all([transaction.get(agencyRef), transaction.get(origRef)])];
                                case 1:
                                    _a = __read.apply(void 0, [_b.sent(), 2]), agencySnap = _a[0], origSnap = _a[1];
                                    if (!agencySnap.exists)
                                        throw new Error("La agencia \"".concat(cleanAgency, "\" no tiene cuenta de dep\u00F3sito."));
                                    if (!origSnap.exists)
                                        throw new Error("El movimiento ya no existe.");
                                    orig = origSnap.data();
                                    if (orig.type !== "RESERVATION_REFUND")
                                        throw new Error("Solo se pueden anular reintegros.");
                                    if (orig.annulled)
                                        throw new Error("Este reintegro ya está anulado.");
                                    if (orig.reservationId)
                                        throw new Error("Este reintegro está ligado a una reserva: anúlalo desde la reserva.");
                                    amt = roundMoney(Math.abs(orig.amount || 0));
                                    agencyData = agencySnap.data();
                                    newBal = roundMoney((agencyData.currentBalance || 0) - amt);
                                    transaction.update(agencyRef, {
                                        currentBalance: newBal,
                                        totalConsumed: roundMoney((agencyData.totalConsumed || 0) + amt),
                                        updatedAt: ts
                                    });
                                    transaction.update(origRef, { annulled: true, annulledAt: ts });
                                    movRef = agencyRef.collection("movements").doc();
                                    movementData = {
                                        id: movRef.id,
                                        type: "REFUND_ANNULMENT",
                                        amount: -amt,
                                        annulsMovementId: movementId,
                                        concept: "Anulaci\u00F3n de reintegro err\u00F3neo (".concat(orig.date || "", ")"),
                                        balanceAfter: newBal,
                                        date: dateStr,
                                        timestamp: ts
                                    };
                                    transaction.set(movRef, movementData);
                                    return [2 /*return*/, { success: true, newAgencyBalance: newBal, movement: movementData }];
                            }
                        });
                    }); })];
            });
        });
    }
    var service = {
        normalizeAgencyKey: normalizeAgencyKey,
        roundMoney: roundMoney,
        getAgencyDeposit: getAgencyDeposit,
        getAllAgencyDeposits: getAllAgencyDeposits,
        getAgencyMovements: getAgencyMovements,
        registerDepositPayment: registerDepositPayment,
        deductIndividualReservation: deductIndividualReservation,
        applyDepositToReservation: applyDepositToReservation,
        refundDepositToAgency: refundDepositToAgency,
        returnBalanceToAgency: returnBalanceToAgency,
        annulRefundMovement: annulRefundMovement
    };
    if (typeof module !== "undefined" && module.exports) {
        module.exports = service;
    }
    root.AgencyDepositService = service;
})(typeof window !== "undefined" ? window : globalThis);
