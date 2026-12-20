/**
 * ═══════════════════════════════════════════════════════════
 * NEXUS GROUPS — Split Series Reservation Service
 * ═══════════════════════════════════════════════════════════
 * Handles atomic, idempotent and traceable splitting of
 * multi-segment quotes into individual confirmed reservations.
 * ═══════════════════════════════════════════════════════════
 */

(function (global) {
  "use strict";

  // Helper: robust date generator for stay nights using pure UTC
  function generateDatesLocal(start, end) {
    var arr = [];
    if (!start || !end) return arr;
    var s = String(start).split("T")[0].trim();
    var e = String(end).split("T")[0].trim();
    var partsS = s.includes("-") ? s.split("-") : s.split("/");
    var partsE = e.includes("-") ? e.split("-") : e.split("/");
    
    var yS, mS, dS, yE, mE, dE;
    if (partsS[0].length === 4) {
      yS = Number(partsS[0]); mS = Number(partsS[1]); dS = Number(partsS[2]);
    } else {
      dS = Number(partsS[0]); mS = Number(partsS[1]); yS = Number(partsS[2]);
    }
    if (partsE[0].length === 4) {
      yE = Number(partsE[0]); mE = Number(partsE[1]); dE = Number(partsE[2]);
    } else {
      dE = Number(partsE[0]); mE = Number(partsE[1]); yE = Number(partsE[2]);
    }

    if (isNaN(yS) || isNaN(mS) || isNaN(dS) || isNaN(yE) || isNaN(mE) || isNaN(dE)) return arr;

    var dt = new Date(Date.UTC(yS, mS - 1, dS));
    var endDt = new Date(Date.UTC(yE, mE - 1, dE));
    while (dt < endDt) {
      arr.push(dt.toISOString().split('T')[0]);
      dt.setUTCDate(dt.getUTCDate() + 1);
    }
    return arr;
  }

  // Helper: calculate segment total price using parent config
  function calculateSegmentTotal(budget, seg) {
    var segmentRoomCounts = {};
    var allocations = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
      ? seg.roomAllocations
      : [{ roomType: seg.roomType || 'DOBLE DE USO INDIVIDUAL', rooms: Number(seg.rooms || seg.pax || 0) }];
    
    allocations.forEach(function (alloc) {
      var rType = (alloc.roomType || 'DOBLE DE USO INDIVIDUAL').toUpperCase();
      segmentRoomCounts[rType] = (segmentRoomCounts[rType] || 0) + Number(alloc.rooms || 0);
    });

    var dates = generateDatesLocal(seg.in, seg.out);
    var total = 0;

    dates.forEach(function (d) {
      var config = budget.dailyConfig?.[d] || {};
      Object.entries(segmentRoomCounts).forEach(function ([type, count]) {
        if (count > 0) {
          var price = 0;
          var gratuities = 0;
          var discount = 0;
          var regime = config.board || budget["Régimen"] || "AD";
          var regimeShort = regime.split(' ')[0];

          if (config.prices) {
            var pk = Object.keys(config.prices).find(function (k) {
              return k.trim().toLowerCase() === type.trim().toLowerCase();
            });
            price = pk ? parseFloat(config.prices[pk] || 0) : 0;
            
            var gratKey = config.gratuities ? Object.keys(config.gratuities).find(function (k) {
              return k.trim().toLowerCase() === type.trim().toLowerCase();
            }) : null;
            gratuities = gratKey ? parseInt(config.gratuities[gratKey] || 0) : 0;

            var discKey = config.discounts ? Object.keys(config.discounts).find(function (k) {
              return k.trim().toLowerCase() === type.trim().toLowerCase();
            }) : null;
            discount = discKey ? parseFloat(config.discounts[discKey] || 0) : 0;
          }

          // Fallback to ratesOnlyGrid
          if (price === 0 && budget.ratesOnlyGrid) {
            var boardKey = regimeShort;
            var grid = budget.ratesOnlyGrid;
            if (grid[boardKey]) {
              var gridPk = Object.keys(grid[boardKey]).find(function (k) {
                return k.trim().toLowerCase() === type.trim().toLowerCase();
              });
              if (gridPk) price = parseFloat(grid[boardKey][gridPk] || 0);
            }
            if (price === 0) {
              var fallbackBoard = (budget["Régimen"] || "AD").split(' ')[0];
              if (grid[fallbackBoard]) {
                var gridPk2 = Object.keys(grid[fallbackBoard]).find(function (k) {
                  return k.trim().toLowerCase() === type.trim().toLowerCase();
                });
                if (gridPk2) price = parseFloat(grid[fallbackBoard][gridPk2] || 0);
              }
            }
          }

          var payingRooms = Math.max(0, count - gratuities);
          var lineTotal = payingRooms * price * (1 - discount / 100);
          total += lineTotal;
        }
      });
    });

    return total;
  }

  // Describe el depósito real del grupo (según su plan de pagos) para el aviso y el historial de confirmación
  function describeConfirmationDeposit(budget) {
    if (budget && budget.Es_Credito) return "las condiciones de crédito acordadas están en vigor";
    let plan = [];
    try {
      plan = Array.isArray(budget && budget.PaymentPlan_JSON) ? budget.PaymentPlan_JSON : JSON.parse((budget && budget.PaymentPlan_JSON) || "[]");
    } catch (e) { plan = []; }
    plan = (plan || []).filter(row => row && (Number(row.percent) > 0 || Number(row.amount) > 0));
    if (!plan.length) return "los pagos acordados para confirmar están abonados";
    const stays = new Set(plan.map(row => row.stayId || ""));
    if (stays.size > 1) return "los depósitos iniciales de cada estancia están abonados";
    const first = plan[0];
    const pct = Number(first.percent) || 0;
    const fmtPct = String(Math.round(pct * 100) / 100).replace(".", ",");
    const amount = Number(first.amount) || 0;
    const fmtAmount = amount > 0 ? amount.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €" : "";
    const detail = [pct > 0 ? fmtPct + " %" : "", fmtAmount].filter(Boolean).join(", ");
    const noun = pct >= 100 || plan.length === 1 ? "el pago" : "el depósito";
    return noun + (detail ? " (" + detail + ")" : "") + " está abonado";
  }

  // Whitelist of fields to copy explicitly to prevent dirty properties cloning
  const COPY_WHITELIST = [
    "agreementTerms", "incentiveAgreementId", "incentiveAgreementScope", "Com_Nombre_Contacto", "Com_Email_Contacto", "Com_Telefono_Contacto", "Com_Notas",
    "Empresa/Agencia", "Régimen", "Segment.", "Hotel_Asignado", "Hotel",
    "Fiscal_RazonSocial", "Fiscal_CIF", "Fiscal_Direccion", "Fiscal_CP", "Fiscal_Poblacion",
    "ratesOnlyGrid", "Com_Comercial", "Com_Vencimiento_Rel", "hiddenGridCols", "hiddenGridRows", "contractClauseVersion"
  ];

  /**
   * splitAndConfirmMultiSegment: splits a confirmed series into individual reservations
   */
  async function splitAndConfirmMultiSegment({ budgetId, db, confirmedBy, confirmationSource, requestedStatus = "CONFIRMADO", reservationIds = null }) {
    if (!budgetId || !db) {
      throw new Error("Parámetros insuficientes: se requiere budgetId y db.");
    }

    let serverTimestampVal = new Date();
    if (global.firebase && global.firebase.firestore && global.firebase.firestore.FieldValue) {
      serverTimestampVal = global.firebase.firestore.FieldValue.serverTimestamp();
    } else if (db.app && db.app.firebase_ && db.app.firebase_.firestore && db.app.firebase_.firestore.FieldValue) {
      serverTimestampVal = db.app.firebase_.firestore.FieldValue.serverTimestamp();
    }

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Perform transaction
    await db.runTransaction(async (transaction) => {
      const parentDocRef = db.collection("groups").doc(budgetId);
      const parentSnapshot = await transaction.get(parentDocRef);
      
      if (!parentSnapshot.exists) {
        throw new Error(`El presupuesto original ${budgetId} no existe.`);
      }

      const parentData = parentSnapshot.data();

      // Check if already split
      if (parentData.splitCompleted === true || parentData.status === "DESGLOSADO") {
        throw new Error(`Esta serie ya ha sido desglosada previamente.`);
      }

      // Check if eligible (multi-segment with active segments > 1)
      const allSegments = parentData.segments || [];
      const activeSegments = allSegments.filter(seg => {
        const hasId = seg.id && String(seg.id).trim() !== "";
        const hasDates = seg.in && seg.out && seg.in < seg.out;
        
        let hasRooms = false;
        const allocations = Array.isArray(seg.roomAllocations) ? seg.roomAllocations : [];
        if (allocations.length > 0) {
          hasRooms = allocations.some(a => Number(a.rooms || 0) > 0);
        } else {
          hasRooms = Number(seg.rooms || seg.pax || 0) > 0;
        }

        return hasId && hasDates && hasRooms;
      });

      if (activeSegments.length <= 1) {
        throw new Error("El presupuesto no califica para desglose automático (se requiere más de una estancia activa).");
      }

      // Verify unique group codes in segments
      const seenCodes = new Set();
      if (reservationIds && (reservationIds.size !== activeSegments.length ||
          activeSegments.some(seg => !reservationIds.has(String(seg.contractKey || seg.id))))) {
        throw new Error("Las estancias de la serie han cambiado. Revisa los números de reserva y vuelve a confirmar.");
      }
      const childIds = activeSegments.map(seg => String(
        reservationIds?.get(String(seg.contractKey || seg.id)) || seg.id
      ).trim());
      if (childIds.some(id => !id || id.includes("/") || id.toUpperCase() === budgetId.toUpperCase() || /^PRES-/i.test(id))) {
        throw new Error("Introduce un número de reserva válido para cada estancia.");
      }
      childIds.forEach(id => {
        const code = id.toUpperCase();
        if (seenCodes.has(code)) {
          throw new Error(`La serie contiene códigos de grupo duplicados: ${code}`);
        }
        seenCodes.add(code);
      });

      // Verify conflicts with existing documents in database
      const childDocs = [];
      for (let i = 0; i < activeSegments.length; i++) {
        const seg = activeSegments[i];
        const childId = childIds[i];
        const childDocRef = db.collection("groups").doc(childId);
        const childSnapshot = await transaction.get(childDocRef);
        
        if (childSnapshot.exists) {
          const childData = childSnapshot.data();
          if (childData.parentSeriesId !== budgetId) {
            throw new Error(`Conflicto de código: Ya existe una reserva con el código ${childId} asociada a otro grupo.`);
          }
        }
        childDocs.push({ ref: childDocRef, seg, childId, index: i });
      }

      // Pricing validation and child generation
      let childTotalsSum = 0;
      const childWrites = [];

      childDocs.forEach(({ ref, seg, childId, index }) => {
        const segmentRoomCounts = {};
        const allocations = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
          ? seg.roomAllocations
          : [{ roomType: seg.roomType || 'DOBLE DE USO INDIVIDUAL', rooms: Number(seg.rooms || seg.pax || 0) }];
        
        allocations.forEach(alloc => {
          const rType = (alloc.roomType || 'DOBLE DE USO INDIVIDUAL').toUpperCase();
          segmentRoomCounts[rType] = (segmentRoomCounts[rType] || 0) + Number(alloc.rooms || 0);
        });

        const dates = generateDatesLocal(seg.in, seg.out);
        const segmentDailyConfig = {};
        let segmentTotal = 0;
        const segmentRoomingList = [];

        dates.forEach(d => {
          const originalConf = parentData.dailyConfig?.[d] || {};
          segmentDailyConfig[d] = {
            board: originalConf.board || parentData["Régimen"] || "AD",
            prices: originalConf.prices || {},
            counts: segmentRoomCounts,
            gratuities: originalConf.gratuities || {},
            discounts: originalConf.discounts || {}
          };

          Object.entries(segmentRoomCounts).forEach(([type, count]) => {
            if (count > 0) {
              let price = 0;
              let gratuities = 0;
              let discount = 0;
              const regime = originalConf.board || parentData["Régimen"] || "AD";
              const regimeShort = regime.split(' ')[0];

              if (originalConf.prices) {
                const pk = Object.keys(originalConf.prices).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                price = pk ? parseFloat(originalConf.prices[pk] || 0) : 0;
                
                const gratKey = originalConf.gratuities ? Object.keys(originalConf.gratuities).find(k => k.trim().toLowerCase() === type.trim().toLowerCase()) : null;
                gratuities = gratKey ? parseInt(originalConf.gratuities[gratKey] || 0) : 0;

                const discKey = originalConf.discounts ? Object.keys(originalConf.discounts).find(k => k.trim().toLowerCase() === type.trim().toLowerCase()) : null;
                discount = discKey ? parseFloat(originalConf.discounts[discKey] || 0) : 0;
              }

              // Fallback to ratesOnlyGrid
              if (price === 0 && parentData.ratesOnlyGrid) {
                const boardKey = regimeShort;
                const grid = parentData.ratesOnlyGrid;
                if (grid[boardKey]) {
                  const gridPk = Object.keys(grid[boardKey]).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                  if (gridPk) price = parseFloat(grid[boardKey][gridPk] || 0);
                }
                if (price === 0) {
                  const fallbackBoard = (parentData["Régimen"] || "AD").split(' ')[0];
                  if (grid[fallbackBoard]) {
                    const gridPk2 = Object.keys(grid[fallbackBoard]).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                    if (gridPk2) price = parseFloat(grid[fallbackBoard][gridPk2] || 0);
                  }
                }
              }

              const payingRooms = Math.max(0, count - gratuities);
              const lineTotal = payingRooms * price * (1 - discount / 100);
              segmentTotal += lineTotal;

              const paxPerRoom = type.toLowerCase().includes("individual") ? 1 : 2;

              if (payingRooms > 0) {
                segmentRoomingList.push({
                  id: Date.now() + Math.random() + index,
                  hotel: parentData.Hotel_Asignado || parentData.Hotel || "Sercotel Guadiana",
                  type: type.toUpperCase(),
                  dateIn: d,
                  dateOut: d,
                  qty: payingRooms,
                  regime: regimeShort,
                  price: price,
                  pax: paxPerRoom,
                  nights: 1,
                  total: lineTotal.toFixed(2),
                  isService: false,
                  comision: 0
                });
              }

              if (gratuities > 0) {
                segmentRoomingList.push({
                  id: Date.now() + Math.random() + index + 0.5,
                  hotel: parentData.Hotel_Asignado || parentData.Hotel || "Sercotel Guadiana",
                  type: type.toUpperCase() + " (GRATUIDAD)",
                  dateIn: d,
                  dateOut: d,
                  qty: gratuities,
                  regime: regimeShort,
                  price: 0,
                  pax: paxPerRoom,
                  nights: 1,
                  total: "0.00",
                  isService: false,
                  comision: 0
                });
              }
            }
          });
        });

        const contractKey = String(seg.contractKey || seg.id);
        const contractTotal = parentData.seriesContractTotals?.[contractKey];
        if (parentData.seriesPaymentMode === "independent" && Number.isFinite(contractTotal)) {
          segmentTotal = contractTotal;
        }
        childTotalsSum += segmentTotal;

        const childData = {
          Reserva: childId,
          uid: childId,
          "Nombre del Grupo": `${parentData["Nombre del Grupo"] || "Sin Nombre"} - ${seg.travelerGroupId || seg.id}`.toUpperCase(),
          Entrada: seg.in,
          Salida: seg.out,
          "Pax.": String(seg.pax || 0),
          declaredPax: String(seg.pax || 0),
          roomCounts: segmentRoomCounts,
          dailyConfig: segmentDailyConfig,
          "Importe(*)": String(segmentTotal.toFixed(2)),
          "RoomingList_JSON": JSON.stringify(segmentRoomingList),
          Estado: requestedStatus === "TENTATIVA" ? "Tentativa" : "Confirmado",
          Com_Estado_Interno: requestedStatus,
          isMultiSegment: false,
          segments: [],
          
          // Traceability
          parentSeriesId: budgetId,
          sourceQuoteId: budgetId,
          Presupuesto_Origen: budgetId,
          isSeriesSegment: true,
          segmentIndex: index,
          confirmedAt: serverTimestampVal,
          confirmedBy: confirmedBy || "Sistema",
          confirmationSource: confirmationSource || "Directa",
          createdAt: serverTimestampVal,
          updatedAt: serverTimestampVal
        };

        COPY_WHITELIST.forEach(key => {
          if (parentData[key] !== undefined) {
            childData[key] = parentData[key];
          }
        });

        if (parentData.seriesPaymentMode === "independent") {
          const plan = Array.isArray(parentData.PaymentPlan_JSON)
            ? parentData.PaymentPlan_JSON : JSON.parse(parentData.PaymentPlan_JSON || "[]");
          childData.Es_Credito = Boolean(parentData.Es_Credito);
          childData.PaymentPlan_JSON = JSON.stringify(plan.filter(row => row.stayId === contractKey));
          const terms = parentData.seriesOperationalTerms?.[contractKey];
          if (terms) {
            childData.operationalTerms = terms;
            const arrival = new Date(seg.in + "T00:00:00Z");
            if (Number.isFinite(terms.release) && !Number.isNaN(arrival.getTime())) {
              arrival.setUTCDate(arrival.getUTCDate() - terms.release);
              childData.Com_Vencimiento_Rel = arrival.toISOString().slice(0, 10);
            }
          }
        }

        childData.tracking = JSON.stringify([
          {
            id: Date.now(),
            date: formattedDate,
            text: `Confirmada y registrada individualmente desglosada de la serie ${parentData.Reserva || parentData.uid || ""}.`
          }
        ]);

        childWrites.push({ ref, data: childData });
      });

      // Helper to parse amounts formatted with dots and commas (Spanish locale)
      const parseAmount = (val) => {
        if (!val) return 0;
        if (typeof val === 'number') return val;
        let str = String(val).trim();
        if (str.indexOf(',') !== -1) {
          str = str.replace(/\./g, '').replace(/,/g, '.');
        }
        const num = parseFloat(str);
        return isNaN(num) ? 0 : num;
      };

      const parentTotal = parseAmount(parentData["Importe(*)"]);
      if (Math.abs(childTotalsSum - parentTotal) > 0.05) {
        throw new Error(`Reconciliación fallida: La suma de subtotales desglosados (€${childTotalsSum.toFixed(2)}) difiere del total estimado del presupuesto (€${parentTotal.toFixed(2)}).`);
      }

      childWrites.forEach(({ ref, data }) => {
        transaction.set(ref, data);
      });

      let parentTrack = [];
      try {
        if (typeof parentData.tracking === 'string') {
          parentTrack = JSON.parse(parentData.tracking || "[]");
        } else if (Array.isArray(parentData.tracking)) {
          parentTrack = parentData.tracking;
        }
      } catch (e) {}

      parentTrack.unshift({
        id: Date.now(),
        date: formattedDate,
        text: `Serie confirmada y desglosada en reservas individuales: ${childIds.join(', ')}`
      });

      const parentUpdates = {
        Com_Estado_Interno: "DESGLOSADO",
        status: "DESGLOSADO",
        Estado: "Desglosado",
        excludeFromStatistics: true,
        splitCompleted: true,
        splitAt: serverTimestampVal,
        splitBy: confirmedBy || "Sistema",
        childReservationIds: childIds,
        tracking: JSON.stringify(parentTrack)
      };

      transaction.update(parentDocRef, parentUpdates);
    });
  }

  /**
   * confirmBudget: unified confirmation coordinator
   */
  async function confirmBudget({ budgetId, requestedStatus, confirmationSource, db, confirmedBy, manualReservationId, reservationIds }) {
    if (!budgetId || !db) {
      throw new Error("Parámetros insuficientes para la confirmación.");
    }

    const docRef = db.collection("groups").doc(budgetId);
    const snapshot = await docRef.get();
    
    if (!snapshot.exists) {
      throw new Error(`El presupuesto ${budgetId} no existe.`);
    }

    const budget = snapshot.data();

    // Revalidate already split
    if (budget.splitCompleted === true || budget.status === "DESGLOSADO" || budget.Com_Estado_Interno === "DESGLOSADO") {
      throw new Error("Esta serie ya ha sido desglosada previamente.");
    }

    requestedStatus = String(requestedStatus || "").trim().toUpperCase();
    const hasReservation = !/^(PRES|COT)-/i.test(String(budget.Reserva || budgetId)) && budget.isBudget !== true;
    const allowed = hasReservation ? ["TENTATIVA", "CONFIRMADO", "CANCELADO"] : ["PROSPECTO", "PENDIENTE", "PRESUPUESTO", "ENVIADO", "SEGUIMIENTO", "DESESTIMADO", "CANCELADO", "CADUCADO", "TENTATIVA", "CONFIRMADO"];
    if (!allowed.includes(requestedStatus)) throw new Error("Estado no válido para la fase actual del grupo.");
    const previousStatus = (budget.Com_Estado_Interno || budget.Estado || "").toUpperCase();

    if (requestedStatus === "CONFIRMADO" && previousStatus !== "CONFIRMADO") {
      if (typeof window !== "undefined" && !window.confirm("Confirmo que " + describeConfirmationDeposit(budget) + " y que el cliente ha aceptado las condiciones. ¿Pasar a Confirmado?")) {
        throw new Error("Confirmación cancelada: no se han declarado cumplidos los requisitos.");
      }
    }

    // Check if any segment is active (has dates & rooms) but lacks ID
    const allSegments = budget.segments || [];
    allSegments.forEach((seg, i) => {
      const hasDates = seg.in && seg.out && seg.in < seg.out;
      let hasRooms = false;
      const allocations = Array.isArray(seg.roomAllocations) ? seg.roomAllocations : [];
      if (allocations.length > 0) {
        hasRooms = allocations.some(a => Number(a.rooms || 0) > 0);
      } else {
        hasRooms = Number(seg.rooms || seg.pax || 0) > 0;
      }
      
      if (hasDates && hasRooms && (!seg.id || String(seg.id).trim() === "")) {
        throw new Error(`El segmento ${i + 1} tiene fechas y habitaciones configuradas pero carece de un código de grupo (ID) válido.`);
      }
    });

    const activeSegments = allSegments.filter(seg => {
      const hasId = seg.id && String(seg.id).trim() !== "";
      const hasDates = seg.in && seg.out && seg.in < seg.out;
      
      let hasRooms = false;
      const allocations = Array.isArray(seg.roomAllocations) ? seg.roomAllocations : [];
      if (allocations.length > 0) {
        hasRooms = allocations.some(a => Number(a.rooms || 0) > 0);
      } else {
        hasRooms = Number(seg.rooms || seg.pax || 0) > 0;
      }
      return hasId && hasDates && hasRooms;
    });

    const isMulti = budget.isMultiSegment === true && activeSegments.length > 1;

    // DESGLOSE CONDITIONAL check:
    // Only split if isMulti segment, requestedStatus is "CONFIRMADO", and previousStatus is NOT "CONFIRMADO".
    // This blocks split execution if someone is only updating/saving changes on an already confirmed quote.
    const isTransitioningToConfirmed = ["TENTATIVA", "CONFIRMADO"].includes(requestedStatus) && previousStatus !== requestedStatus;

    if (isMulti && isTransitioningToConfirmed) {
      const stayKeys = activeSegments.map(segment => String(segment.contractKey || segment.id));
      if (new Set(stayKeys).size !== stayKeys.length) {
        throw new Error("La serie contiene códigos de grupo duplicados.");
      }
      // Localizadores PMS elegidos en el formulario de confirmación (uno por grupo)
      const chosenIds = reservationIds instanceof Map ? reservationIds : null;
      if (chosenIds && stayKeys.some(key => !String(chosenIds.get(key) || '').trim())) {
        throw new Error("Falta el localizador PMS de algún grupo.");
      }
      const childIds = activeSegments.map((segment, index) => {
        if (chosenIds) return String(chosenIds.get(stayKeys[index])).trim();
        const currentId = String(segment.id).trim();
        if (typeof window === "undefined" || !/^[A-Z]$|^G\d+$/i.test(currentId)) return currentId;
        const id = window.prompt(`Número de reserva PMS para la estancia ${index + 1} (${segment.in} – ${segment.out})`);
        if (!id?.trim()) throw new Error("Operación cancelada. Cada estancia requiere su número de reserva PMS.");
        return id.trim();
      });
      const msg = `Se crearán ${childIds.length} reservas independientes: ${childIds.join(", ")}. ¿Deseas continuar?`;

      let userAccepted = false;
      if (chosenIds) {
        userAccepted = true; // ya revisado en el formulario de localizadores
      } else if (typeof window !== "undefined") {
        userAccepted = window.confirm(msg);
      } else {
        userAccepted = true; 
      }

      if (!userAccepted) {
        throw new Error("Operación cancelada por el usuario.");
      }

      await splitAndConfirmMultiSegment({
        budgetId,
        db,
        confirmedBy: confirmedBy || "Usuario",
        requestedStatus,
        confirmationSource: confirmationSource || "Interfaz",
        reservationIds: new Map(stayKeys.map((key, index) => [key, childIds[index]]))
      });

      return { split: true, childIds };
    } else if (isTransitioningToConfirmed) {
      // REGLA FUNDAMENTAL: Al confirmar un presupuesto individual, DEBE asignarse un número de reserva manual del PMS.
      // A partir de ese momento, la referencia única y válida del grupo es el Nº de Reserva.
      // El presupuesto original queda bloqueado en modo de mera consulta histórica y no se modifica más.
      const isBudgetDoc = !hasReservation;

      let pmsReserva = (typeof manualReservationId !== "undefined" && manualReservationId) ? String(manualReservationId).trim() : "";
      if (isBudgetDoc && !budget.convertedToReservation && !pmsReserva) {
        if (typeof window !== "undefined") {
          const promptMsg = "Introduce el NÚMERO DE RESERVA DEL PMS para pasar este grupo a " + requestedStatus + ":\n\n(A partir de este momento, la referencia única y válida oficial del grupo será este número de reserva)";
          const inputVal = window.prompt(promptMsg);
          if (inputVal === null || !inputVal.trim()) {
            throw new Error("Confirmación cancelada: Se requiere un número de reserva del PMS.");
          }
          pmsReserva = inputVal.trim();
        }
      }

      if (isBudgetDoc && (!pmsReserva || pmsReserva === budgetId)) throw new Error("Debes asignar un número de reserva PMS para entrar en fase operativa.");

      const now = new Date();
      const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      let track = [];
      try {
        if (typeof budget.tracking === 'string') track = JSON.parse(budget.tracking || "[]");
        else if (Array.isArray(budget.tracking)) track = budget.tracking;
      } catch (e) {}

      let serverTimestampVal = new Date();
      if (global.firebase && global.firebase.firestore && global.firebase.firestore.FieldValue) {
        serverTimestampVal = global.firebase.firestore.FieldValue.serverTimestamp();
      } else if (db.app && db.app.firebase_ && db.app.firebase_.firestore && db.app.firebase_.firestore.FieldValue) {
        serverTimestampVal = db.app.firebase_.firestore.FieldValue.serverTimestamp();
      }

      // Asegurar que los cargos extra de la estancia (extraCharges) estén incorporados en RoomingList_JSON al confirmar
      let reconciledRLJson = budget.RoomingList_JSON;
      if (Array.isArray(budget.extraCharges) && budget.extraCharges.length > 0) {
        try {
          const currentRL = JSON.parse(budget.RoomingList_JSON || "[]");
          if (Array.isArray(currentRL)) {
            const existingIds = new Set();
            const existingConcepts = new Set();
            currentRL.forEach(it => {
              if (!it) return;
              if (it.id !== undefined && it.id !== null) existingIds.add(String(it.id));
              if (it.sourceBudgetItemId !== undefined && it.sourceBudgetItemId !== null) existingIds.add(String(it.sourceBudgetItemId));
              if (it.isService) {
                const c = String(it.type || it.concept || "").trim().toUpperCase();
                if (c) existingConcepts.add(c);
              }
            });
            const stayDates = generateDatesLocal(budget.Entrada, budget.Salida);
            const firstDate = stayDates[0] || String(budget.Entrada || "").split("T")[0] || "";
            const hotelName = budget.Hotel_Asignado || budget.Hotel || "Sercotel Guadiana";
            const added = [];
            budget.extraCharges.forEach((ext, extIdx) => {
              if (!ext) return;
              const conceptRaw = (ext.concept || ext.description || ext.type || "").trim();
              const conceptNorm = conceptRaw.toUpperCase();
              const rawUnits = ext.units !== undefined && ext.units !== '' ? Number(ext.units) : (ext.qty !== undefined && ext.qty !== '' ? Number(ext.qty) : (ext.pax !== undefined && ext.pax !== '' ? Number(ext.pax) : 1));
              const qty = (!isNaN(rawUnits) && rawUnits > 0) ? rawUnits : 1;
              const hasUnitPrice = ext.unitPrice !== undefined && ext.unitPrice !== '' && !isNaN(Number(ext.unitPrice));
              const rawPrice = parseFloat(ext.price) || 0;
              const unitPrice = hasUnitPrice ? Number(ext.unitPrice) : (qty > 1 && rawPrice > 0 ? +(rawPrice / qty).toFixed(4) : rawPrice);
              const lineTotal = hasUnitPrice ? (qty * unitPrice) : rawPrice;
              if (!conceptRaw && lineTotal === 0) return;
              const baseId = ext.id !== undefined && ext.id !== null ? ext.id : `ext_${extIdx}`;
              if (existingIds.has(String(baseId)) || (!ext.id && existingConcepts.has(conceptNorm))) return;
              const sc = ext.scope || (ext.date === 'daily' ? 'daily' : (ext.date && ext.date !== 'Todas' ? ext.date : 'total'));
              const iva = ext.iva !== undefined ? Number(ext.iva) : 10;
              const typeLabel = conceptNorm || "CARGO EXTRA";
              if (sc === 'daily' && stayDates.length > 0) {
                stayDates.forEach(d => {
                  const dayExtId = `${baseId}_${d}`;
                  if (existingIds.has(String(dayExtId))) return;
                  added.push({
                    id: dayExtId,
                    sourceBudgetItemId: baseId,
                    hotel: hotelName,
                    type: typeLabel,
                    dateIn: d,
                    dateOut: d,
                    qty: qty,
                    pax: 1,
                    regime: "-",
                    price: unitPrice,
                    iva: iva,
                    nights: 1,
                    total: lineTotal.toFixed(2),
                    isService: true,
                    isEconomicItem: true,
                    isEconomicRepresentation: true,
                    isAccommodation: false
                  });
                });
              } else {
                const isSpecificDate = /^\d{4}-\d{2}-\d{2}$/.test(sc) ? sc : (/^\d{4}-\d{2}-\d{2}$/.test(ext.date || '') ? ext.date : '');
                const targetDate = isSpecificDate || firstDate;
                added.push({
                  id: baseId,
                  sourceBudgetItemId: baseId,
                  hotel: hotelName,
                  type: typeLabel,
                  dateIn: targetDate,
                  dateOut: targetDate,
                  qty: qty,
                  pax: 1,
                  regime: "-",
                  price: unitPrice,
                  iva: iva,
                  nights: 1,
                  total: lineTotal.toFixed(2),
                  isService: true,
                  isEconomicItem: true,
                  isEconomicRepresentation: true,
                  isAccommodation: false
                });
              }
            });
            if (added.length > 0) {
              reconciledRLJson = JSON.stringify([...currentRL, ...added]);
            }
          }
        } catch (e) {}
      }

      if (pmsReserva && pmsReserva !== budgetId) {
        if (pmsReserva.toUpperCase().startsWith("PRES-") || pmsReserva.toUpperCase().startsWith("COT-")) {
          throw new Error("El número de reserva del PMS debe ser un localizador real (no puede ser un código de presupuesto PRES-).");
        }
        if (/[/\\.]/.test(pmsReserva)) {
          throw new Error("El número de reserva del PMS no puede contener barras ni puntos.");
        }

        const checkDoc = await db.collection("groups").doc(pmsReserva).get();
        if (checkDoc.exists && checkDoc.id !== budgetId) {
          throw new Error(`El número de reserva ${pmsReserva} ya existe en el sistema.`);
        }

        // 1. Crear documento de la reserva oficial en groups
        const reservationData = {
          ...budget,
          ...(reconciledRLJson ? { RoomingList_JSON: reconciledRLJson } : {}),
          id: pmsReserva,
          uid: pmsReserva,
          Reserva: pmsReserva,
          Presupuesto_Origen: budgetId,
          sourceQuoteId: budgetId,
          Com_Estado_Interno: requestedStatus,
          Estado: requestedStatus === "TENTATIVA" ? "Tentativa" : "Confirmado",
          isBudget: false,
          _diff: null,
          isCancelled: false,
          updatedAt: serverTimestampVal,
          tracking: JSON.stringify([
            {
              id: Date.now(),
              date: formattedDate,
              text: `Presupuesto ${budgetId} confirmado y asignado a reserva definitiva PMS: ${pmsReserva}`
            },
            ...track
          ])
        };
        delete reservationData.convertedToReservation;
        delete reservationData.targetReservationId;
        delete reservationData.isHistoricalBudget;
        delete reservationData.isReadOnly;

        const conversionBatch = db.batch();
        conversionBatch.set(db.collection("groups").doc(pmsReserva), reservationData);

        // 2. Marcar presupuesto original como bloqueado de mera consulta histórica
        const budgetUpdates = {
          Com_Estado_Interno: requestedStatus,
          Estado: requestedStatus === "TENTATIVA" ? "Tentativa" : "Confirmado",
          convertedToReservation: pmsReserva,
          targetReservationId: pmsReserva,
          isHistoricalBudget: true,
          isReadOnly: true,
          updatedAt: serverTimestampVal,
          tracking: JSON.stringify([
            {
              id: Date.now(),
              date: formattedDate,
              text: `Presupuesto confirmado y asignado a reserva definitiva PMS: ${pmsReserva}. Queda bloqueado en modo de mera consulta.`
            },
            ...track
          ])
        };
        conversionBatch.update(docRef, budgetUpdates);
        await conversionBatch.commit();

        // 3. Sincronización a MesaChef si procede
        if (typeof window !== "undefined" && window.MesaChefService && typeof window.MesaChefService.syncGroupToMesachef === "function") {
          try {
            await window.MesaChefService.syncGroupToMesachef(reservationData);
          } catch (syncErr) {
            console.warn("MesaChef sync after confirmation warning:", syncErr);
          }
        }

        return { split: false, converted: true, newReservationId: pmsReserva };
      } else {
        track.unshift({
          id: Date.now(),
          date: formattedDate,
          text: `Estado -> ${requestedStatus}${requestedStatus === "CONFIRMADO" ? " | Comercial declara que " + describeConfirmationDeposit(budget) + " y condiciones aceptadas: " + (confirmedBy || "Usuario") : ""}`
        });

        const updates = {
          Com_Estado_Interno: requestedStatus,
          Estado: requestedStatus === "TENTATIVA" ? "Tentativa" : "Confirmado",
          _diff: null,
          isCancelled: false,
          updatedAt: serverTimestampVal,
          tracking: JSON.stringify(track)
        };
        await docRef.update(updates);
        return { split: false, updates };
      }
    } else {
      // Normal update/save process: update status and timestamp in parent document
      const now = new Date();
      const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      let track = [];
      try {
        if (typeof budget.tracking === 'string') {
          track = JSON.parse(budget.tracking || "[]");
        } else if (Array.isArray(budget.tracking)) {
          track = budget.tracking;
        }
      } catch (e) {}

      track.unshift({
        id: Date.now(),
        date: formattedDate,
        text: `Estado -> ${requestedStatus}${requestedStatus === "CONFIRMADO" ? " | Comercial declara que " + describeConfirmationDeposit(budget) + " y condiciones aceptadas: " + (confirmedBy || "Usuario") : ""}`
      });

      let serverTimestampVal = new Date();
      if (global.firebase && global.firebase.firestore && global.firebase.firestore.FieldValue) {
        serverTimestampVal = global.firebase.firestore.FieldValue.serverTimestamp();
      } else if (db.app && db.app.firebase_ && db.app.firebase_.firestore && db.app.firebase_.firestore.FieldValue) {
        serverTimestampVal = db.app.firebase_.firestore.FieldValue.serverTimestamp();
      }

      const updates = {
        Com_Estado_Interno: requestedStatus,
        updatedAt: serverTimestampVal,
        tracking: JSON.stringify(track)
      };

      // Fecha de envío del presupuesto (se registra al pasar a ENVIADO desde otro estado)
      if (requestedStatus === "ENVIADO" && previousStatus !== "ENVIADO") {
        updates.Fecha_Envio = formattedDate.slice(0, 10);
      }

      if (requestedStatus === "CANCELADO" || requestedStatus === "DESESTIMADO" || requestedStatus === "CADUCADO") {
        updates.Estado = "ANULADA";
      } else if (requestedStatus === "CONFIRMADO") {
        updates.Estado = "Confirmado";
        updates._diff = null;
        updates.isCancelled = false;
      } else {
        updates.Estado = "Presupuesto";
      }

      await docRef.update(updates);
      return { split: false, updates };
    }
  }

  if (typeof exports !== 'undefined') {
    exports.splitAndConfirmMultiSegment = splitAndConfirmMultiSegment;
    exports.confirmBudget = confirmBudget;
  }
  global.splitAndConfirmMultiSegment = splitAndConfirmMultiSegment;
  global.confirmBudget = confirmBudget;

})(typeof window !== 'undefined' ? window : global);
