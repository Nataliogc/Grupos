(function () {
    const isLockedBudget = (g) => {
      if (!g) return false;
      const intEst = String(g.Com_Estado_Interno || "").toUpperCase().trim();
      const extEst = String(g.Estado || "").toUpperCase().trim();
      const effective = intEst || extEst;

      const isConfirmed = effective.includes("CONFIRM") || g.splitCompleted === true || effective === "DESGLOSADO";
      const isTentativa = effective.includes("TENTA") || effective.includes("TANTEO") || effective.includes("BLOQ") || effective.includes("OPCI");

      const res = String(g.Reserva || "").trim();
      const hasPmsId = (res !== "" && !res.toUpperCase().startsWith("PRES-")) ||
                       Boolean(g.convertedToReservation || g.targetReservationId || g.idPms || g.id_pms || g.Reserva_PMS) ||
                       Boolean((g.Presupuesto_Origen || g.sourceQuoteId) && res !== "" && !res.toUpperCase().startsWith("PRES-") && res !== String(g.Presupuesto_Origen || g.sourceQuoteId));

      const isExplicitReadOnly = Boolean(g.isHistoricalBudget || g.isReadOnly);

      return Boolean(isConfirmed || isTentativa || hasPmsId || isExplicitReadOnly);
    };

    function isBudgetRecord(g) {
        const est = (g.Estado || "").toUpperCase();
        const intEst = (g.Com_Estado_Interno || "").toUpperCase();

        return String(g.Reserva || "").startsWith("PRES-") ||
          Boolean(g.Presupuesto_Origen) ||
          Boolean(g.sourceQuoteId) ||
          est.includes("PRESUPUESTO") ||
          intEst.includes("PRESUPUESTO") ||
          intEst.includes("ENVIADO") ||
          intEst.includes("SEGUIMIENTO") ||
          intEst.includes("PENDIENTE");
    }
    function isActiveBudget(g, today) {
        if (!isBudgetRecord(g) || isLockedBudget(g) || g.excludeFromStatistics === true) return false;
        const status = String(g.Com_Estado_Interno || "").trim().toUpperCase() || String(g.Estado || "").trim().toUpperCase();
        if (["CANCEL", "ANUL", "GASTOS", "DESESTIMADO", "BAJA", "CADUCADO", "DESGLOSADO"].some(v => status.includes(v))) return false;
        if (["PRESUPUESTO", "PENDIENTE", "ENVIADO", "SEGUIMIENTO"].some(v => status.includes(v))) return true;
        let departure = g.Salida || g.Entrada;
        if (g.isMultiSegment && Array.isArray(g.segments) && g.segments.length) {
            departure = g.segments.filter(s => s.in && s.out && s.in < s.out).map(s => s.out).sort().pop();
        }
        return !departure || departure >= today;
    }
    // Presupuestos cuya reserva definitiva ya está en la lista: no deben contarse ni verse dos veces
    function convertedBudgetIds(groups) {
        const idOf = g => String(g.Reserva || g.uid || g.id || "").trim().toUpperCase();
        const isQuote = id => /^(PRES|COT)-/.test(id);
        const reservations = groups.filter(g => idOf(g) && !isQuote(idOf(g)));
        const reservationIds = new Set(reservations.map(idOf));
        const origins = new Set();
        const converted = new Set();
        reservations.forEach(g => [g.Presupuesto_Origen, g.sourceQuoteId].forEach(id => {
            const origin = String(id || "").trim().toUpperCase();
            if (isQuote(origin)) origins.add(origin);
        }));
        groups.forEach(g => {
            const id = idOf(g);
            if (!isQuote(id)) return;
            const linked = [g.convertedToReservation, g.targetReservationId]
                .some(res => res && reservationIds.has(String(res).trim().toUpperCase()));
            // Sin marca de conversión solo se oculta si está confirmado o en tentativa; ofertas abiertas y series siguen visibles
            const status = String(g.Com_Estado_Interno || g.Estado || "").toUpperCase();
            if (linked || (origins.has(id) && /CONFIRM|TENTA/.test(status))) converted.add(id);
        });
        return converted;
    }
    window.NexusBudgetStatus = {convertedBudgetIds, isActiveBudget, isLockedBudget, isBudgetRecord};
})();
