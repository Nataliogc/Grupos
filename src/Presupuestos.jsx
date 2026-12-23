
    const { useState, useEffect, useMemo } = React;

    // --- FIREBASE ---
    const db = window.db;

    const ContactFollowUp = ({ group }) => {
      const savedDate = toInputDate(group.Com_Seguimiento ?? group.Contacto_Fecha ?? "");
      const [date, setDate] = useState(savedDate);
      const [saving, setSaving] = useState(false);
      const [message, setMessage] = useState("");
      const [dirty, setDirty] = useState(false);
      useEffect(() => {
        if (!dirty) setDate(savedDate);
      }, [savedDate, dirty]);
      const save = async () => {
        if (saving) return;
        setSaving(true);
        setMessage("");
        try {
          await db.collection("groups").doc(group.uid).update({
            Contacto_Fecha: date, Com_Seguimiento: date
          });
          setDirty(false);
          setMessage("Guardado");
        } catch (error) {
          setMessage("No se pudo guardar. Inténtalo de nuevo.");
        } finally { setSaving(false); }
      };
      return (
        <div className="space-y-1" onClick={e => e.stopPropagation()}>
          <input type="date" value={date} disabled={saving}
            aria-label={`Fecha de seguimiento de ${group["Nombre del Grupo"] || group.Reserva}`}
            onChange={e => { setDate(e.target.value); setDirty(true); setMessage(""); }}
            className="block w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700" />
          {dirty && <div className="flex gap-2">
            <button type="button" disabled={saving} onClick={save}
              className="text-[10px] font-bold text-indigo-600 disabled:opacity-50">
              {saving ? "Guardando…" : "Guardar"}
            </button>
            <button type="button" disabled={saving} onClick={() => {
              setDate(savedDate); setDirty(false); setMessage("");
            }} className="text-[10px] text-slate-500">Cancelar</button>
          </div>}
          {message && <p role="status" className="text-[10px] text-slate-600">{message}</p>}
        </div>
      );
    };

    // Fecha de envío editable en el listado: se rellena sola al pasar a ENVIADO y el comercial puede cambiarla.
    const SentDateInput = ({ group }) => {
      const savedDate = getBudgetSentDate(group);
      const [date, setDate] = useState(savedDate);
      const [saving, setSaving] = useState(false);
      const [message, setMessage] = useState("");
      const [dirty, setDirty] = useState(false);
      useEffect(() => {
        if (!dirty) setDate(savedDate);
      }, [savedDate, dirty]);
      const save = async () => {
        if (saving) return;
        setSaving(true);
        setMessage("");
        try {
          await db.collection("groups").doc(group.uid).update({ Fecha_Envio: date || null });
          group.Fecha_Envio = date || null;
          setDirty(false);
          setMessage("Guardado");
        } catch (error) {
          setMessage("No se pudo guardar.");
        } finally { setSaving(false); }
      };
      return (
        <div className="mt-1.5 w-[142px] mx-auto text-left" onClick={e => e.stopPropagation()}>
          <label className="block text-[8px] font-black uppercase tracking-wider text-sky-700 mb-0.5">
            <i className="fas fa-paper-plane text-[7px] mr-1"></i>Fecha de envío
          </label>
          <input type="date" value={date} disabled={saving}
            aria-label={`Fecha de envío de ${group["Nombre del Grupo"] || group.Reserva}`}
            onChange={e => { setDate(e.target.value); setDirty(true); setMessage(""); }}
            className="block w-full rounded-lg border border-sky-200 bg-white px-2 py-1 text-[10px] text-slate-700" />
          {dirty && <div className="flex gap-2 mt-0.5">
            <button type="button" disabled={saving} onClick={save}
              className="text-[10px] font-bold text-indigo-600 disabled:opacity-50">
              {saving ? "Guardando…" : "Guardar"}
            </button>
            <button type="button" disabled={saving} onClick={() => {
              setDate(savedDate); setDirty(false); setMessage("");
            }} className="text-[10px] text-slate-500">Cancelar</button>
          </div>}
          {message && <p role="status" className="text-[9px] text-slate-600">{message}</p>}
        </div>
      );
    };

    // --- CONSTANTES ---
    const ROOM_TYPES = {
      "Sercotel Guadiana": ["DOBLE DE USO INDIVIDUAL", "DOBLE", "DOBLE + SUPLETORIA", "DOBLE + SUPLETORIA NIÑO", "CUÁDRUPLE", "SUITE", "SUITE SUPERIOR"],
      "Cumbria Spa&Hotel": ["DOBLE DE USO INDIVIDUAL", "DOBLE", "DOBLE + SUPLETORIA", "DOBLE + SUPLETORIA NIÑO", "SUITE"],
      "Cumbria Spa & Hotel": ["DOBLE DE USO INDIVIDUAL", "DOBLE", "DOBLE + SUPLETORIA", "DOBLE + SUPLETORIA NIÑO", "SUITE"]
    };

    const getRoomTypesForHotel = (hotelName) => {
      const s = String(hotelName || "").toLowerCase();
      if (s.includes("cumbria")) return ROOM_TYPES["Cumbria Spa&Hotel"];
      return ROOM_TYPES["Sercotel Guadiana"];
    };

    const BOARD_TYPES = [
      "HA (Solo Alojamiento)",
      "HD (Alojamiento y Desayuno)",
      "MP (Media Pensión)",
      "PC (Pensión Completa)"
    ];

    // Personas por tipo de habitación (auto-cálculo PAX)
    const PAX_PER_ROOM = {
      // Nuevos tipos oficiales
      "DOBLE DE USO INDIVIDUAL": 1,
      "DOBLE": 2,
      "DOBLE + SUPLETORIA": 3,
      "DOBLE + SUPLETORIA NIÑO": 3,
      "CUÁDRUPLE": 4,
      "SUITE": 2,
      "SUITE SUPERIOR": 2,
      "SUI": 2,
      "S.SUP": 2,
      "SUITE (SUI)": 2,
      "SUITE SUPERIOR (S.SUP)": 2,
      // Retrocompatibilidad
      "Doble Individual": 1,
      "Doble de Uso Individual": 1,
      "Doble 2 Camas": 2,
      "Doble Matrimonial": 2,
      "Doble": 2,
      "Doble + Supletoria": 3,
      "Doble + Supletoria Niño": 3,
      "Doble + Supl. Niño": 3,
      "Triple": 3,
      "Triple Niño": 3,
      "Junior Suite": 2,
      "Suite": 2,
      "Suite Superior": 2,
      "Cuádruple": 4,
    };

    // Mapeo entre tipos de habitación y categorías oficiales del catálogo de tarifas
    const ROOM_CATEGORY_MAP = {
      "DOBLE DE USO INDIVIDUAL": "individual",
      "Doble Individual": "individual",
      "Doble de Uso Individual": "individual",
      "DOBLE": "doble",
      "Doble": "doble",
      "Doble 2 Camas": "doble",
      "Doble Matrimonial": "doble",
      "Junior Suite": "doble",
      "DOBLE + SUPLETORIA": "triple",
      "Doble + Supletoria": "triple",
      "DOBLE + SUPLETORIA NIÑO": "triple_nino",
      "Doble + Supletoria Niño": "triple_nino",
      "Triple": "triple",
      "Triple Niño": "triple_nino",
      "CUÁDRUPLE": "cuadruple",
      "Cuádruple": "cuadruple",
      "SUITE": "doble",
      "Suite": "doble",
      "SUI": "doble",
      "SUITE (SUI)": "doble",
      "SUITE SUPERIOR": "doble",
      "Suite Superior": "doble",
      "S.SUP": "doble",
      "SUITE SUPERIOR (S.SUP)": "doble"
    };

    // Mapeo de regímenes del presupuesto a códigos oficiales (HA, HD, MP, PC)
    const BOARD_CODE_MAP = {
      "HA": "HA",
      "HD": "HD",
      "MP": "MP",
      "PC": "PC",
      // Retrocompatibilidad con datos legacy
      "SA": "HA",
      "AD": "HD"
    };

    /**
     * Obtiene la matriz de tarifas oficiales para el hotel y año especificados
     */
    const getOfficialTariffsGrid = (hotelName, year) => {
      const gts = window.GroupTargetsService;
      const hotelKey = (hotelName || "").toLowerCase().includes("cumbria") ? "cumbria" : "guadiana";
      const validYear = Number(year) || 2027;

      let catalog = null;
      try {
        const saved = localStorage.getItem("nexus_group_tariffs");
        if (saved) catalog = JSON.parse(saved);
      } catch(e) {}

      let tariffs = null;
      if (gts && typeof gts.getTariffsForHotelAndYear === "function") {
        tariffs = gts.getTariffsForHotelAndYear(catalog, hotelKey, validYear);
      } else {
        const defaults2026 = {
          guadiana: {
            HA: { individual: 62.0, doble: 62.0, triple: 82.0, cuadruple: 101.0 },
            HD: { individual: 70.0, doble: 78.0, triple: 106.0, cuadruple: 125.0 },
            MP: { individual: 89.0, doble: 116.0, triple: 163.0, cuadruple: 201.0 },
            PC: { individual: 108.0, doble: 154.0, triple: 220.0, cuadruple: 258.0 }
          },
          cumbria: {
            HA: { individual: 60.0, doble: 60.0, triple: 80.0, cuadruple: null },
            HD: { individual: 68.0, doble: 76.0, triple: 104.0, cuadruple: null },
            MP: { individual: 87.0, doble: 114.0, triple: 161.0, cuadruple: null },
            PC: { individual: 106.0, doble: 152.0, triple: 218.0, cuadruple: null }
          }
        };
        const defaults2027 = {
          guadiana: {
            HA: { individual: 65.0, doble: 65.0, triple: 86.5, cuadruple: 107.0 },
            HD: { individual: 73.5, doble: 82.0, triple: 112.0, cuadruple: 141.0 },
            MP: { individual: 93.0, doble: 121.0, triple: 170.5, cuadruple: 219.0 },
            PC: { individual: 112.5, doble: 160.0, triple: 229.0, cuadruple: 297.0 }
          },
          cumbria: {
            HA: { individual: 63.0, doble: 63.0, triple: 84.5, cuadruple: null },
            HD: { individual: 71.0, doble: 79.0, triple: 108.5, cuadruple: null },
            MP: { individual: 90.0, doble: 117.0, triple: 165.5, cuadruple: null },
            PC: { individual: 109.0, doble: 155.0, triple: 222.5, cuadruple: null }
          }
        };
        const activeDefs = validYear === 2026 ? defaults2026 : defaults2027;
        tariffs = activeDefs[hotelKey] || activeDefs.guadiana;
      }

      const grid = {};
      const rooms = getRoomTypesForHotel(hotelName);
      ["HA", "HD", "MP", "PC"].forEach(bKey => {
        const gtsCode = BOARD_CODE_MAP[bKey] || bKey;
        grid[bKey] = {};
        rooms.forEach(roomType => {
          const cat = ROOM_CATEGORY_MAP[roomType] || "doble";
          if (tariffs && tariffs[gtsCode]) {
            if (tariffs[gtsCode][cat] !== null && tariffs[gtsCode][cat] !== undefined) {
              grid[bKey][roomType] = Number(tariffs[gtsCode][cat]);
            } else if (cat === "triple_nino" && tariffs[gtsCode]["triple"] !== null && tariffs[gtsCode]["doble"] !== null) {
              // 50% de descuento en suplemento de cama supletoria para niño
              const dbl = Number(tariffs[gtsCode]["doble"]) || 0;
              const tpl = Number(tariffs[gtsCode]["triple"]) || 0;
              const supl = Math.max(0, tpl - dbl);
              grid[bKey][roomType] = Math.round((dbl + (supl * 0.5)) * 100) / 100;
            }
          }
        });
      });
      // Retrocompatibilidad para lectores que busquen SA o AD
      grid["SA"] = grid["HA"];
      grid["AD"] = grid["HD"];
      return grid;
    };

    /**
     * Helpers de integración con CapaSuite Pricing Service
     */
    const getCapaSuiteHotelDayPrice = (hotelName, dateISO) => {
      const ps = window.CapaSuitePricingService;
      if (ps && typeof ps.getCapaSuiteHotelDayPrice === 'function') {
        return ps.getCapaSuiteHotelDayPrice(hotelName, dateISO);
      }
      return { price: 0, unavailable: true, source: 'Sin PVP disponible', isEstimated: false, hotel: hotelName, dateISO };
    };

    const roundRate = value => Math.round((Number(value) + Number.EPSILON) * 20) / 20;

    const getCapaSuiteTariffComparison = (hotelName, dateISO, boardName, discountPercent, manualOverridePrice) => {
      const ps = window.CapaSuitePricingService;
      const y = dateISO ? new Date(toInputDate(dateISO)).getFullYear() : 2027;
      const offGrid = getOfficialTariffsGrid(hotelName, isNaN(y) ? 2027 : y);
      if (ps && typeof ps.getTariffComparison === 'function') {
        return ps.getTariffComparison(hotelName, dateISO, boardName, discountPercent, offGrid, manualOverridePrice);
      }
      const priceInfo = (manualOverridePrice > 0)
        ? { price: Number(manualOverridePrice), source: 'PVP manual (' + manualOverridePrice + ' €)', status: 'available', unavailable: false, isEstimated: false, hotel: hotelName, dateISO }
        : getCapaSuiteHotelDayPrice(hotelName, dateISO);
      const discount = typeof discountPercent === 'number' && !isNaN(discountPercent) ? discountPercent : 15;
      const recDobleHA = priceInfo.price > 0 ? Math.round(priceInfo.price * (1 - discount / 100) * 100) / 100 : 0;
      const boardCode = (boardName || 'HD').split(' ')[0].toUpperCase();
      const offPrices = offGrid[boardCode] || offGrid['HD'] || {};
      const haPrices = offGrid['HA'] || {};
      const offDoble = Number(offPrices['doble'] || 82);
      const rooms = getRoomTypesForHotel(hotelName);

      // Suplementos de pensión por persona
      let catalog = {};
      try { catalog = JSON.parse(localStorage.getItem('nexus_group_tariffs') || '{}'); } catch (e) {}
      const officialBoard = window.GroupTargetsService.getOfficialBoardPrices(catalog, hotelName, dateISO);
      const bPerson = officialBoard.breakfast;
      const mPerson = officialBoard.lunch;
      const dPerson = officialBoard.dinner;

      let suppPerPerson = 0;
      if (boardCode === 'HD') suppPerPerson = bPerson;
      else if (boardCode === 'MP') suppPerPerson = bPerson + mPerson;
      else if (boardCode === 'PC') suppPerPerson = bPerson + mPerson + dPerson;

      const offByRoom = {};
      const recByRoom = {};
      const savingsByRoom = {};
      const offDblHA = Number(haPrices['doble'] || haPrices['DOBLE'] || 62);
      rooms.forEach(rt => {
        const offP = Number(offPrices[rt] || offPrices[rt.toLowerCase()] || offDoble);
        const offP_HA = haPrices[rt] !== undefined && haPrices[rt] !== null ? Number(haPrices[rt]) : (haPrices[rt.toLowerCase()] !== undefined ? Number(haPrices[rt.toLowerCase()]) : null);
        offByRoom[rt] = offP;

        const rtNorm = rt.toLowerCase();
        let pax = 2;
        const isDUI = rtNorm.includes('individual') || rtNorm.includes('dui');
        if (isDUI) pax = 1;
        else if (rtNorm.includes('niño') || rtNorm.includes('nino')) pax = 2.5;
        else if (rtNorm.includes('supletoria') || rtNorm.includes('triple')) pax = 3;
        else if (rtNorm.includes('cuadruple') || rtNorm.includes('cuádruple')) pax = 4;

        const roomTypeSupplement = offP_HA !== null ? Math.round((offP_HA - offDblHA) * 100) / 100 : 0;
        const accommodationDelta = recDobleHA - offDblHA;
        const baseHA = isDUI ? recDobleHA : Math.round(Math.round((offP_HA !== null ? offP_HA : offDblHA) * 100) + Math.round(accommodationDelta * 100) * pax / 2) / 100;

        let roomSupp;
        if (boardCode === 'HA' || boardCode === 'SA') {
          roomSupp = 0;
        } else if (offP !== null && offP_HA !== null && (offP - offP_HA) > 0) {
          roomSupp = Math.round((offP - offP_HA) * 100) / 100;
        } else {
          roomSupp = Math.round(suppPerPerson * pax * 100) / 100;
        }

        const recP = roundRate(baseHA + roomSupp);
        recByRoom[rt] = recP;
        savingsByRoom[rt] = {
          diffVsHotel: Math.round(((priceInfo.price + roomTypeSupplement + roomSupp) - recP) * 100) / 100,
          diffVsOfficial: Math.round((recP - offP) * 100) / 100
        };
      });

      const recDoble = recByRoom['DOBLE'] || Math.round((recDobleHA + (suppPerPerson * 2)) * 100) / 100;

      return {
        hotelName,
        dateISO,
        boardCode,
        hotelDayPrice: priceInfo.price,
        hotelBoardPrice: priceInfo.price > 0 ? Math.round((priceInfo.price + suppPerPerson * 2) * 100) / 100 : 0,
        hotelPriceInfo: priceInfo,
        discountPercent: discount,
        officialDoble: offDoble,
        recDoble,
        roomTypes: rooms,
        officialPricesByRoom: offByRoom,
        recommendedPricesByRoom: recByRoom,
        savingsByRoom
      };
    };

    const getCapaSuiteStayTariffSummary = (hotelName, stayDates, boardName, discountPercent, dailyConfig, customPvpMap = {}) => {
      const ps = window.CapaSuitePricingService;
      const firstDate = stayDates && stayDates[0];
      const y = firstDate ? new Date(toInputDate(firstDate)).getFullYear() : 2027;
      const offGrid = getOfficialTariffsGrid(hotelName, isNaN(y) ? 2027 : y);
      const hasCustom = Object.keys(customPvpMap || {}).some(k => customPvpMap[k] > 0);
      if (!dailyConfig && !hasCustom && ps && typeof ps.getStayTariffSummary === 'function') {
        return ps.getStayTariffSummary(hotelName, stayDates, boardName, discountPercent, offGrid);
      }
      if (!stayDates || stayDates.length === 0) return null;
      const comps = stayDates.map(d => getCapaSuiteTariffComparison(hotelName, d, dailyConfig?.[d]?.board || boardName, discountPercent, customPvpMap?.[d]));
      const len = comps.length;
      let sumH = 0, sumOff = 0, sumRec = 0;
      comps.forEach(c => {
        sumH += c.hotelDayPrice;
        sumOff += c.officialDoble;
        sumRec += c.recDoble;
      });
      return {
        nightsCount: len,
        avgHotelPrice: Math.round((sumH / len) * 100) / 100,
        avgOfficialRate: Math.round((sumOff / len) * 100) / 100,
        avgRecommendedRate: roundRate(sumRec / len),
        discountPercent: comps[0] ? comps[0].discountPercent : 15,
        totalSavingsVsHotel: Math.round((sumH - sumRec) * 100) / 100,
        comparisons: comps
      };
    };

    // --- UTILS (cargadas desde js/utils.js) ---
    const generateDates = NexusUtils.generateDates;
    const generateSeriesDates = NexusUtils.generateSeriesDates;
    const formatDate = NexusUtils.formatDate;
    const formatNum = NexusUtils.formatNum;
    const toInputDate = NexusUtils.toInputDate;

    const isCompleteDate = NexusUtils.isCompleteDate || ((val) => {
      if (!val) return false;
      const str = toInputDate(val);
      if (!str) return false;
      const parts = str.split("-");
      if (parts.length !== 3 || parts[0].length !== 4) return false;
      const y = parseInt(parts[0], 10);
      return !isNaN(y) && y >= 1990 && y <= 2150;
    });

    const calcStayDays = (inVal, outVal) => generateDates(inVal, outVal).length;

    const addStayDays = (inVal, days) => {
      const inStr = toInputDate(inVal) || new Date().toISOString().split("T")[0];
      const d = new Date(inStr + "T00:00:00");
      if (isNaN(d.getTime())) return "";
      const yIn = d.getFullYear();
      if (yIn < 1990 || yIn > 2150) return "";
      const validDays = Math.max(1, Math.min(366, parseInt(days, 10) || 1));
      d.setDate(d.getDate() + validDays);
      const y = String(d.getFullYear()).padStart(4, "0");
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const {isLockedBudget,isBudgetRecord,isActiveBudget} = window.NexusBudgetStatus;
    const getBudgetLockedDetails = (g) => {
      if (!g) return { isLocked: false, isConfirmed: false, isTentativa: false, hasPmsId: false, label: '', pmsId: '' };
      const intEst = String(g.Com_Estado_Interno || "").toUpperCase().trim();
      const extEst = String(g.Estado || "").toUpperCase().trim();
      const effective = intEst || extEst;

      const isConfirmed = effective.includes("CONFIRM") || g.splitCompleted === true || effective === "DESGLOSADO";
      const isTentativa = effective.includes("TENTA") || effective.includes("TANTEO") || effective.includes("BLOQ") || effective.includes("OPCI");

      const res = String(g.Reserva || "").trim();
      const rawPmsId = (res !== "" && !res.toUpperCase().startsWith("PRES-")) 
        ? res 
        : (g.convertedToReservation || g.targetReservationId || g.idPms || g.id_pms || g.Reserva_PMS || '');
      const hasPmsId = Boolean(rawPmsId) || Boolean((g.Presupuesto_Origen || g.sourceQuoteId) && res !== "" && !res.toUpperCase().startsWith("PRES-") && res !== String(g.Presupuesto_Origen || g.sourceQuoteId));

      const isExplicitReadOnly = Boolean(g.isHistoricalBudget || g.isReadOnly);
      const isLocked = Boolean(isConfirmed || isTentativa || hasPmsId || isExplicitReadOnly);

      let label = "CONFIRMADO";
      if (isTentativa) label = "TENTATIVA";
      else if (isConfirmed) label = "CONFIRMADO";
      else if (hasPmsId) label = "EN PMS";

      return {
        isLocked,
        isConfirmed,
        isTentativa,
        hasPmsId,
        pmsId: rawPmsId || res,
        label
      };
    };

    const getBudgetStatusStyle = (status) => {
      const s = (status || "").toUpperCase();
      if (s.includes("CONFIRM")) {
        return {
          select: "bg-emerald-500 text-white border-emerald-600 shadow-emerald-100 hover:bg-emerald-600 focus:ring-emerald-200",
          icon: "fa-check-circle"
        };
      }
      if (s.includes("TENTA") || s.includes("TANTEO") || s.includes("BLOQ") || s.includes("OPCI")) {
        return {
          select: "bg-amber-500 text-white border-amber-600 shadow-amber-100 hover:bg-amber-600 focus:ring-amber-200",
          icon: "fa-lock"
        };
      }
      if (s.includes("SEGUIMIENTO")) {
        return {
          select: "bg-orange-500 text-white border-orange-600 shadow-orange-100 hover:bg-orange-600 focus:ring-orange-200",
          icon: "fa-phone-volume"
        };
      }
      if (s.includes("ENVIADO")) {
        return {
          select: "bg-sky-500 text-white border-sky-600 shadow-sky-100 hover:bg-sky-600 focus:ring-sky-200",
          icon: "fa-paper-plane"
        };
      }
      if (s.includes("DESESTIMADO") || s.includes("CANCEL") || s.includes("CADUCADO")) {
        return {
          select: "bg-rose-500 text-white border-rose-600 shadow-rose-100 hover:bg-rose-600 focus:ring-rose-200",
          icon: "fa-times-circle"
        };
      }
      return {
        select: "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-indigo-50 hover:bg-indigo-100 focus:ring-indigo-200",
        icon: "fa-file-invoice"
      };
    };

    const getCurrentCommercialName = () => {
      try {
        if (typeof window.getNexusCurrentUser === 'function') {
          const u = window.getNexusCurrentUser();
          if (u && (u.name || u.email)) return u.name || u.email;
        }
        const raw = localStorage.getItem('nexus_user') || sessionStorage.getItem('nexus_session');
        if (raw) {
          const u = JSON.parse(raw);
          if (u && (u.name || u.email)) return u.name || u.email;
        }
        if (window.firebase && window.firebase.auth && window.firebase.auth().currentUser) {
          const fbUser = window.firebase.auth().currentUser;
          if (fbUser.displayName) return fbUser.displayName;
          if (fbUser.email) return fbUser.email;
        }
      } catch (e) {}
      return '';
    };

    const getGroupTotalPax = (fd) => {
      if (!fd) return 1;
      if (fd.isMultiSegment && Array.isArray(fd.segments) && fd.segments.length > 0) {
        const s = getSegmentStats(fd.segments);
        const sp = (s && (s.totalPax || s.maxSimultaneousPax || s.segmentPaxTotal)) || 0;
        if (sp > 0) return sp;
      }
      if (Number(fd['Pax.']) > 0) return Number(fd['Pax.']);
      if (Number(fd.declaredPax) > 0) return Number(fd.declaredPax);
      if (fd.dailyConfig && typeof fd.dailyConfig === 'object') {
        let maxPaxDay = 0;
        Object.values(fd.dailyConfig).forEach(day => {
          if (day && day.counts) {
            let dayPax = 0;
            Object.entries(day.counts).forEach(([rt, cnt]) => {
              dayPax += (Number(cnt) || 0) * (PAX_PER_ROOM[rt] || 2);
            });
            if (dayPax > maxPaxDay) maxPaxDay = dayPax;
          }
        });
        if (maxPaxDay > 0) return maxPaxDay;
      }
      if (fd.roomCounts && typeof fd.roomCounts === 'object') {
        let paxSum = 0;
        Object.entries(fd.roomCounts).forEach(([rt, cnt]) => {
          paxSum += (Number(cnt) || 0) * (PAX_PER_ROOM[rt] || 2);
        });
        if (paxSum > 0) return paxSum;
      }
      return 1;
    };

    const getGroupTotalRooms = (fd) => {
      if (!fd) return 1;
      if (fd.isMultiSegment && Array.isArray(fd.segments) && fd.segments.length > 0) {
        const s = getSegmentStats(fd.segments);
        const sr = (s && (s.totalRooms || s.maxSimultaneousRooms)) || 0;
        if (sr > 0) return sr;
      }
      if (fd.roomCounts && typeof fd.roomCounts === 'object') {
        const sumRooms = Object.values(fd.roomCounts).reduce((s, c) => s + (Number(c) || 0), 0);
        if (sumRooms > 0) return sumRooms;
      }
      if (fd.dailyConfig && typeof fd.dailyConfig === 'object') {
        let maxRoomsDay = 0;
        Object.values(fd.dailyConfig).forEach(day => {
          if (day && day.counts) {
            const dayRooms = Object.values(day.counts).reduce((s, c) => s + (Number(c) || 0), 0);
            if (dayRooms > maxRoomsDay) maxRoomsDay = dayRooms;
          }
        });
        if (maxRoomsDay > 0) return maxRoomsDay;
      }
      if (Number(fd['Cant. Habitaciones']) > 0) return Number(fd['Cant. Habitaciones']);
      if (Number(fd['Habitaciones']) > 0) return Number(fd['Habitaciones']);
      return 1;
    };

    const DEFAULT_FORM_DATA = {
      Com_Comercial: '',
      Hotel_Asignado: 'Sercotel Guadiana',
      "Nombre del Grupo": '',
      Com_Nombre_Contacto: '',
      Com_Email_Contacto: '',
      Com_Telefono_Contacto: '',
      Entrada: '',
      Salida: '',
      DateRanges_JSON: [],
      roomCounts: {},
      dailyConfig: {},
      Com_Notas: '',
      Observaciones_Cliente: '', // Texto visible para el cliente en el presupuesto
      Com_Estado_Interno: 'PRESUPUESTO',
      clauses: [],
      clauses_conf: [],
      hasCustomClauses: false,
      hasCustomClausesConf: false,
      isRatesOnly: false,
      ratesOnlyGrid: {},
      includeBothHotels: false,
      secondaryRatesOnlyGrid: {},
      splitRatesBySegment: false,
      segmentRatesOnlyGrids: {},
      hiddenGridRows: [],
      hiddenGridCols: ["DOBLE + SUPLETORIA NIÑO", "SUITE", "SUITE SUPERIOR"],
      secondaryHiddenGridCols: ["DOBLE + SUPLETORIA NIÑO", "SUITE", "SUITE SUPERIOR"],
      segments: [],           // NUEVO: array de sub-grupos [{id,pax,rooms,roomType,in,out,notes}]
      isMultiSegment: false,   // NUEVO: modo multi-segmento activo
      declaredPax: '',        // NUEVO: Pax declarados por el cliente
      capaSuiteDiscountPercent: 15, // Descuento comercial recomendado CapaSuite (por defecto 15%)
      customDailyPvp: {}      // Tarifas PVP manuales por fecha (ej. {'2026-11-07': 92})
    };

    // ── Calcula cupos diarios a partir de los segmentos ─────────────────
    // Regla: segment.in <= date < segment.out (salida NO cuenta como noche)
    const buildDailyCountsFromSegments = (segments) => {
      if (!Array.isArray(segments) || segments.length === 0) return {};

      const validSegments = segments.filter(seg => seg.in && seg.out && seg.in < seg.out);
      if (validSegments.length === 0) return {};

      const allIn = validSegments.map(seg => seg.in).sort();
      const allOut = validSegments.map(seg => seg.out).sort();
      const globalIn = allIn[0];
      const globalOut = allOut[allOut.length - 1];

      const nights = generateSeriesDates(validSegments);
      const dailyCounts = {};

      nights.forEach(date => {
        const countsByType = {};

        validSegments.forEach(seg => {
          const isActive = seg.in <= date && date < seg.out;
          if (!isActive) return;

          const allocations = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
            ? seg.roomAllocations
            : [
                {
                  roomType: seg.roomType || "DOBLE DE USO INDIVIDUAL",
                  rooms: Number(seg.rooms || seg.pax || 0)
                }
              ];

          allocations.forEach(allocation => {
            const roomType = (allocation.roomType || "DOBLE DE USO INDIVIDUAL").toUpperCase();
            const rooms = Number(allocation.rooms || 0);
            if (rooms > 0) {
              countsByType[roomType] = (countsByType[roomType] || 0) + rooms;
            }
          });
        });

        dailyCounts[date] = countsByType;
      });

      return dailyCounts;
    };

    // ── Métricas detalladas del modo multi-segmento ─────────────────────
    const buildMultiSegmentMetrics = (segments, declaredPax) => {
      const decPax = Number(declaredPax || 0);
      if (!Array.isArray(segments) || segments.length === 0) {
        return {
          declaredPax: decPax,
          segmentPaxTotal: 0,
          roomNights: 0,
          maxSimultaneousRooms: 0,
          maxSimultaneousPax: 0,
          globalIn: '',
          globalOut: '',
          segmentCount: 0,
          travelerGroupCount: 0
        };
      }

      const validSegments = segments.filter(seg => seg.in && seg.out && seg.in < seg.out);
      if (validSegments.length === 0) {
        return {
          declaredPax: decPax,
          segmentPaxTotal: 0,
          roomNights: 0,
          maxSimultaneousRooms: 0,
          maxSimultaneousPax: 0,
          globalIn: '',
          globalOut: '',
          segmentCount: 0,
          travelerGroupCount: 0
        };
      }

      const allIn = validSegments.map(seg => seg.in).sort();
      const allOut = validSegments.map(seg => seg.out).sort();
      const globalIn = allIn[0];
      const globalOut = allOut[allOut.length - 1];

      const segmentPaxTotal = validSegments.reduce((sum, seg) => sum + Number(seg.pax || 0), 0);

      let roomNights = 0;
      validSegments.forEach(seg => {
        const nights = generateDates(seg.in, seg.out).length;
        const allocations = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
          ? seg.roomAllocations
          : [
              {
                roomType: seg.roomType || "DOBLE DE USO INDIVIDUAL",
                rooms: Number(seg.rooms || seg.pax || 0)
              }
            ];
        const totalRooms = allocations.reduce((sum, alloc) => sum + Number(alloc.rooms || 0), 0);
        roomNights += totalRooms * nights;
      });

      const globalNights = generateDates(globalIn, globalOut);
      let maxSimultaneousRooms = 0;
      let maxSimultaneousPax = 0;

      globalNights.forEach(date => {
        let dayRooms = 0;
        let dayPax = 0;
        validSegments.forEach(seg => {
          if (seg.in && seg.out && seg.in <= date && date < seg.out) {
            dayPax += Number(seg.pax || 0);
            const allocations = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
              ? seg.roomAllocations
              : [
                  {
                    roomType: seg.roomType || "DOBLE DE USO INDIVIDUAL",
                    rooms: Number(seg.rooms || seg.pax || 0)
                  }
                ];
            dayRooms += allocations.reduce((sum, alloc) => sum + Number(alloc.rooms || 0), 0);
          }
        });
        if (dayRooms > maxSimultaneousRooms) maxSimultaneousRooms = dayRooms;
        if (dayPax > maxSimultaneousPax) maxSimultaneousPax = dayPax;
      });

      const uniqueGroups = new Set();
      let emptyIdCount = 0;
      validSegments.forEach(seg => {
        const tgId = String(seg.travelerGroupId || '').trim();
        if (tgId) {
          uniqueGroups.add(tgId);
        } else {
          emptyIdCount++;
        }
      });
      const travelerGroupCount = uniqueGroups.size + emptyIdCount;

      return {
        declaredPax: decPax,
        segmentPaxTotal,
        roomNights,
        maxSimultaneousRooms,
        maxSimultaneousPax,
        globalIn,
        globalOut,
        segmentCount: validSegments.length,
        travelerGroupCount
      };
    };

    // ── Agrupador de periodos de ocupación ──────────────────────────────
    const getOccupancyPeriods = (segments) => {
      const segmentCountsByDate = buildDailyCountsFromSegments(segments);
      const dates = Object.keys(segmentCountsByDate).sort();
      if (dates.length === 0) return [];

      const periods = [];
      let currentPeriod = null;

      dates.forEach(date => {
        const counts = segmentCountsByDate[date] || {};
        const roomCountStr = Object.entries(counts)
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([rt, cnt]) => `${cnt} ${rt}`)
          .join(', ') || '0 habitaciones';

        const totalRooms = Object.values(counts).reduce((s, c) => s + c, 0);
        const displayText = `${totalRooms} hab. (${roomCountStr})`;

        if (!currentPeriod) {
          currentPeriod = {
            start: date,
            end: date,
            displayText,
            totalRooms
          };
        } else if (currentPeriod.displayText === displayText) {
          currentPeriod.end = date;
        } else {
          periods.push(currentPeriod);
          currentPeriod = {
            start: date,
            end: date,
            displayText,
            totalRooms
          };
        }
      });

      if (currentPeriod) {
        periods.push(currentPeriod);
      }

      return periods.map(p => {
        const d1 = p.start;
        const d2 = p.end;
        const checkoutDateObj = new Date(d2);
        checkoutDateObj.setDate(checkoutDateObj.getDate() + 1);
        const checkoutStr = checkoutDateObj.toISOString().split('T')[0];

        return {
          range: `${formatDate(d1)} al ${formatDate(checkoutStr)}`,
          text: p.text || p.displayText,
          totalRooms: p.totalRooms
        };
      });
    };

    // ── Métricas resumen de segmentos (retrocompatibilidad) ──────────────
    const getSegmentStats = (segments, declaredPax = '') => {
      const metrics = buildMultiSegmentMetrics(segments, declaredPax);
      return {
        totalPax: metrics.segmentPaxTotal,
        roomNights: metrics.roomNights,
        maxSimultaneous: metrics.maxSimultaneousRooms,
        globalIn: metrics.globalIn,
        globalOut: metrics.globalOut,
        nights: metrics.globalIn && metrics.globalOut ? generateDates(metrics.globalIn, metrics.globalOut).length : 0
      };
    };

    const ROOM_MIGRATION_MAP = {
      "doble individual": "DOBLE DE USO INDIVIDUAL",
      "doble de uso individual": "DOBLE DE USO INDIVIDUAL",
      "dui": "DOBLE DE USO INDIVIDUAL",
      "sgl": "DOBLE DE USO INDIVIDUAL",
      "doble 2 camas": "DOBLE",
      "doble matrimonial": "DOBLE",
      "doble": "DOBLE",
      "dbl": "DOBLE",
      "doble + supletoria": "DOBLE + SUPLETORIA",
      "triple": "DOBLE + SUPLETORIA",
      "tpl": "DOBLE + SUPLETORIA",
      "doble + supletoria niño": "DOBLE + SUPLETORIA NIÑO",
      "doble + supletoria nino": "DOBLE + SUPLETORIA NIÑO",
      "triple niño": "DOBLE + SUPLETORIA NIÑO",
      "triple nino": "DOBLE + SUPLETORIA NIÑO",
      "tpl niño": "DOBLE + SUPLETORIA NIÑO",
      "tpl nino": "DOBLE + SUPLETORIA NIÑO",
      "supletoria niño": "DOBLE + SUPLETORIA NIÑO",
      "supletoria nino": "DOBLE + SUPLETORIA NIÑO",
      "junior suite": "SUITE",
      "cuádruple": "CUÁDRUPLE",
      "cuadruple": "CUÁDRUPLE",
      "cua": "CUÁDRUPLE",
      "suite": "SUITE",
      "sui": "SUITE",
      "suite (sui)": "SUITE",
      "suite superior": "SUITE SUPERIOR",
      "s.sup": "SUITE SUPERIOR",
      "ssup": "SUITE SUPERIOR",
      "suite superior (s.sup)": "SUITE SUPERIOR"
    };

    const getAlternateHotel = (hotelName = "") => (
      hotelName.toLowerCase().includes("cumbria") ? "Sercotel Guadiana" : "Cumbria Spa&Hotel"
    );

    // Fecha (YYYY-MM-DD) en que el presupuesto pasó a ENVIADO por última vez.
    // Usa el campo Fecha_Envio; en presupuestos antiguos la deduce del historial (tracking),
    // sin leer nada extra de Firebase. En duplicados no hereda el envío del presupuesto origen.
    const getBudgetSentDate = (g) => {
      if (!g) return '';
      if (g.Fecha_Envio && /^\d{4}-\d{2}-\d{2}/.test(String(g.Fecha_Envio))) return String(g.Fecha_Envio).slice(0, 10);
      if (g.Fecha_Envio === null) return '';
      let track = g.tracking;
      if (typeof track === 'string') { try { track = JSON.parse(track || '[]'); } catch (e) { track = []; } }
      if (!Array.isArray(track)) return '';
      for (const entry of track) {
        const text = String(entry?.text || '');
        if (/^(Nueva cotizaci[oó]n generada|Presupuesto registrado|✅ Opci[oó]n aceptada)/i.test(text)) break;
        if (/Estado\s*->\s*ENVIADO\b/i.test(text) || /Estado:[^|]*➔\s*ENVIADO\b/i.test(text)) {
          const m = String(entry?.date || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
          if (m) return `${m[1]}-${m[2]}-${m[3]}`;
          const m2 = String(entry?.date || '').match(/^(\d{2})\/(\d{2})\/(\d{4})/);
          if (m2) return `${m2[3]}-${m2[2]}-${m2[1]}`;
        }
      }
      return '';
    };

    // Tipos de habitación ocultos en el Hotel 2 (cotización con ambos hoteles)
    const getSecondaryHiddenCols = (d) => (
      Array.isArray(d?.secondaryHiddenGridCols) ? d.secondaryHiddenGridCols : (d?.hiddenGridCols || [])
    );

    const mapRoomTypeForHotel = (roomType, targetHotel) => {
      const targetRooms = ROOM_TYPES[targetHotel] || ROOM_TYPES["Sercotel Guadiana"];
      const normalized = ROOM_MIGRATION_MAP[String(roomType || "").toLowerCase()] || String(roomType || "").toUpperCase();
      if (targetRooms.includes(normalized)) return normalized;
      if (normalized === "SUITE SUPERIOR" && targetRooms.includes("SUITE")) return "SUITE";
      if ((normalized === "CUÃ DRUPLE" || normalized === "CUÁDRUPLE" || normalized === "CUADRUPLE") && targetRooms.includes("DOBLE + SUPLETORIA")) return "DOBLE + SUPLETORIA";
      if (targetRooms.includes("DOBLE")) return "DOBLE";
      return targetRooms[0] || normalized;
    };

    const remapRoomObjectForHotel = (source = {}, targetHotel, mode = "sum") => {
      return Object.entries(source || {}).reduce((acc, [roomType, value]) => {
        const mappedType = mapRoomTypeForHotel(roomType, targetHotel);
        if (mode === "sum") {
          acc[mappedType] = (Number(acc[mappedType]) || 0) + (Number(value) || 0);
        } else if (acc[mappedType] === undefined || acc[mappedType] === "") {
          acc[mappedType] = value;
        }
        return acc;
      }, {});
    };

    const remapBudgetRoomsForHotel = (budget, targetHotel) => {
      const copy = {
        ...budget,
        Hotel_Asignado: targetHotel,
        Hotel: targetHotel,
        roomCounts: remapRoomObjectForHotel(budget.roomCounts || {}, targetHotel, "sum"),
        ratesOnlyGrid: {}
      };

      Object.entries(budget.ratesOnlyGrid || {}).forEach(([board, prices]) => {
        copy.ratesOnlyGrid[board] = remapRoomObjectForHotel(prices || {}, targetHotel, "first");
      });

      copy.dailyConfig = {};
      Object.entries(budget.dailyConfig || {}).forEach(([date, dayConf]) => {
        copy.dailyConfig[date] = {
          ...dayConf,
          prices: remapRoomObjectForHotel(dayConf.prices || {}, targetHotel, "first"),
          counts: remapRoomObjectForHotel(dayConf.counts || {}, targetHotel, "sum"),
          gratuities: remapRoomObjectForHotel(dayConf.gratuities || {}, targetHotel, "sum"),
          discounts: remapRoomObjectForHotel(dayConf.discounts || {}, targetHotel, "first")
        };
      });

      copy.segments = Array.isArray(budget.segments)
        ? budget.segments.map(seg => ({
            ...seg,
            roomAllocations: Array.isArray(seg.roomAllocations)
              ? seg.roomAllocations.map(alloc => ({
                  ...alloc,
                  roomType: mapRoomTypeForHotel(alloc.roomType || seg.roomType, targetHotel)
                }))
              : seg.roomAllocations,
            roomType: mapRoomTypeForHotel(seg.roomType, targetHotel)
          }))
        : [];

      return normalizeGroupData(copy);
    };

    const BUDGET_DEFAULT_CLAUSES = [{"title":"Validez de la oferta","body":"Cotización válida durante 7 días naturales desde la fecha de envío. Transcurrido este plazo, tarifas y disponibilidad deberán ser revisadas."},{"title":"Disponibilidad y bloqueo","body":"La disponibilidad indicada no supone reserva en firme. Las habitaciones solo quedarán bloqueadas mediante confirmación expresa por escrito del hotel."},{"title":"Condiciones comerciales","body":"Tarifas especiales aplicables exclusivamente a este grupo y no acumulables a otras ofertas, descuentos o comisiones, salvo acuerdo por escrito. Gratuidad: 1 habitación individual por cada 25 personas de pago."},{"title":"Modificaciones","body":"Cualquier cambio en fechas, número de habitaciones, régimen o servicios podrá implicar una revisión de tarifas, disponibilidad y condiciones."},{"title":"Confirmación definitiva","body":"Las condiciones de pago, release y plazos operativos indicadas en esta propuesta son las que se aplicarán a la reserva. Las condiciones de cancelación, no show y modificaciones se detallarán en la confirmación definitiva."}];

    const CONF_DEFAULT_CLAUSES = [{"title":"Confirmación del grupo","body":"La reserva del grupo quedará confirmada una vez aceptada la propuesta por escrito y cumplidas las condiciones de confirmación establecidas por el hotel. Para mantener la reserva deberán respetarse los plazos de pago, condiciones de cancelación, fecha de release, envío de rooming list, confirmación de menús y demás condiciones recogidas en la presente propuesta."},{"title":"Depósito, pagos y release","body":"Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos."},{"title":"Cancelaciones parciales o totales","body":"Cualquier cancelación, ya sea total o parcial, deberá comunicarse siempre **por escrito**. Se aplicarán las siguientes penalizaciones: - **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta. - **De 14 a 8 días antes de la llegada:** 75 % de gastos sobre el importe de los servicios cancelados. - **Con 7 días o menos de antelación:** 100 % de gastos. Estas condiciones serán aplicables tanto a la cancelación total del grupo como a reducciones parciales de habitaciones, regímenes o servicios previamente confirmados."},{"title":"Reducción de habitaciones, no shows y salidas anticipadas","body":"Cualquier reducción del número de habitaciones deberá solicitarse **por escrito** y quedará sujeta a las condiciones de cancelación indicadas anteriormente. Las habitaciones canceladas dentro de los **7 días anteriores a la llegada** se facturarán al **100 % de la estancia confirmada**. Los **no shows** y las **salidas anticipadas** se facturarán igualmente al **100 % de la estancia y servicios previamente confirmados**, salvo acuerdo expreso y por escrito por parte del hotel."},{"title":"Rooming list y confirmación de menús","body":"La **rooming list definitiva** deberá enviarse al hotel como mínimo **7 días antes de la llegada**, incluyendo los nombres de los huéspedes, distribución de habitaciones y cualquier información necesaria para la correcta gestión del grupo. En caso de tener contratado régimen de **media pensión, pensión completa o servicios de restauración**, deberá confirmarse un **menú único para todo el grupo y para cada servicio contratado**, como mínimo **7 días antes de la llegada**. Las alergias, intolerancias alimentarias o necesidades dietéticas especiales deberán comunicarse igualmente dentro de dicho plazo."},{"title":"Modificaciones del grupo","body":"Cualquier modificación relativa a habitaciones, fechas, nombres de huéspedes, régimen contratado, menús, horarios, salas o servicios adicionales deberá solicitarse **por escrito**. Las modificaciones quedarán sujetas a disponibilidad, operativa del hotel y aceptación expresa por parte del establecimiento. El hotel no podrá garantizar cambios solicitados fuera de los plazos establecidos."},{"title":"Incumplimiento de condiciones","body":"El incumplimiento de los plazos de pago, condiciones de cancelación, envío de rooming list, confirmación de menús o cualquier otra condición pactada podrá dar lugar a la revisión de los servicios contratados y, en su caso, a la cancelación de la reserva. Cualquier excepción a estas condiciones deberá constar expresamente **por escrito y ser aceptada por ambas partes**."}];

    const calculateDefaultCommission = (price, regime, qty, nights, type = "") => {
      return 0;
    };

    const getRoomDisplayName = (roomName) => {
      if (!roomName) return "";
      const r = roomName.toUpperCase().trim();
      if (r === "DOBLE DE USO INDIVIDUAL" || r === "DOBLE INDIVIDUAL" || r === "DUI") return "Doble (DUI)";
      if (r === "DOBLE + SUPLETORIA NIÑO" || r === "DOBLE MAS SUPLETORIA NIÑO" || r === "TRIPLE NIÑO") return "Doble + Supl. Niño";
      if (r === "DOBLE + SUPLETORIA" || r === "DOBLE MAS SUPLETORIA") return "Doble + Supl.";
      if (r === "CUÁDRUPLE" || r === "CUADRUPLE") return "Cuádruple";
      if (r === "DOBLE") return "Doble";
      if (r === "SUITE SUPERIOR" || r === "S.SUP" || r === "SSUP" || r === "SUITE SUPERIOR (S.SUP)") return "Suite Sup.";
      if (r === "SUITE" || r === "SUI" || r === "SUITE (SUI)") return "Suite";
      return roomName.charAt(0).toUpperCase() + roomName.slice(1).toLowerCase();
    };

    const getBoardDisplayName = (boardName) => {
      if (!boardName) return "";
      const b = boardName.toUpperCase().trim();
      if (b.includes("SOLO ALOJAMIENTO") || b.startsWith("HA") || b.startsWith("SA")) return "HA";
      if (b.includes("ALOJAMIENTO Y DESAYUNO") || b.startsWith("HD") || b.startsWith("AD")) return "HD";
      if (b.includes("MEDIA PENSIÓN") || b.includes("MEDIA PENSION") || b.startsWith("MP")) return "MP";
      if (b.includes("PENSIÓN COMPLETA") || b.includes("PENSION COMPLETA") || b.startsWith("PC")) return "PC";
      const match = boardName.match(/^([A-Z]{2})/);
      if (match) return match[1];
      return boardName;
    };


    const parseDateToComparable = (dStr) => {
      if (!dStr) return "9999-99-99";
      const s = dStr.toString().trim();
      if (/^\d{5}$/.test(s)) {
        const serial = parseInt(s, 10);
        if (serial > 25569) {
          const d = new Date(Math.round((serial - 25569) * 86400 * 1000));
          return d.toISOString().split("T")[0];
        }
      }
      if (s.includes("/") && s.split("/")[0].length <= 2) {
        const parts = s.split("/");
        if (parts.length === 3) {
          const [d, m, y] = parts;
          return `${y.padStart(4, "20")}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
        }
      }
      if (s.includes("-") && s.split("-")[0].length <= 2) {
        const parts = s.split("-");
        if (parts.length === 3) {
          const [d, m, y] = parts;
          return `${y.padStart(4, "20")}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
        }
      }
      if (s.includes("-") && s.split("-")[0].length === 4) {
        return s.split("T")[0];
      }
      const dt = new Date(s);
      if (!isNaN(dt.getTime())) {
        return dt.toISOString().split("T")[0];
      }
      return s;
    };

    const getRoomTypeHierarchyOrder = (item) => {
      if (!item) return 99;
      if (item.isService) return 90;
      const t = (item.type || "").toLowerCase();
      if (t.includes("ind") || t.includes("dui") || t.includes("single")) return 10;
      if (t.includes("dob") || t.includes("dbl") || t.includes("twin") || t.includes("matrimonial")) return 20;
      if (t.includes("tri")) return 30;
      if (t.includes("cua")) return 40;
      if (t.includes("quin") || t.includes("fami")) return 50;
      if (t.includes("suite") || t.includes("junior")) return 60;
      if (t.includes("habitaci")) return 70;
      return 80;
    };

    const compareRoomItemsByDateAndType = (a, b) => {
      const dateA = parseDateToComparable(a.dateIn || a.date || a.fecha);
      const dateB = parseDateToComparable(b.dateIn || b.date || b.fecha);
      if (dateA !== dateB) {
        return dateA.localeCompare(dateB);
      }
      const orderA = getRoomTypeHierarchyOrder(a);
      const orderB = getRoomTypeHierarchyOrder(b);
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return (a.type || "").localeCompare(b.type || "");
    };

    // Noches marcadas manualmente como "Sin disponibilidad": no se cobran ni bloquean,
    // pero se muestran en el presupuesto para que el cliente lo vea.
    // Las notas automáticas de las series ("Opción / Grupo 3") no se muestran al cliente.
    const clientSegmentNote = seg => {
      const note = String((seg && seg.notes) || '').trim();
      return /^opci[oó]n\s*\/\s*grupo\s*\d+$/i.test(note) ? '' : note;
    };

    const isNightUnavailable = (group, date) => !!(group && group.dailyConfig && group.dailyConfig[date] && group.dailyConfig[date].unavailable);

    const buildRoomingList = (group, existingListJson = "[]") => {
      let existingList = [];
      try {
        existingList = JSON.parse(existingListJson || "[]");
      } catch (e) {
        existingList = [];
      }

      const dates = NexusUtils.getStayDates(group);

      if (!dates || dates.length === 0) return [];

      const hotelName = group.Hotel_Asignado || group.Hotel || "Sercotel Guadiana";
      const newList = [];

      dates.forEach(date => {
        if (group.dailyConfig?.[date]?.unavailable) return; // noche sin disponibilidad: no va a la rooming
        const config = group.dailyConfig?.[date] || {};
        
        Object.entries(group.roomCounts || {}).forEach(([type, globalCount]) => {
          let count = globalCount;
          if (config.counts) {
            const countKey = Object.keys(config.counts).find(k => k.toLowerCase() === type.toLowerCase());
            if (countKey && config.counts[countKey] !== '' && config.counts[countKey] !== undefined) {
              count = Number(config.counts[countKey]);
            }
          }

          if (count > 0) {
            let price = 0;
            let regime = config.board || group["Régimen"] || "HD";
            let gratuities = 0;
            let discount = 0;

            if (config.prices) {
              const pk = Object.keys(config.prices).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
              price = pk ? parseFloat(config.prices[pk] || 0) : 0;
              
              const gratKey = config.gratuities ? Object.keys(config.gratuities).find(k => k.trim().toLowerCase() === type.trim().toLowerCase()) : null;
              gratuities = gratKey ? parseInt(config.gratuities[gratKey] || 0) : 0;

              const discKey = config.discounts ? Object.keys(config.discounts).find(k => k.trim().toLowerCase() === type.trim().toLowerCase()) : null;
              discount = discKey ? parseFloat(config.discounts[discKey] || 0) : 0;
            } else {
              const tk = Object.keys(config).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
              if (tk && config[tk]) {
                price = parseFloat(config[tk].price || 0);
                regime = config[tk].board || regime;
                gratuities = parseInt(config[tk].gratuities || 0);
                discount = parseFloat(config[tk].discount || 0);
              }
            }

            // Fallback: si el precio sigue siendo 0, intentar obtenerlo desde ratesOnlyGrid
            // Esto cubre el caso en que dailyConfig no ha sido sincronizado con los precios de la grilla
            if (price === 0 && group.ratesOnlyGrid) {
              const rawBoardKey = regime.split(' ')[0];
              const boardKey = rawBoardKey === "SA" ? "HA" : (rawBoardKey === "AD" ? "HD" : rawBoardKey);
              const grid = group.ratesOnlyGrid;
              const targetGrid = grid[boardKey] || grid[rawBoardKey];
              if (targetGrid) {
                const gridPk = Object.keys(targetGrid).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                if (gridPk) price = parseFloat(targetGrid[gridPk] || 0);
              }
              // Si tampoco hay precio para ese régimen, probar con el régimen del grupo
              if (price === 0) {
                const fallbackRaw = (group["Régimen"] || "HD").split(' ')[0];
                const fallbackBoard = fallbackRaw === "SA" ? "HA" : (fallbackRaw === "AD" ? "HD" : fallbackRaw);
                const targetGrid2 = grid[fallbackBoard] || grid[fallbackRaw];
                if (targetGrid2) {
                  const gridPk2 = Object.keys(targetGrid2).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                  if (gridPk2) price = parseFloat(targetGrid2[gridPk2] || 0);
                }
              }
            }

            const paxPerRoom = PAX_PER_ROOM[type] || 2;
            const payingRooms = Math.max(0, count - gratuities);
            
            const existingPaying = existingList.find(item => 
              !item.isService && 
              item.dateIn === date && 
              item.type === type.toUpperCase() && 
              item.hotel === hotelName
            );

            if (payingRooms > 0) {
              const regimeShort = regime.split(' ')[0];
              newList.push({
                id: existingPaying ? existingPaying.id : (Date.now() + Math.random()),
                hotel: hotelName,
                type: type.toUpperCase(),
                dateIn: date,
                dateOut: date,
                qty: payingRooms,
                regime: regimeShort,
                price: price,
                pax: paxPerRoom,
                nights: 1,
                total: (payingRooms * price * (1 - discount / 100)).toFixed(2),
                isService: false,
                comision: existingPaying && existingPaying.comision ? existingPaying.comision : calculateDefaultCommission(price, regimeShort, payingRooms, 1, type)
              });
            }

            if (gratuities > 0) {
              const regimeShort = regime.split(' ')[0];
              const existingGrat = existingList.find(item => 
                !item.isService && 
                item.dateIn === date && 
                item.type === (type.toUpperCase() + " (GRATUIDAD)") && 
                item.hotel === hotelName
              );

              newList.push({
                id: existingGrat ? existingGrat.id : (Date.now() + Math.random()),
                hotel: hotelName,
                type: type.toUpperCase() + " (GRATUIDAD)",
                dateIn: date,
                dateOut: date,
                qty: gratuities,
                regime: regimeShort,
                price: 0,
                pax: paxPerRoom,
                nights: 1,
                total: "0.00",
                isService: false,
                comision: existingGrat && existingGrat.comision ? existingGrat.comision : calculateDefaultCommission(0, regimeShort, gratuities, 1, type)
              });
            }
          }
        });
      });

      const regimesToFilter = ["PC", "MP", "AD", "HB", "FB", "SA", "RO", "BB", "HD", "TI"];
      const generatedExtraIds = new Set();
      const generatedExtraConcepts = new Set();

      (group.extraCharges || []).forEach((ext, extIdx) => {
        const conceptRaw = (ext.concept || ext.description || ext.type || "").trim();
        const conceptNorm = conceptRaw.toUpperCase();
        const rawUnits = ext.units !== undefined && ext.units !== '' ? Number(ext.units) : (ext.qty !== undefined && ext.qty !== '' ? Number(ext.qty) : (ext.pax !== undefined && ext.pax !== '' ? Number(ext.pax) : 1));
        const qty = (!isNaN(rawUnits) && rawUnits > 0) ? rawUnits : 1;
        const hasUnitPrice = ext.unitPrice !== undefined && ext.unitPrice !== '' && !isNaN(Number(ext.unitPrice));
        const rawPrice = parseFloat(ext.price) || 0;
        const unitPrice = hasUnitPrice ? Number(ext.unitPrice) : (qty > 1 && rawPrice > 0 ? +(rawPrice / qty).toFixed(4) : rawPrice);
        const lineTotal = hasUnitPrice ? (qty * unitPrice) : rawPrice;

        if (!conceptRaw && lineTotal === 0) return;
        if (regimesToFilter.includes(conceptNorm)) return;

        const typeLabel = conceptNorm || "CARGO EXTRA";
        const baseId = ext.id || `ext_${extIdx}`;
        generatedExtraIds.add(String(baseId));
        generatedExtraConcepts.add(typeLabel);

        const sc = ext.scope || (ext.date === 'daily' ? 'daily' : (ext.date && ext.date !== 'Todas' ? ext.date : 'total'));
        const iva = ext.iva !== undefined ? Number(ext.iva) : 10;

        if (sc === 'daily') {
          dates.forEach(d => {
            const dayExtId = `${baseId}_${d}`;
            generatedExtraIds.add(String(dayExtId));
            newList.push({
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
          const targetDate = isSpecificDate || dates[0] || toInputDate(group.Entrada) || "";
          newList.push({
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

      existingList.forEach(item => {
        if (item.isService) {
          const itemIdStr = item.id !== undefined && item.id !== null ? String(item.id) : "";
          const srcIdStr = item.sourceBudgetItemId !== undefined && item.sourceBudgetItemId !== null ? String(item.sourceBudgetItemId) : "";
          const itemConcept = (item.type || "").trim().toUpperCase();
          if (srcIdStr) return; // Fue generado por extraCharges (y ya fue regenerado arriba o eliminado)
          if (generatedExtraIds.has(itemIdStr) || generatedExtraConcepts.has(itemConcept)) return;
          newList.push(item);
        }
      });

      newList.sort((a, b) => compareRoomItemsByDateAndType(a, b));
      return newList;
    };

    const normalizeGroupData = (groupData) => {
      if (!groupData) return null;
      const newData = { ...groupData };
      newData.isRatesOnly = !!groupData.isRatesOnly;
      newData.ratesOnlyGrid = groupData.ratesOnlyGrid || {};
      newData.includeBothHotels = !!groupData.includeBothHotels;
      newData.secondaryRatesOnlyGrid = groupData.secondaryRatesOnlyGrid || {};
      newData.splitRatesBySegment = !!groupData.splitRatesBySegment;
      newData.segmentRatesOnlyGrids = groupData.segmentRatesOnlyGrids || {};
      newData.hiddenGridRows = Array.isArray(groupData.hiddenGridRows) ? [...groupData.hiddenGridRows] : [];
      newData.hiddenGridCols = Array.isArray(groupData.hiddenGridCols) ? [...groupData.hiddenGridCols] : [...DEFAULT_FORM_DATA.hiddenGridCols];
      // Columnas ocultas del Hotel 2 (independientes del Hotel 1). Presupuestos antiguos heredan las del Hotel 1.
      newData.secondaryHiddenGridCols = Array.isArray(groupData.secondaryHiddenGridCols) ? [...groupData.secondaryHiddenGridCols] : [...newData.hiddenGridCols];
      newData.capaSuiteDiscountPercent = groupData.capaSuiteDiscountPercent !== undefined ? groupData.capaSuiteDiscountPercent : 15;
      newData.customDailyPvp = groupData.customDailyPvp || {};
      
      const rawHotel = groupData.Hotel_Asignado || groupData.Hotel || "";
      if (rawHotel.toLowerCase().includes("cumbria")) {
        newData.Hotel_Asignado = "Cumbria Spa&Hotel";
      } else if (rawHotel.toLowerCase().includes("guadiana")) {
        newData.Hotel_Asignado = "Sercotel Guadiana";
      } else {
        newData.Hotel_Asignado = "Sercotel Guadiana";
      }

      const newRoomCounts = {};
      Object.entries(newData.roomCounts || {}).forEach(([oldType, count]) => {
        const normOld = oldType.toLowerCase();
        const newType = ROOM_MIGRATION_MAP[normOld] || oldType.toUpperCase();
        newRoomCounts[newType] = (newRoomCounts[newType] || 0) + Number(count);
      });
      newData.roomCounts = newRoomCounts;

      if (newData.dailyConfig) {
        newData.dailyConfig = { ...newData.dailyConfig };
        Object.entries(newData.dailyConfig).forEach(([date, dayConf]) => {
          const newDayConf = {
            board: dayConf.board || "AD (Alojamiento y Desayuno)",
            prices: dayConf.prices ? { ...dayConf.prices } : {},
            counts: dayConf.counts ? { ...dayConf.counts } : {},
            gratuities: dayConf.gratuities ? { ...dayConf.gratuities } : {},
            discounts: dayConf.discounts ? { ...dayConf.discounts } : {}
          };

          Object.entries(dayConf).forEach(([key, val]) => {
            if (key !== 'board' && key !== 'prices' && key !== 'counts' && key !== 'gratuities' && key !== 'discounts') {
              const normOld = key.toLowerCase();
              const newType = ROOM_MIGRATION_MAP[normOld] || key.toUpperCase();
              if (val && typeof val === 'object') {
                if (val.price !== undefined && newDayConf.prices[newType] === undefined) {
                  newDayConf.prices[newType] = val.price;
                }
                if (val.count !== undefined && newDayConf.counts[newType] === undefined) {
                  newDayConf.counts[newType] = val.count;
                } else if (val.qty !== undefined && newDayConf.counts[newType] === undefined) {
                  newDayConf.counts[newType] = val.qty;
                }
                if (val.gratuities !== undefined && newDayConf.gratuities[newType] === undefined) {
                  newDayConf.gratuities[newType] = val.gratuities;
                }
                if (val.discount !== undefined && newDayConf.discounts[newType] === undefined) {
                  newDayConf.discounts[newType] = val.discount;
                }
              }
            }
          });

          if (newDayConf.prices) {
            const newPrices = {};
            Object.entries(newDayConf.prices).forEach(([oldType, price]) => {
              const normOld = oldType.toLowerCase();
              const newType = ROOM_MIGRATION_MAP[normOld] || oldType.toUpperCase();
              newPrices[newType] = price;
            });
            newDayConf.prices = newPrices;
          }
          if (newDayConf.counts) {
            const newCounts = {};
            Object.entries(newDayConf.counts).forEach(([oldType, cnt]) => {
              const normOld = oldType.toLowerCase();
              const newType = ROOM_MIGRATION_MAP[normOld] || oldType.toUpperCase();
              newCounts[newType] = cnt;
            });
            newDayConf.counts = newCounts;
          }
          if (newDayConf.gratuities) {
            const newGratuities = {};
            Object.entries(newDayConf.gratuities).forEach(([oldType, grat]) => {
              const normOld = oldType.toLowerCase();
              const newType = ROOM_MIGRATION_MAP[normOld] || oldType.toUpperCase();
              newGratuities[newType] = grat;
            });
            newDayConf.gratuities = newGratuities;
          }
          if (newDayConf.discounts) {
            const newDiscounts = {};
            Object.entries(newDayConf.discounts).forEach(([oldType, disc]) => {
              const normOld = oldType.toLowerCase();
              const newType = ROOM_MIGRATION_MAP[normOld] || oldType.toUpperCase();
              newDiscounts[newType] = disc;
            });
            newDayConf.discounts = newDiscounts;
          }

          // Conservar los datos propios de la noche que no son de habitaciones
          // (tariffMode, unavailable, agreementHotel...): antes se perdían al guardar.
          Object.entries(dayConf).forEach(([key, val]) => {
            if (key === 'board' || newDayConf[key] !== undefined) return;
            if (val === null || typeof val !== 'object') newDayConf[key] = val;
          });

          newData.dailyConfig[date] = newDayConf;
        });
      }
      newData.DateRanges_JSON = Array.isArray(groupData.DateRanges_JSON) ? groupData.DateRanges_JSON : [];
      newData.tracking = Array.isArray(groupData.tracking) ? groupData.tracking : [];
      // NUEVO: preservar segmentos y modo multi-segmento
      newData.segments = Array.isArray(groupData.segments) ? groupData.segments : [];
      newData.isMultiSegment = !!groupData.isMultiSegment;

      if (newData.isMultiSegment && newData.segments.length > 0) {
        const stats = getSegmentStats(newData.segments);
        newData.Entrada = stats.globalIn;
        newData.Salida = stats.globalOut;
        newData["Pax."] = stats.totalPax;

        const segmentCountsByDate = buildDailyCountsFromSegments(newData.segments);
        const stayDates = generateSeriesDates(newData.segments);
        
        const maxByType = {};
        Object.values(segmentCountsByDate).forEach(countsByType => {
          Object.entries(countsByType).forEach(([rt, cnt]) => {
            if (cnt > (maxByType[rt] || 0)) {
              maxByType[rt] = cnt;
            }
          });
        });
        newData.roomCounts = maxByType;

        newData.dailyConfig = newData.dailyConfig ? { ...newData.dailyConfig } : {};
        stayDates.forEach(date => {
          if (!newData.dailyConfig[date]) {
            newData.dailyConfig[date] = {
              board: newData["Régimen"] || "AD (Alojamiento y Desayuno)",
              prices: {},
              counts: {},
              gratuities: {},
              discounts: {}
            };
          } else {
            newData.dailyConfig[date] = {
              ...newData.dailyConfig[date],
              prices: newData.dailyConfig[date].prices ? { ...newData.dailyConfig[date].prices } : {},
              counts: {},
              gratuities: newData.dailyConfig[date].gratuities ? { ...newData.dailyConfig[date].gratuities } : {},
              discounts: newData.dailyConfig[date].discounts ? { ...newData.dailyConfig[date].discounts } : {}
            };
          }
          // Initialize all known room types to 0 for this date to avoid falling back to peak in calculations
          Object.keys(maxByType).forEach(rt => {
            newData.dailyConfig[date].counts[rt] = 0;
          });
          const countsForDate = segmentCountsByDate[date] || {};
          Object.entries(countsForDate).forEach(([rt, cnt]) => {
            newData.dailyConfig[date].counts[rt] = cnt;
          });
        });
      }

      newData.Com_Nombre_Contacto = groupData.Com_Nombre_Contacto || groupData.Persona_Contacto || "";
      newData.Com_Email_Contacto = groupData.Com_Email_Contacto || groupData.Email || "";
      newData.Com_Telefono_Contacto = groupData.Com_Telefono_Contacto || groupData.Telefono || groupData["Teléfono"] || groupData["Tel\u00c3\u00a9fono"] || groupData["Teléfono"] || "";

      newData.hasCustomClauses = !!groupData.hasCustomClauses;
      newData.hasCustomClausesConf = !!groupData.hasCustomClausesConf;

      return newData;
    };

    const calculateTotal = (rawGroupData, withBreakdown = false, onRoomLine) => {
      const groupData = normalizeGroupData(rawGroupData);
      if (!groupData || groupData.isRatesOnly) {
        return withBreakdown ? window.AgencyCommissionService.settle(0, 0, groupData || {}) : 0;
      }

      const dates = NexusUtils.getStayDates(groupData);
      let total = 0;
      let commissionBase = 0;
      const services = groupData.agencyCommissionServices || [];
      dates.forEach(date => {
        if (groupData.dailyConfig?.[date]?.unavailable) return; // noche sin disponibilidad: no se cobra
        const config = groupData.dailyConfig?.[date] || {};
        const allTypes = new Map();
        [...Object.keys(groupData.roomCounts || {}), ...Object.keys(config.counts || {})].forEach(t => {
          if (!allTypes.has(t.toLowerCase())) allTypes.set(t.toLowerCase(), t);
        });
        allTypes.forEach((type) => {
          // Si el cupo general tiene este tipo a 0, no se factura aunque quede un número antiguo
          // en la noche (igual que en la tabla y el PDF, que no lo muestran).
          const cupoKey = Object.keys(groupData.roomCounts || {}).find(k => k.toLowerCase() === type.toLowerCase());
          if (cupoKey && !(Number(groupData.roomCounts[cupoKey]) > 0)) return;
          let count = groupData.roomCounts?.[type] || 0;
          if (config.counts) {
            const countKey = Object.keys(config.counts).find(k => k.toLowerCase() === type.toLowerCase());
            if (countKey && config.counts[countKey] !== '' && config.counts[countKey] !== undefined) {
              count = Number(config.counts[countKey]);
            }
          }
          if (count > 0) {
            let lineSubtotal = 0;
            if (config.prices) {
              const priceKey = Object.keys(config.prices).find(k => k.toLowerCase() === type.toLowerCase());
              const p = priceKey ? parseFloat(config.prices[priceKey] || 0) : 0;
              
              const gratKey = config.gratuities ? Object.keys(config.gratuities).find(k => k.toLowerCase() === type.toLowerCase()) : null;
              const grat = gratKey ? parseInt(config.gratuities[gratKey] || 0) : 0;
              
              const discKey = config.discounts ? Object.keys(config.discounts).find(k => k.toLowerCase() === type.toLowerCase()) : null;
              const disc = discKey ? parseFloat(config.discounts[discKey] || 0) : 0;
              
              const billableCount = Math.max(0, count - grat);
              lineSubtotal = p * billableCount * (1 - disc / 100);
            } else {
              const typeKey = Object.keys(config).find(k => k.toLowerCase() === type.toLowerCase());
              if (typeKey && config[typeKey]) {
                const price = parseFloat(config[typeKey].price) || 0;
                const discount = parseFloat(config[typeKey].discount) || 0;
                const gratuities = parseInt(config[typeKey].gratuities) || 0;
                const billableCount = Math.max(0, count - gratuities);
                lineSubtotal = billableCount * price * (1 - discount / 100);
              }
            }
            total += lineSubtotal;
            if (onRoomLine) onRoomLine(date, type, lineSubtotal);
            const roomConfigKey = Object.keys(config).find(key => key.toLowerCase() === type.toLowerCase());
            const roomConfig = config[roomConfigKey] || {};
            const board = roomConfig.board || config.board || groupData['Régimen'] || 'HA';
            const priceKey = Object.keys(config.prices || {}).find(key => key.toLowerCase() === type.toLowerCase());
            const unitPrice = Number(config.prices ? config.prices[priceKey] : roomConfig.price) || 0;
            const hotel = groupData.Hotel_Asignado || groupData.Hotel || '';
            let catalog = {};
            try { catalog = JSON.parse(localStorage.getItem('nexus_group_tariffs') || '{}'); } catch (e) {}
            const pricing = window.GroupTargetsService.getOfficialBoardPrices(catalog, hotel, date);
            commissionBase += window.AgencyCommissionService.roomBase({ subtotal: lineSubtotal, unitPrice, roomType: type, board, services, ...pricing });
          }
        });
      });
      // Descuentos globales. El suplemento global antiguo ya no se utiliza.
      const descuentos = parseFloat(groupData.Descuentos) || 0;
      const beforeDiscount = total;
      total = total - descuentos;
      if (beforeDiscount > 0) commissionBase *= Math.max(0, total) / beforeDiscount;

      // Otros Cargos (Extras Dinámicos)
      const extras = groupData.extraCharges || [];
      extras.forEach(extra => {
        const isDaily = extra.scope ? extra.scope === 'daily' : (!extra.date || extra.date === 'daily');
        const px = parseFloat(extra.price) || 0;
        const availableNights = dates.filter(d => !groupData.dailyConfig?.[d]?.unavailable).length;
        const amount = isDaily ? (px * Math.max(1, availableNights)) : px;
        total += amount;
        if (extra.commissionService && services.includes(extra.commissionService)) commissionBase += amount;
      });

      // Si no hay configuración diaria pero hay un importe fijado (desde IA)
      if (total === 0 && groupData["Importe(*)"]) {
        let cleanStr = String(groupData["Importe(*)"]).trim();
        if (cleanStr.includes('.') && cleanStr.includes(',')) {
          cleanStr = cleanStr.replace(/\./g, '').replace(',', '.');
        } else if (cleanStr.includes(',')) {
          cleanStr = cleanStr.replace(',', '.');
        }
        const imp = parseFloat(cleanStr);
        const result = window.AgencyCommissionService.settle(isNaN(imp) ? 0 : imp, 0, groupData);
        return withBreakdown ? result : result.total;
      }
      const result = window.AgencyCommissionService.settle(Math.max(0, total), commissionBase, groupData);
      return withBreakdown ? result : result.total;
    };

    const parsePaymentPlan = (value) => {
      if (Array.isArray(value)) return value;
      try {
        return JSON.parse(value || "[]");
      } catch (e) {
        return [];
      }
    };

    const cents = (value) => Math.round((parseFloat(value) || 0) * 100) / 100;

    const getPaymentLimitDate = (groupData, days = 7) => {
      const entry = toInputDate(groupData.Entrada);
      if (!entry) return "";
      const date = new Date(entry + "T00:00:00Z");
      if (Number.isNaN(date.getTime())) return "";
      date.setUTCDate(date.getUTCDate() - (Number(days) || 0));
      return date.toISOString().slice(0, 10);
    };

    const OPERATIONAL_TERMS = [
      ["deposit", "Depósito inicial", 60],
      ["release", "Release de habitaciones", 60],
      ["balance", "Pago restante", 7],
      ["rooming", "Rooming list definitiva", 7],
      // Menús, alergias e intolerancias comparten plazo (se guarda también en "allergies" para los documentos)
      ["menus", "Menús, alergias e intolerancias", 7]
    ];

    // Menús y alergias solo tienen sentido si hay comidas o cenas (MP/PC/TI) o servicios de restauración.
    const MEAL_TERM_KEYS = ['menus', 'allergies'];
    const groupHasMeals = group => {
      if (!group) return false;
      const isMealBoard = board => /^(MP|PC|TI)\b|MEDIA PENSI|PENSI[OÓ]N COMPLETA|TODO INCLUIDO/i.test(String(board || '').trim());
      // Régimen real de cada noche de la estancia (el que se ve en tarifas); sin fechas, el general
      let dates = [];
      try { dates = (window.NexusUtils && NexusUtils.getStayDates) ? NexusUtils.getStayDates(group) || [] : []; } catch (e) { dates = []; }
      const nightBoards = dates.length ? dates.map(date => group.dailyConfig?.[date]?.board || group['Régimen'] || 'HD') : [group['Régimen']];
      if (!group.isRatesOnly && nightBoards.some(isMealBoard)) return true;
      if (group.isRatesOnly && Object.entries(group.ratesOnlyGrid || {}).some(([board, prices]) =>
        isMealBoard(board) && Object.values(prices || {}).some(price => Number(price) > 0))) return true;
      return (group.extraCharges || []).some(extra => Number(extra?.qty ?? extra?.quantity ?? 1) > 0 && /almuerzo|cena|comida|men[uú]/i.test(
        [extra?.commissionService, extra?.concept, extra?.description, extra?.name].filter(Boolean).join(' ')));
    };
    const operationalTermsFor = group => groupHasMeals(group) ? OPERATIONAL_TERMS : OPERATIONAL_TERMS.filter(([key]) => !MEAL_TERM_KEYS.includes(key));

    const defaultOperationalTerms = agreement => {
      const terms = Object.fromEntries(OPERATIONAL_TERMS.map(([key, , days]) => [key, days]));
      if (agreement?.status === 'active') {
        terms.release = agreement.releaseDays ?? terms.release;
        terms.rooming = agreement.roomingDays ?? terms.rooming;
        // Un pago único no es un depósito previo a la confirmación del cupo.
        if (agreement.releaseDays != null) terms.agreedRelease = true;
        terms.deposit = agreement.paymentMethod === 'credito' ? 0 : agreement.paymentPlan?.[0]?.days ?? terms.deposit;
      }
      return terms;
    };

    // Coherencia: el release (confirmación del cupo definitivo) nunca puede ser posterior al depósito.
    // «Sin release» (noRelease) es propio de cada grupo o estancia y no tiene fecha.
    const coherentTerms = terms => terms ? {
      ...terms,
      release: terms.noRelease ? null : terms.agreedRelease ? terms.release : Math.max(Number(terms.release) || 0, Number(terms.deposit) || 0)
    } : terms;

    // El release no puede quedar en una fecha ya pasada (llegada a menos días que el release):
    // en ese caso coincide con el depósito, como dicen las cláusulas.
    const releaseNotPast = (terms, groupData) => {
      if (!terms || terms.noRelease) return terms;
      const date = getPaymentLimitDate(groupData || {}, terms.release);
      const today = new Date().toISOString().slice(0, 10);
      if (!date || date >= today) return terms;
      const deposit = Math.max(0, Math.trunc(Number(terms.deposit) || 0));
      return { ...terms, release: Math.min(Math.max(0, Number(terms.release) || 0), deposit) };
    };

    // Depósito inicial y Pago restante salen de 4.1 Condiciones de pago (primer y último plazo):
    // así los plazos operativos y el plan de pagos nunca se contradicen.
    const linkTermsToPlan = (terms, plan) => {
      if (!terms) return terms;
      const rows = (plan || []).filter(row => row && !row.isCredit);
      const days = row => Number.isFinite(Number(row?.releaseDays)) ? Math.max(0, Math.trunc(Number(row.releaseDays))) : null;
      if (!rows.length || days(rows[0]) == null) return terms;
      const deposit = days(rows[0]);
      const balance = rows.length > 1 ? days(rows[rows.length - 1]) : deposit;
      return { ...terms, deposit, balance: balance == null ? terms.balance : balance };
    };
    const PLAN_LINKED_TERMS = ['deposit', 'balance'];

    const operationalTermsForForm = (groupData, agreement) => coherentTerms(groupData.operationalTerms ||
      (!groupData.uid ? defaultOperationalTerms(agreement) : null));

    const buildPaymentPlan = (percent, total, groupData) => {
      const advance = Math.max(0, Math.min(100, Number(percent) || 0));
      const totalCents = Math.round(total * 100);
      const depositCents = Math.round(totalCents * advance / 100);
      const id = Date.now();
      const row = (offset, label, share, amount, days) => ({
        id: id + offset, label, percent: share, amount: (amount / 100).toFixed(2),
        date: getPaymentLimitDate(groupData, days), status: "Pendiente",
        releaseDays: days, observations: "", manual: false, dateMode: "automatic"
      });
      const deposit = row(0, "Anticipo / depósito para confirmar la reserva", advance, depositCents, 60);
      if (advance === 100) return [deposit];
      return [deposit, row(1, "Resto pendiente", cents(100 - advance), totalCents - depositCents, 7)];
    };

    const resolvePaymentDates = (plan, groupData) => {
      const rows = parsePaymentPlan(plan);
      if (!Array.isArray(rows)) return [];
      return rows.map(row => row.dateMode === "automatic" && (row.status || "Pendiente") === "Pendiente"
        ? { ...row, date: getPaymentLimitDate(groupData, row.releaseDays) }
        : row);
    };

    const paymentPlanForForm = (groupData, total, agreement) => {
      if (groupData.Es_Credito) return resolvePaymentDates(groupData.PaymentPlan_JSON, groupData);
      if (!groupData.uid && !groupData.PaymentPlan_JSON) {
        if (agreement?.paymentMethod === 'credito') return [];
        if (agreement?.paymentPlan?.length) return buildAgreementPaymentPlan({ total, data: groupData }, agreement.paymentPlan);
        return buildPaymentPlan(30, total, groupData);
      }
      return resolvePaymentDates(groupData.PaymentPlan_JSON, groupData);
    };

    const newStaySegment = (segments = []) => {
      const previous = segments[segments.length - 1];
      return {
        id: String.fromCharCode(65 + segments.length), contractKey: crypto.randomUUID(),
        travelerGroupId: 'G' + (segments.length + 1),
        pax: previous?.pax ?? 1, rooms: previous?.rooms ?? 1,
        roomType: previous?.roomType || 'DOBLE DE USO INDIVIDUAL',
        ...(previous?.roomAllocations?.length ? { roomAllocations: previous.roomAllocations.map(room => ({ ...room })) } : {}),
        in: '', out: '', notes: ''
      };
    };

    const getContractStays = group => (group.isMultiSegment ? group.segments || [] : [])
      .map((segment, index) => ({
        ...segment, key: String(segment.contractKey || segment.id || index + 1), index,
        Entrada: toInputDate(segment.in), Salida: toInputDate(segment.out)
      }))
      .filter(stay => stay.Entrada && stay.Salida && stay.Entrada < stay.Salida &&
        (stay.roomAllocations?.length ? stay.roomAllocations.some(room => Number(room.rooms) > 0) : Number(stay.rooms || stay.pax) > 0));

    const getSeriesPaymentMode = group => group.seriesPaymentMode ||
      (!group.uid && getContractStays(group).length > 1 ? "independent" : "joint");

    const allocateSeriesTotal = (total, weights) => {
      const totalCents = Math.round(total * 100);
      const sum = weights.reduce((acc, weight) => acc + weight, 0);
      let cumulative = 0;
      let assigned = 0;
      return weights.map(weight => {
        cumulative += sum ? weight / sum : 1 / weights.length;
        const nextAssigned = Math.round(totalCents * cumulative);
        const amount = (nextAssigned - assigned) / 100;
        assigned = nextAssigned;
        return amount;
      });
    };

    const getPaymentScopes = group => {
      const stays = getContractStays(group);
      if (getSeriesPaymentMode(group) !== "independent" || !stays.length) {
        const first = group.isMultiSegment && (group.segments || []).map(segment => toInputDate(segment.in)).filter(Boolean).sort()[0];
        return [{ key: "", data: first ? { ...group, Entrada: first } : group, total: calculateTotal(group) }];
      }

      const counts = stays.map(stay => buildDailyCountsFromSegments([
        { ...stay, in: stay.Entrada, out: stay.Salida }
      ]));
      const weights = stays.map(() => 0);
      const total = calculateTotal(group, false, (date, type, amount) => {
        const quantities = counts.map(days => days[date]?.[type.toUpperCase()] || 0);
        const quantity = quantities.reduce((sum, value) => sum + value, 0);
        if (!quantity) return;
        quantities.forEach((value, index) => {
          weights[index] += Math.max(0, amount) * value / quantity;
        });
      });
      const totals = allocateSeriesTotal(total, weights);
      return stays.map((stay, index) => ({
        key: stay.key, total: totals[index],
        label: `Estancia ${stay.index + 1} · ${stay.travelerGroupId || formatDate(stay.Entrada)}`,
        data: { ...group, Entrada: stay.Entrada, Salida: stay.Salida }
      }));
    };

    const buildScopedPaymentPlan = (scope, percent = 30) => {
      const plan = buildPaymentPlan(percent, scope.total, scope.data);
      return scope.key ? plan.map((row, index) => ({
        ...row, stayId: scope.key, id: `${scope.key}:${row.id}:${index}`
      })) : plan;
    };

    // Plan de pagos con los plazos del acuerdo comercial (porcentaje y días antes de la llegada)
    const buildAgreementPaymentPlan = (scope, agreementPlan) => {
      const totalCents = Math.round(scope.total * 100);
      const id = Date.now();
      let used = 0;
      return agreementPlan.map((term, i) => {
        const last = i === agreementPlan.length - 1;
        const amountCents = last ? totalCents - used : Math.round(totalCents * Number(term.percent) / 100);
        used += amountCents;
        return {
          id: scope.key ? `${scope.key}:${id}:${i}` : id + i, ...(scope.key ? { stayId: scope.key } : {}),
          label: agreementPlan.length === 1 ? "Pago único según acuerdo" : i === 0 ? "Anticipo / depósito para confirmar la reserva" : last ? "Resto pendiente" : `Plazo ${i + 1}`,
          percent: Number(term.percent), amount: (amountCents / 100).toFixed(2),
          date: getPaymentLimitDate(scope.data, Number(term.days)), status: "Pendiente",
          releaseDays: Number(term.days), observations: "Según acuerdo comercial", manual: false, dateMode: "automatic"
        };
      });
    };

    const paymentPlanForScope = (group, scope, agreement) => {
      if (!scope.key) return paymentPlanForForm(scope.data, scope.total, agreement);
      const saved = resolvePaymentDates(group.PaymentPlan_JSON, scope.data);
      const rows = saved.filter(row => row.stayId === scope.key);
      if (group.Es_Credito || rows.length || group.emptySeriesPaymentScopes?.includes(scope.key)) return rows;
      if (!group.uid && agreement?.paymentMethod === 'credito') return [];
      if (!group.uid && agreement?.paymentPlan?.length) return buildAgreementPaymentPlan(scope, agreement.paymentPlan);
      return buildScopedPaymentPlan(scope);
    };

    const hasRecordedSeriesPayments = group => Object.entries(group).some(([key, value]) =>
      key.startsWith("PayGold_") && Boolean(value)
    ) || resolvePaymentDates(group.PaymentPlan_JSON, group).some(row =>
      row.status && row.status !== "Pendiente"
    );

    const normalizePaymentPlan = (plan, total, groupData) => {
      const rawRows = resolvePaymentDates(plan, groupData);
      if (!Array.isArray(rawRows) || rawRows.length === 0) return [];

      // Si viene de versiones anteriores donde al seleccionar 100% se creaba una 2da fila vacía con 0% y 0€:
      if (rawRows.length === 2 && parseFloat(rawRows[0].percent || 0) >= 100 && parseFloat(rawRows[1].percent || 0) <= 0 && parseFloat(rawRows[1].amount || 0) <= 0) {
        const row = { ...rawRows[0] };
        row.percent = 100;
        row.amount = cents(total).toFixed(2);
        return [row];
      }

      // Si hay una sola fila:
      if (rawRows.length === 1) {
        const row = { ...rawRows[0] };
        row.label = row.label || "Anticipo / depósito para confirmar la reserva";
        if (row.manual) {
          row.amount = cents(row.amount).toFixed(2);
          row.percent = total > 0 ? cents((parseFloat(row.amount) / total) * 100) : 100;
        } else {
          const p = row.percent !== undefined && row.percent !== null ? parseFloat(row.percent) : 100;
          row.percent = p;
          row.amount = cents(total * (p / 100)).toFixed(2);
        }
        return [row];
      }

      // Para 2, 3 o más filas:
      const rows = rawRows.map((r, i) => {
        const item = { ...r };
        if (!item.id) item.id = Date.now() + i;
        if (!item.label) {
          if (i === 0) item.label = "Anticipo / depósito para confirmar la reserva";
          else if (i === rawRows.length - 1) item.label = "Resto pendiente";
          else item.label = `Plazo ${i + 1}`;
        }
        if (!item.status) item.status = "Pendiente";
        if (item.releaseDays === undefined) item.releaseDays = i === 0 ? 0 : 7;
        if (!item.date && !item.dateMode) item.date = i === 0 ? new Date().toISOString().split("T")[0] : getPaymentLimitDate(groupData, 7);
        return item;
      });

      let assignedAmount = 0;
      let lastNonManualIdx = -1;

      rows.forEach((r, idx) => {
        if (r.manual) {
          r.amount = cents(r.amount).toFixed(2);
          r.percent = total > 0 ? cents((parseFloat(r.amount) / total) * 100) : 0;
          assignedAmount = cents(assignedAmount + parseFloat(r.amount));
        } else {
          lastNonManualIdx = idx;
          const p = parseFloat(r.percent) || 0;
          r.percent = p;
          r.amount = cents(total * (p / 100)).toFixed(2);
          assignedAmount = cents(assignedAmount + parseFloat(r.amount));
        }
      });

      // Si hay ligera diferencia de céntimos por redondeo con el total, ajustar en la última fila no manual
      const diff = cents(total - assignedAmount);
      if (Math.abs(diff) >= 0.01 && rows.length > 0) {
        const adjustIdx = lastNonManualIdx >= 0 ? lastNonManualIdx : rows.length - 1;
        const newAmt = cents(parseFloat(rows[adjustIdx].amount) + diff);
        rows[adjustIdx].amount = newAmt.toFixed(2);
        rows[adjustIdx].percent = total > 0 ? cents((newAmt / total) * 100) : 0;
      }

      return rows;
    };

    function App() {
      const [groups, setGroups] = useState([]);
      const [loading, setLoading] = useState(true);
      const [currentView, setCurrentView] = useState('dashboard');
      const [selectedGroup, setSelectedGroup] = useState(null);
      const [showTracking, setShowTracking] = useState(false);
      useEffect(() => {
        if (currentView !== 'detail' || !showTracking) return;
        const wall = document.getElementById('budget-tracking-wall');
        if (wall) {
          wall.scrollIntoView({ behavior: 'smooth', block: 'center' });
          wall.querySelector('textarea')?.focus({ preventScroll: true });
          setShowTracking(false);
        }
      }, [currentView, selectedGroup, showTracking]);

      const [newNote, setNewNote] = useState('');
      const [acceptOptionModal, setAcceptOptionModal] = useState({
        open: false,
        sourceGroup: null,
        rows: [],
        availableHotels: [],
        availableBoards: [],
        saving: false,
        createdResults: []
      });
      const [globalConfig, setGlobalConfig] = useState(null);
      const [isEditingClauses, setIsEditingClauses] = useState(false);
      const [tempClauses, setTempClauses] = useState([]);
      const [tempClausesConf, setTempClausesConf] = useState([]);
      const [isEditingClausesConf, setIsEditingClausesConf] = useState(false);
      const [docMode, setDocMode] = useState('presupuesto'); // 'presupuesto' o 'confirmacion'
      const [filterTab, setFilterTab] = useState('activos'); // 'activos', 'confirmados', 'desestimados'
      const [searchTerm, setSearchTerm] = useState('');
      const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
      const [startDate, setStartDate] = useState('');
      const [endDate, setEndDate] = useState('');
      const [showEmailParseModal, setShowEmailParseModal] = useState(false);
      const [emailContent, setEmailContent] = useState('');
      const [isParsingEmail, setIsParsingEmail] = useState(false);

      // Debounce search term
      useEffect(() => {
        const handler = setTimeout(() => {
          setDebouncedSearchTerm(searchTerm);
        }, 300);
        return () => clearTimeout(handler);
      }, [searchTerm]);

      useEffect(() => {
        const unsubscribe = window.nexusListen(db.collection("settings").doc("main"), doc => {
          if (doc.exists) {
            setGlobalConfig(doc.data());
          }
        });
        return () => unsubscribe();
      }, []);

      const getCurrentStayDates = (data = formData) => NexusUtils.getStayDates(data);

      const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
      const [incentiveLookup, setIncentiveLookup] = useState({ records: [], error: false });
      const [seriesDatesInput, setSeriesDatesInput] = useState('');
      const [seriesDatesError, setSeriesDatesError] = useState('');
      const [seriesDatesOpen, setSeriesDatesOpen] = useState(false);
      const [clausesOpen, setClausesOpen] = useState(false);
      const [agreementApplied, setAgreementApplied] = useState('');
      const [commissionOpen, setCommissionOpen] = useState(false);
      // Formulario de localizadores PMS al confirmar una serie: un grupo por fecha
      const [seriesConfirm, setSeriesConfirm] = useState(null);
      const askSeriesReservationIds = (budget) => new Promise(resolve => {
        const active = (budget?.segments || []).filter(seg => {
          const start = toInputDate(seg.in); const end = toInputDate(seg.out);
          const allocs = Array.isArray(seg.roomAllocations) ? seg.roomAllocations : [];
          const hasRooms = allocs.length ? allocs.some(a => Number(a.rooms || 0) > 0) : Number(seg.rooms || seg.pax || 0) > 0;
          return seg.id && start && end && start < end && hasRooms;
        });
        if (!budget?.isMultiSegment || active.length <= 1) { resolve(undefined); return; }
        const rows = active.map(seg => {
          const allocs = seg.roomAllocations?.length ? seg.roomAllocations : [{ rooms: seg.rooms || 1, roomType: seg.roomType || 'DOBLE DE USO INDIVIDUAL' }];
          const currentId = String(seg.id).trim();
          return {
            key: String(seg.contractKey || seg.id),
            group: seg.travelerGroupId || seg.id,
            in: toInputDate(seg.in), out: toInputDate(seg.out),
            rooms: allocs.map(a => (Number(a.rooms) || 0) + ' ' + (a.roomType || '')).join(' · '),
            value: /^[A-Z]$|^G\d+$/i.test(currentId) ? '' : currentId
          };
        }).sort((x, y) => x.in.localeCompare(y.in) || String(x.group).localeCompare(String(y.group)));
        setSeriesConfirm({ rows, resolve, error: '' });
      });
      const closeSeriesConfirm = (result) => {
        if (!seriesConfirm) return;
        seriesConfirm.resolve(result);
        setSeriesConfirm(null);
      };
      const submitSeriesConfirm = () => {
        const ids = seriesConfirm.rows.map(row => String(row.value || '').trim());
        if (ids.some(id => !id)) { setSeriesConfirm({ ...seriesConfirm, error: 'Indica el localizador PMS de cada grupo.' }); return; }
        if (ids.some(id => /^PRES-/i.test(id) || id.includes('/'))) { setSeriesConfirm({ ...seriesConfirm, error: 'Algún localizador no es válido.' }); return; }
        if (new Set(ids.map(id => id.toUpperCase())).size !== ids.length) { setSeriesConfirm({ ...seriesConfirm, error: 'Cada grupo necesita un localizador distinto.' }); return; }
        closeSeriesConfirm(new Map(seriesConfirm.rows.map((row, i) => [row.key, ids[i]])));
      };
      const incentiveAgency = formData["Empresa/Agencia"];
      const incentiveHotel = formData.Hotel_Asignado;
      const incentiveId = formData.incentiveAgreementId;
      const incentiveScope = formData.incentiveAgreementScope;
      useEffect(() => {
        setIncentiveLookup({ records: [], error: false });
        setAgreementApplied('');
        const core = window.NexusIncentives;
        const member = window.nexusVerifiedMember;
        if (currentView !== 'create' || !core || !incentiveAgency?.trim() ||
            !['admin', 'direction', 'commercial'].includes(member?.roleKey)) return;
        const hotel = Object.keys(core.hotels).find(key => core.normalizeName(incentiveHotel).includes(key));
        if (!member.hotels.includes(hotel)) return;
        let cancelled = false;
        const scopes = member.hotels.includes('guadiana') && member.hotels.includes('cumbria') ? [hotel, 'ambos'] : [hotel];
        Promise.all(scopes.map(scope => db.collection('incentive_scopes').doc(scope)
          .collection('agreements').get({ source: 'server' })))
          .then(snapshots => {
            if (cancelled) return;
            const records = snapshots.flatMap(snapshot => snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })))
              .filter(a => a.status !== 'closed' && core.normalizeName(a.agency) === core.normalizeName(incentiveAgency));
            setIncentiveLookup({ records, error: false });
          }).catch(() => { if (!cancelled) setIncentiveLookup({ records: [], error: true }); });
        return () => { cancelled = true; };
      }, [currentView, incentiveAgency, incentiveHotel]);
      const quoteNights = getCurrentStayDates(formData);
      const applicableIncentives = incentiveLookup.records.filter(a =>
        a.status === 'active' && quoteNights.some(date => Number(date.slice(0, 4)) === a.year));
      const quoteAgreement = incentiveLookup.records.find(a => a.id === incentiveId && a.scope === incentiveScope) ||
        (applicableIncentives.length === 1 ? applicableIncentives[0] :
          incentiveLookup.records.length === 1 ? incentiveLookup.records[0] : null);
      const agreementNights = quoteAgreement ? quoteNights.filter(date => Number(date.slice(0, 4)) === quoteAgreement.year) : [];

      const linkedAgreement = !formData.uid && quoteAgreement?.status === 'active' &&
        quoteAgreement.id === incentiveId && quoteAgreement.scope === incentiveScope &&
        window.NexusIncentives.normalizeName(quoteAgreement.agency) === window.NexusIncentives.normalizeName(incentiveAgency)
        ? quoteAgreement : null;
      useEffect(() => {
        if (!linkedAgreement || linkedAgreement.paymentMethod !== 'credito') return;
        setFormData(prev => prev.uid || prev.PaymentPlan_JSON || prev.Es_Credito ? prev : { ...prev, Es_Credito: true });
      }, [linkedAgreement]);

      // Si la agencia tiene contrato, se rellenan los datos de contacto vacíos con los de su ficha de empresa.
      // Una sola lectura (máx. 2 documentos) por agencia y solo cuando hay contrato, para ahorrar Firebase.
      const [agreementContact, setAgreementContact] = useState(null);
      const agreementContactKey = React.useRef('');
      const hasAgreement = incentiveLookup.records.length > 0;
      useEffect(() => {
        const core = window.NexusIncentives;
        const agency = String(incentiveAgency || '').trim();
        if (currentView !== 'create' || !hasAgreement || !agency || !core || !window.db) { setAgreementContact(null); return; }
        const key = core.normalizeName(agency);
        if (agreementContactKey.current === key) return;
        agreementContactKey.current = key;
        let cancelled = false;
        window.db.collection('companies').where('incentiveAgencyNames', 'array-contains', key).limit(2).get()
          .then(snapshot => {
            if (cancelled) return;
            const docs = snapshot.docs.map(doc => doc.data());
            const company = docs.find(c => c.Persona_Contacto || c.Email || c.Telefono) || docs[0];
            if (!company) { setAgreementContact(null); return; }
            const contact = { name: String(company.Persona_Contacto || '').trim(), email: String(company.Email || company.Fiscal_Email || '').trim(), phone: String(company.Telefono || '').trim() };
            if (!contact.name && !contact.email && !contact.phone) { setAgreementContact(null); return; }
            setAgreementContact(contact);
            setFormData(prev => ({
              ...prev,
              Com_Nombre_Contacto: String(prev.Com_Nombre_Contacto || '').trim() ? prev.Com_Nombre_Contacto : contact.name,
              Com_Email_Contacto: String(prev.Com_Email_Contacto || '').trim() ? prev.Com_Email_Contacto : contact.email,
              Com_Telefono_Contacto: String(prev.Com_Telefono_Contacto || '').trim() ? prev.Com_Telefono_Contacto : contact.phone
            }));
          })
          .catch(() => { agreementContactKey.current = ''; });
        return () => { cancelled = true; };
      }, [currentView, hasAgreement, incentiveAgency]);

      function addSeriesDates() {
        try {
          const ranges = window.NexusIncentives.parseSeriesDates(seriesDatesInput, toInputDate);
          if (!ranges.length) throw new Error('Introduce al menos una estancia.');
          const existing = formData.segments || [];
          const pending = existing.filter(segment => !segment.in && !segment.out);
          const completed = existing.filter(segment => segment.in || segment.out);
          const existingKeys = new Set(completed.map(segment => segment.in + '/' + segment.out));
          const newRanges = ranges.filter(range => !existingKeys.has(range.in + '/' + range.out));
          if (!newRanges.length) throw new Error('Estas estancias ya figuran en la serie.');
          const template = completed[0] || pending[0];
          const usedIds = new Set(existing.map(segment => segment.id));
          const usedGroups = new Set(existing.map(segment => segment.travelerGroupId));
          let nextIndex = 0;
          const additions = newRanges.map((range, i) => {
            if (pending[i]) return { ...pending[i], ...range };
            let id;
            let travelerGroupId;
            do {
              id = nextIndex < 26 ? String.fromCharCode(65 + nextIndex) : 'E' + (nextIndex + 1);
              travelerGroupId = 'G' + (++nextIndex);
            } while (usedIds.has(id) || usedGroups.has(travelerGroupId));
            return { id, contractKey: crypto.randomUUID(), travelerGroupId,
              pax: template?.pax ?? 1, rooms: template?.rooms ?? 1,
              roomType: template?.roomType || 'DOBLE DE USO INDIVIDUAL',
              ...(template?.roomAllocations ? { roomAllocations: template.roomAllocations.map(room => ({ ...room })) } : {}),
              ...range, notes: '' };
          });
          setFormData({ ...formData, segments: [...completed, ...additions, ...pending.slice(additions.length)] });
          setSeriesDatesInput('');
          setSeriesDatesError('');
          setSeriesDatesOpen(false);
        } catch (error) {
          setSeriesDatesError(error.message);
        }
      }

      function applyIncentiveRates() {
        const dailyConfig = { ...formData.dailyConfig };
        let applied = 0;
        for (const date of agreementNights) {
          const day = dailyConfig[date];
          if (!day) continue;
          const prices = { ...day.prices };
          const counts = formData.isMultiSegment ? day.counts : { ...formData.roomCounts, ...day.counts };
          const rooms = Object.keys(counts || {}).filter(room => Number(counts[room]) > 0);
          const rates = rooms.map(room => [room, window.NexusIncentives.quoteTariff(quoteAgreement,
            date, room, day.board || formData['Régimen'], PAX_PER_ROOM[room])]);
          if (!rates.some(([, tariff]) => tariff)) continue;
          for (const [room, tariff] of rates) if (tariff) prices[room] = tariff.priceCents / 100;
          dailyConfig[date] = { ...day, prices, tariffMode: 'agreement', agreementHotel: formData.Hotel_Asignado };
          applied++;
        }
        if (applied) {
          setFormData({ ...formData, dailyConfig, incentiveAgreementId: quoteAgreement.id, incentiveAgreementScope: quoteAgreement.scope });
          setAgreementApplied('Tarifas del acuerdo aplicadas en ' + applied + (applied === 1 ? ' noche.' : ' noches.'));
        } else setAgreementApplied('No hay habitaciones y regímenes que coincidan con las tarifas del acuerdo.');
      }
      const [tariffCatalogRevision, setTariffCatalogRevision] = useState(0);
      const [, refreshAvailability] = useState(0);
      useEffect(() => {
        const refresh = () => refreshAvailability(value => value + 1);
        window.addEventListener('capasuite-data-synced', refresh);
        window.addEventListener('capasuite-calendar-state', refresh);
        const storageChanged = event => {
          if (['hotel_manager_db_v2', 'v3_hotel_manager_db_v2', 'revenue_data_v2', 'v3_revenue_data_v2', 'manual_cupos_v1', 'v3_manual_cupos_v1', 'custom_events', 'v3_custom_events'].includes(event.key)) refresh();
        };
        window.addEventListener('storage', storageChanged);
        return () => {
          window.removeEventListener('capasuite-data-synced', refresh);
          window.removeEventListener('capasuite-calendar-state', refresh);
          window.removeEventListener('storage', storageChanged);
        };
      }, []);

      const [pastePreview, setPastePreview] = useState({ isOpen: false, parsedData: {}, unrecognizedBoards: [], unrecognizedRooms: [] });

      const parseTarifasString = (text) => {
        if (!text || typeof text !== 'string') return null;
        const rowsData = text.split(/\r?\n/).filter(r => r.trim()).map(r => {
          const cells = r.includes('\t') ? r.split('\t') : r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|');
          return cells.map(c => c.trim().replace(/\s+/g, ' '));
        }).filter(row => !row.every(cell => /^:?-{3,}:?$/.test(cell)));
        if (rowsData.length < 2) return null;

        const normBoard = {
          'ha': 'HA', 'sa': 'HA', 'solo alojamiento': 'HA', 'solo aloj.': 'HA', 'solo aloj': 'HA',
          'hd': 'HD', 'ad': 'HD', 'alojamiento y desayuno': 'HD', 'aloj. y des.': 'HD', 'aloj. y des': 'HD', 'bb': 'HD', 'b&b': 'HD',
          'mp': 'MP', 'media pensión': 'MP', 'media pension': 'MP', 'median pensión': 'MP', 'median pension': 'MP', 'hb': 'MP', 'half board': 'MP',
          'pc': 'PC', 'pensión completa': 'PC', 'pension completa': 'PC', 'fb': 'PC', 'full board': 'PC'
        };

        const normRoom = {
          'dui': 'DOBLE DE USO INDIVIDUAL', 'uso individual': 'DOBLE DE USO INDIVIDUAL', 'individual': 'DOBLE DE USO INDIVIDUAL', 'single': 'DOBLE DE USO INDIVIDUAL', 'doble de uso individual': 'DOBLE DE USO INDIVIDUAL',
          'doble': 'DOBLE', 'double': 'DOBLE',
          'doble + supletoria': 'DOBLE + SUPLETORIA', 'triple': 'DOBLE + SUPLETORIA', '3ª pax': 'DOBLE + SUPLETORIA', 'doble con supletoria': 'DOBLE + SUPLETORIA',
          'doble + supletoria niño': 'DOBLE + SUPLETORIA NIÑO', 'doble + supletoria nino': 'DOBLE + SUPLETORIA NIÑO', 'triple niño': 'DOBLE + SUPLETORIA NIÑO', 'triple nino': 'DOBLE + SUPLETORIA NIÑO', 'supletoria niño': 'DOBLE + SUPLETORIA NIÑO', 'supletoria nino': 'DOBLE + SUPLETORIA NIÑO', '3ª pax niño': 'DOBLE + SUPLETORIA NIÑO', '3ª pax nino': 'DOBLE + SUPLETORIA NIÑO',
          'cuádruple': 'CUÁDRUPLE', 'cuadruple': 'CUÁDRUPLE', 'quadruple': 'CUÁDRUPLE', '4 pax': 'CUÁDRUPLE',
          'suite': 'SUITE', 'sui': 'SUITE', 'junior suite': 'SUITE',
          'suite superior': 'SUITE SUPERIOR', 's.sup': 'SUITE SUPERIOR', 'ssup': 'SUITE SUPERIOR'
        };

        const parsePrice = (str) => {
          if (!str) return null;
          let s = str.replace(/[€\s]/g, '');
          if (s.match(/\d+\.\d{3},\d+/)) {
            s = s.replace(/\./g, '').replace(',', '.');
          } else if (s.includes(',') && s.includes('.')) {
             s = s.replace(/,/g, '');
          } else if (s.includes(',')) {
             s = s.replace(',', '.');
          }
          const num = parseFloat(s);
          return isNaN(num) ? null : num;
        };

        let parsedGrid = {};
        let unrecBoards = new Set();
        let unrecRooms = new Set();
        const allowedRooms = getRoomTypesForHotel(formData.Hotel_Asignado);

        let colHeaders = rowsData[0].map(h => h.toLowerCase());
        let rowHeaders = rowsData.map(r => r[0] ? r[0].toLowerCase() : '');

        let colRoomCount = colHeaders.filter(h => normRoom[h]).length;
        let rowRoomCount = rowHeaders.filter(h => normRoom[h]).length;
        
        let colBoardCount = colHeaders.filter(h => normBoard[h]).length;
        let rowBoardCount = rowHeaders.filter(h => normBoard[h]).length;

        let detectedRowsAs = 'unknown'; 
        let detectedColsAs = 'unknown'; 

        if (rowBoardCount > colBoardCount) detectedRowsAs = 'boards';
        else if (colBoardCount > rowBoardCount) detectedColsAs = 'boards';

        if (colRoomCount > rowRoomCount) detectedColsAs = 'rooms';
        else if (rowRoomCount > colRoomCount) detectedRowsAs = 'rooms';

        if (detectedRowsAs === 'boards' && detectedColsAs === 'unknown') detectedColsAs = 'rooms';
        if (detectedRowsAs === 'rooms' && detectedColsAs === 'unknown') detectedColsAs = 'boards';
        if (detectedColsAs === 'rooms' && detectedRowsAs === 'unknown') detectedRowsAs = 'boards';
        if (detectedColsAs === 'boards' && detectedRowsAs === 'unknown') detectedRowsAs = 'rooms';

        if (detectedRowsAs === 'unknown') {
           detectedRowsAs = 'boards';
           detectedColsAs = 'rooms';
        }

        for (let i = 1; i < rowsData.length; i++) {
           for (let j = 1; j < rowsData[i].length; j++) {
              if (!rowsData[i][j]) continue;
              let rowHeader = rowHeaders[i];
              let colHeader = colHeaders[j];
              
              let boardKeyRaw = detectedRowsAs === 'boards' ? rowHeader : colHeader;
              let roomKeyRaw = detectedColsAs === 'rooms' ? colHeader : rowHeader;

              let boardNorm = normBoard[boardKeyRaw];
              let roomNorm = normRoom[roomKeyRaw];
              if (roomNorm && !allowedRooms.includes(roomNorm)) roomNorm = undefined;

              let price = parsePrice(rowsData[i][j]);

              if (price !== null) {
                  if (!boardNorm && boardKeyRaw) unrecBoards.add(boardKeyRaw);
                  if (!roomNorm && roomKeyRaw) unrecRooms.add(roomKeyRaw);
                  
                  if (boardNorm && roomNorm) {
                     if (!parsedGrid[boardNorm]) parsedGrid[boardNorm] = {};
                     parsedGrid[boardNorm][roomNorm] = price;
                  }
              }
           }
        }

        return {
          parsedData: parsedGrid,
          unrecognizedBoards: Array.from(unrecBoards),
          unrecognizedRooms: Array.from(unrecRooms)
        };
      };

      const handlePasteTarifas = (textStr) => {
        if (!textStr || typeof textStr !== 'string') return;
        const result = parseTarifasString(textStr);
        if (result) {
          setPastePreview({
             isOpen: true,
             parsedData: result.parsedData,
             unrecognizedBoards: result.unrecognizedBoards,
             unrecognizedRooms: result.unrecognizedRooms
          });
        }
      };


      const applyPastedTarifas = () => {
        const currentGrid = { ...(formData.ratesOnlyGrid || {}) };
        Object.keys(pastePreview.parsedData).forEach(board => {
           currentGrid[board] = { ...(currentGrid[board] || {}) };
           Object.keys(pastePreview.parsedData[board]).forEach(room => {
               currentGrid[board][room] = pastePreview.parsedData[board][room];
           });
        });
        setFormData({ ...formData, ratesOnlyGrid: currentGrid });
        setPastePreview({ isOpen: false, parsedData: {}, unrecognizedBoards: [], unrecognizedRooms: [] });
      };

      // Auto-sync daily configuration prices with ratesOnlyGrid and counts with segments in real-time
      useEffect(() => {
        if (!formData.isRatesOnly) {
          const stayDates = getCurrentStayDates(formData);
          let grid = formData.ratesOnlyGrid || {};
          const newDailyConfig = { ...(formData.dailyConfig || {}) };
          let changed = false;

          // Si ratesOnlyGrid no tiene precios y se han establecido fechas o hotel, precargar tarifas oficiales automáticamente
          const hasGridPrices = Object.values(grid).some(b => Object.values(b || {}).some(p => p !== '' && p !== 0 && p !== null));
          if (!hasGridPrices && formData.Hotel_Asignado) {
            const parsedY = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027;
            const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;
            grid = getOfficialTariffsGrid(formData.Hotel_Asignado, targetY);
            changed = true;
          }

          // Compute segment counts if in multi-segment mode
          let segmentCountsByDate = {};
          let maxByType = {};
          if (formData.isMultiSegment && Array.isArray(formData.segments) && formData.segments.length > 0) {
            segmentCountsByDate = buildDailyCountsFromSegments(formData.segments);
            Object.values(segmentCountsByDate).forEach(countsByType => {
              Object.entries(countsByType).forEach(([rt, cnt]) => {
                if (cnt > (maxByType[rt] || 0)) {
                  maxByType[rt] = cnt;
                }
              });
            });
          }

          stayDates.forEach(date => {
            if (!newDailyConfig[date]) {
              newDailyConfig[date] = { board: formData["Régimen"] || 'AD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} };
              changed = true;
            }
            const dayConf = { ...newDailyConfig[date] };
            if (dayConf.tariffMode === 'agreement' && dayConf.agreementHotel !== formData.Hotel_Asignado) {
              dayConf.tariffMode = 'official';
              changed = true;
            }
            newDailyConfig[date] = dayConf;

            // If in multi-segment mode, sync counts
            if (formData.isMultiSegment) {
              const newCounts = {};
              // Initialize all known room types to 0
              Object.keys(maxByType).forEach(rt => {
                newCounts[rt] = 0;
              });
              // Set the actual counts for this date
              const countsForDate = segmentCountsByDate[date] || {};
              Object.entries(countsForDate).forEach(([rt, cnt]) => {
                newCounts[rt] = cnt;
              });

              if (JSON.stringify(dayConf.counts) !== JSON.stringify(newCounts)) {
                dayConf.counts = newCounts;
                changed = true;
              }
            }

            const currentBoard = dayConf.board || formData["Régimen"] || 'AD (Alojamiento y Desayuno)';
            const boardKey = currentBoard.split(' ')[0]; // e.g. "AD", "PC"
            const roomTypes = getRoomTypesForHotel(formData.Hotel_Asignado);
            const parsedY = date ? new Date(toInputDate(date)).getFullYear() : (formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027);
            const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;
            const officialGrid = getOfficialTariffsGrid(formData.Hotel_Asignado, targetY);
            const boardPrices = (formData.isRatesOnly && grid && grid[boardKey]) ? grid[boardKey] : (officialGrid[boardKey] || {});

            const updatedPrices = { ...(dayConf.prices || {}) };
            const selectedPrices = dayConf.tariffMode === 'recommended'
              ? getCapaSuiteTariffComparison(formData.Hotel_Asignado, date, currentBoard, formData.capaSuiteDiscountPercent ?? 15, Number(formData.customDailyPvp?.[date]) > 0 ? Number(formData.customDailyPvp[date]) : undefined).recommendedPricesByRoom
              : boardPrices;
            roomTypes.forEach(room => {
              if (dayConf.tariffMode && dayConf.tariffMode !== 'agreement' && !formData.averageStayCondition && selectedPrices[room] != null && Number(updatedPrices[room]) !== Number(selectedPrices[room])) {
                updatedPrices[room] = Number(selectedPrices[room]);
                changed = true;
              }
              const hasExistingPrice = updatedPrices[room] !== undefined && updatedPrices[room] !== '' && updatedPrices[room] !== null;
              if (!hasExistingPrice) {
                const p = boardPrices[room] !== undefined && boardPrices[room] !== '' 
                  ? boardPrices[room] 
                  : (officialGrid[boardKey] ? officialGrid[boardKey][room] : null);
                if (p !== null && p !== undefined && p !== '') {
                  const numVal = Number(p);
                  updatedPrices[room] = numVal;
                  changed = true;
                }
              }
            });
            if (JSON.stringify(dayConf.prices) !== JSON.stringify(updatedPrices)) {
              dayConf.prices = updatedPrices;
              changed = true;
            }
          });

          if (changed) {
            setFormData(prev => ({ ...prev, dailyConfig: newDailyConfig }));
          }
        }
      }, [
        formData.Entrada,
        formData.Salida,
        formData.Hotel_Asignado,
        formData.ratesOnlyGrid,
        formData.isRatesOnly,
        formData.isMultiSegment,
        formData.segments,
        tariffCatalogRevision
      ]);

      // Precargar tarifas oficiales en Modo Solo Tarifas (Hotel principal y secundario si "Ambos Hoteles" está activo)
      useEffect(() => {
        if (!formData.isRatesOnly) return;
        const parsedY = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027;
        const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;
        const primaryHotel = formData.Hotel_Asignado || "Sercotel Guadiana";
        const secondaryHotel = getAlternateHotel(primaryHotel);

        const hasPrimary = Object.values(formData.ratesOnlyGrid || {}).some(b =>
          Object.values(b || {}).some(p => p !== '' && p !== 0 && p !== null && p !== undefined)
        );
        const hasSecondary = Object.values(formData.secondaryRatesOnlyGrid || {}).some(b =>
          Object.values(b || {}).some(p => p !== '' && p !== 0 && p !== null && p !== undefined)
        );

        const patch = {};
        if (!hasPrimary) {
          patch.ratesOnlyGrid = getOfficialTariffsGrid(primaryHotel, targetY);
        }
        if (formData.includeBothHotels && !hasSecondary) {
          patch.secondaryRatesOnlyGrid = getOfficialTariffsGrid(secondaryHotel, targetY);
        }
        if (Object.keys(patch).length > 0) {
          setFormData(prev => ({ ...prev, ...patch }));
        }
      }, [
        formData.isRatesOnly,
        formData.includeBothHotels,
        formData.Hotel_Asignado,
        formData.Entrada,
        tariffCatalogRevision
      ]);

      // Sincronizar catálogo de tarifas oficiales desde Firestore (settings/groupTariffs)
      useEffect(() => {
        if (window.db && typeof window.db.collection === "function") {
          window.db.collection("settings").doc("groupTariffs").get()
            .then(snap => {
              if (snap.exists) {
                const fsTariffs = snap.data();
                if (fsTariffs && typeof fsTariffs === "object") {
                  let local = {};
                  try {
                    const saved = localStorage.getItem("nexus_group_tariffs");
                    if (saved) local = JSON.parse(saved);
                  } catch(e) {}
                  const merged = { ...local, ...fsTariffs };
                  try { localStorage.setItem("nexus_group_tariffs", JSON.stringify(merged)); } catch(e) {}
                  setTariffCatalogRevision(prev => prev + 1);
                }
              }
            })
            .catch(err => console.warn("Error sincronizando groupTariffs en Presupuestos:", err));
        }
      }, []);

      // Sincronizar inteligencia de tarifas y PVP CapaSuite desde Firestore (settings/calendar_data)
      useEffect(() => {
        if (window.CapaSuiteCalendarSync) return;
        const handleSnapshot = (snap) => {
          if (snap && snap.exists) {
            const d = snap.data();
            if (window.CapaSuitePricingService && typeof window.CapaSuitePricingService.setCalendarData === "function") {
              window.CapaSuitePricingService.setCalendarData(d);
            }
            if (d.revenueData) {
              try {
                localStorage.setItem("v3_revenue_data_v2", JSON.stringify(d.revenueData));
                localStorage.setItem("revenue_data_v2", JSON.stringify(d.revenueData));
              } catch(e) {}
            }
            if (d.hotelManagerDb) {
              try {
                localStorage.setItem("v3_hotel_manager_db_v2", JSON.stringify(d.hotelManagerDb));
                localStorage.setItem("hotel_manager_db_v2", JSON.stringify(d.hotelManagerDb));
              } catch(e) {}
            }
            if (d.customEvents) {
              try {
                localStorage.setItem("v3_custom_events", JSON.stringify(d.customEvents));
                localStorage.setItem("custom_events", JSON.stringify(d.customEvents));
              } catch(e) {}
            }
            window.dispatchEvent(new CustomEvent('capasuite-data-synced'));
            refreshAvailability(v => v + 1);
          }
        };

        if (window.db && typeof window.db.collection === "function") {
          try {
            const unsub = window.db.collection("settings").doc("calendar_data").onSnapshot(handleSnapshot, err => {
              console.warn("Error en listener calendar_data en Presupuestos, reintentando con get():", err);
              window.db.collection("settings").doc("calendar_data").get().then(handleSnapshot).catch(() => {});
            });
            return () => {
              if (typeof unsub === "function") unsub();
            };
          } catch (e) {
            window.db.collection("settings").doc("calendar_data").get().then(handleSnapshot).catch(() => {});
          }
        }
      }, []);

      // Cargar datos y manejar parámetros de URL
      useEffect(() => {
        const subscribeGroups = typeof window.nexusListenGroups === "function"
          ? (next, err) => window.nexusListenGroups(db, next, err)
          : (next, err) => window.nexusListen(db.collection("groups"), next, err);
        const unsubscribe = subscribeGroups((snapshot) => {
            const docs = snapshot.docs.map(doc => ({
              uid: doc.id,
              ...doc.data()
            })).filter(isBudgetRecord);
            setGroups(docs);
            setLoading(false);

            setSelectedGroup(prev => {
              if (!prev) return null;
              const targetId = prev.uid || prev.Reserva || prev.id;
              const matched = docs.find(g =>
                (g.uid && String(g.uid) === String(targetId)) ||
                (g.Reserva && String(g.Reserva) === String(targetId)) ||
                (g.Presupuesto_Origen && String(g.Presupuesto_Origen) === String(targetId)) ||
                (g.sourceQuoteId && String(g.sourceQuoteId) === String(targetId))
              );
              return matched ? normalizeGroupData(matched) : prev;
            });

            // Lógica de Deep-link (?id=XXXX)
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('nuevaSerie') === '1') {
              const agency = (urlParams.get('agencia') || '').trim().slice(0, 120);
              const hotelKey = urlParams.get('hotel');
              const hotel = { guadiana: 'Sercotel Guadiana', cumbria: 'Cumbria Spa&Hotel' }[hotelKey];
              if (agency && hotel && window.getNexusAuthorizedHotels?.().includes(hotelKey)) {
                setFormData({ ...DEFAULT_FORM_DATA, "Empresa/Agencia": agency,
                  Hotel_Asignado: hotel, isMultiSegment: true, segments: [newStaySegment()],
                  incentiveAgreementId: urlParams.get('acuerdo') || '',
                  incentiveAgreementScope: urlParams.get('ambito') || '' });
                setCurrentView('create');
              }
              window.history.replaceState({}, document.title, window.location.pathname);
              return;
            }
            const budgetId = urlParams.get('id');
            const shouldEdit = urlParams.get('edit') === '1';

            if (budgetId && docs.length > 0) {
              const matched = docs.find(g =>
                String(g.Reserva) === String(budgetId) ||
                String(g.uid) === String(budgetId) ||
                String(g.Presupuesto_Origen || '') === String(budgetId) ||
                String(g.sourceQuoteId || '') === String(budgetId)
              );
              if (matched) {
                const normMatched = normalizeGroupData(matched);
                if (shouldEdit && !isLockedBudget(normMatched)) {
                  setFormData(normMatched);
                  setCurrentView('create');
                } else {
                  handleOpenDetail(normMatched);
                }
                window.history.replaceState({}, document.title, window.location.pathname);
              }
            }
          });
        return () => unsubscribe();
      }, []);

      const processedGroups = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        const convertedBudgetIds = window.NexusBudgetStatus.convertedBudgetIds(groups);

        return groups
          .map(rawG => {
            const g = normalizeGroupData(rawG);
            const totalAmount = calculateTotal(g);
            return { ...g, _totalAmount: totalAmount };
          })
          .filter(g => {
            // El presupuesto ya convertido en reserva es solo histórico: se ve la reserva (y él, si se busca por su número)
            const ownId = String(g.Reserva || g.uid || "").trim();
            if (/^(PRES|COT)-/i.test(ownId) && convertedBudgetIds.has(ownId.toUpperCase())
              && !(debouncedSearchTerm && ownId.toLowerCase().includes(debouncedSearchTerm.trim().toLowerCase()))) return false;

            const intEst = (g.Com_Estado_Interno || "").toUpperCase().trim();
            const extEst = (g.Estado || "").toUpperCase().trim();

            // El estado comercial interno (si existe) tiene prioridad sobre el estado general
            const effectiveStatus = intEst || extEst;

            const isCancelled = ["CANCEL", "ANUL", "GASTOS", "DESESTIMADO", "BAJA", "CADUCADO", "DESGLOSADO"].some(status => effectiveStatus.includes(status)) || g.excludeFromStatistics === true;
            if (filterTab === 'confirmados' && !isLockedBudget(g)) return false;
            if (filterTab === 'desestimados' && !isCancelled) return false;
            if (filterTab === 'activos' && !isActiveBudget(g, todayStr)) return false;

            // Filtro de Fecha (Rango Manual)
            if (startDate || endDate) {
              const entry = toInputDate(g.Entrada);
              if (!entry) return false;
              if (startDate && entry < startDate) return false;
              if (endDate && entry > endDate) return false;
            }

            return true;
          }).sort((a, b) => {
            const dateA = a.createdAt?.seconds ? a.createdAt.seconds : (a.createdAt ? new Date(a.createdAt).getTime() / 1000 : 0);
            const dateB = b.createdAt?.seconds ? b.createdAt.seconds : (b.createdAt ? new Date(b.createdAt).getTime() / 1000 : 0);
            return dateB - dateA;
          })
          .slice(0, startDate || endDate ? undefined : 10)
          .filter(g => {
            // Filtro de Búsqueda (usar debouncedSearchTerm)
            if (debouncedSearchTerm) {
              const term = debouncedSearchTerm.toLowerCase();
              const groupName = (g["Nombre del Grupo"] || "").toLowerCase();
              const agency = (g["Empresa/Agencia"] || "").toLowerCase();
              const resId = String(g.Reserva || "").toLowerCase();
              const fullId = (g.uid || "").toLowerCase();
              if (!groupName.includes(term) && !agency.includes(term) && !resId.includes(term) && !fullId.includes(term)) return false;
            }

            return true;
          });
      }, [groups, filterTab, debouncedSearchTerm, startDate, endDate]);


      const handleHotelChange = (e) => {
        setFormData({
          ...formData,
          Hotel_Asignado: e.target.value,
          roomCounts: {},
          dailyConfig: {}
        });
      };

      const handleRoomCountChange = (type, value) => {
        const newRoomCounts = { ...(formData.roomCounts || {}), [type]: Number(value) };
        // Auto-calcular PAX total (solo para los tipos válidos del hotel actual)
        const currentRooms = getRoomTypesForHotel(formData.Hotel_Asignado);
        const totalPax = Object.entries(newRoomCounts).reduce((sum, [roomType, count]) => {
          if (currentRooms.includes(roomType)) {
            return sum + (Number(count) || 0) * (PAX_PER_ROOM[roomType] || 2);
          }
          return sum;
        }, 0);
        // Sincronizar las noches: si una noche tenía el mismo cupo que antes (no se había
        // personalizado), pasa al nuevo número. Así el desglose y el total cuadran con el cupo.
        const oldValue = Number((formData.roomCounts || {})[type]) || 0;
        const newValue = Number(value) || 0;
        let dailyConfig = formData.dailyConfig;
        if (!formData.isMultiSegment && dailyConfig && typeof dailyConfig === "object") {
          dailyConfig = Object.fromEntries(Object.entries(dailyConfig).map(([date, day]) => {
            if (!day || typeof day !== "object") return [date, day];
            const counts = { ...(day.counts || {}) };
            const key = Object.keys(counts).find(k => k.trim().toLowerCase() === String(type).trim().toLowerCase()) || type;
            const current = Number(counts[key]) || 0;
            if (current !== oldValue) return [date, day];
            if (newValue > 0) counts[key] = newValue; else delete counts[key];
            return [date, { ...day, counts }];
          }));
        }
        setFormData({
          ...formData,
          roomCounts: newRoomCounts,
          dailyConfig,
          "Pax.": totalPax
        });
      };

      const repriceBudgetForHotel = (prev, targetHotel) => {
          const next = remapBudgetRoomsForHotel(prev, targetHotel);
          // Los PVP manuales eran del hotel anterior: no valen para el nuevo.
          if ((prev.Hotel_Asignado || '') !== targetHotel) next.customDailyPvp = {};
          // Misma regla que la tarjeta de cada noche: PVP manual si lo hay, si no el de CapaSuite.
          const manualPvp = d => Number(next.customDailyPvp?.[d]) > 0 ? Number(next.customDailyPvp[d]) : undefined;
          const dates = getCurrentStayDates(next);
          const rooms = getRoomTypesForHotel(targetHotel);
          const discount = prev.capaSuiteDiscountPercent ?? 15;
          const average = !!prev.averageStayCondition;
          const recommendedGrid = prev.gridTariffMode === 'recommended';
          const rawY = Number(toInputDate(next.Entrada).slice(0, 4));
          const year = (!isNaN(rawY) && rawY >= 2020 && rawY <= 2100) ? rawY : 2027;
          next.ratesOnlyGrid = {};
          ['HA', 'HD', 'MP', 'PC'].forEach(board => {
            next.ratesOnlyGrid[board] = {};
            const refs = average && dates.length ? dates : [dates[0] || toInputDate(next.Entrada)];
            const comps = refs.map(date => getCapaSuiteTariffComparison(targetHotel, date, board, discount, manualPvp(date)));
            const official = getOfficialTariffsGrid(targetHotel, year)[board] || {};
            rooms.forEach(room => {
              const values = comps.map(comp => comp.recommendedPricesByRoom?.[room]);
              const price = average || recommendedGrid
                ? (values.every(v => v != null) ? roundRate(values.reduce((sum, v) => sum + Number(v), 0) / values.length) : null)
                : official[room];
              if (price != null) next.ratesOnlyGrid[board][room] = price;
            });
          });
          dates.forEach(date => {
            const day = next.dailyConfig[date] || { board: next['Régimen'] || 'HD', counts: {}, gratuities: {} };
            const oldDay = prev.dailyConfig?.[date] || {};
            const board = day.board || next['Régimen'] || 'HD';
            const mode = oldDay.tariffMode || 'official';
            const refs = average ? dates : [date];
            const comps = refs.map(d => getCapaSuiteTariffComparison(targetHotel, d, board, discount, manualPvp(d)));
            const prices = {};
            rooms.forEach(room => {
              const values = comps.map(comp => comp.recommendedPricesByRoom?.[room]);
              const price = average || mode === 'recommended'
                ? (values.every(v => v != null) ? roundRate(values.reduce((sum, v) => sum + Number(v), 0) / values.length) : null)
                : comps[0].officialPricesByRoom?.[room];
              if (price != null) prices[room] = price;
            });
            next.dailyConfig[date] = { ...day, prices, tariffMode: average ? 'average' : mode };
          });
          if (average) next.averageStayCondition = { dates: [...dates], nights: dates.length, hotel: targetHotel };
          const refs = dates.length ? dates : [toInputDate(next.Entrada)];
          const sourcePrices = refs.map(date => getCapaSuiteTariffComparison(targetHotel, date, 'HA', discount, manualPvp(date)));
          const estimated = sourcePrices.filter(comp => comp.hotelPriceInfo?.isEstimated).length;
          const mean = sourcePrices.reduce((sum, comp) => sum + Number(comp.hotelDayPrice || 0), 0) / sourcePrices.length;
          next.hotelTariffNotice = {
            hotel: targetHotel,
            text: `Precios recalculados para ${targetHotel}${average ? ` · tarifa media de ${dates.length} noches` : ''}. PVP de habitación ${average ? 'medio' : 'de referencia'}: ${mean.toLocaleString('es-ES', { maximumFractionDigits: 2 })} €.${estimated ? ` Atención: ${estimated} fecha(s) usan PVP estimado porque falta el precio real de este hotel. Revisa las tarifas antes de enviar.` : ' Se utilizan los precios disponibles para este hotel.'}`,
            estimated: estimated > 0
          };
          return next;
      };

      const handleBudgetHotelChange = targetHotel => {
        setFormData(prev => repriceBudgetForHotel(prev, targetHotel));
      };

      // Quita los PVP "Manual" de los días en que CapaSuite ya tiene precio real
      // y recalcula los precios de los días que están en tarifa recomendada.
      const resetManualPvpToCapaSuite = (onlyDates) => {
        setFormData(prev => {
          const hotel = prev.Hotel_Asignado || 'Sercotel Guadiana';
          const discount = prev.capaSuiteDiscountPercent !== undefined ? prev.capaSuiteDiscountPercent : 15;
          const custom = { ...(prev.customDailyPvp || {}) };
          const dailyConfig = { ...(prev.dailyConfig || {}) };
          const targets = (onlyDates || Object.keys(custom)).filter(d => custom[d] > 0 && getCapaSuiteHotelDayPrice(hotel, d).price > 0);
          targets.forEach(date => {
            delete custom[date];
            const day = dailyConfig[date];
            if (day && day.tariffMode === 'recommended') {
              const board = day.board || prev['Régimen'] || 'HD';
              const comp = getCapaSuiteTariffComparison(hotel, date, board, discount);
              const prices = { ...(day.prices || {}) };
              Object.entries(comp.recommendedPricesByRoom || {}).forEach(([room, value]) => {
                if (value !== null && value !== undefined && value !== '') prices[room] = Number(value);
              });
              dailyConfig[date] = { ...day, prices };
            }
          });
          return { ...prev, customDailyPvp: custom, dailyConfig };
        });
      };

      // Botón "Actualizar PVP de CapaSuite": los precios del presupuesto quedan fijos hasta que se pulsa.
      // Toma el PVP actual de CapaSuite de cada noche (quita el "Manual" si CapaSuite ya tiene precio)
      // y recalcula las noches en tarifa recomendada o media. La tarifa de grupos no depende del PVP.
      const refreshBudgetPvp = () => {
        const hotel = formData.Hotel_Asignado || 'Sercotel Guadiana';
        const dates = getCurrentStayDates(formData).filter(d => !formData.dailyConfig?.[d]?.unavailable);
        if (!dates.length) { alert('El presupuesto no tiene noches para actualizar.'); return; }
        const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15;
        const custom = { ...(formData.customDailyPvp || {}) };
        const dailyConfig = { ...(formData.dailyConfig || {}) };
        const changed = [], missing = [], keptManual = [];
        const pvpFor = d => {
          const live = getCapaSuiteHotelDayPrice(hotel, d).price;
          if (live > 0) { if (custom[d] > 0 && Number(custom[d]) !== Number(live)) changed.push(d); delete custom[d]; return undefined; }
          if (custom[d] > 0) { keptManual.push(d); return Number(custom[d]); }
          missing.push(d); return undefined;
        };
        const pvps = {}; dates.forEach(d => { pvps[d] = pvpFor(d); });
        const recFor = (d, board) => getCapaSuiteTariffComparison(hotel, d, board, discount, pvps[d]).recommendedPricesByRoom || {};
        const averageDates = dates.filter(d => dailyConfig[d]?.tariffMode === 'average');
        dates.forEach(d => {
          const day = dailyConfig[d];
          if (!day || day.tariffMode !== 'recommended') return;
          const prices = { ...(day.prices || {}) };
          Object.entries(recFor(d, day.board || formData['Régimen'] || 'HD')).forEach(([room, v]) => { if (v != null && v !== '') prices[room] = Number(v); });
          dailyConfig[d] = { ...day, prices };
        });
        if (averageDates.length) {
          const sums = {}, counts = {};
          averageDates.forEach(d => Object.entries(recFor(d, dailyConfig[d].board || formData['Régimen'] || 'HD')).forEach(([room, v]) => {
            if (v == null || v === '') return; sums[room] = (sums[room] || 0) + Number(v); counts[room] = (counts[room] || 0) + 1;
          }));
          averageDates.forEach(d => {
            const prices = { ...(dailyConfig[d].prices || {}) };
            Object.keys(sums).forEach(room => { if (counts[room] === averageDates.length) prices[room] = roundRate(sums[room] / counts[room]); });
            dailyConfig[d] = { ...dailyConfig[d], prices };
          });
        }
        setFormData(prev => ({ ...prev, customDailyPvp: custom, dailyConfig, pvpRefreshedAt: new Date().toISOString() }));
        const lines = [`PVP de CapaSuite actualizado en ${dates.length - missing.length - keptManual.length} de ${dates.length} noches.`];
        if (changed.length) lines.push(`Se han quitado ${changed.length} PVP manuales distintos de CapaSuite.`);
        if (keptManual.length) lines.push(`Se mantiene el PVP manual en ${keptManual.length} noches sin precio en CapaSuite: ${keptManual.map(formatDate).join(', ')}.`);
        if (missing.length) lines.push(`Sin PVP en CapaSuite: ${missing.map(formatDate).join(', ')}.`);
        lines.push('Las noches en tarifa de grupos no cambian. Revisa el total y guarda antes de enviar.');
        alert(lines.join('\n\n'));
      };

      const toggleNightsUnavailable = (nights, value) => {
        setFormData(prev => {
          const dailyConfig = { ...(prev.dailyConfig || {}) };
          nights.forEach(d => {
            const day = { ...(dailyConfig[d] || { board: prev['Régimen'] || 'HD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} }) };
            if (value) day.unavailable = true; else delete day.unavailable;
            dailyConfig[d] = day;
          });
          return { ...prev, dailyConfig };
        });
      };

      const handleDailyConfigChange = (date, field, value, roomType = null) => {
        setFormData(prev => {
          const newDailyConfig = { ...(prev.dailyConfig || {}) };
          if (!newDailyConfig[date]) {
            newDailyConfig[date] = { board: 'HD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} };
          }
          newDailyConfig[date] = { ...newDailyConfig[date] };
          if (roomType) {
            newDailyConfig[date][field] = { ...(newDailyConfig[date][field] || {}), [roomType]: value === '' ? '' : Number(value) };
          } else {
            newDailyConfig[date][field] = value;
            
            // Auto-fill prices coordinated with regime (Recommended or Official) when regime changes
            const wantsAgreement = (field === 'tariffMode' && value === 'agreement') ||
              (field === 'board' && prev.dailyConfig?.[date]?.tariffMode === 'agreement');
            if (wantsAgreement && quoteAgreement && window.NexusIncentives) {
              const day = newDailyConfig[date];
              const board = day.board || prev['Régimen'] || 'HD';
              const counts = prev.isMultiSegment ? (day.counts || {}) : { ...(prev.roomCounts || {}), ...(day.counts || {}) };
              const prices = { ...(day.prices || {}) };
              let matched = 0;
              Object.keys(counts).filter(room => Number(counts[room]) > 0).forEach(room => {
                const tariff = window.NexusIncentives.quoteTariff(quoteAgreement, date, room, board, PAX_PER_ROOM[room] || 2);
                if (tariff) { prices[room] = tariff.priceCents / 100; matched++; }
              });
              if (matched) {
                newDailyConfig[date] = { ...day, prices, tariffMode: 'agreement', agreementHotel: prev.Hotel_Asignado };
                return { ...prev, dailyConfig: newDailyConfig, incentiveAgreementId: quoteAgreement.id, incentiveAgreementScope: quoteAgreement.scope };
              }
            }
            if (field === 'board' || field === 'tariffMode') {
              const nextBoard = field === 'board' ? value : (newDailyConfig[date].board || prev['Régimen'] || 'HD');
              const rawBoardKey = nextBoard.split(' ')[0]; // e.g. PC, HD, HA
              const boardKey = rawBoardKey === "SA" ? "HA" : (rawBoardKey === "AD" ? "HD" : rawBoardKey);
              const hotel = prev.Hotel_Asignado || 'Sercotel Guadiana';
              const roomTypes = getRoomTypesForHotel(hotel);
              const discount = prev.capaSuiteDiscountPercent !== undefined ? prev.capaSuiteDiscountPercent : 15;
              // PVP manual del día (si lo hay): es el mismo que usa la tarjeta para mostrar la REC.
              const manualPvp = Number(prev.customDailyPvp?.[date]) > 0 ? Number(prev.customDailyPvp[date]) : undefined;
              const parsedY = date ? new Date(toInputDate(date)).getFullYear() : (prev.Entrada ? new Date(toInputDate(prev.Entrada)).getFullYear() : 2026);
              const targetY = isNaN(parsedY) ? 2026 : parsedY;
              const officialGrid = getOfficialTariffsGrid(hotel, targetY);

              // Detectar si el usuario venía usando tarifas recomendadas u oficiales para este día
              const oldBoard = prev.dailyConfig?.[date]?.board || prev['Régimen'] || 'HD';
              const oldComp = getCapaSuiteTariffComparison(hotel, date, oldBoard, discount, manualPvp);
              const currentDayPrices = prev.dailyConfig?.[date]?.prices || {};
              let wasUsingRec = false;
              const priceEntries = Object.entries(currentDayPrices);
              if (priceEntries.length > 0) {
                const recMatches = priceEntries.filter(([rt, p]) => Number(p) === Number(oldComp.recommendedPricesByRoom?.[rt])).length;
                if (recMatches >= Math.max(1, priceEntries.length / 2)) {
                  wasUsingRec = true;
                }
              }

              const tariffMode = newDailyConfig[date].tariffMode === 'agreement' ? 'official' :
                newDailyConfig[date].tariffMode || (wasUsingRec ? 'recommended' : 'official');
              newDailyConfig[date].tariffMode = tariffMode;
              const newComp = getCapaSuiteTariffComparison(hotel, date, nextBoard, discount, manualPvp);
              const updatedPrices = { ...(newDailyConfig[date].prices || {}) };
              roomTypes.forEach(room => {
                if (tariffMode === 'recommended' && newComp.recommendedPricesByRoom?.[room] !== undefined && newComp.recommendedPricesByRoom?.[room] !== null) {
                  updatedPrices[room] = Number(newComp.recommendedPricesByRoom[room]);
                } else {
                  const p = (officialGrid[boardKey] ? officialGrid[boardKey][room] : null);
                  if (p !== null && p !== undefined && p !== '') {
                    updatedPrices[room] = Number(p);
                  }
                }
              });
              newDailyConfig[date].prices = updatedPrices;
            }
          }
          return { ...prev, dailyConfig: newDailyConfig };
        });
      };

      const handleToggleToDistribution = () => {
        const stayDates = getCurrentStayDates(formData);
        const grid = formData.ratesOnlyGrid || {};
        const newDailyConfig = { ...(formData.dailyConfig || {}) };

        stayDates.forEach(date => {
          if (!newDailyConfig[date]) {
            newDailyConfig[date] = { board: formData["Régimen"] || 'HD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} };
          }
          const dayConf = newDailyConfig[date];
          const currentBoard = dayConf.board || formData["Régimen"] || 'HD (Alojamiento y Desayuno)';
          const rawBoardKey = currentBoard.split(' ')[0]; // e.g. "HD", "HA"
          const boardKey = rawBoardKey === "SA" ? "HA" : (rawBoardKey === "AD" ? "HD" : rawBoardKey);

          if (grid[boardKey]) {
            const roomTypes = getRoomTypesForHotel(formData.Hotel_Asignado);
            const updatedPrices = { ...(dayConf.prices || {}) };
            roomTypes.forEach(room => {
              const gridPrice = grid[boardKey][room];
              if (gridPrice !== undefined && gridPrice !== '') {
                updatedPrices[room] = Number(gridPrice);
              }
            });
            dayConf.prices = updatedPrices;
          }
        });

        setFormData(prev => {
          const totalPax = Object.entries(prev.roomCounts || {}).reduce((sum, [roomType, count]) => {
            return sum + (Number(count) || 0) * (PAX_PER_ROOM[roomType] || 2);
          }, 0);
          return {
            ...prev,
            isRatesOnly: false,
            dailyConfig: newDailyConfig,
            "Pax.": totalPax > 0 ? totalPax : prev["Pax."]
          };
        });
      };

      /**
       * Carga las tarifas oficiales para el hotel y año del presupuesto actual
       */
      const handleLoadOfficialTariffs = () => {
        const parsedY = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027;
        const validYear = isNaN(parsedY) ? 2027 : parsedY;
        const hotel = formData.Hotel_Asignado || 'Sercotel Guadiana';
        const roomTypes = getRoomTypesForHotel(hotel);
        const officialGrid = getOfficialTariffsGrid(hotel, validYear);

        const mergedGrid = { ...(formData.ratesOnlyGrid || {}) };
        Object.keys(officialGrid).forEach(b => {
          mergedGrid[b] = { ...(mergedGrid[b] || {}), ...officialGrid[b] };
        });

        const stayDates = getCurrentStayDates(formData);
        const newDailyConfig = { ...(formData.dailyConfig || {}) };

        stayDates.forEach(date => {
          if (!newDailyConfig[date]) {
            newDailyConfig[date] = { board: formData['Régimen'] || 'AD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} };
          }
          const dayConf = newDailyConfig[date];
          const currentBoard = dayConf.board || formData['Régimen'] || 'AD (Alojamiento y Desayuno)';
          const boardKey = currentBoard.split(' ')[0];
          
          const parsedNightY = date ? new Date(toInputDate(date)).getFullYear() : validYear;
          const nightYear = isNaN(parsedNightY) ? validYear : parsedNightY;
          const nightOfficialGrid = getOfficialTariffsGrid(hotel, nightYear);
          const pricesForBoard = nightOfficialGrid[boardKey] || {};

          const updatedPrices = { ...(dayConf.prices || {}) };
          roomTypes.forEach(rt => {
            const p = pricesForBoard[rt];
            if (p !== null && p !== undefined && p !== '') {
              updatedPrices[rt] = Number(p);
            }
          });
          newDailyConfig[date] = { ...dayConf, prices: updatedPrices, tariffMode: 'official' };
        });

        setFormData(prev => ({
          ...prev,
          ratesOnlyGrid: mergedGrid,
          dailyConfig: newDailyConfig,
          averageStayCondition: null,
          gridTariffMode: 'official'
        }));

        alert('Tarifas oficiales ' + validYear + ' aplicadas correctamente a ' + hotel + ' (' + Object.keys(mergedGrid).length + ' regímenes).');
      };

      /**
       * Carga las tarifas recomendadas de CapaSuite aplicando el descuento comercial
       * sobre los precios de habitación del hotel para cada día.
       */
      const handleLoadRecommendedTariffs = (customDiscount) => {
        const discount = customDiscount !== undefined 
          ? customDiscount 
          : (formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15);
        const parsedY = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027;
        const validYear = isNaN(parsedY) ? 2027 : parsedY;
        const hotel = formData.Hotel_Asignado || 'Sercotel Guadiana';
        const stayDates = getCurrentStayDates(formData);
        if (!stayDates.length) {
          alert('Revisa las fechas de estancia antes de aplicar precios.');
          return;
        }

        const getEffectivePvp = (d) => {
          if (formData.customDailyPvp?.[d] > 0) return Number(formData.customDailyPvp[d]);
          const live = getCapaSuiteHotelDayPrice(hotel, d).price;
          if (live > 0) return live;
          const idx = stayDates.indexOf(d);
          for (let i = idx - 1; i >= 0; i--) {
            const prevD = stayDates[i];
            const p = formData.customDailyPvp?.[prevD] || getCapaSuiteHotelDayPrice(hotel, prevD).price;
            if (p > 0) return p;
          }
          for (let i = idx + 1; i < stayDates.length; i++) {
            const nextD = stayDates[i];
            const p = formData.customDailyPvp?.[nextD] || getCapaSuiteHotelDayPrice(hotel, nextD).price;
            if (p > 0) return p;
          }
          return 0;
        };

        const hasAnyPvp = stayDates.some(date => getEffectivePvp(date) > 0);
        if (!hasAnyPvp) {
          alert('Falta el PVP real de CapaSuite para alguna fecha. No se ha aplicado la tarifa recomendada.');
          return;
        }
        const roomTypes = getRoomTypesForHotel(hotel);
        const newDailyConfig = { ...(formData.dailyConfig || {}) };
        const newCustomPvp = { ...(formData.customDailyPvp || {}) };

        stayDates.forEach(date => {
          const effectivePvp = getEffectivePvp(date);
          // El PVP estimado (noche vecina) solo se usa para calcular; no se guarda como "Manual",
          // para que cuando CapaSuite tenga el precio real se use ese.
          if (!newDailyConfig[date]) {
            newDailyConfig[date] = { board: formData['Régimen'] || 'AD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} };
          }
          const dayConf = newDailyConfig[date];
          const currentBoard = dayConf.board || formData['Régimen'] || 'AD (Alojamiento y Desayuno)';
          const comp = getCapaSuiteTariffComparison(hotel, date, currentBoard, discount, effectivePvp);

          const updatedPrices = { ...(dayConf.prices || {}) };
          roomTypes.forEach(rt => {
            const recP = comp.recommendedPricesByRoom?.[rt];
            if (recP !== undefined && recP !== null && recP !== '') {
              updatedPrices[rt] = Number(recP);
            }
          });
          newDailyConfig[date] = { ...dayConf, prices: updatedPrices, tariffMode: 'recommended' };
        });

        // Actualizar también Modo Grid (ratesOnlyGrid) si aplica
        const mergedGrid = { ...(formData.ratesOnlyGrid || {}) };
        const mergedSecGrid = { ...(formData.secondaryRatesOnlyGrid || {}) };
        const refDate = stayDates[0] || formData.Entrada || new Date().toISOString().split('T')[0];

        ['HA', 'HD', 'MP', 'PC'].forEach(bCode => {
          const bComp = getCapaSuiteTariffComparison(hotel, refDate, bCode, discount, getEffectivePvp(refDate));
          if (bComp && bComp.recommendedPricesByRoom) {
            if (!mergedGrid[bCode]) mergedGrid[bCode] = {};
            roomTypes.forEach(rt => {
              if (bComp.recommendedPricesByRoom[rt] !== undefined && bComp.recommendedPricesByRoom[rt] !== null) {
                mergedGrid[bCode][rt] = bComp.recommendedPricesByRoom[rt];
              }
            });
          }
          if (formData.includeBothHotels) {
            const secHotel = getAlternateHotel(hotel);
            const secRoomTypes = getRoomTypesForHotel(secHotel);
            const secLive = getCapaSuiteHotelDayPrice(secHotel, refDate).price;
            const secComp = getCapaSuiteTariffComparison(secHotel, refDate, bCode, discount, secLive > 0 ? secLive : undefined);
            if (secComp && secComp.recommendedPricesByRoom) {
              mergedSecGrid[bCode] = { ...(mergedSecGrid[bCode] || {}) };
              secRoomTypes.forEach(rt => {
                if (secComp.recommendedPricesByRoom[rt] !== undefined && secComp.recommendedPricesByRoom[rt] !== null) {
                  mergedSecGrid[bCode][rt] = secComp.recommendedPricesByRoom[rt];
                }
              });
            }
          }
        });

        setFormData(prev => ({
          ...prev,
          capaSuiteDiscountPercent: discount,
          customDailyPvp: newCustomPvp,
          ratesOnlyGrid: mergedGrid,
          secondaryRatesOnlyGrid: formData.includeBothHotels ? mergedSecGrid : prev.secondaryRatesOnlyGrid,
          dailyConfig: newDailyConfig,
          averageStayCondition: null,
          gridTariffMode: 'recommended'
        }));

        alert('⚡ Tarifas recomendadas CapaSuite aplicadas con -' + discount + '% de descuento sobre precios de habitación del hotel para ' + (formData.includeBothHotels ? (hotel + ' y ' + getAlternateHotel(hotel)) : hotel) + '.');
      };

      /**
       * Calcula la tarifa media para cada tipología a lo largo de toda la estancia
       * y la aplica de forma homogénea a todas las noches.
       */
      const handleApplyAverageStayTariff = (customDiscount) => {
        const stayDates = getCurrentStayDates(formData);
        if (stayDates.length === 0) return;

        const discount = customDiscount !== undefined 
          ? customDiscount 
          : (formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15);
        const hotel = formData.Hotel_Asignado || 'Sercotel Guadiana';
        if (!stayDates.length) {
          alert('Revisa las fechas de estancia antes de aplicar precios.');
          return;
        }
        const getEffectivePvp = (d) => {
          if (formData.customDailyPvp?.[d] > 0) return Number(formData.customDailyPvp[d]);
          const live = getCapaSuiteHotelDayPrice(hotel, d).price;
          if (live > 0) return live;
          const idx = stayDates.indexOf(d);
          for (let i = idx - 1; i >= 0; i--) {
            const prevD = stayDates[i];
            const p = formData.customDailyPvp?.[prevD] || getCapaSuiteHotelDayPrice(hotel, prevD).price;
            if (p > 0) return p;
          }
          for (let i = idx + 1; i < stayDates.length; i++) {
            const nextD = stayDates[i];
            const p = formData.customDailyPvp?.[nextD] || getCapaSuiteHotelDayPrice(hotel, nextD).price;
            if (p > 0) return p;
          }
          return 0;
        };

        const hasAnyPvp = stayDates.some(date => getEffectivePvp(date) > 0);
        if (!hasAnyPvp) {
          alert('Falta el PVP real de CapaSuite para alguna fecha. No se ha aplicado la tarifa recomendada.');
          return;
        }
        const roomTypes = getRoomTypesForHotel(hotel);
        const newCustomPvp = { ...(formData.customDailyPvp || {}) };
        stayDates.forEach(date => {
          const effectivePvp = getEffectivePvp(date);
          // El PVP estimado (noche vecina) solo se usa para calcular; no se guarda como "Manual",
          // para que cuando CapaSuite tenga el precio real se use ese.
        });

        if (formData.isRatesOnly) {
          const mergedGrid = { ...(formData.ratesOnlyGrid || {}) };
          const mergedSecGrid = { ...(formData.secondaryRatesOnlyGrid || {}) };
          const secHotel = getAlternateHotel(hotel);
          const secRoomTypes = getRoomTypesForHotel(secHotel);
          ['HA', 'HD', 'MP', 'PC'].forEach(board => {
            const comparisons = stayDates.map(date => getCapaSuiteTariffComparison(hotel, date, board, discount, getEffectivePvp(date)));
            mergedGrid[board] = { ...(mergedGrid[board] || {}) };
            roomTypes.forEach(room => {
              const prices = comparisons.map(comp => comp.recommendedPricesByRoom?.[room]);
              if (prices.every(price => price != null && price !== '' && Number.isFinite(Number(price)))) {
                mergedGrid[board][room] = roundRate(prices.reduce((sum, price) => sum + Number(price), 0) / stayDates.length);
              }
            });
            if (formData.includeBothHotels) {
              const secComps = stayDates.map(date => getCapaSuiteTariffComparison(secHotel, date, board, discount));
              mergedSecGrid[board] = { ...(mergedSecGrid[board] || {}) };
              secRoomTypes.forEach(room => {
                const secPrices = secComps.map(comp => comp?.recommendedPricesByRoom?.[room]);
                if (secPrices.every(price => price != null && price !== '' && Number.isFinite(Number(price)))) {
                  mergedSecGrid[board][room] = roundRate(secPrices.reduce((sum, price) => sum + Number(price), 0) / stayDates.length);
                }
              });
            }
          });
          setFormData(prev => ({ ...prev, ratesOnlyGrid: mergedGrid, secondaryRatesOnlyGrid: formData.includeBothHotels ? mergedSecGrid : prev.secondaryRatesOnlyGrid, capaSuiteDiscountPercent: discount,
            customDailyPvp: newCustomPvp,
            averageStayCondition: { dates: [...stayDates], nights: stayDates.length } }));
          return;
        }

        // Calcular la tarifa media recomendada de cada habitación promediando todas las noches
        const roomAverages = {};
        roomTypes.forEach(rt => {
          let sumPrice = 0;
          let countDays = 0;
          stayDates.forEach(date => {
            const currentBoard = formData.dailyConfig?.[date]?.board || formData['Régimen'] || 'AD (Alojamiento y Desayuno)';
            const comp = getCapaSuiteTariffComparison(hotel, date, currentBoard, discount, getEffectivePvp(date));
            const p = comp.recommendedPricesByRoom?.[rt];
            if (p !== undefined && p !== null && p !== '') {
              sumPrice += Number(p);
              countDays++;
            }
          });
          roomAverages[rt] = countDays > 0 ? roundRate(sumPrice / countDays) : null;
        });

        const newDailyConfig = { ...(formData.dailyConfig || {}) };
        stayDates.forEach(date => {
          if (!newDailyConfig[date]) {
            newDailyConfig[date] = { board: formData['Régimen'] || 'AD (Alojamiento y Desayuno)', prices: {}, counts: {}, gratuities: {} };
          }
          const dayConf = newDailyConfig[date];
          const updatedPrices = { ...(dayConf.prices || {}) };
          roomTypes.forEach(rt => {
            if (roomAverages[rt] !== null && roomAverages[rt] !== undefined) {
              updatedPrices[rt] = roomAverages[rt];
            }
          });
          newDailyConfig[date] = { ...dayConf, prices: updatedPrices, tariffMode: 'average' };
        });

        // Actualizar también ratesOnlyGrid si aplica
        const mergedGrid = { ...(formData.ratesOnlyGrid || {}) };
        const refBoardCode = (formData['Régimen'] || 'HD').split(' ')[0].toUpperCase();
        if (!mergedGrid[refBoardCode]) mergedGrid[refBoardCode] = {};
        roomTypes.forEach(rt => {
          if (roomAverages[rt] !== null && roomAverages[rt] !== undefined) {
            mergedGrid[refBoardCode][rt] = roomAverages[rt];
          }
        });

        setFormData(prev => ({
          ...prev,
          capaSuiteDiscountPercent: discount,
          ratesOnlyGrid: mergedGrid,
          dailyConfig: newDailyConfig,
          customDailyPvp: newCustomPvp,
          averageStayCondition: { dates: [...stayDates], nights: stayDates.length }
        }));


        alert(`📊 Tarifa Media de Estancia aplicada con éxito a las ${stayDates.length} noches para ${hotel} (Tarifa plana uniforme por tipología).`);
      };


      const handleCopyFirstDay = () => {
        const stayDates = getCurrentStayDates(formData);
        if (stayDates.length <= 1) return;
        
        const firstDate = stayDates[0];
        const firstDayConfig = formData.dailyConfig?.[firstDate] || {};
        
        const newDailyConfig = { ...(formData.dailyConfig || {}) };
        
        for (let i = 1; i < stayDates.length; i++) {
          const targetDate = stayDates[i];
          const targetConfig = newDailyConfig[targetDate] || {};
          const copied = JSON.parse(JSON.stringify(firstDayConfig));
          if (formData.isMultiSegment) {
            copied.counts = targetConfig.counts || {};
          }
          newDailyConfig[targetDate] = copied;
        }
        
        setFormData(prev => ({ ...prev, dailyConfig: newDailyConfig }));
      };

      const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.uid && incentiveId && (!quoteAgreement || quoteAgreement.id !== incentiveId || quoteAgreement.scope !== incentiveScope)) {
          alert('No se ha podido cargar el acuerdo vinculado. Comprueba la agencia y el hotel antes de guardar.');
          return;
        }
        if (!formData.isMultiSegment && !calcStayDays(formData.Entrada, formData.Salida)) {
          alert('Revisa las fechas: la salida debe ser posterior a la entrada (máximo 366 noches).');
          return;
        }
        if (String(formData.Com_Email_Contacto || '').trim() && !window.nxIsValidEmail(formData.Com_Email_Contacto)) {
          alert('El email de contacto no es válido. Ejemplo: nombre@dominio.com');
          return;
        }
        if (formData.averageStayCondition && JSON.stringify(getCurrentStayDates(formData)) !== JSON.stringify(formData.averageStayCondition.dates)) {
          alert('La tarifa media estaba calculada para ' + formData.averageStayCondition.nights + ' noches y las fechas han cambiado. Reaplica Tarifa Media Estancia o elige tarifas de grupos/recomendadas antes de guardar.');
          return;
        }
        const uidToCheck = formData.uid || (groups.find(g => g.Reserva === formData.Reserva)?.uid);
        const oldRec = uidToCheck ? groups.find(g => g.uid === uidToCheck || g.Reserva === uidToCheck) : null;
        const isHistoricalReadOnly = isLockedBudget(formData) || (oldRec && isLockedBudget(oldRec));

        if (isHistoricalReadOnly && formData.uid) {
          const lockedInfo = getBudgetLockedDetails(formData) || (oldRec && getBudgetLockedDetails(oldRec));
          const resNum = lockedInfo.pmsId || formData.Reserva;
          alert("⚠️ Este presupuesto ya está en estado " + lockedInfo.label + " y asignado a la Reserva PMS Nº " + resNum + ".\n\nLa referencia oficial y válida es el número de reserva del PMS. Este presupuesto queda bloqueado exclusivamente en modo de consulta y no se puede modificar.\n\nPara aplicar cambios o emitir una nueva oferta, por favor utiliza la opción 'Duplicar'.");
          return;
        }

        let seriesReservationIds;
        const targetPhase = String(formData.Com_Estado_Interno || '').toUpperCase();
        if (['TENTATIVA', 'CONFIRMADO'].includes(targetPhase) && String(oldRec?.Com_Estado_Interno || '').toUpperCase() !== targetPhase) {
          seriesReservationIds = await askSeriesReservationIds(formData);
          if (seriesReservationIds === null) return;
        }

        const now = new Date();
        const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const normalizedFormData = normalizeGroupData(formData);
        // Forma de pago y cancelación del acuerdo de incentivos pasan al presupuesto
        if (quoteAgreement && quoteAgreement.status === 'active' &&
            (quoteAgreement.paymentMethod || quoteAgreement.paymentPlan?.length || quoteAgreement.cancellationTiers?.length || quoteAgreement.gratuityUnit || quoteAgreement.releaseDays != null || quoteAgreement.weekendMinimum || quoteAgreement.excludeSpecialDates || quoteAgreement.contractOptions)) {
          normalizedFormData.agreementTerms = {
            agreementId: quoteAgreement.id, agency: quoteAgreement.agency, year: quoteAgreement.year,
            contractOptions: { ...(quoteAgreement.contractOptions || {}) },
            weekendMinimum: quoteAgreement.weekendMinimum || '', excludeSpecialDates: !!quoteAgreement.excludeSpecialDates,
            releaseDays: quoteAgreement.releaseDays ?? 60, roomingDays: quoteAgreement.roomingDays ?? 7,
            paymentMethod: quoteAgreement.paymentMethod || '', paymentPlan: quoteAgreement.paymentPlan || [],
            cancellationTiers: quoteAgreement.cancellationTiers || [],
            gratuityUnit: quoteAgreement.gratuityUnit || '', gratuityEvery: quoteAgreement.gratuityEvery || 0, gratuityMax: quoteAgreement.gratuityMax || 0,
            gratuityRoom: quoteAgreement.gratuityRoom || ''
          };
        }
        if (!normalizedFormData.Com_Comercial || String(normalizedFormData.Com_Comercial).trim() === '') {
          const autoCom = getCurrentCommercialName();
          if (autoCom) normalizedFormData.Com_Comercial = autoCom;
        }
        const paymentScopes = getPaymentScopes(normalizedFormData);
        if (oldRec && hasRecordedSeriesPayments(oldRec) && parsePaymentPlan(oldRec.PaymentPlan_JSON)
          .some(row => row.stayId && !paymentScopes.some(scope => scope.key === row.stayId))) {
          alert("Hay plazos con cobros o enlaces de pago asociados a una estancia que se ha eliminado.");
          return;
        }
        const finalTotal = cents(paymentScopes.reduce((sum, scope) => sum + scope.total, 0));
        const jointScope = paymentScopes.find(scope => !scope.key);
        const operationalTerms = releaseNotPast(coherentTerms(linkTermsToPlan(operationalTermsForForm(normalizedFormData, linkedAgreement),
          jointScope && !normalizedFormData.Es_Credito ? paymentPlanForScope(normalizedFormData, jointScope, linkedAgreement) : [])), normalizedFormData);
        if (operationalTerms) normalizedFormData.operationalTerms = operationalTerms;
        paymentScopes.filter(scope => scope.key).forEach(scope => {
          const stayTerms = normalizedFormData.seriesOperationalTerms?.[scope.key] || defaultOperationalTerms(linkedAgreement);
          normalizedFormData.seriesOperationalTerms = { ...(normalizedFormData.seriesOperationalTerms || {}),
            [scope.key]: releaseNotPast(coherentTerms(linkTermsToPlan(stayTerms, normalizedFormData.Es_Credito ? [] : paymentPlanForScope(normalizedFormData, scope, linkedAgreement))), scope.data) };
        });
        const originalPlan = oldRec?.PaymentPlan_JSON;
        if (getSeriesPaymentMode(normalizedFormData) === "independent" && paymentScopes[0].key) {
          normalizedFormData.seriesPaymentMode = "independent";
          normalizedFormData.seriesContractTotals = Object.fromEntries(paymentScopes.map(scope => [scope.key, scope.total]));
          if (!hasRecordedSeriesPayments(normalizedFormData)) {
            normalizedFormData.PaymentPlan_JSON = JSON.stringify(paymentScopes.flatMap(scope =>
              normalizePaymentPlan(paymentPlanForScope(normalizedFormData, scope, linkedAgreement), scope.total, scope.data)
            ));
          }
          normalizedFormData.seriesOperationalTerms = Object.fromEntries(paymentScopes.map(scope => [
            scope.key, coherentTerms(normalizedFormData.seriesOperationalTerms?.[scope.key] || defaultOperationalTerms(linkedAgreement))
          ]));
        } else {
          const plan = paymentPlanForForm(normalizedFormData, finalTotal, linkedAgreement);
          const unchangedLegacyPlan = oldRec && originalPlan === normalizedFormData.PaymentPlan_JSON &&
            plan.every(row => !row.dateMode);
          if (!unchangedLegacyPlan) {
            normalizedFormData.PaymentPlan_JSON = JSON.stringify(normalizePaymentPlan(plan, finalTotal, normalizedFormData));
          }
        }

        if (Number(normalizedFormData.agencyCommissionPercent) > 0 &&
            (!(normalizedFormData.agencyCommissionServices || []).length ||
             ((normalizedFormData.agencyCommissionServices || []).includes('Otros servicios') && !String(normalizedFormData.agencyCommissionOtherServices || '').trim()))) {
          alert('Indica los servicios sujetos a comisión y especifica los otros servicios si los has seleccionado.');
          return;
        }

        // Validation: Mandatory Hotel
        const hotelAsignado = normalizedFormData.Hotel_Asignado || normalizedFormData.Hotel || "";
        if (!hotelAsignado || hotelAsignado.toLowerCase().includes("pend") || hotelAsignado.trim() === "") {
          alert("⚠️ Error de Integridad: Debe asignar un hotel válido. No se permiten registros 'Pendientes'.");
          return;
        }

        // Validation: Dates
        const entrada = String(normalizedFormData.Entrada || "").trim();
        const salida = String(normalizedFormData.Salida || "").trim();

        if (!entrada || !salida) {
          alert("⚠️ Error: Debe especificar las fechas de entrada y salida.");
          return;
        }

        if (new Date(entrada) >= new Date(salida)) {
          alert("⚠️ Error: La fecha de salida debe ser estrictamente posterior a la de entrada (mínimo 1 noche).");
          return;
        }

        if (normalizedFormData.isMultiSegment) {
          if (!Array.isArray(normalizedFormData.segments) || normalizedFormData.segments.length === 0) {
            alert("⚠️ Error: En modo multi-estancia debe haber al menos un segmento.");
            return;
          }

          for (let i = 0; i < normalizedFormData.segments.length; i++) {
            const seg = normalizedFormData.segments[i];
            if (!seg.in || !seg.out) {
              alert(`⚠️ Error en Segmento ${seg.id || i + 1}: Debe especificar las fechas de entrada y salida.`);
              return;
            }
            if (seg.in >= seg.out) {
              alert(`⚠️ Error en Segmento ${seg.id || i + 1}: La fecha de salida (${seg.out}) debe ser posterior a la de entrada (${seg.in}).`);
              return;
            }
            if (Number(seg.pax || 0) <= 0) {
              alert(`⚠️ Error en Segmento ${seg.id || i + 1}: El número de PAX debe ser mayor que 0.`);
              return;
            }
            const allocations = seg.roomAllocations || [];
            if (allocations.length === 0) {
              alert(`⚠️ Error en Segmento ${seg.id || i + 1}: Debe tener al menos una asignación de habitación.`);
              return;
            }
            const totalRooms = allocations.reduce((sum, a) => sum + Number(a.rooms || 0), 0);
            if (totalRooms <= 0) {
              alert(`⚠️ Error en Segmento ${seg.id || i + 1}: El número total de habitaciones debe ser mayor que 0.`);
              return;
            }
            for (let j = 0; j < allocations.length; j++) {
              const a = allocations[j];
              if (!a.roomType) {
                alert(`⚠️ Error en Segmento ${seg.id || i + 1}: Tipo de habitación no especificado.`);
                return;
              }
              if (Number(a.rooms || 0) <= 0) {
                alert(`⚠️ Error en Segmento ${seg.id || i + 1}: La asignación para ${a.roomType} debe ser mayor que 0.`);
                return;
              }
            }
          }

          // Warnings / Confirmations (non-blocking)
          const metrics = buildMultiSegmentMetrics(normalizedFormData.segments, normalizedFormData.declaredPax);
          if (metrics.declaredPax > 0 && metrics.segmentPaxTotal > metrics.declaredPax) {
            const confirmSave = window.confirm(`⚠️ Advertencia: El número total de PAX en los segmentos (${metrics.segmentPaxTotal}) supera los PAX declarados por el cliente (${metrics.declaredPax}). ¿Desea continuar?`);
            if (!confirmSave) return;
          }

          // En series, las noches intermedias vacías son esperadas, así que no mostramos advertencia.
        }

        const reservaId = normalizedFormData.Reserva || `PRES-${Math.floor(100000 + Math.random() * 900000)}`;
        const isNew = !normalizedFormData.uid;
        if (isNew) normalizedFormData.contractClauseVersion = window.NexusContractClauses.version;

        // Release del grupo = el de sus condiciones operativas (en series, el de la primera estancia)
        let releaseDate = "";
        const noRelease = window.NexusContractClauses.hasNoRelease(normalizedFormData);
        if (noRelease) {
          releaseDate = "";
        } else if (operationalTerms && paymentScopes.length === 1 && !paymentScopes[0].key) {
          releaseDate = getPaymentLimitDate(normalizedFormData, operationalTerms.release);
        } else if (paymentScopes[0]?.key && normalizedFormData.seriesOperationalTerms) {
          releaseDate = paymentScopes
            .map(scope => ({ scope, terms: normalizedFormData.seriesOperationalTerms[scope.key] || defaultOperationalTerms() }))
            .filter(({ terms }) => !terms.noRelease)
            .map(({ scope, terms }) => getPaymentLimitDate(scope.data, terms.release))
            .filter(Boolean).sort()[0] || "";
        }
        if (!releaseDate && !noRelease) releaseDate = normalizedFormData.Com_Vencimiento_Rel || "";
        if (!releaseDate && !noRelease && entrada) {
          releaseDate = getPaymentLimitDate({ Entrada: entrada }, defaultOperationalTerms().release);
        }

        const uidToUpdateForExtras = isNew ? null : normalizedFormData.uid;
        const oldDocForExtras = isNew ? null : groups.find(g => g.uid === uidToUpdateForExtras);

        if (normalizedFormData.extraCharges && Array.isArray(normalizedFormData.extraCharges)) {
          normalizedFormData.extraCharges = normalizedFormData.extraCharges.map(ext => {
             const newExt = { ...ext };
             if (!newExt.id) {
               newExt.id = "ext_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
             }
             if (!newExt.budgetId) newExt.budgetId = reservaId;
             if (!newExt.version) newExt.version = 1;
             if (oldDocForExtras && oldDocForExtras.extraCharges) {
                const oldExt = oldDocForExtras.extraCharges.find(e => e.id === newExt.id);
                if (oldExt) {
                   const hasChanged = oldExt.price !== newExt.price || oldExt.qty !== newExt.qty || oldExt.type !== newExt.type || oldExt.date !== newExt.date || oldExt.iva !== newExt.iva;
                   if (hasChanged) {
                      newExt.version = (oldExt.version || 1) + 1;
                   } else {
                      newExt.version = oldExt.version || 1;
                   }
                }
             }
             return newExt;
          });
        }

        const generatedRoomingList = buildRoomingList(normalizedFormData, normalizedFormData.RoomingList_JSON || "");
        const groupData = {
          ...normalizedFormData,
          Reserva: reservaId,
          "Com_Vencimiento_Rel": releaseDate,
          "Segment.": normalizedFormData["Segment."] || "GRUPOS",
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          "Importe(*)": formatNum(finalTotal),
          "RoomingList_JSON": JSON.stringify(generatedRoomingList)
        };

        try {
          if (handleSave.running) return;
          handleSave.running = true;

          if (isNew) {
            groupData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            groupData.Estado = "Presupuesto";
            groupData.tracking = [{ id: Date.now(), date: formattedDate, text: "Presupuesto registrado (Alta Manual)." }];
            groupData.Fecha_Envio = String(groupData.Com_Estado_Interno || '').toUpperCase() === "ENVIADO" ? formattedDate.slice(0, 10) : null;
            await db.collection("groups").doc(reservaId).set(groupData);

            if (groupData.Com_Estado_Interno === "CONFIRMADO") {
              const res = await window.confirmBudget({
                budgetId: reservaId,
                requestedStatus: "CONFIRMADO",
                confirmationSource: "Guardado Alta Presupuesto",
                reservationIds: seriesReservationIds,
                db: db,
                confirmedBy: "Usuario"
              });
              if (res && res.split) {
                alert(`✅ Serie confirmada y desglosada en reservas individuales: ${res.childIds.join(', ')}`);
              }
            }
          } else {
            const uidToUpdate = groupData.uid;
            const oldDoc = groups.find(g => g.uid === uidToUpdate);

            // Si el presupuesto ya estaba confirmado o en tentativa / PMS, queda como referencia inmutable y no se debe sobreescribir
            const isOldDocLocked = oldDoc && isLockedBudget(oldDoc);

            if (isOldDocLocked) {
              const lockedInfo = getBudgetLockedDetails(oldDoc);
              alert("⚠️ Este presupuesto ya está en estado " + lockedInfo.label + " y se conserva como referencia histórica inmutable.\n\nEl presupuesto original último guardado no se debe modificar. Para aplicar cambios o emitir una nueva propuesta, por favor utiliza la opción 'Duplicar'.");
              handleSave.running = false;
              return;
            }
            
            // History Tracking: Detect changes
            const changes = [];
            const fieldsToTrack = {
              "Nombre del Grupo": "Nombre",
              "Hotel_Asignado": "Hotel",
              "Entrada": "Entrada",
              "Salida": "Salida",
              "Com_Estado_Interno": "Estado",
              "Empresa/Agencia": "Empresa",
              "Pax.": "Pax"
            };
            Object.entries(fieldsToTrack).forEach(([field, label]) => {
              if (String(formData[field] || "") !== String(oldDoc[field] || "")) {
                changes.push(`${label}: ${oldDoc[field] || 'vacío'} ➔ ${formData[field] || 'vacío'}`);
              }
            });

            if (changes.length > 0) {
              groupData.tracking = [{ id: Date.now(), date: formattedDate, text: "📌 " + changes.join(" | ") }, ...(Array.isArray(oldDoc.tracking) ? oldDoc.tracking : [])];
            } else {
              groupData.tracking = Array.isArray(oldDoc.tracking) ? oldDoc.tracking : [];
            }

            // Fecha de envío: se registra al pasar a ENVIADO desde otro estado
            if (String(groupData.Com_Estado_Interno || '').toUpperCase() === "ENVIADO" && String(oldDoc.Com_Estado_Interno || '').toUpperCase() !== "ENVIADO") {
              groupData.Fecha_Envio = formattedDate.slice(0, 10);
            }

            delete groupData.uid; // evitar guardarlo duplicado en document fields

            const targetStatus = groupData.Com_Estado_Interno;
            const statusChangedToConfirmed = targetStatus === "CONFIRMADO" && oldDoc.Com_Estado_Interno !== "CONFIRMADO";
            
            if (statusChangedToConfirmed) {
              groupData.Com_Estado_Interno = oldDoc.Com_Estado_Interno || "PRESUPUESTO";
            }

            const validUpdateData = {};
            const fallbackData = {};

            // Firebase update() no soporta ciertos caracteres en las keys.
            // Extraemos esos campos para guardarlos con set({merge: true})
            Object.keys(groupData).forEach(key => {
              if (/[~*/\[\].]/.test(key)) {
                fallbackData[key] = groupData[key];
              } else {
                validUpdateData[key] = groupData[key];
              }
            });

            // Usar update en lugar de set({merge: true}) para que mapas
            // enteros (roomCounts, dailyConfig) se REEMPLACEN, no se deep-mergen.
            if (Object.keys(validUpdateData).length > 0) {
              await db.collection("groups").doc(uidToUpdate).update(validUpdateData);
            }
            if (Object.keys(fallbackData).length > 0) {
              await db.collection("groups").doc(uidToUpdate).set(fallbackData, { merge: true });
            }

            if (statusChangedToConfirmed) {
              const res = await window.confirmBudget({
                budgetId: uidToUpdate,
                requestedStatus: "CONFIRMADO",
                confirmationSource: "Guardado Edición Presupuesto",
                reservationIds: seriesReservationIds,
                db: db,
                confirmedBy: "Usuario"
              });
              if (res && res.split) {
                alert(`✅ Serie confirmada y desglosada en reservas individuales: ${res.childIds.join(', ')}`);
              } else {
                alert(`✅ Presupuesto confirmado con éxito.`);
              }
            } else if (targetStatus && targetStatus !== oldDoc.Com_Estado_Interno) {
              await window.confirmBudget({
                budgetId: uidToUpdate,
                requestedStatus: targetStatus,
                confirmationSource: "Guardado Edición Presupuesto",
                reservationIds: seriesReservationIds,
                db: db,
                confirmedBy: "Usuario"
              });
            }
          }
          setCurrentView('dashboard');
        } catch (error) {
          console.error("Error saving budget:", error);
        }
      };

      const handleOpenDetail = (g, tracking = false) => {
        setShowTracking(tracking);
        setSelectedGroup(g);
        const intEst = (g.Com_Estado_Interno || "").toUpperCase();
        const extEst = (g.Estado || "").toUpperCase();
        if (intEst.includes("CONFIRM") || extEst.includes("CONFIRM")) {
          setDocMode('confirmacion');
        } else {
          setDocMode('presupuesto');
        }
        setCurrentView('detail');
      };

      const handleTranslateClause = async (idx, type = 'budget') => {
        const clauses = type === 'budget' ? [...tempClauses] : [...tempClausesConf];
        const textToTranslate = clauses[idx].body.split('[EN]')[0].trim();
        if (!textToTranslate) return;

        try {
          const prompt = `Traduce el siguiente texto de un presupuesto de hotel al inglés. Mantén un tono profesional y corporativo. Devuelve SOLO el texto traducido, sin comillas ni introducciones: "${textToTranslate}"`;
          const aiResult = await window.callGemini(prompt);
          if (aiResult?.ok) {
            clauses[idx].body = `${textToTranslate} [EN] ${aiResult.text.trim()}`;
            if (type === 'budget') setTempClauses(clauses);
            else setTempClausesConf(clauses);
          } else {
            alert("Error en la traducción: " + (aiResult?.error || "Desconocido"));
          }
        } catch (e) {
          alert("Error al conectar con la IA.");
        }
      };

      const handleParseEmailIA = async () => {
        if (!emailContent.trim()) {
          alert("Por favor, pega el contenido del email.");
          return;
        }

        setIsParsingEmail(true);
        try {
          const currentYear = new Date().getFullYear();
          const prompt = `Analiza el siguiente email de solicitud de habitaciones de hotel.
Extrae el número total de personas declaradas por el cliente en el email ("declaredPax") y TODOS los segmentos de estancia de los subgrupos (cada segmento con su id, travelerGroupId, pax, fechas in y out, y asignación de habitaciones "roomAllocations").
Responde EXCLUSIVAMENTE con JSON válido (sin formato markdown \`\`\`json ni texto explicativo) con esta estructura exacta:
{
  "groupName": "Nombre empresa o grupo",
  "contactName": "Nombre contacto",
  "contactEmail": "email@ejemplo.com",
  "hotel": "nombre del hotel si se menciona",
  "observations": "preguntas, notas, solicitudes del pool/gimnasio u observaciones adicionales",
  "declaredPax": 9,
  "segments": [
    {
      "id": "A",
      "travelerGroupId": "G1",
      "pax": 3,
      "in": "YYYY-MM-DD",
      "out": "YYYY-MM-DD",
      "roomAllocations": [
        { "pax": 3, "roomType": "DOBLE DE USO INDIVIDUAL", "rooms": 3 }
      ],
      "notes": ""
    }
  ]
}
Reglas para los segmentos:
1. Por defecto, asigna 1 habitación por persona ("rooms" = "pax") y tipo "DOBLE DE USO INDIVIDUAL" en el array "roomAllocations", a menos que se indique lo contrario.
2. Si no se especifica el año para las fechas, usa ${currentYear}.
3. El formato de las fechas "in" y "out" debe ser estrictamente YYYY-MM-DD.

Email a analizar:
${emailContent}`;

          if (!window.callGemini) {
            throw new Error('La API de Gemini no está disponible.');
          }

          const aiResult = await window.callGemini(prompt);
          if (!aiResult?.ok) {
            throw new Error(aiResult?.error || "Error al conectar con la IA.");
          }
          const cleanJson = aiResult.text.replace(/```json/g, "").replace(/```/g, "").trim();
          const parsed = JSON.parse(cleanJson);

          const segments = Array.isArray(parsed.segments) ? parsed.segments : [];
          const normalizedSegments = segments.map((seg, idx) => {
            const pax = Number(seg.pax) || 1;
            const allocations = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
              ? seg.roomAllocations.map(a => ({
                  pax: Number(a.pax) || Math.floor(Number(a.rooms)) || 1,
                  roomType: (a.roomType || seg.roomType || 'DOBLE DE USO INDIVIDUAL').toUpperCase(),
                  rooms: Number(a.rooms) || pax
                }))
              : [
                  {
                    pax,
                    roomType: (seg.roomType || 'DOBLE DE USO INDIVIDUAL').toUpperCase(),
                    rooms: Number(seg.rooms) || pax
                  }
                ];
            return {
              id: seg.id || String.fromCharCode(65 + idx),
              travelerGroupId: seg.travelerGroupId || `G${idx + 1}`,
              pax: allocations.reduce((sum, a) => sum + Number(a.pax), 0),
              rooms: allocations.reduce((sum, a) => sum + Number(a.rooms), 0),
              in: seg.in || '',
              out: seg.out || '',
              roomAllocations: allocations,
              notes: seg.notes || ''
            };
          });

          const stats = getSegmentStats(normalizedSegments);

          setFormData({
            ...DEFAULT_FORM_DATA,
            Hotel_Asignado: parsed.hotel && parsed.hotel.toLowerCase().includes('cumbria') ? 'Cumbria Spa&Hotel' : 'Sercotel Guadiana',
            "Nombre del Grupo": parsed.groupName || '',
            Com_Nombre_Contacto: parsed.contactName || '',
            Com_Email_Contacto: parsed.contactEmail || '',
            Com_Notas: parsed.observations || '',
            isMultiSegment: true,
            declaredPax: parsed.declaredPax || '',
            segments: normalizedSegments,
            Entrada: stats.globalIn,
            Salida: stats.globalOut,
            "Pax.": stats.totalPax
          });

          setShowEmailParseModal(false);
          setCurrentView('create');
        } catch (error) {
          console.error("Error al parsear con IA:", error);
          alert("No se pudo analizar el email. Asegúrate de que el contenido es correcto. Error: " + error.message);
        } finally {
          setIsParsingEmail(false);
        }
      };

      const renderClauseText = (text) => {
        if (!text) return null;

        const parseBold = (str) => {
          if (!str) return str;
          const fragments = str.split(/(\*\*.*?\*\*)/g);
          return fragments.map((fragment, i) => {
            if (fragment.startsWith('**') && fragment.endsWith('**')) {
              return <strong key={i} className="font-bold text-slate-800 print:text-black">{fragment.slice(2, -2)}</strong>;
            }
            return fragment;
          });
        };

        const parts = text.split('[EN]');
        if (parts.length > 1) {
          return (
            <>
              {parseBold(parts[0])}
              <span className="block mt-1.5 text-slate-400 font-medium italic leading-relaxed border-l-2 border-slate-100 pl-3">
                {parseBold(parts[1])}
              </span>
            </>
          );
        }
        return parseBold(text);
      };

      const handleDelete = async (uid) => {
        const itemToDelete = groups.find(g => g.uid === uid || g.Reserva === uid);
        if (itemToDelete && isLockedBudget(itemToDelete)) {
          alert("⚠️ Este presupuesto ya está confirmado o en tentativa con ID de reserva del PMS. No se puede eliminar desde Presupuestos.");
          return;
        }
        if (!confirm("¿Eliminar este presupuesto?")) return;
        try {
          await db.collection("groups").doc(uid).delete();
        } catch (error) { console.error(error); }
      };

      const updateStatus = async (uid, newStatus) => {
        try {
          if (updateStatus.running) return;
          updateStatus.running = true;

          const existing = groups.find(item => item.uid === uid || item.Reserva === uid);
          if (existing && isLockedBudget(existing)) {
            const lockedInfo = getBudgetLockedDetails(existing);
            alert(`⚠️ Este presupuesto está en estado ${lockedInfo.label} con ID de reserva del PMS. Queda bloqueado exclusivamente en modo de consulta y no se puede modificar su estado.`);
            return;
          }

          let seriesReservationIds;
          if (['TENTATIVA', 'CONFIRMADO'].includes(String(newStatus).toUpperCase()) && existing) {
            seriesReservationIds = await askSeriesReservationIds(normalizeGroupData(existing));
            if (seriesReservationIds === null) return;
          }

          const result = await window.confirmBudget({
            budgetId: uid,
            reservationIds: seriesReservationIds,
            requestedStatus: newStatus,
            confirmationSource: "Listado Presupuestos",
            db: db,
            confirmedBy: "Usuario"
          });
          
          if (result?.updates) {
            setGroups(prev => (prev || []).map(item => item.uid === uid || item.Reserva === uid ? { ...item, ...result.updates } : item));
            setSelectedGroup(prev => prev && (prev.uid === uid || prev.Reserva === uid) ? { ...prev, ...result.updates } : prev);
          }

          if (result && result.split) {
            alert(`✅ Serie confirmada y desglosada en reservas individuales: ${result.childIds.join(', ')}`);
          } else {
            alert(`✅ Estado del presupuesto actualizado a ${newStatus}.`);
          }
        } catch (error) {
          console.error("Error al actualizar estado:", error);
          alert("Error: " + error.message);
        } finally {
          updateStatus.running = false;
        }
      };

      const duplicateBudget = async (budget, changeHotel = false) => {
        const source = normalizeGroupData(budget);
        if (!source) return;

        const currentHotel = source.Hotel_Asignado || source.Hotel || "Sercotel Guadiana";
        const targetHotel = changeHotel ? getAlternateHotel(currentHotel) : currentHotel;
        
        const now = new Date();
        const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        let newReservaId = "";
        do {
          newReservaId = `PRES-${Math.floor(100000 + Math.random() * 900000)}`;
        } while (groups.some(g => String(g.uid) === newReservaId || String(g.Reserva) === newReservaId));

        const serializableSource = JSON.parse(JSON.stringify(source));
        const duplicatedBudget = changeHotel ? repriceBudgetForHotel(serializableSource, targetHotel) : serializableSource;
        const duplicatedTotal = calculateTotal(duplicatedBudget);
        const roomingList = buildRoomingList(duplicatedBudget, duplicatedBudget.RoomingList_JSON || "");

        delete duplicatedBudget.uid;
        delete duplicatedBudget.createdAt;
        delete duplicatedBudget.updatedAt;
        delete duplicatedBudget.convertedToReservation;
        delete duplicatedBudget.targetReservationId;
        delete duplicatedBudget.isHistoricalBudget;
        delete duplicatedBudget.isReadOnly;
        delete duplicatedBudget.splitCompleted;
        delete duplicatedBudget.idPms;
        delete duplicatedBudget.id_pms;
        delete duplicatedBudget.Reserva_PMS;

        const duplicateData = {
          ...duplicatedBudget,
          contractClauseVersion: window.NexusContractClauses.version,
          Reserva: newReservaId,
          Hotel_Asignado: targetHotel,
          Hotel: targetHotel,
          Estado: "Presupuesto",
          Com_Estado_Interno: "PRESUPUESTO",
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          "Importe(*)": formatNum(duplicatedTotal),
          "RoomingList_JSON": JSON.stringify(roomingList),
          Presupuesto_Origen: source.Reserva || source.uid || null,
          sourceQuoteId: source.Reserva || source.uid || null,
          Fecha_Envio: null,
          tracking: [
            {
              id: Date.now(),
              date: formattedDate,
              text: `Nueva cotización generada a partir de ${source.Reserva || source.uid || "presupuesto"}${changeHotel ? ` para ${targetHotel}` : ""}.`
            },
            ...(Array.isArray(source.tracking) ? source.tracking : [])
          ]
        };

        try {
          await db.collection("groups").doc(newReservaId).set(duplicateData);
          setFormData({ ...normalizeGroupData(duplicateData), uid: newReservaId });
          setCurrentView('create');
        } catch (error) {
          console.error("Error duplicating budget:", error);
          alert("Error al duplicar el presupuesto.");
        }
      };

      const duplicateBudgetToOtherHotel = async (budget) => {
        const source = normalizeGroupData(budget);
        if (!source) return;

        const targetHotel = getAlternateHotel(source.Hotel_Asignado || source.Hotel);
        if (!window.confirm(`¿Duplicar este presupuesto para ${targetHotel}? Se creará una copia independiente para ajustar tarifas antes de enviarla.`)) return;

        return duplicateBudget(budget, true);
      };

      const getAcceptedRowPriceGrid = (sourceGroup, row) => {
        if (!sourceGroup || !row) return {};
        const primaryHotel = sourceGroup.Hotel_Asignado || "Sercotel Guadiana";
        const isPrimary = String(row.hotel || primaryHotel).toLowerCase().includes("cumbria") === primaryHotel.toLowerCase().includes("cumbria");
        const parsedY = row.in ? new Date(toInputDate(row.in)).getFullYear() : 2027;
        const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;

        if (sourceGroup.splitRatesBySegment && sourceGroup.segmentRatesOnlyGrids && sourceGroup.segmentRatesOnlyGrids[String(row.segId)]) {
          const segEntry = sourceGroup.segmentRatesOnlyGrids[String(row.segId)];
          const candidate = isPrimary ? segEntry.primary : segEntry.secondary;
          if (candidate && Object.keys(candidate).length > 0) return candidate;
        }
        const fallbackGrid = isPrimary ? sourceGroup.ratesOnlyGrid : sourceGroup.secondaryRatesOnlyGrid;
        if (fallbackGrid && Object.keys(fallbackGrid).length > 0) return fallbackGrid;
        return getOfficialTariffsGrid(row.hotel || primaryHotel, targetY);
      };

      const estimateAcceptedRowTotal = (sourceGroup, row) => {
        if (!sourceGroup || !row || !row.in || !row.out) return 0;
        const nights = generateDates(row.in, row.out);
        if (!nights.length) return 0;
        const grid = getAcceptedRowPriceGrid(sourceGroup, row);
        const boardKey = String(row.board || "HD").split(" ")[0];
        const boardPrices = grid[boardKey] || (boardKey === "HA" ? grid["SA"] : (boardKey === "HD" ? grid["AD"] : {})) || {};

        let total = 0;
        nights.forEach(date => {
          const origDay = (sourceGroup.dailyConfig || {})[date] || {};
          (row.roomAllocations || []).forEach(alloc => {
            const rt = String(alloc.roomType || "").toUpperCase();
            const rooms = Number(alloc.rooms || 0);
            if (rooms <= 0) return;
            const pk = Object.keys(boardPrices).find(k => k.trim().toLowerCase() === rt.toLowerCase());
            const price = pk ? Number(boardPrices[pk] || 0) : 0;
            let grat = 0;
            if (origDay.gratuities) {
              const gk = Object.keys(origDay.gratuities).find(k => k.trim().toLowerCase() === rt.toLowerCase());
              if (gk) grat = parseInt(origDay.gratuities[gk] || 0, 10) || 0;
            } else {
              const tk = Object.keys(origDay).find(k => k.trim().toLowerCase() === rt.toLowerCase());
              if (tk && origDay[tk]) grat = parseInt(origDay[tk].gratuities || 0, 10) || 0;
            }
            const billable = Math.max(0, rooms - grat);
            total += billable * price;
          });
        });
        return total;
      };

      const openAcceptOptionModal = (budget) => {
        const g = normalizeGroupData(budget);
        if (!g) return;
        const primaryHotel = g.Hotel_Asignado || "Sercotel Guadiana";
        const availableHotels = g.includeBothHotels
          ? [primaryHotel, getAlternateHotel(primaryHotel)]
          : [primaryHotel];

        const visibleBoards = BOARD_TYPES
          .map(b => b.split(" ")[0])
          .filter(code => !(g.hiddenGridRows || []).includes(code));
        const availableBoards = visibleBoards.length > 0 ? visibleBoards : ["HA", "HD", "MP", "PC"];
        const defaultBoard = availableBoards.includes(String(g["Régimen"] || "").split(" ")[0])
          ? String(g["Régimen"]).split(" ")[0]
          : availableBoards[0];

        let rows = [];
        if (g.isMultiSegment && Array.isArray(g.segments) && g.segments.length > 0) {
          rows = g.segments.map((seg, idx) => {
            const allocs = Array.isArray(seg.roomAllocations) && seg.roomAllocations.length > 0
              ? seg.roomAllocations
              : [{ roomType: seg.roomType || "DOBLE", rooms: Number(seg.rooms || 1), pax: Number(seg.pax || 2) }];
            return {
              segId: String(seg.id || idx + 1),
              stayKey: String(seg.contractKey || seg.id || idx + 1),
              in: seg.in,
              out: seg.out,
              pax: Number(seg.pax || 0),
              roomAllocations: allocs,
              selected: true,
              hotel: primaryHotel,
              board: defaultBoard
            };
          });
        } else {
          const allocs = Object.entries(g.roomCounts || {})
            .filter(([_, c]) => Number(c) > 0)
            .map(([rt, c]) => ({
              roomType: rt.toUpperCase(),
              rooms: Number(c),
              pax: Number(c) * (PAX_PER_ROOM[rt] || 2)
            }));
          rows = [{
            segId: "1",
            in: g.Entrada,
            out: g.Salida,
            pax: Number(g["Pax."] || 0),
            roomAllocations: allocs.length > 0 ? allocs : [{ roomType: "DOBLE", rooms: Math.max(1, Math.ceil(Number(g["Pax."] || 2) / 2)), pax: Number(g["Pax."] || 2) }],
            selected: true,
            hotel: primaryHotel,
            board: defaultBoard
          }];
        }

        setAcceptOptionModal({
          open: true,
          sourceGroup: g,
          rows,
          availableHotels,
          availableBoards,
          saving: false,
          createdResults: []
        });
      };

      const handleConfirmAcceptedOptions = async () => {
        const { sourceGroup, rows } = acceptOptionModal;
        if (!sourceGroup) return;
        const acceptedRows = rows.filter(r => r.selected);
        if (acceptedRows.length === 0) {
          alert("Selecciona al menos una estancia aceptada.");
          return;
        }

        setAcceptOptionModal(prev => ({ ...prev, saving: true }));
        try {
          const now = new Date();
          const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const usedIds = new Set();
          const createdDocs = [];
          const baseName = String(sourceGroup["Nombre del Grupo"] || "GRUPO")
            .replace(/\s*\(\d{2}\/\d{2}\s*-\s*\d{2}\/\d{2}\)\s*$/, "")
            .trim()
            .toUpperCase();

          for (let idx = 0; idx < acceptedRows.length; idx++) {
            const row = acceptedRows[idx];
            let newReservaId;
            do {
              newReservaId = `PRES-${Math.floor(100000 + Math.random() * 900000)}`;
            } while (usedIds.has(newReservaId));
            usedIds.add(newReservaId);

            const targetHotel = row.hotel;
            const boardCode = String(row.board || "HD").split(" ")[0];
            const fullBoardLabel = BOARD_TYPES.find(b => b.startsWith(boardCode)) || boardCode;
            const grid = getAcceptedRowPriceGrid(sourceGroup, row);
            const boardPrices = grid[boardCode] || (boardCode === "HA" ? grid["SA"] : (boardCode === "HD" ? grid["AD"] : {})) || {};

            const roomCounts = {};
            (row.roomAllocations || []).forEach(alloc => {
              const rt = String(alloc.roomType || "").toUpperCase();
              const cnt = Number(alloc.rooms || 0);
              if (cnt > 0) roomCounts[rt] = (roomCounts[rt] || 0) + cnt;
            });
            const normalizedRoomCounts = remapRoomObjectForHotel(roomCounts, targetHotel, "sum");

            const nights = generateDates(row.in, row.out);
            const dailyConfig = {};
            nights.forEach(date => {
              const origDay = (sourceGroup.dailyConfig || {})[date] || {};
              const prices = {};
              const counts = {};
              const gratuities = {};
              Object.entries(normalizedRoomCounts).forEach(([rt, cnt]) => {
                if (cnt <= 0) return;
                counts[rt] = cnt;
                const pk = Object.keys(boardPrices).find(k => k.trim().toLowerCase() === rt.toLowerCase());
                prices[rt] = pk ? Number(boardPrices[pk] || 0) : 0;
                let gVal = 0;
                if (origDay.gratuities) {
                  const gk = Object.keys(origDay.gratuities).find(k => k.trim().toLowerCase() === rt.toLowerCase());
                  if (gk) gVal = parseInt(origDay.gratuities[gk] || 0, 10) || 0;
                } else {
                  const tk = Object.keys(origDay).find(k => k.trim().toLowerCase() === rt.toLowerCase());
                  if (tk && origDay[tk]) gVal = parseInt(origDay[tk].gratuities || 0, 10) || 0;
                }
                if (gVal > 0) gratuities[rt] = gVal;
              });
              dailyConfig[date] = {
                board: fullBoardLabel,
                prices,
                counts,
                gratuities
              };
            });

            const dateSuffix = row.in && row.out
              ? ` (${row.in.slice(8, 10)}/${row.in.slice(5, 7)} - ${row.out.slice(8, 10)}/${row.out.slice(5, 7)})`
              : "";
            const groupName = acceptedRows.length > 1 ? `${baseName}${dateSuffix}` : baseName;

            // Condiciones operativas de ESTA estancia (no las de la serie completa)
            const rawTerms = (row.stayKey && sourceGroup.seriesOperationalTerms?.[row.stayKey])
              || sourceGroup.operationalTerms || defaultOperationalTerms();
            // El release no puede ser posterior al depósito: se confirma el cupo cuando se paga
            const stayTerms = coherentTerms({ deposit: 60, ...rawTerms });
            const releaseDate = stayTerms.noRelease ? "" : getPaymentLimitDate({ Entrada: row.in }, stayTerms.release ?? 60)
              || sourceGroup.Com_Vencimiento_Rel || "";

            const habitacionesResumen = Object.entries(normalizedRoomCounts)
              .filter(([_, c]) => Number(c) > 0)
              .map(([t, c]) => `${c} ${t}`)
              .join(", ");

            const draftGroup = {
              ...sourceGroup,
              "Nombre del Grupo": groupName,
              "Entrada": row.in,
              "Salida": row.out,
              "Pax.": String(row.pax || 0),
              "declaredPax": String(row.pax || 0),
              "Hotel_Asignado": targetHotel,
              "Hotel": targetHotel,
              "Régimen": boardCode,
              "Habitaciones": habitacionesResumen,
              "roomCounts": normalizedRoomCounts,
              "dailyConfig": dailyConfig,
              "isRatesOnly": false,
              "includeBothHotels": false,
              "isMultiSegment": false,
              "splitRatesBySegment": false,
              "segments": [],
              "segmentRatesOnlyGrids": {},
              "secondaryRatesOnlyGrid": {},
              "averageStayCondition": null,
              "seriesPaymentMode": "joint",
              "operationalTerms": { ...stayTerms },
              "Reserva": newReservaId,
              "Presupuesto_Origen": sourceGroup.Reserva,
              "sourceQuoteId": sourceGroup.Reserva,
              "Fecha_Envio": null,
              "Estado": "Presupuesto",
              "Com_Estado_Interno": "PRESUPUESTO",
              "Com_Vencimiento_Rel": releaseDate,
              "tracking": [{
                id: Date.now() + idx,
                date: formattedDate,
                text: `✅ Opción aceptada desde propuesta conjunta ${sourceGroup.Reserva} (${targetHotel} · ${boardCode}).`
              }],
              "createdAt": firebase.firestore.FieldValue.serverTimestamp(),
              "updatedAt": firebase.firestore.FieldValue.serverTimestamp()
            };
            delete draftGroup.uid;
            delete draftGroup.seriesContractTotals;
            delete draftGroup.seriesOperationalTerms;
            delete draftGroup.emptySeriesPaymentScopes;
            Object.keys(draftGroup).forEach(k => { if (k.startsWith("PayGold_")) delete draftGroup[k]; });

            const finalTotal = calculateTotal(draftGroup);
            draftGroup["Importe(*)"] = formatNum(finalTotal);

            // Plan de pagos SOLO de la estancia aceptada: se conservan sus porcentajes y plazos,
            // pero los importes se recalculan sobre el total de la opción aceptada.
            const sourceRows = parsePaymentPlan(sourceGroup.PaymentPlan_JSON) || [];
            let stayRows = sourceRows.filter(r => r.stayId && r.stayId === row.stayKey);
            if (!stayRows.length) stayRows = sourceRows.filter(r => !r.stayId);
            const basePlan = stayRows.length
              ? stayRows.map((r, i) => {
                  const { stayId, ...rest } = r;
                  return { ...rest, id: Date.now() + idx * 10 + i, status: "Pendiente", manual: false,
                    dateMode: r.dateMode || "automatic" };
                })
              : buildPaymentPlan(30, finalTotal, draftGroup);
            draftGroup["PaymentPlan_JSON"] = JSON.stringify(normalizePaymentPlan(basePlan, finalTotal, draftGroup));
            draftGroup["RoomingList_JSON"] = JSON.stringify(buildRoomingList(draftGroup, "[]"));

            await db.collection("groups").doc(newReservaId).set(draftGroup);
            createdDocs.push({
              ...normalizeGroupData(draftGroup),
              uid: newReservaId,
              totalAmount: finalTotal
            });
          }

          // Registrar en el historial de la propuesta conjunta original
          if (sourceGroup.uid) {
            const summaryText = createdDocs.map(d => `${d.Reserva} (${d.Hotel_Asignado} · ${d["Régimen"]} · ${formatDate(d.Entrada)}-${formatDate(d.Salida)})`).join(" | ");
            const updatedTracking = [
              { id: Date.now() + 100, date: formattedDate, text: `Estado -> DESESTIMADO | Sustituido por la opción aceptada: ${createdDocs.map(d => d.Reserva).join(", ")}` },
              { id: Date.now() + 99, date: formattedDate, text: `🎯 Opción aceptada generada: ${summaryText}` },
              ...(Array.isArray(sourceGroup.tracking) ? sourceGroup.tracking : [])
            ];
            // La propuesta conjunta queda sustituida por el presupuesto cerrado: pasa a Desestimado
            // para que no siga contando como presupuesto activo ni duplique importes.
            const sourceUpdates = {
              tracking: updatedTracking,
              Com_Estado_Interno: "DESESTIMADO",
              Estado: "ANULADA",
              acceptedOptionIds: createdDocs.map(d => d.Reserva)
            };
            try {
              await db.collection("groups").doc(sourceGroup.uid).update(sourceUpdates);
              setGroups(prev => (prev || []).map(item => item.uid === sourceGroup.uid ? { ...item, ...sourceUpdates } : item));
            } catch (err) {
              console.warn("No se pudo actualizar el tracking del presupuesto origen:", err);
            }
          }

          if (createdDocs.length === 1) {
            setAcceptOptionModal({ open: false, sourceGroup: null, rows: [], availableHotels: [], availableBoards: [], saving: false, createdResults: [] });
            setSelectedGroup(createdDocs[0]);
            setCurrentView('detail');
          } else {
            setAcceptOptionModal(prev => ({ ...prev, saving: false, createdResults: createdDocs }));
          }
        } catch (err) {
          console.error("Error al crear presupuesto desde opción aceptada:", err);
          alert("Error al generar la opción aceptada: " + err.message);
          setAcceptOptionModal(prev => ({ ...prev, saving: false }));
        }
      };

      const addTrackingNote = async (e) => {
        e.preventDefault();
        if (!newNote.trim() || !selectedGroup) return;
        try {
          const now = new Date();
          const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const newTracking = [{ id: Date.now(), date: formattedDate, text: newNote }, ...(Array.isArray(selectedGroup.tracking) ? selectedGroup.tracking : [])];
          await db.collection("groups").doc(selectedGroup.uid).update({ tracking: newTracking });
          setNewNote('');
        } catch (error) { console.error(error); }
      };

      const addQuickNote = async (uid, note) => {
        if (!note.trim()) return;
        try {
          const now = new Date();
          const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const budget = groups.find(g => g.uid === uid);
          const newTracking = [{ id: Date.now(), date: formattedDate, text: note }, ...(Array.isArray(budget.tracking) ? budget.tracking : [])];
          await db.collection("groups").doc(uid).update({ tracking: newTracking });
        } catch (error) { console.error(error); }
      };

      // --- VISTAS ---
      const renderDashboard = () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 hidden">
          </div>

          <div className="quote-tracker bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50/50 gap-4">
              <div className="flex flex-col">
                <h2 className="text-xl font-black text-slate-800">Seguimiento de Cotizaciones</h2>
                <div className="quote-tabs flex gap-4 mt-3">
                  <button 
                    aria-pressed={filterTab === 'activos'} onClick={() => setFilterTab('activos')}
                    className={`text-[9px] font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${filterTab === 'activos' ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                  >
                    Activos
                  </button>
                  <button 
                    aria-pressed={filterTab === 'confirmados'} onClick={() => setFilterTab('confirmados')}
                    className={`text-[9px] font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${filterTab === 'confirmados' ? 'text-emerald-600 border-emerald-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                  >
                    Confirmados
                  </button>
                  <button 
                    aria-pressed={filterTab === 'desestimados'} onClick={() => setFilterTab('desestimados')}
                    className={`text-[9px] font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${filterTab === 'desestimados' ? 'text-rose-600 border-rose-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                  >
                    Desestimados
                  </button>
                </div>
                {globalConfig?.lastImportDate && (
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-2">
                    Última Importación: <span className="text-indigo-500">{new Date(globalConfig.lastImportDate).toLocaleString("es-ES")}</span>
                  </p>
                )}
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button onClick={() => { setFormData(DEFAULT_FORM_DATA); setCurrentView('create'); }}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                  <i className="fas fa-pencil-alt"></i> Crear Manual
                </button>

                <button onClick={() => window.location.href = 'AltaEmail.html'}
                  className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all text-sm font-bold shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
                  <i className="fas fa-sparkles"></i> Alta con IA
                </button>
              </div>
            </div>

            {/* Barra de Filtros */}
            <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap gap-4 items-center bg-slate-50/30">
              <div className="relative w-full sm:w-80">
                <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                <input 
                  type="text" 
                  placeholder="Buscar por grupo, agencia o ID..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
                <i className="fas fa-calendar-alt text-slate-400 text-xs"></i>
                
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Desde:</span>
                  <input 
                    type="date" 
                    className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 outline-none w-[130px]"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Hasta:</span>
                  <input 
                    type="date" 
                    className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 outline-none w-[130px]"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                {(startDate || endDate || searchTerm) && (
                  <button 
                    onClick={() => { setStartDate(''); setEndDate(''); setSearchTerm(''); }}
                    className="ml-2 p-1.5 bg-rose-50 text-rose-500 rounded-lg border border-rose-100 hover:bg-rose-500 hover:text-white transition-all"
                    title="Limpiar filtros"
                  >
                    <i className="fas fa-times-circle"></i>
                  </button>
                )}
              </div>
            </div>
            <p className="px-6 pb-3 text-xs text-slate-500">
              {startDate || endDate ? 'Mostrando los grupos del periodo seleccionado.' : 'Se muestran hasta 10 grupos. Usa el filtro de fechas para consultar los anteriores.'}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1080px] table-fixed">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[9%]" />
                  <col className="w-[7%]" />
                  <col className="w-[9%]" />
                  <col className="w-[7%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                  <col className="w-[11%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="w-[20%] px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Grupo / Hotel</th>
                    <th className="w-[9%] px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Entrada</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Límite</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Importe</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Pax / Hab</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Gestión</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Seguimiento</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-center">Estado</th>
                    <th className="px-4 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {processedGroups.map(g => {
                    const totalAmount = g._totalAmount;
                    
                    let totalPaidFromPlan = 0;
                    let hasPlan = false;
                    try {
                      const plan = JSON.parse(g.PaymentPlan_JSON || "[]");
                      if (Array.isArray(plan) && plan.length > 0) {
                        hasPlan = true;
                        totalPaidFromPlan = plan
                          .filter(item => item.status === "Cobrado" || item.status === "Pagado")
                          .reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
                      }
                    } catch(e) {}
                    const manualPaid = parseFloat(g.Com_Pagado || 0);
                    const totalPaid = hasPlan ? totalPaidFromPlan : manualPaid;
                    const pendingAmount = Math.max(0, totalAmount - totalPaid);

                    const hotelName = g.Hotel_Asignado || g.Hotel || "N/A";
                    const isCumbria = hotelName.toLowerCase().includes("cumbria");

                    const normalizedRooms = {};
                    Object.entries(g.roomCounts || {}).forEach(([t, c]) => {
                      if (c > 0) {
                        const lower = t.toLowerCase();
                        if (normalizedRooms[lower]) {
                          normalizedRooms[lower].count += Number(c);
                        } else {
                          normalizedRooms[lower] = { type: t, count: Number(c) };
                        }
                      }
                    });
                    const paxCount = g["Pax."] || 0;
                    const statusStyle = getBudgetStatusStyle(g.Com_Estado_Interno || g.Estado);

                    return (
                      <tr key={g.uid} className="hover:bg-slate-50/50 transition-colors group">
                        {/* Grupo / Hotel */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-white border border-slate-100 overflow-hidden p-1 shadow-sm group-hover:scale-105 transition-transform">
                              <img
                                src={hotelName.toLowerCase().includes('cumbria') ? "Logos/Cumbria Spa&Hotel.jpg" : "Logos/Sercotel Guadiana.jpg"}
                                className="w-full h-full object-contain"
                                alt="Hotel"
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-sm font-black text-slate-800 uppercase leading-tight truncate group-hover:text-indigo-600 transition-colors">
                                {g["Nombre del Grupo"]}
                                <button 
                                  onClick={(e) => { 
                                    e.stopPropagation(); 
                                    handleOpenDetail(g, true);
                                  }}
                                  className="group relative inline-flex items-center align-middle"
                                >
                                  { (g.Com_Notas || (g.tracking && g.tracking.length > 0)) ? (
                                    <i className="fas fa-comment-dots text-indigo-500 ml-2 text-xs" title="Ver seguimiento"></i>
                                  ) : (
                                    <i className="far fa-comment text-slate-200 hover:text-indigo-400 ml-2 text-xs opacity-0 group-hover:opacity-100 transition-all" title="Ver seguimiento"></i>
                                  )}
                                </button>
                              </h4>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5 opacity-60">
                                {hotelName} • ID: {g.Reserva}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Entrada */}
                        <td className="px-4 py-4">
                          <div 
                            onClick={() => window.location.href = `Gestion-de-Grupos.html?reserva=${g.Reserva}`}
                            className="inline-flex flex-col cursor-pointer hover:bg-indigo-50 px-2 py-1 rounded-lg transition-all"
                          >
                            <span className="text-xs font-black text-slate-700">{formatDate(g.Entrada)}</span>
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Click p/ Gestión</span>
                          </div>
                        </td>

                        {/* Límite: fecha de seguimiento si existe; si no, 7 días desde la emisión del presupuesto */}
                        <td className="px-4 py-4 text-center">
                          {(() => {
                            const madridDay = (date) => {
                              const parts = new Intl.DateTimeFormat('en-CA', {
                                timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'
                              }).formatToParts(date);
                              const part = type => parts.find(p => p.type === type).value;
                              return `${part('year')}-${part('month')}-${part('day')}`;
                            };
                            const followUpDate = toInputDate(g.Com_Seguimiento ?? g.Contacto_Fecha ?? "");
                            let deadline = followUpDate;
                            if (!deadline) {
                              const rawIssued = g.Fecha_Emision || g.createdAt;
                              let issued = null;
                              if (rawIssued?.seconds) issued = new Date(rawIssued.seconds * 1000);
                              else if (typeof rawIssued?.toDate === "function") issued = rawIssued.toDate();
                              else if (rawIssued) issued = new Date(rawIssued);
                              if (issued && !isNaN(issued.getTime())) {
                                const issuedDay = madridDay(issued);
                                const d = new Date(Date.parse(issuedDay) + 7 * 86400000);
                                deadline = d.toISOString().slice(0, 10);
                              }
                            }
                            if (!deadline) return <span className="text-[10px] font-bold text-slate-400">Sin fecha</span>;
                            const today = madridDay(new Date());
                            const daysLeft = Math.round((Date.parse(deadline) - Date.parse(today)) / 86400000);
                            const color = daysLeft <= 1 ? "text-rose-600 bg-rose-50" : (daysLeft <= 3 ? "text-amber-600 bg-amber-50" : "text-emerald-600 bg-emerald-50");
                            const [yy, mm, dd] = deadline.split("-");
                            const deadlineTxt = `${dd}/${mm}/${yy}`;

                            return (
                              <div
                                title={followUpDate ? `Límite: fecha de seguimiento (${deadlineTxt})` : `Límite: 7 días desde la emisión del presupuesto (${deadlineTxt})`}
                                className={`inline-flex flex-col items-center px-2 py-1 rounded-lg ${color}`}
                              >
                                <span className="text-xs font-black">{daysLeft === 0 ? "Hoy" : `${Math.abs(daysLeft)} d`}</span>
                                <span className="text-[7px] font-bold uppercase tracking-tighter">{daysLeft < 0 ? "de retraso" : daysLeft === 0 ? "vence" : "restantes"}</span>
                                <span className="text-[7px] font-bold opacity-70">{followUpDate ? "Seguim." : "Emisión +7"} · {deadlineTxt}</span>
                              </div>
                            );
                          })()}
                        </td>

                        {/* Importe */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col">
                            {g.isRatesOnly ? (
                              <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md uppercase tracking-widest w-fit">Solo Tarifas</span>
                            ) : (
                              <>
                                <span className="text-sm font-black text-indigo-600 tracking-tight">{formatNum(totalAmount)}€</span>
                                {totalPaid > 0 && (
                                  <div className="flex gap-2 mt-1">
                                    <span className="text-[8px] font-black text-emerald-600 uppercase">P: {formatNum(totalPaid)}</span>
                                    <span className="text-[8px] font-black text-rose-600 uppercase">D: {formatNum(pendingAmount)}</span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </td>

                        {/* Pax / Hab */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <div className="flex items-center gap-1 text-slate-700">
                              <i className="fas fa-users text-[10px]"></i>
                              <span className="text-xs font-black">{paxCount}</span>
                            </div>
                            <div className="flex items-center gap-1 text-slate-400">
                              <i className="fas fa-bed text-[10px]"></i>
                              {(() => {
                                const activeRooms = Object.values(normalizedRooms).map(v => [v.type, v.count]);
                                const totalRoomsNumeric = activeRooms.reduce((a, [_, b]) => a + Number(b), 0);
                                const roomsCountText = totalRoomsNumeric > 0 ? totalRoomsNumeric : (g["Cant. Habitaciones"] || g["Habitaciones"] || g["Cant."] || 0);
                                return <span className="text-[10px] font-bold">{roomsCountText}</span>;
                              })()}
                            </div>
                          </div>
                        </td>

                        {/* Gestión */}
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-slate-400">
                              <i className="fas fa-building text-[9px] w-3 text-center"></i>
                              <span className="text-[9px] font-bold uppercase">
                                {g["Empresa/Agencia"] || "Venta Directa"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-indigo-400">
                              <i className="fas fa-user-tie text-[9px] w-3 text-center"></i>
                              <span className="text-[9px] font-bold uppercase truncate max-w-[150px]" title="Comercial Asignado">
                                {g["Com_Comercial"] && g["Com_Comercial"].trim() !== "" ? g["Com_Comercial"] : "SIN ASIGNAR"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <ContactFollowUp key={g.uid} group={g} />
                        </td>

                        {/* Contacto comercial */}
                        {/* Estado */}
                        <td className="px-4 py-4 text-center">
                          {(() => {
                            const isLocked = isLockedBudget(g);
                            const lockedInfo = getBudgetLockedDetails(g);
                            if (isLocked) {
                              return (
                                <div 
                                  className={`${statusStyle.select} pl-3 pr-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-wide border inline-flex items-center justify-center gap-1.5 mx-auto shadow-sm cursor-default select-none`}
                                  title={`Presupuesto ${lockedInfo.label} en PMS (Modo Solo Consulta)`}
                                >
                                  <i className="fas fa-lock text-[8px]"></i>
                                  <span>{lockedInfo.label}</span>
                                </div>
                              );
                            }
                            return (
                              <div className="relative inline-flex items-center">
                                <i className={`fas ${statusStyle.icon} pointer-events-none absolute left-3 text-[9px] text-current z-10`}></i>
                                <select
                                  value={(g.Com_Estado_Interno || g.Estado || '').toUpperCase()}
                                  onChange={(e) => { e.stopPropagation(); updateStatus(g.uid, e.target.value); }}
                                  onClick={(e) => e.stopPropagation()}
                                  title="Cambiar estado"
                                  className={`${statusStyle.select} pl-7 pr-6 py-1.5 rounded-full text-[8px] font-black uppercase tracking-wide border outline-none cursor-pointer transition-all block mx-auto w-[142px] appearance-none text-center shadow-md focus:ring-4`}
                                >
                                  <option value="PRESUPUESTO">Presupuesto</option>
                                  <option value="ENVIADO">Enviado</option>
                                  <option value="SEGUIMIENTO">Seguimiento</option>
                                  <option value="TENTATIVA">Tentativa</option>
                                  <option value="CONFIRMADO">Confirmado</option>
                                  <option value="CANCELADO">Cancelado</option>
                                  <option value="DESESTIMADO">Desestimado</option>
                                  <option value="CADUCADO">Caducado</option>
                                </select>
                                <i className="fas fa-chevron-down pointer-events-none absolute right-2.5 text-[8px] text-current"></i>
                              </div>
                            );
                          })()}
                          {(getBudgetSentDate(g) || (g.Com_Estado_Interno || g.Estado || '').toUpperCase() === 'ENVIADO') && !isLockedBudget(g) && (
                            <SentDateInput key={`sent-${g.uid}`} group={g} />
                          )}
                        </td>

                        {/* Acciones */}
                        <td className="px-4 py-4 text-right">
                          {(() => {
                            const isLocked = isLockedBudget(g);
                            const lockedInfo = getBudgetLockedDetails(g);
                            return (
                              <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { handleOpenDetail(normalizeGroupData(g)); }}
                                  className="w-7 h-7 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all"
                                  title={isLocked ? `Ver Ficha de Referencia (${lockedInfo.label} - Solo Consulta)` : "Ver Ficha"}>
                                  <i className="fas fa-external-link-alt text-xs"></i>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); duplicateBudget(g, false); }}
                                  className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"
                                  title="Duplicar Presupuesto">
                                  <i className="fas fa-clone text-xs"></i>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); duplicateBudgetToOtherHotel(g); }}
                                  className="w-7 h-7 bg-sky-50 text-sky-600 rounded-lg border border-sky-100 flex items-center justify-center hover:bg-sky-600 hover:text-white transition-all"
                                  title={`Duplicar para ${getAlternateHotel(g.Hotel_Asignado || g.Hotel)}`}>
                                  <i className="fas fa-copy text-xs"></i>
                                </button>
                                {isLocked ? (
                                  <button onClick={(e) => { e.stopPropagation(); handleOpenDetail(normalizeGroupData(g)); }}
                                    className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg border border-amber-100 flex items-center justify-center hover:bg-amber-600 hover:text-white transition-all"
                                    title={`Presupuesto ${lockedInfo.label} (Solo Consulta - Referencia Inmutable)`}>
                                    <i className="fas fa-lock text-xs"></i>
                                  </button>
                                ) : (
                                  <button onClick={(e) => { e.stopPropagation(); setFormData(normalizeGroupData(g)); setCurrentView('create'); }}
                                    className="w-7 h-7 bg-slate-50 text-slate-600 rounded-lg border border-slate-100 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all"
                                    title="Editar">
                                    <i className="fas fa-edit text-xs"></i>
                                  </button>
                                )}
                                {!isLocked && (
                                  <button onClick={(e) => { e.stopPropagation(); handleDelete(g.uid); }}
                                    className="w-7 h-7 bg-rose-50 text-rose-500 rounded-lg border border-rose-100 flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all"
                                    title="Eliminar">
                                    <i className="fas fa-trash-alt text-xs"></i>
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {processedGroups.length === 0 && !loading && (
                <div className="py-20 text-center">
                  <i className="fas fa-database text-slate-200 text-4xl mb-4"></i>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No hay presupuestos para mostrar</p>
                </div>
              )}
            </div>
          </div>
        </div>
      );


    const renderCreate = () => {
        const stayDates = getCurrentStayDates(formData);
        const paymentScopes = getPaymentScopes(formData);
        const currentRooms = getRoomTypesForHotel(formData.Hotel_Asignado);
        const formLockedInfo = getBudgetLockedDetails(formData);
        const isFormLocked = Boolean(formData.uid && formLockedInfo.isLocked);

        return (
          <div className="w-full max-w-[1680px] mx-auto space-y-4 animate-fade-in pb-20">
            {isFormLocked && (
              <div className={`border-2 text-amber-950 px-6 py-4 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
                formLockedInfo.isTentativa ? 'bg-amber-50 border-amber-300' : 'bg-emerald-50 border-emerald-300'
              }`}>
                <div className="flex items-center gap-3.5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md text-white ${
                    formLockedInfo.isTentativa ? 'bg-amber-500 shadow-amber-200' : 'bg-emerald-600 shadow-emerald-200'
                  }`}>
                    <i className="fas fa-lock text-base"></i>
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider">
                      Presupuesto en {formLockedInfo.label} — Modo Solo Consulta {formLockedInfo.pmsId ? `(ID Reserva PMS: #${formLockedInfo.pmsId})` : ''}
                    </h4>
                    <p className={`text-[11px] font-medium mt-0.5 ${formLockedInfo.isTentativa ? 'text-amber-800' : 'text-emerald-800'}`}>
                      Este presupuesto {formLockedInfo.hasPmsId ? `ya cuenta con ID de reserva del PMS (#${formLockedInfo.pmsId}) y` : ''} está en estado {formLockedInfo.label}. No se puede modificar; queda guardado exclusivamente para consulta.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => duplicateBudget(formData, false)}
                  className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 flex items-center justify-center gap-2 shadow-md active:scale-95 text-white ${
                    formLockedInfo.isTentativa ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-200' : 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-200'
                  }`}
                >
                  <i className="fas fa-copy"></i> Duplicar como Nuevo Presupuesto
                </button>
              </div>
            )}

            {/* Cabecera fija: datos del grupo, resumen y secciones */}
            <div className="sticky top-[50px] z-40 print:static space-y-2 bg-slate-50/95 backdrop-blur pb-2 -mx-1 px-1">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center gap-4">
                <button onClick={() => setCurrentView('dashboard')} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 hover:text-slate-800 transition-all border border-slate-100 flex-shrink-0">
                  <i className="fas fa-arrow-left"></i>
                </button>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
                    {formData.uid ? (isFormLocked ? `Presupuesto de Referencia (${formLockedInfo.label} - Solo Consulta)` : 'Editar Presupuesto') : 'Nueva Cotización de Grupo'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isFormLocked ? `Referencia inmutable en ${formLockedInfo.label}. Modo solo consulta.` : ([formData["Nombre del Grupo"], formData["Empresa/Agencia"]].filter(Boolean).join(' · ') || 'Completa los campos para generar el documento')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="sr-only">Fase / Estado</span>
                  {isFormLocked ? (
                    <span className={`rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 border ${
                      formLockedInfo.isTentativa 
                        ? 'bg-amber-100 text-amber-800 border-amber-300' 
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}>
                      <i className="fas fa-lock text-[10px]"></i> {formLockedInfo.label} (SOLO CONSULTA)
                    </span>
                  ) : (
                    <select 
                      value={formData.Com_Estado_Interno || 'PRESUPUESTO'} 
                      onChange={e => setFormData({ ...formData, Com_Estado_Interno: e.target.value })}
                      className="bg-amber-50 text-amber-800 border border-amber-200 rounded-full pl-4 pr-8 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-amber-200 transition-all cursor-pointer"
                    >
                      <option value="PRESUPUESTO">Presupuesto</option>
                      <option value="ENVIADO">Enviado</option>
                      <option value="SEGUIMIENTO">Seguimiento</option>
                      <option value="TENTATIVA">Tentativa</option>
                      <option value="CONFIRMADO">Confirmado</option>
                      <option value="CANCELADO">Cancelado</option>
                      <option value="DESESTIMADO">Desestimado</option>
                      <option value="CADUCADO">Caducado</option>
                    </select>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="sr-only">Hotel</span>
                  <select 
                    value={formData.Hotel_Asignado} 
                    disabled={isFormLocked}
                    onChange={e => {
                      const newH = e.target.value;
                      handleBudgetHotelChange(newH);
                    }}
                    className="bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-full pl-4 pr-8 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-indigo-200 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <option value="Sercotel Guadiana">Sercotel Guadiana</option>
                    <option value="Cumbria Spa&Hotel">Cumbria Spa&Hotel</option>
                  </select>
                </div>
                {!isFormLocked && (
                  <div className="flex items-center gap-2 pl-2 md:border-l border-slate-200">
                    <button type="button" onClick={() => setCurrentView('dashboard')}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancelar</button>
                    <button type="button" onClick={handleSave}
                      className="px-4 py-2 rounded-lg bg-indigo-600 text-xs font-semibold text-white shadow-md shadow-indigo-200/60 hover:bg-indigo-700">Guardar cotización</button>
                  </div>
                )}
              </div>
            </div>

            {(() => {
                const dates = getCurrentStayDates(formData);
                const roomsList = getRoomTypesForHotel(formData.Hotel_Asignado);
                const rooms = formData.isMultiSegment
                  ? (formData.segments || []).reduce((sum, seg) => sum + (Number(seg.rooms) || 0), 0)
                  : roomsList.reduce((sum, type) => sum + (Number(formData.roomCounts?.[type]) || 0), 0);
                const pax = formData.isMultiSegment
                  ? (formData.segments || []).reduce((sum, seg) => sum + (Number(seg.pax) || 0), 0)
                  : (Number(formData["Pax."]) || roomsList.reduce((sum, type) => sum + (Number(formData.roomCounts?.[type]) || 0) * (PAX_PER_ROOM[type] || 2), 0));
                let total = 0;
                try { total = calculateTotal(formData) || 0; } catch (e) { total = 0; }
                const commission = Number(formData.agencyCommissionPercent) || 0;
                // [etiqueta, completo, qué falta, sección a la que lleva]
                const missingClient = [['Nombre del Grupo', 'Nombre del grupo'], ['Com_Comercial', 'Comercial'], ['Com_Nombre_Contacto', 'Persona de contacto'], ['Com_Email_Contacto', 'Email']]
                  .filter(([field]) => { const v = String(formData[field] || (field === 'Com_Comercial' ? getCurrentCommercialName() : '') || '').trim(); return !v || (field === 'Com_Email_Contacto' && !window.nxIsValidEmail(v)); }).map(([, label]) => label);
                // Barato: sin recalcular el reparto de la serie en cada tecla. Con importe, cada estancia tiene
                // un plan propuesto salvo que se haya vaciado a propósito.
                const savedPlan = Array.isArray(formData.PaymentPlan_JSON) ? formData.PaymentPlan_JSON.length > 0 : !!formData.PaymentPlan_JSON && formData.PaymentPlan_JSON !== '[]';
                const paymentsOk = !!formData.Es_Credito || ((savedPlan || total > 0) && !(formData.emptySeriesPaymentScopes || []).length);
                const checks = [
                  ['Cliente', missingClient.length === 0, 'Falta: ' + missingClient.join(' y '), 'sec-cliente'],
                  ['Fechas', dates.length > 0, 'Falta: fecha de entrada y salida' + (formData.isMultiSegment ? ' en los segmentos' : ''), 'sec-cliente'],
                  ['Habitaciones', formData.isRatesOnly || rooms > 0, 'Falta: al menos una habitación', formData.isMultiSegment ? 'sec-cliente' : 'sec-habitaciones'],
                  ['Tarifas', total > 0 || !!formData.isRatesOnly, 'Falta: precio en las tarifas', 'sec-tarifas'],
                  ['Condiciones de pago', paymentsOk, 'Falta: al menos un plazo de pago o marcar Crédito', 'sec-pagos']
                ];
                // Régimen: el elegido en cada noche (por defecto HD, como muestra el selector diario)
                const boardCodes = Array.from(new Set(dates.map(d => {
                  const code = String(formData.dailyConfig?.[d]?.board || formData['Régimen'] || 'HD').split(' ')[0].toUpperCase();
                  return code === 'AD' ? 'HD' : code === 'SA' ? 'HA' : code;
                }).filter(Boolean)));
                // Pernoctaciones (personas × noches) y habitaciones-noche
                const stays = formData.isMultiSegment ? (formData.segments || []).filter(seg => seg.in && seg.out && calcStayDays(seg.in, seg.out)) : [];
                const paxNights = formData.isMultiSegment
                  ? stays.reduce((sum, seg) => sum + (Number(seg.pax) || 0) * calcStayDays(seg.in, seg.out), 0)
                  : pax * dates.length;
                const roomNights = formData.isMultiSegment
                  ? stays.reduce((sum, seg) => sum + (Number(seg.rooms) || 0) * calcStayDays(seg.in, seg.out), 0)
                  : rooms * dates.length;
                const item = (label, value) => (
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
                    <div className="text-[13px] font-semibold text-white truncate">{value}</div>
                  </div>
                );
                return (
                  <div className="print:hidden flex flex-wrap items-center gap-x-7 gap-y-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-slate-200 shadow-lg shadow-slate-900/10">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{formData.isRatesOnly ? 'Cotización solo tarifas' : 'Total estimado'}</div>
                      <div className="text-xl font-extrabold tracking-tight text-white tabular-nums">{formData.isRatesOnly ? '—' : `${formatNum(total)} €`}</div>
                    </div>
                    {item('Hotel', formData.Hotel_Asignado || '—')}
                    {formData.isMultiSegment
                      ? item('Estancias', stays.length ? `${stays.length} ${stays.length === 1 ? 'estancia' : 'estancias'} · ${dates.length} ${dates.length === 1 ? 'noche' : 'noches'}` : '—')
                      : item('Estancia', dates.length ? `${formatDate(dates[0])} · ${dates.length} ${dates.length === 1 ? 'noche' : 'noches'}` : '—')}
                    {item('Pernoctaciones', formData.isRatesOnly || !paxNights ? '—' : `${paxNights} pax-noche · ${roomNights} hab-noche`)}
                    {item('Régimen', boardCodes.length ? boardCodes.join(' / ') : '—')}
                    {commission > 0 && item('Comisión agencia', `${formatNum(commission)} %`)}
                    <div className="ml-auto flex flex-col items-end gap-1">
                      <ul className="flex flex-wrap justify-end gap-1.5" aria-label="Estado de la ficha">
                        {checks.map(([label, ok, missing, target]) => (
                          <li key={label}>
                            <button type="button" title={ok ? label + ': completo' : missing}
                              onClick={() => { const el = document.getElementById(target); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'}`}>
                              <i className={`fas ${ok ? 'fa-check-circle' : 'fa-exclamation-circle'} text-[10px]`}></i>{label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })()}
            <nav aria-label="Secciones de la ficha" className="print:hidden flex flex-wrap gap-1">
              {[['sec-cliente', 'Cliente y estancia'], ['sec-habitaciones', 'Habitaciones'], ['sec-tarifas', 'Tarifas'], ['sec-pagos', 'Comisión y pagos'], ['sec-extras', 'Extras'], ['sec-clausulas', 'Cláusulas y notas']].map(([id, label], i) => (
                <a key={id} href={'#' + id} onClick={e => { const el = document.getElementById(id); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-white hover:text-slate-900">
                  <span className="mr-1.5 text-slate-300">{i + 1}</span>{label}
                </a>
              ))}
            </nav>
            </div>

            <style>{'.nx-ficha [id^="sec-"]{scroll-margin-top:250px}'}</style>
            <div className="grid grid-cols-1 gap-4 items-start">

            <fieldset disabled={isFormLocked} className={`nx-ficha min-w-0 grid grid-cols-1 gap-4 border-none p-0 m-0 ${isFormLocked ? 'opacity-85' : ''}`}>
              {/* Bloque 1: Información Básica */}
              <div id="sec-cliente" className="nx-card space-y-4">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                  <div className="nx-card-icon bg-indigo-50 text-indigo-600">
                    <i className="fas fa-info-circle"></i>
                  </div>
                  <h3 className="nx-card-title">1. Información del Grupo y Cliente</h3>
                </div>

                {/* FILA 1: Nombre de Grupo + Agencia + Comercial Encargado */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Nombre del Grupo / Evento <span className="text-rose-500" title="Obligatorio">*</span></label>
                    <input 
                      type="text" 
                      value={formData["Nombre del Grupo"]} 
                      onChange={e => setFormData({ ...formData, ["Nombre del Grupo"]: e.target.value })}
                      placeholder="Ej: Boda o Grupo Jubilados..."
                      className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-800 shadow-2xs"
                    />
                  </div>
                  <div className="md:col-span-4 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Empresa / Agencia</label>
                    <input 
                      type="text" 
                      value={formData["Empresa/Agencia"]} 
                      onChange={e => setFormData({ ...formData, ["Empresa/Agencia"]: e.target.value })}
                      placeholder="Nombre de la agencia o empresa..."
                      className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-800 shadow-2xs"
                    />
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-0.5 flex items-center gap-1">
                        <i className="fas fa-user-tie text-indigo-500"></i> Comercial Encargado <span className="text-rose-500" title="Obligatorio">*</span>
                      </label>
                      <span className="text-[8px] font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded" title="Auto-detectado de tus credenciales de sesión activa">
                        Sesión activa
                      </span>
                    </div>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={formData.Com_Comercial !== undefined && formData.Com_Comercial !== null && formData.Com_Comercial !== '' ? formData.Com_Comercial : getCurrentCommercialName()} 
                        onChange={e => setFormData({ ...formData, Com_Comercial: e.target.value })}
                        placeholder="Comercial asignado..."
                        className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg pl-3 pr-7 py-1.5 text-xs font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-800 shadow-2xs"
                      />
                      <i className="fas fa-id-badge absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 text-xs pointer-events-none"></i>
                    </div>
                  </div>
                </div>

                {/* FILA 2: Contacto, Email, Teléfono */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Persona de Contacto <span className="text-rose-500" title="Obligatorio">*</span></label>
                    <input 
                      type="text" 
                      value={formData.Com_Nombre_Contacto} 
                      onChange={e => setFormData({ ...formData, Com_Nombre_Contacto: e.target.value })}
                      placeholder="Persona de contacto..."
                      className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-800 shadow-2xs"
                    />
                  </div>
                  <div className="sm:col-span-5 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Email <span className="text-rose-500" title="Obligatorio">*</span></label>
                    {(() => {
                      const emailVal = formData.Com_Email_Contacto || '';
                      const emailBad = emailVal.trim() !== '' && !window.nxIsValidEmail(emailVal);
                      return (<>
                        <input 
                          type="email" 
                          inputMode="email"
                          autoComplete="email"
                          value={emailVal} 
                          onChange={e => setFormData({ ...formData, Com_Email_Contacto: window.nxEmailInput(e.target.value) })}
                          placeholder="email@ejemplo.com"
                          aria-invalid={emailBad}
                          className={`w-full bg-slate-50/80 hover:bg-white focus:bg-white border ${emailBad ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500'} rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:ring-1 transition-all text-slate-800 shadow-2xs`}
                        />
                        {emailBad && <p role="alert" className="text-[10px] font-semibold text-rose-600 ml-0.5">Email no válido (ej. nombre@dominio.com)</p>}
                      </>);
                    })()}
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight ml-0.5">Teléfono</label>
                    <input 
                      type="tel" 
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={25}
                      value={formData.Com_Telefono_Contacto} 
                      onChange={e => setFormData({ ...formData, Com_Telefono_Contacto: window.nxPhoneInput(e.target.value) })}
                      placeholder="Número de teléfono..."
                      className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-slate-800 shadow-2xs"
                    />
                  </div>
                </div>

                {!formData.isMultiSegment && formData.Entrada && formData.Salida && !calcStayDays(formData.Entrada, formData.Salida) && (
                  <div role="alert" className="bg-rose-50 border border-rose-300 text-rose-800 rounded-xl p-3 text-sm font-bold">
                    Revisa las fechas: la salida debe ser posterior a la entrada y la estancia no puede superar 366 noches. No se pueden calcular precios con este rango.
                  </div>
                )}
                {/* FILA 3: ESTANCIA Y FECHAS (Compacta, proporcionada y agrupada) */}
                {!formData.isMultiSegment ? (
                  <div className="grid grid-cols-2 md:grid-cols-[180px_110px_180px_110px] gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                    <div className="contents">
                      {/* Fecha Entrada */}
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="nx-label !mb-0">Entrada <span className="text-rose-500" title="Obligatorio">*</span></label>
                        <input 
                          type="date" 
                          value={toInputDate(formData.Entrada)} 
                          onChange={e => {
                            const entrada = e.target.value;
                            setFormData(prev => ({ ...prev, Entrada: entrada, DateRanges_JSON: [] }));
                          }}
                          onBlur={() => {
                            if (isCompleteDate(formData.Entrada) && !calcStayDays(formData.Entrada, formData.Salida)) {
                              setFormData(prev => ({ ...prev, Salida: addStayDays(prev.Entrada, 1), DateRanges_JSON: [] }));
                            }
                          }}
                          className="bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 outline-none shadow-2xs w-full"
                        />
                      </div>
                      {/* Días / Noches */}
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="nx-label !mb-0">Noches</label>
                        <div className="relative w-full">
                          <input 
                            type="number" 
                            min="1"
                            max="365"
                            value={calcStayDays(formData.Entrada, formData.Salida) || 1}
                            onChange={e => {
                              const val = e.target.value;
                              const days = Math.max(1, Math.min(365, parseInt(val, 10) || 1));
                              const inDate = isCompleteDate(formData.Entrada) ? formData.Entrada : toInputDate(new Date());
                              const newOut = addStayDays(inDate, days);
                              setFormData({ ...formData, Entrada: inDate, Salida: newOut, DateRanges_JSON: [] });
                            }}
                            className="bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm font-black text-slate-800 text-center outline-none shadow-2xs w-full"
                            placeholder="1"
                            title="Número de noches de estancia"
                          />
                        </div>
                      </div>
                      {/* Fecha Salida */}
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="nx-label !mb-0">Salida <span className="text-rose-500" title="Obligatorio">*</span></label>
                        <input 
                          type="date" 
                          value={toInputDate(formData.Salida)} 
                          min={isCompleteDate(formData.Entrada) ? addStayDays(formData.Entrada, 1) : undefined}
                          onChange={e => setFormData(prev => ({ ...prev, Salida: e.target.value, DateRanges_JSON: [] }))}
                          onBlur={() => {
                            if (isCompleteDate(formData.Entrada) && !calcStayDays(formData.Entrada, formData.Salida)) {
                              setFormData(prev => ({ ...prev, Salida: addStayDays(prev.Entrada, 1), DateRanges_JSON: [] }));
                            }
                          }}
                          className="bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 outline-none shadow-2xs w-full"
                        />
                      </div>
                      {/* Pax Estimados */}
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="nx-label !mb-0">Pax</label>
                        <div className="relative w-full">
                          <input 
                            type="number" 
                            min="0"
                            value={formData["Pax."] || ''} 
                            onChange={e => setFormData({ ...formData, "Pax.": e.target.value === '' ? '' : Number(e.target.value) })}
                            disabled={!formData.isRatesOnly}
                            placeholder={!formData.isRatesOnly ? "Auto" : "0"}
                            className="bg-white border border-slate-200 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm font-black text-slate-800 text-center outline-none shadow-2xs w-full disabled:opacity-60 disabled:bg-slate-100"
                            title={!formData.isRatesOnly ? "Calculado automáticamente por el cupo de habitaciones" : "Pax manual"}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-2">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="text-[9px] font-black text-slate-800 uppercase tracking-widest ml-1">Segmentos de Estancia</label>
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">PAX Declarados (Cliente):</span>
                          <input 
                            type="number" 
                            min="0"
                            value={formData.declaredPax || ''} 
                            onChange={e => setFormData({ ...formData, declaredPax: e.target.value === '' ? '' : Number(e.target.value) })}
                            placeholder="Ej: 9"
                            className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-black outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-700 text-center"
                            title="Número total de personas declaradas por el cliente en el email"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                      {window.NexusIncentives && (
                        <button type="button" onClick={() => setSeriesDatesOpen(open => !open)} aria-expanded={seriesDatesOpen}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1 ${seriesDatesOpen ? 'bg-indigo-600 text-white' : 'bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50'}`}>
                          <i className="fas fa-paste"></i> Pegar fechas
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const newSeg = newStaySegment(formData.segments);
                          setFormData({
                            ...formData,
                            segments: [...(formData.segments || []), newSeg]
                          });
                        }}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1"
                      >
                        <i className="fas fa-plus"></i> Añadir Segmento
                      </button>
                      </div>
                    </div>

                    {window.NexusIncentives && seriesDatesOpen && (() => {
                      const lines = seriesDatesInput.split(/\r?\n/).filter(line => line.trim()).length;
                      return (
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 flex flex-col md:flex-row gap-3 md:items-start">
                          <textarea rows="3" autoFocus value={seriesDatesInput} onChange={event => {
                            setSeriesDatesInput(event.target.value); setSeriesDatesError('');
                          }} placeholder={'15/01/2027; 16/01/2027\n22/01/2027; 24/01/2027'} aria-label="Estancias, una por línea"
                            className="w-full md:w-80 shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs leading-relaxed text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-y" />
                          <div className="flex-1 space-y-2">
                            <p className="text-[11px] leading-snug text-slate-500"><strong className="text-slate-700">Una estancia por línea:</strong> entrada; salida. Cada línea se añade como un segmento con la distribución del primero.</p>
                            <div className="flex flex-wrap items-center gap-2">
                              <button type="button" onClick={() => { addSeriesDates(); }} disabled={!lines}
                                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed">
                                <i className="fas fa-check mr-1"></i>{lines ? `Añadir ${lines} ${lines === 1 ? 'estancia' : 'estancias'}` : 'Añadir estancias'}
                              </button>
                              <button type="button" onClick={() => { setSeriesDatesOpen(false); setSeriesDatesInput(''); setSeriesDatesError(''); }}
                                className="rounded-lg px-3 py-1.5 text-[11px] font-bold text-slate-500 hover:bg-white">Cancelar</button>
                              {seriesDatesError && <p role="alert" className="text-[11px] font-semibold text-rose-700"><i className="fas fa-exclamation-circle mr-1"></i>{seriesDatesError}</p>}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="overflow-x-auto border border-slate-100 rounded-xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest w-12 text-center">ID</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest w-16">Grupo</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">Distribución de habitaciones</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest w-[118px]">Entrada</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest w-14 text-center">Días</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest w-[118px]">Salida</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">Notas / Ocupantes</th>
                            <th className="px-2 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest w-12 text-center"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.segments?.map((seg, idx) => (
                            <tr key={idx} className={`border-b-2 border-slate-200 last:border-b-0 transition-all hover:bg-indigo-50/40 ${idx % 2 ? 'bg-slate-50/70' : 'bg-white'}`}>
                              <td className="px-1 py-2 text-center align-middle border-l-4 border-indigo-400"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-black text-indigo-700">{seg.id}</span></td>
                              <td className="px-1 py-1">
                                <input
                                  type="text"
                                  value={seg.travelerGroupId || ''}
                                  placeholder="Ej: G1"
                                  onChange={e => {
                                    const val = e.target.value;
                                    const updated = [...(formData.segments || [])];
                                    updated[idx] = { ...updated[idx], travelerGroupId: val };
                                    setFormData({ ...formData, segments: updated });
                                  }}
                                  className="w-full bg-slate-50 border border-slate-100 rounded-md px-1 py-0.5 text-[11px] font-bold text-center text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                                />
                              </td>
                              <td className="px-1 py-1 align-middle">
                                <div className="space-y-0.5">
                                  {(() => {
                                    const allocs = (seg.roomAllocations && seg.roomAllocations.length > 0)
                                      ? seg.roomAllocations
                                      : [{ pax: seg.pax || 1, rooms: seg.rooms || 1, roomType: seg.roomType || 'DOBLE DE USO INDIVIDUAL' }];
                                    
                                    const updateAllocs = (rawAllocs) => {
                                      // Las personas salen del tipo de habitación: habitaciones × plazas del tipo
                                      const newAllocs = rawAllocs.map(a => ({ ...a, pax: Math.max(1, Number(a.rooms) || 1) * (PAX_PER_ROOM[a.roomType || 'DOBLE DE USO INDIVIDUAL'] || 2) }));
                                      const updated = [...(formData.segments || [])];
                                      const totalPax = newAllocs.reduce((sum, a) => sum + Number(a.pax || 0), 0);
                                      const totalRooms = newAllocs.reduce((sum, a) => sum + Number(a.rooms || 0), 0);
                                      updated[idx] = { 
                                        ...updated[idx], 
                                        roomAllocations: newAllocs, 
                                        pax: totalPax, 
                                        rooms: totalRooms, 
                                        roomType: newAllocs[0]?.roomType || 'DOBLE DE USO INDIVIDUAL' 
                                      };
                                      setFormData({ ...formData, segments: updated });
                                    };

                                    return (
                                      <>
                                        {allocs.map((alloc, aIdx) => (
                                          <div key={aIdx} className="flex gap-1 items-center">
                                            <input
                                              type="number"
                                              min="1"
                                              value={alloc.rooms}
                                              onChange={e => {
                                                const val = Math.max(1, Number(e.target.value));
                                                const newAllocs = [...allocs];
                                                newAllocs[aIdx] = { ...newAllocs[aIdx], rooms: val };
                                                updateAllocs(newAllocs);
                                              }}
                                              className="w-10 bg-slate-50 border border-slate-100 rounded-md px-1 py-0.5 text-[11px] font-bold text-center text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                            />
                                            <span className="text-slate-300">×</span>
                                            <select
                                              value={alloc.roomType || 'DOBLE DE USO INDIVIDUAL'}
                                              onChange={e => {
                                                const val = e.target.value;
                                                const newAllocs = [...allocs];
                                                newAllocs[aIdx] = { ...newAllocs[aIdx], roomType: val };
                                                updateAllocs(newAllocs);
                                              }}
                                              className="flex-1 max-w-[220px] bg-slate-50 border border-slate-100 rounded-md px-1 py-0.5 text-[11px] font-bold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer min-w-[110px]"
                                            >
                                              {currentRooms.map(t => (
                                                <option key={t} value={t}>{t}</option>
                                              ))}
                                            </select>
                                            <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 tabular-nums" title="Personas calculadas: habitaciones × plazas del tipo">
                                              {Math.max(1, Number(alloc.rooms) || 1) * (PAX_PER_ROOM[alloc.roomType || 'DOBLE DE USO INDIVIDUAL'] || 2)} pax
                                            </span>
                                            {allocs.length > 1 && (
                                              <button
                                                onClick={() => {
                                                  const newAllocs = allocs.filter((_, i) => i !== aIdx);
                                                  updateAllocs(newAllocs);
                                                }}
                                                className="text-slate-300 hover:text-rose-500 px-1 transition-colors"
                                                title="Eliminar esta asignación"
                                              >
                                                <i className="fas fa-times"></i>
                                              </button>
                                            )}
                                          </div>
                                        ))}
                                        <button
                                          onClick={() => {
                                            const newAllocs = [...allocs, { pax: 1, rooms: 1, roomType: 'DOBLE DE USO INDIVIDUAL' }];
                                            updateAllocs(newAllocs);
                                          }}
                                          className="text-[9px] font-bold text-indigo-500 hover:text-indigo-700 ml-0.5 flex items-center gap-1 transition-colors"
                                        >
                                          <i className="fas fa-plus"></i> Otro tipo
                                        </button>
                                        {(() => {
                                          const start = toInputDate(seg.in);
                                          if (!quoteAgreement || quoteAgreement.status !== 'active' || !window.NexusIncentives || !isCompleteDate(start) || Number(start.slice(0, 4)) !== quoteAgreement.year) return null;
                                          const missing = Array.from(new Set(allocs.map(x => x.roomType || 'DOBLE DE USO INDIVIDUAL'))).filter(type =>
                                            !['HA', 'HD', 'MP', 'PC'].some(board => window.NexusIncentives.quoteTariff(quoteAgreement, start, type, board, PAX_PER_ROOM[type] || 2)));
                                          return missing.length > 0 && <p role="alert" className="text-[10px] font-semibold text-amber-700"><i className="fas fa-exclamation-triangle mr-1"></i>No está en el acuerdo: {missing.join(', ')}</p>;
                                        })()}
                                      </>
                                    );
                                  })()}
                                </div>
                              </td>
                              <td className="px-1 py-1">
                                <input
                                  type="date"
                                  value={toInputDate(seg.in)}
                                  onChange={e => {
                                    const val = e.target.value;
                                    let newOut = seg.out;
                                    if (isCompleteDate(val)) {
                                      const currentDays = calcStayDays(seg.in, seg.out);
                                      const calculatedOut = addStayDays(val, currentDays);
                                      if (calculatedOut) newOut = calculatedOut;
                                    }
                                    const updated = [...(formData.segments || [])];
                                    updated[idx] = { ...updated[idx], in: val, out: newOut };
                                    setFormData({ ...formData, segments: updated });
                                  }}
                                  onBlur={() => {
                                    if (isCompleteDate(seg.in)) {
                                      const currentDays = calcStayDays(seg.in, seg.out);
                                      const validOut = addStayDays(seg.in, currentDays);
                                      if (validOut && validOut !== seg.out) {
                                        const updated = [...(formData.segments || [])];
                                        updated[idx] = { ...updated[idx], out: validOut };
                                        setFormData(prev => ({ ...prev, segments: updated }));
                                      }
                                    }
                                  }}
                                  className="w-full bg-slate-50 border border-slate-100 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                                />
                              </td>
                              <td className="px-1 py-1">
                                <input
                                  type="number"
                                  min="1"
                                  max="365"
                                  value={seg.in && seg.out && isCompleteDate(seg.in) && isCompleteDate(seg.out) ? calcStayDays(seg.in, seg.out) : (seg.in ? 1 : '')}
                                  onChange={e => {
                                    const days = Math.max(1, Math.min(365, parseInt(e.target.value, 10) || 1));
                                    const inDate = isCompleteDate(seg.in) ? seg.in : toInputDate(new Date());
                                    const newOut = addStayDays(inDate, days);
                                    const updated = [...(formData.segments || [])];
                                    updated[idx] = { ...updated[idx], in: inDate, out: newOut };
                                    setFormData({ ...formData, segments: updated });
                                  }}
                                  className="w-full bg-slate-50 border border-slate-100 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-center"
                                  placeholder="1"
                                  title="Número de días de estancia (mínimo 1 día desde la entrada)"
                                />
                              </td>
                              <td className="px-1 py-1">
                                <input
                                  type="date"
                                  value={toInputDate(seg.out)}
                                  min={isCompleteDate(seg.in) ? addStayDays(seg.in, 1) : undefined}
                                  onChange={e => {
                                    const val = e.target.value;
                                    const updated = [...(formData.segments || [])];
                                    updated[idx] = { ...updated[idx], out: val };
                                    setFormData({ ...formData, segments: updated });
                                  }}
                                  onBlur={() => {
                                    if (isCompleteDate(seg.in) && isCompleteDate(seg.out)) {
                                      if (toInputDate(seg.out) <= toInputDate(seg.in)) {
                                        const validOut = addStayDays(seg.in, 1);
                                        const updated = [...(formData.segments || [])];
                                        updated[idx] = { ...updated[idx], out: validOut };
                                        setFormData(prev => ({ ...prev, segments: updated }));
                                      }
                                    }
                                  }}
                                  className="w-full bg-slate-50 border border-slate-100 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                                />
                              </td>
                              <td className="px-1 py-1">
                                <input
                                  type="text"
                                  value={seg.notes || ''}
                                  placeholder="Ej: Ocupante / Peticiones"
                                  onChange={e => {
                                    const val = e.target.value;
                                    const updated = [...(formData.segments || [])];
                                    updated[idx] = { ...updated[idx], notes: val };
                                    setFormData({ ...formData, segments: updated });
                                  }}
                                  className="w-full bg-slate-50 border border-slate-100 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                                />
                              </td>
                              <td className="px-1 py-1 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = (formData.segments || []).filter((_, i) => i !== idx).map((s, i) => ({
                                      ...s,
                                      contractKey: s.contractKey || s.id,
                                      id: String.fromCharCode(65 + i)
                                    }));
                                    setFormData({ ...formData, segments: updated });
                                  }}
                                  className="w-7 h-7 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 flex items-center justify-center transition-all mx-auto"
                                >
                                  <i className="fas fa-trash-alt text-xs"></i>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {formData.segments && formData.segments.length > 0 && (
                      <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wide text-slate-500 [&>div]:rounded-lg [&>div]:bg-slate-50 [&>div]:border [&>div]:border-slate-200/80 [&>div]:px-2.5 [&>div]:py-1.5">
                        {(() => {
                          const stats = getSegmentStats(formData.segments);
                          return (
                            <>
                              <div>Total Pax: <span className="text-indigo-600">{(formData.segments || []).reduce((sum, seg) => sum + ((seg.roomAllocations && seg.roomAllocations.length) ? seg.roomAllocations : [{ rooms: seg.rooms || 1, roomType: seg.roomType }]).reduce((acc, a) => acc + Math.max(1, Number(a.rooms) || 1) * (PAX_PER_ROOM[a.roomType || 'DOBLE DE USO INDIVIDUAL'] || 2), 0), 0) || stats.totalPax} pax</span></div>
                              <div>Habitaciones-Noche: <span className="text-indigo-600">{stats.roomNights} hab-noc</span></div>
                              <div>Máxima Ocupación: <span className="text-indigo-600">{stats.maxSimultaneous} hab. simultáneas</span></div>
                              <div>Rango: <span className="text-indigo-600">{stats.globalIn ? formatDate(stats.globalIn) : '---'} al {stats.globalOut ? formatDate(stats.globalOut) : '---'} ({stats.nights} noches)</span></div>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {formData.isMultiSegment && (
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">¿Volver a estancia de fecha única?</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...formData, isMultiSegment: false };
                          if (!formData.isRatesOnly) {
                            const totalPax = Object.entries(updated.roomCounts || {}).reduce((sum, [roomType, count]) => {
                              return sum + (Number(count) || 0) * (PAX_PER_ROOM[roomType] || 2);
                            }, 0);
                            if (totalPax > 0) updated["Pax."] = totalPax;
                          }
                          setFormData(updated);
                        }}
                        className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider bg-slate-200/90 text-slate-600 hover:bg-slate-300 transition-all cursor-pointer"
                      >
                        Cambiar a Fecha Única
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3">
                <span className="nx-label !mb-0">Modo de cotización</span>
                      {/* Selector visible en ambos modos de cotización */}
                      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => { if (formData.isRatesOnly) handleToggleToDistribution(); }}
                          aria-pressed={!formData.isRatesOnly}
                          className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${!formData.isRatesOnly ? 'bg-white text-indigo-700 shadow-2xs font-extrabold' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                          Con Distribución
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, isRatesOnly: true, ratesOnlyGrid: formData.ratesOnlyGrid || {} })}
                          aria-pressed={!!formData.isRatesOnly}
                          className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${formData.isRatesOnly ? 'bg-white text-indigo-700 shadow-2xs font-extrabold' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                          Solo Tarifas (Grid)
                        </button>
                      </div>
                </div>
                {!formData.isRatesOnly && (() => {
                  const nights = getCurrentStayDates(formData);
                  const boards = Array.from(new Set(nights.map(date => formData.dailyConfig?.[date]?.board || formData['Régimen'] || 'HD (Alojamiento y Desayuno)')));
                  const code = value => String(value || '').split(' ')[0].replace(/^AD$/, 'HD').replace(/^SA$/, 'HA');
                  const current = boards.length > 1 ? '__varios' : (BOARD_TYPES.find(b => code(b) === code(boards[0] || formData['Régimen'])) || 'HD (Alojamiento y Desayuno)');
                  return (
                    <label className="flex items-center gap-2">
                      <span className="nx-label !mb-0">Régimen</span>
                      <select value={current} disabled={!nights.length}
                        title={nights.length ? 'Se aplica a todas las noches; después puedes cambiar días concretos en Tarifas' : 'Indica primero las fechas'}
                        onChange={e => {
                          const value = e.target.value;
                          if (value === '__varios') return;
                          setFormData(prev => ({ ...prev, 'Régimen': value }));
                          nights.forEach(date => handleDailyConfigChange(date, 'board', value));
                        }}
                        className="border rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer">
                        {boards.length > 1 && <option value="__varios">Varios (por día)</option>}
                        {BOARD_TYPES.map(board => <option key={board} value={board}>{board}</option>)}
                      </select>
                    </label>
                  );
                })()}
                <label className={`ml-auto flex items-center gap-2 text-[11px] font-semibold ${getCurrentStayDates(formData).length ? 'text-slate-600 cursor-pointer' : 'text-slate-300'}`}>
                  <input type="checkbox" className="accent-indigo-600" checked={!!formData.averageStayCondition}
                    disabled={getCurrentStayDates(formData).length === 0}
                    onChange={e => {
                      const dates = getCurrentStayDates(formData);
                      setFormData(prev => ({ ...prev, averageStayCondition: e.target.checked ? { dates: [...dates], nights: dates.length } : null }));
                    }} />
                  Incluir nota en la oferta: estancia mínima de {getCurrentStayDates(formData).length} noches (tarifa media)
                </label>
              </div>
              </div>

              {(() => {
                const weekendIssues = NexusUtils.findWeekendMinStayViolations ? NexusUtils.findWeekendMinStayViolations(formData, 2) : [];
                if (!weekendIssues.length) return null;
                const dayName = d => ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][new Date(d + 'T12:00:00').getDay()];
                return (
                  <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2 text-amber-900">
                    <div className="text-sm font-black"><i className="fas fa-triangle-exclamation mr-1.5"></i>Regla de 2 noches en fin de semana: {weekendIssues.length} {weekendIssues.length === 1 ? 'estancia la incumple' : 'estancias la incumplen'}</div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {weekendIssues.map(issue => (
                        <div key={issue.in + issue.out} className="rounded-lg border border-amber-300 bg-white/80 px-3 py-2">
                          <strong>{formatDate(issue.in)} → {formatDate(issue.out)}</strong>: {issue.nights} {issue.nights === 1 ? 'noche' : 'noches'} ({issue.weekendNights.map(dayName).join(' y ')})
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px]">Las estancias que incluyen la noche del viernes o del sábado deben ser de mínimo 2 noches.</p>
                  </div>
                );
              })()}

              {!formData.isRatesOnly && stayDates.length > 0 && (() => {
                const segmentCounts = formData.isMultiSegment ? buildDailyCountsFromSegments(formData.segments || []) : null;
                const checks = stayDates.map(date => {
                  const counts = segmentCounts ? segmentCounts[date] || {} : { ...(formData.roomCounts || {}), ...(formData.dailyConfig?.[date]?.counts || {}) };
                  const requested = Object.values(counts).reduce((sum, count) => sum + Math.max(0, Number(count) || 0), 0);
                  const availability = window.CapaSuitePricingService?.getDayAvailability?.(formData.Hotel_Asignado || 'Sercotel Guadiana', date);
                  return { date, requested, ...availability };
                }).filter(day => day.requested > 0 && !isNightUnavailable(formData, day.date));
                if (!checks.length) return null;
                const insufficient = checks.filter(day => day.available != null && day.requested > day.available);
                const unknown = checks.filter(day => day.available == null);
                return (
                  <div role={insufficient.length ? 'alert' : 'status'} className={`rounded-2xl border p-4 space-y-2 ${insufficient.length ? 'bg-white border-slate-200 text-slate-700' : unknown.length ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                    <div className={`text-sm font-black ${insufficient.length ? 'text-rose-700' : ''}`}>{insufficient.length ? `Sin disponibilidad suficiente en CapaSuite: ${insufficient.length} ${insufficient.length === 1 ? 'día' : 'días'}` : unknown.length ? 'Disponibilidad pendiente de verificar' : 'El cupo solicitado cabe en la disponibilidad total de CapaSuite'}</div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {checks.map(day => {
                        const short = day.available != null && day.requested > day.available;
                        const noData = day.available == null;
                        const tone = short ? 'bg-rose-50 border-rose-300 text-rose-800' : noData ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800';
                        return <div key={day.date} className={`rounded-lg border px-3 py-2 ${tone}`}>
                          <strong>{formatDate(day.date)}</strong>: {day.requested} solicitadas · {noData ? 'sin datos de habitaciones libres' : `${day.available} libres`}
                          {short && <strong> · Faltan {day.requested - day.available} habitaciones</strong>}
                        </div>;
                      })}
                    </div>
                    <p className="text-[11px]">Disponibilidad total del hotel, descontando ocupación y cupos bloqueados. La disponibilidad por tipología debe confirmarse con el hotel.</p>
                  </div>
                );
              })()}

              {formData.averageStayCondition && (
                <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Oferta válida para una estancia mínima de {formData.averageStayCondition.nights} noches.</strong> Válida exclusivamente para las fechas cotizadas ({formData.averageStayCondition.dates.map(formatDate).join(', ')}).
                  {JSON.stringify(getCurrentStayDates(formData)) !== JSON.stringify(formData.averageStayCondition.dates) && <div className="mt-1 font-bold text-rose-700">La estancia ha cambiado. Vuelve a aplicar «Tarifa Media Estancia» o elige otra tarifa antes de guardar.</div>}
                </div>
              )}

              {formData.hotelTariffNotice?.hotel === formData.Hotel_Asignado && (
                <div role="status" className={`rounded-xl border p-3 text-xs ${formData.hotelTariffNotice.estimated ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-indigo-200 bg-indigo-50 text-indigo-800'}`}>
                  {formData.hotelTariffNotice.text}
                  <span className="block mt-1">El alojamiento puede coincidir si ambos hoteles tienen el mismo PVP; los suplementos se calculan con el catálogo del hotel seleccionado.</span>
                </div>
              )}

              {/* Bloque 2: Tipología de Habitaciones y Modo de Cotización Unificado */}
              {!formData.isRatesOnly ? (
                <>
                  <div id="sec-habitaciones" className={`nx-card space-y-4 ${formData.isMultiSegment ? 'hidden' : ''}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="nx-card-icon bg-emerald-50 text-emerald-600">
                          <i className="fas fa-bed"></i>
                        </div>
                        <div>
                          <h3 className="nx-card-title">2. Tipología y Cupo de Habitaciones</h3>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">Indica el número de habitaciones previstas por categoría</p>
                        </div>
                      </div>
                      {(() => {
                        const rooms = currentRooms.reduce((sum, type) => sum + (Number(formData.roomCounts?.[type]) || 0), 0);
                        const pax = currentRooms.reduce((sum, type) => sum + (Number(formData.roomCounts?.[type]) || 0) * (PAX_PER_ROOM[type] || 2), 0);
                        return rooms > 0 && (
                          <div className="flex items-center gap-2 text-[11px] font-bold">
                            <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-white">{rooms} hab.</span>
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600">{pax} pax</span>
                          </div>
                        );
                      })()}


                    </div>

                    {/* Casillas compactas y proporcionadas de tipologías de habitación */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                      {currentRooms.map(type => {
                        const count = Number(formData.roomCounts?.[type]) || 0;
                        return (
                        <div key={type} className={`flex items-center gap-2 px-2.5 py-1.5 border rounded-lg transition-colors ${count > 0 ? 'border-indigo-200 bg-indigo-50/70' : 'border-slate-200'}`}>
                          <div className="flex-1 min-w-0">
                            <div className={`truncate text-xs font-semibold ${count > 0 ? 'text-indigo-900' : 'text-slate-800'}`} title={type}>{type.charAt(0) + type.slice(1).toLowerCase()}</div>
                            <div className="text-[10px] leading-tight text-slate-400">{PAX_PER_ROOM[type] || 2} pax/hab.</div>
                          </div>
                          <div className={`flex items-center bg-white rounded-lg border overflow-hidden focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 ${count > 0 ? 'border-indigo-300' : 'border-slate-300'}`}>
                            <button type="button" tabIndex="-1" aria-label={`Quitar una ${type}`} onClick={() => handleRoomCountChange(type, String(Math.max(0, count - 1)))}
                              className="w-6 h-7 text-slate-400 hover:bg-slate-50 hover:text-indigo-600 disabled:opacity-30" disabled={count === 0}>
                              <i className="fas fa-minus text-[9px]"></i>
                            </button>
                            <input
                              type="number"
                              min="0"
                              value={formData.roomCounts?.[type] || ''}
                              onChange={e => handleRoomCountChange(type, e.target.value)}
                              placeholder="0"
                              aria-label={`Habitaciones ${type}`}
                              className="nx-plain w-9 h-7 border-x border-slate-200 bg-transparent text-xs font-bold text-slate-900 outline-none text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button type="button" tabIndex="-1" aria-label={`Añadir una ${type}`} onClick={() => handleRoomCountChange(type, String(count + 1))}
                              className="w-6 h-7 text-slate-400 hover:bg-slate-50 hover:text-indigo-600">
                              <i className="fas fa-plus text-[9px]"></i>
                            </button>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>

                  {(quoteAgreement || incentiveLookup.records.length > 1 || incentiveLookup.error) && (
                    <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-sm text-slate-700">
                      <h3 className="font-extrabold text-slate-900">Acuerdo comercial</h3>
                      {quoteAgreement ? <>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <strong>{quoteAgreement.agency} · {quoteAgreement.year}</strong>
                          {quoteAgreement.contractOptions?.pmsCode && <span>Código PMS {quoteAgreement.contractOptions.pmsCode}</span>}
                          <span>{window.NexusIncentives.states[quoteAgreement.status]}</span>
                          <a className="font-bold text-indigo-700 underline" target="_blank" rel="noopener"
                            href={'Incentivos.html?' + new URLSearchParams({ acuerdo: quoteAgreement.id, hotel: quoteAgreement.scope })}>Ver acuerdo</a>
                        </div>
                        {quoteAgreement.tariffs?.length > 0 && <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                          {quoteAgreement.tariffs.map(rate => <li key={rate.code} className="rounded-lg border border-indigo-100 bg-white px-2 py-1 font-semibold">
                            {window.NexusIncentives.tariffDescription(window.NexusIncentives.tariffDetails(rate))}
                          </li>)}
                        </ul>}
                        <p className="mt-1 text-xs">{quoteNights.length
                          ? agreementNights.length + ' de ' + quoteNights.length + ' noches introducidas dentro del ejercicio del acuerdo.'
                          : 'Añade la entrada y la salida de cada estancia para comprobar la vigencia.'}</p>
                        {formData.isMultiSegment && (formData.segments || []).length > 0 &&
                          <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                            {formData.segments.map((segment, i) => {
                              const start = toInputDate(segment.in);
                              const end = toInputDate(segment.out);
                              const nights = generateSeriesDates([segment]);
                              const covered = nights.filter(date => Number(date.slice(0, 4)) === quoteAgreement.year).length;
                              const text = !nights.length ? 'Fechas pendientes' :
                                formatDate(start) + ' – ' + formatDate(end) + ' · ' + (covered === nights.length ? 'En vigencia' :
                                  covered ? covered + ' noches en vigencia' : 'Fuera de vigencia');
                              return <li key={segment.contractKey || i} className="rounded-lg bg-white px-2 py-1">{segment.travelerGroupId || 'Estancia ' + (i + 1)} · {text}</li>;
                            })}
                          </ul>}
                        {quoteAgreement.contractOptions?.twin && <p className="text-xs">Doble estándar con dos camas individuales.</p>}
                        {quoteAgreement.contractOptions?.buffet && <p className="text-xs">Desayuno buffet en las tarifas AD.</p>}
                        {window.NexusIncentives.stayClauses(quoteAgreement).map(c =>
                          <p key={c.title} className="mt-1 text-xs"><strong>{c.title}:</strong> {c.body}</p>)}
                        {linkedAgreement && <p className="mt-2 text-xs"><strong>Plazos antes de la entrada:</strong> release de habitaciones {linkedAgreement.releaseDays ?? 60} días · rooming list definitiva {linkedAgreement.roomingDays ?? 7} días.</p>}
                        {window.NexusIncentives && (window.NexusIncentives.paymentText(quoteAgreement) || window.NexusIncentives.cancellationText(quoteAgreement) || window.NexusIncentives.gratuityText(quoteAgreement)) && (
                          <div className="mt-2 grid gap-1 text-xs">
                            {window.NexusIncentives.paymentText(quoteAgreement) && <p><strong>Forma de pago:</strong> {window.NexusIncentives.paymentText(quoteAgreement)}</p>}
                            {window.NexusIncentives.cancellationText(quoteAgreement) && <p className="whitespace-pre-line"><strong>Cancelación:</strong><br /> {window.NexusIncentives.cancellationText(quoteAgreement)}</p>}
                            {window.NexusIncentives.gratuityText(quoteAgreement) && <p><strong>Gratuidades:</strong> {window.NexusIncentives.gratuityText(quoteAgreement)}</p>}
                            <p className="text-slate-500">Se incluyen en las cláusulas del presupuesto al guardar. {linkedAgreement ? "Se aplican automáticamente los plazos del acuerdo a las nuevas estancias." : "Puedes aplicar los plazos con el botón «Forma de pago del acuerdo»."}</p>
                          </div>
                        )}
                        {quoteAgreement.status === 'draft' ? <p className="mt-2 text-xs text-amber-800">El acuerdo debe aprobarse antes de aplicar sus tarifas.</p> :
                          agreementNights.length > 0 && <button type="button" onClick={applyIncentiveRates}
                            className="mt-2 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white">Aplicar tarifas del acuerdo</button>}
                        {agreementApplied && <p role="status" className="mt-2 text-xs">{agreementApplied}</p>}
                      </> : <p className="text-xs">{incentiveLookup.error
                        ? 'No se pudo consultar el fichero de acuerdos.' : 'Hay varios acuerdos para esta agencia. Abre la serie desde el acuerdo correspondiente.'}</p>}
                    </section>
                  )}

                  {/* Bloque 3: Tarifas Detalladas (si hay fechas) */}
                  {stayDates.length > 0 && (
                    <div id="sec-tarifas" className="nx-card space-y-5 animate-slide-up">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="nx-card-icon bg-indigo-50 text-indigo-500">
                            <i className="fas fa-calendar-day text-[10px]"></i>
                          </div>
                          <div>
                            <h3 className="nx-card-title">3. Tarifas por Noche</h3>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            type="button"
                            onClick={handleLoadOfficialTariffs}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest transition-all focus:scale-95"
                            title="Cargar las tarifas oficiales de grupos para este hotel y año en todas las fechas"
                          >
                            <i className="fas fa-tags text-emerald-600"></i> Cargar Tarifas de Grupos
                          </button>
                          <button 
                            type="button"
                            onClick={handleCopyFirstDay}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg border border-indigo-100 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest transition-all focus:scale-95"
                            title="Copiar precios y cupos del primer día a todos los siguientes"
                          >
                            <i className="fas fa-copy"></i> Copiar 1º Día a Todos
                          </button>
                        </div>
                      </div>

                      {/* Panel de Inteligencia CapaSuite vs Tarifas de Grupos */}
                      {(() => {
                        const hotel = formData.Hotel_Asignado || 'Sercotel Guadiana';
                        const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15;
                        const board = formData['Régimen'] || 'AD (Alojamiento y Desayuno)';
                        const staySummary = getCapaSuiteStayTariffSummary(hotel, stayDates, board, discount, formData.dailyConfig || {}, formData.customDailyPvp || {});
                        if (!staySummary) return null;
                        const completePvp = staySummary.comparisons.every(c => c.hotelDayPrice > 0);

                        return (
                          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 text-white shadow-sm border border-indigo-500/20 space-y-3">
                            <div role="status" className="text-xs text-indigo-200">
                              {window.CapaSuiteCalendarSync?.state.status || 'Conexión de PVP no disponible'}
                              {window.CapaSuiteCalendarSync?.state.updatedAt && <span className="ml-2">Última recepción: {new Date(window.CapaSuiteCalendarSync.state.updatedAt).toLocaleString('es-ES')}</span>}
                              {!window.CapaSuiteCalendarSync?.state.authenticated && <button type="button" className="ml-2 underline" onClick={() => document.getElementById('capasuite-login').showModal()}>Iniciar sesión en CapaSuite</button>}
                            </div>
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                                  <i className="fas fa-bolt text-amber-400 text-xs"></i>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-300">Inteligencia de Precios CapaSuite</span>
                                    <span className="text-[8px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                                      {staySummary.nightsCount} {staySummary.nightsCount === 1 ? 'noche' : 'noches'}
                                    </span>
                                  </div>
                                  <h4 className="text-xs font-black text-white tracking-tight">
                                    Tarifa de Grupos vs Tarifa Recomendada CapaSuite
                                  </h4>
                                  <p className="text-[9px] text-indigo-200 mt-1">{hotel} · Catálogo {Array.from(new Set(stayDates.map(date => toInputDate(date).slice(0, 4)))).join(' / ')}</p>
                                </div>
                              </div>

                              {/* Selector y Controles de Descuento CapaSuite */}
                              <div className="flex flex-wrap items-center gap-2">
                                <div className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-xl border border-white/10">
                                  <span className="text-[8px] font-black uppercase tracking-wider text-slate-300 mr-1">Descuento CapaSuite:</span>
                                  {[10, 15, 20, 25].map(pct => (
                                    <button
                                      key={pct}
                                      type="button"
                                      onClick={() => {
                                        setFormData(prev => ({ ...prev, capaSuiteDiscountPercent: pct }));
                                      }}
                                      className={`px-1.5 py-0.5 rounded text-[9px] font-black transition-all ${
                                        discount === pct
                                          ? 'bg-emerald-500 text-white shadow-sm'
                                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                                      }`}
                                    >
                                      -{pct}%
                                    </button>
                                  ))}
                                  <div className="relative w-12 ml-1">
                                    <input
                                      type="number"
                                      min="0"
                                      max="80"
                                      value={discount}
                                      onChange={e => setFormData(prev => ({ ...prev, capaSuiteDiscountPercent: Math.max(0, Math.min(80, Number(e.target.value) || 0)) }))}
                                      className="w-full bg-white/10 border border-white/20 rounded px-1 py-0.5 text-center text-[9px] font-black text-white outline-none focus:border-emerald-400 [&::-webkit-inner-spin-button]:appearance-none"
                                      title="Porcentaje de descuento sobre la tarifa de habitación del hotel"
                                    />
                                    <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 font-bold">%</span>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleLoadRecommendedTariffs(discount)}
                                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                                  title={`Aplica a todas las noches la tarifa recomendada de CapaSuite (-${discount}% de descuento)`}
                                >
                                  <i className="fas fa-bolt text-yellow-300"></i>
                                  Aplicar Recomendada (-{discount}%)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleApplyAverageStayTariff(discount)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                                  title="Aplica una tarifa plana media uniforme para toda la estancia basada en la recomendación de CapaSuite"
                                >
                                  <i className="fas fa-chart-line text-indigo-200"></i>
                                  Tarifa Media Estancia
                                </button>
                                <button
                                  type="button"
                                  onClick={handleLoadOfficialTariffs}
                                  className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all active:scale-95 flex items-center gap-1"
                                  title="Aplica la tarifa de grupos vigente del catálogo"
                                >
                                  <i className="fas fa-tags text-indigo-300"></i>
                                  Tarifa de Grupos
                                </button>
                                {quoteAgreement?.status === 'active' && agreementNights.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={applyIncentiveRates}
                                    className="bg-emerald-500/90 hover:bg-emerald-500 text-white border border-emerald-300/40 px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all active:scale-95 flex items-center gap-1"
                                    title={'Aplica las tarifas del acuerdo de ' + quoteAgreement.agency + ' ' + quoteAgreement.year}
                                  >
                                    <i className="fas fa-handshake text-emerald-100"></i>
                                    Tarifa del acuerdo
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Tarjetas resumen de precio medio */}
                            <div className={`grid grid-cols-2 ${quoteAgreement?.tariffs?.length ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-2 pt-2 border-t border-white/10 text-[10px]`}>
                              <div className="bg-white/5 rounded-xl p-2 border border-white/5">
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">PVP de venta por fecha (HA)</div>
                                <div className="mt-0.5 max-h-32 overflow-y-auto space-y-1">{stayDates.map(date => {
                                  const manual = formData.customDailyPvp?.[date];
                                  const pvp = manual > 0 ? { price: manual, source: 'PVP manual' } : getCapaSuiteHotelDayPrice(hotel, date);
                                  return <div key={date} className="flex justify-between gap-2"><span>{formatDate(date)}</span><strong>{pvp.price > 0 ? `${pvp.price.toFixed(2)} €${manual > 0 ? ' (manual)' : ''}` : (pvp.source || 'Sin PVP disponible')}</strong></div>;
                                })}</div>
                                <div className="text-[7px] text-slate-400 truncate">Habitación doble · solo alojamiento</div>
                              </div>
                              <div className="bg-white/5 rounded-xl p-2 border border-white/5">
                                <div className="text-[8px] font-bold text-emerald-400 uppercase tracking-wider">Tarifa de Grupos</div>
                                <div className="text-sm font-black text-emerald-300 mt-0.5">{staySummary.avgOfficialRate.toFixed(2)} €</div>
                                <div className="text-[7px] text-slate-400 truncate">Doble · {Array.from(new Set(staySummary.comparisons.map(c => c.boardCode))).join(' / ')} · media por noche</div>
                              </div>
                              <div className="bg-white/5 rounded-xl p-2 border border-white/5">
                                <div className="text-[8px] font-bold text-amber-400 uppercase tracking-wider">Descuento CapaSuite</div>
                                <div className="text-sm font-black text-amber-300 mt-0.5">-{discount}%</div>
                                <div className="text-[7px] text-slate-400 truncate">{completePvp ? `Ahorro -${(staySummary.avgHotelPrice * (discount / 100)).toFixed(2)} €/hab` : 'Falta PVP en alguna fecha'}</div>
                              </div>
                              <div className="bg-indigo-500/20 rounded-xl p-2 border border-indigo-400/30">
                                <div className="text-[8px] font-bold text-indigo-300 uppercase tracking-wider">Tarifa Recomendada</div>
                                <div className="text-sm font-black text-indigo-200 mt-0.5">{completePvp ? `${staySummary.avgRecommendedRate.toFixed(2)} €` : 'PVP pendiente'}</div>
                                <div className="text-[7px] text-indigo-300/80 truncate">Doble · media con régimen de cada noche</div>
                              </div>
                              {quoteAgreement?.tariffs?.length > 0 && window.NexusIncentives && (
                                <div className="bg-emerald-500/15 rounded-xl p-2 border border-emerald-400/30" title={'Acuerdo ' + quoteAgreement.agency + ' ' + quoteAgreement.year}>
                                  <div className="text-[8px] font-bold text-emerald-300 uppercase tracking-wider">Tarifa del acuerdo</div>
                                  <div className="mt-0.5 max-h-32 overflow-y-auto space-y-0.5">
                                    {quoteAgreement.tariffs.map(window.NexusIncentives.tariffDetails).filter(t => t.roomType).map(t => (
                                      <div key={t.code || (t.roomType + t.guests + t.board)} className="flex justify-between gap-2">
                                        <span className="truncate">{t.roomType === 'estandar' ? (t.guests === 1 ? 'Doble uso ind.' : 'Doble') : window.NexusIncentives.roomTypes[t.roomType] + ' ' + t.guests + 'p'} · {t.board}</span>
                                        <strong className="text-emerald-200">{(t.priceCents / 100).toFixed(2)} €</strong>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="text-[7px] text-emerald-300/80 truncate">{quoteAgreement.agency} · {quoteAgreement.year}{quoteAgreement.status !== 'active' ? ' · pendiente de aprobar' : ''}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {(() => {
                        const hotel = formData.Hotel_Asignado || 'Sercotel Guadiana';
                        const stale = stayDates.filter(d => formData.customDailyPvp?.[d] > 0 && (() => {
                          const live = getCapaSuiteHotelDayPrice(hotel, d).price;
                          return live > 0 && Number(live) !== Number(formData.customDailyPvp[d]);
                        })());
                        const when = formData.pvpRefreshedAt ? new Date(formData.pvpRefreshedAt) : null;
                        return (
                          <div role={stale.length ? 'alert' : 'status'} className={`mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${stale.length ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white text-slate-600'}`}>
                            <span>
                              {stale.length
                                ? <><strong>{stale.length} {stale.length === 1 ? 'noche tiene' : 'noches tienen'} un PVP distinto del actual de CapaSuite.</strong> Los precios del presupuesto se mantienen fijos hasta que los actualices.</>
                                : <>Los precios del presupuesto se mantienen fijos. Si lo modificas antes de reenviarlo, actualiza el PVP con el precio actual de CapaSuite.</>}
                              {when && !isNaN(when) && <span className="block text-[10px] text-slate-400 mt-0.5">Última actualización de PVP: {when.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</span>}
                            </span>
                            <button type="button" onClick={refreshBudgetPvp}
                              className={`rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white ${stale.length ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                              <i className="fas fa-rotate mr-1"></i>Actualizar PVP de CapaSuite
                            </button>
                          </div>
                        );
                      })()}
                      <div className="space-y-3">
                        {stayDates.map(date => {
                          const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15;
                          const currentBoard = formData.dailyConfig?.[date]?.board || formData['Régimen'] || 'AD (Alojamiento y Desayuno)';
                          const manualPrice = formData.customDailyPvp?.[date];
                          const dayComp = getCapaSuiteTariffComparison(formData.Hotel_Asignado, date, currentBoard, discount, manualPrice);
                          const adjacentPvp = (() => {
                            const idx = stayDates.indexOf(date);
                            for (let i = idx - 1; i >= 0; i--) {
                              const prevD = stayDates[i];
                              const p = formData.customDailyPvp?.[prevD] || getCapaSuiteHotelDayPrice(formData.Hotel_Asignado, prevD).price;
                              if (p > 0) return p;
                            }
                            for (let i = idx + 1; i < stayDates.length; i++) {
                              const nextD = stayDates[i];
                              const p = formData.customDailyPvp?.[nextD] || getCapaSuiteHotelDayPrice(formData.Hotel_Asignado, nextD).price;
                              if (p > 0) return p;
                            }
                            return null;
                          })();

                          const selectedTypes = formData.isMultiSegment
                            ? Array.from(new Set(
                                (formData.segments || []).flatMap(s => {
                                  const allocations = Array.isArray(s.roomAllocations) && s.roomAllocations.length > 0
                                    ? s.roomAllocations
                                    : [{ roomType: s.roomType || "DOBLE DE USO INDIVIDUAL" }];
                                  return allocations.map(a => (a.roomType || 'DOBLE DE USO INDIVIDUAL').toUpperCase());
                                })
                              ))
                            : currentRooms.filter(type => (formData.roomCounts || {})[type] > 0);
                          return (
                            <div key={date} className={`group rounded-xl p-3 border transition-all grid grid-cols-1 md:grid-cols-[140px_170px_minmax(0,1fr)_230px] gap-4 items-center ${formData.dailyConfig?.[date]?.unavailable ? 'bg-rose-50 border-rose-300' : 'bg-slate-50/50 border-slate-100 hover:border-indigo-200'}`}>
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="bg-slate-800 text-white px-2 py-1 rounded text-[8px] font-black w-fit uppercase tracking-widest">{formatDate(date)}</span>
                                  {(() => {
                                    const off = !!formData.dailyConfig?.[date]?.unavailable;
                                    const ranges = formData.isMultiSegment
                                      ? (Array.isArray(formData.segments) ? formData.segments : [])
                                      : (Array.isArray(formData.DateRanges_JSON) ? formData.DateRanges_JSON : []);
                                    const range = ranges.length > 1
                                      ? ranges.find(r => r && r.in && r.out && generateDates(r.in, r.out).includes(date))
                                      : null;
                                    const nights = range ? generateDates(range.in, range.out) : [date];
                                    const scope = range && nights.length > 1 ? `toda la estancia ${formatDate(range.in)} – ${formatDate(range.out)}` : 'esta noche';
                                    return (
                                      <button type="button"
                                        onClick={() => toggleNightsUnavailable(nights, !off)}
                                        title={off ? `Quitar "Sin disponibilidad" de ${scope}` : `Marcar ${scope} sin disponibilidad`}
                                        aria-pressed={off}
                                        className={`rounded px-1.5 py-1 text-[7.5px] font-black uppercase tracking-wider border transition-all ${off ? 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700' : 'bg-white border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200'}`}>
                                        <i className="fas fa-ban mr-0.5"></i>{off ? 'Sin disp.' : 'Disp.'}
                                      </button>
                                    );
                                  })()}
                                </div>
                                <span className="text-[7px] text-slate-400 font-bold" title={`PVP de habitación doble, solo alojamiento, sin manutención: ${dayComp.hotelDayPrice} €`}>
                                  <span className="text-slate-500">{formData.Hotel_Asignado?.toLowerCase().includes('cumbria') ? 'Cumbria' : 'Guadiana'} · {date.slice(0, 4)}</span><br />
                                  PVP hab. (HA):{' '}
                                  {dayComp.hotelDayPrice > 0 ? (
                                    <span className="inline-flex items-center gap-1">
                                      <span className="text-slate-600 font-black">{dayComp.hotelDayPrice} €</span>
                                      {formData.customDailyPvp?.[date] > 0 && (
                                        <span className="bg-amber-100 text-amber-800 text-[6.5px] font-black px-1 py-0.2 rounded" title="PVP manual">Manual</span>
                                      )}
                                      {(() => {
                                        if (!(formData.customDailyPvp?.[date] > 0)) return null;
                                        const live = getCapaSuiteHotelDayPrice(formData.Hotel_Asignado || 'Sercotel Guadiana', date).price;
                                        if (!(live > 0) || Number(live) === Number(formData.customDailyPvp[date])) return null;
                                        return (
                                          <button type="button" onClick={() => resetManualPvpToCapaSuite([date])}
                                            className="bg-rose-50 border border-rose-200 text-rose-700 text-[6.5px] font-black px-1 py-0.2 rounded hover:bg-rose-100"
                                            title={`CapaSuite tiene ${live} € para este día. Quitar el PVP manual y usar el de CapaSuite`}>
                                            CapaSuite: {live} € · usar
                                          </button>
                                        );
                                      })()}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const input = prompt(`Editar PVP hab. (HA) para el ${formatDate(date)} (dejar vacío para restaurar automático):`, dayComp.hotelDayPrice);
                                          if (input !== null) {
                                            const trimmed = input.trim();
                                            const val = parseFloat(trimmed.replace(',', '.'));
                                            setFormData(prev => {
                                              const updated = { ...(prev.customDailyPvp || {}) };
                                              if (val > 0) updated[date] = val;
                                              else delete updated[date];
                                              return { ...prev, customDailyPvp: updated };
                                            });
                                          }
                                        }}
                                        className="text-slate-400 hover:text-indigo-600 text-[8px] p-0.5 cursor-pointer"
                                        title="Editar tarifa PVP manualmente"
                                      >
                                        <i className="fas fa-pen text-[7px]"></i>
                                      </button>
                                    </span>
                                  ) : (
                                    <span className="inline-flex flex-wrap items-center gap-1 mt-0.5">
                                      <span className="text-rose-600 font-black text-[7.5px] bg-rose-50 px-1 py-0.5 rounded border border-rose-100">
                                        {dayComp.hotelPriceInfo?.source === 'Hotel completo' ? 'Hotel completo' : 'Sin PVP disponible'}
                                      </span>
                                      {adjacentPvp > 0 && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setFormData(prev => ({
                                              ...prev,
                                              customDailyPvp: { ...(prev.customDailyPvp || {}), [date]: adjacentPvp }
                                            }));
                                          }}
                                          className="text-[7.5px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-black px-1.5 py-0.5 rounded border border-indigo-200 transition active:scale-95 flex items-center gap-0.5 cursor-pointer"
                                          title={`Usar el PVP de la noche contigua (${adjacentPvp} €)`}
                                        >
                                          <i className="fas fa-copy text-[6.5px]"></i> Usar {adjacentPvp} €
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const input = prompt(`Introducir PVP hab. (HA) manual para el ${formatDate(date)}:`, adjacentPvp || '');
                                          if (input !== null) {
                                            const val = parseFloat(input.trim().replace(',', '.'));
                                            if (val > 0) {
                                              setFormData(prev => ({
                                                ...prev,
                                                customDailyPvp: { ...(prev.customDailyPvp || {}), [date]: val }
                                              }));
                                            }
                                          }
                                        }}
                                        className="text-[7.5px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-1 py-0.5 rounded border border-slate-200 transition cursor-pointer"
                                        title="Introducir PVP manual"
                                      >
                                        <i className="fas fa-plus text-[6.5px] mr-0.5"></i> Manual
                                      </button>
                                    </span>
                                  )}
                                  {dayComp.hotelDayPrice > 0 && !['HA', 'SA'].includes(String(dayComp.boardCode || currentBoard.split(' ')[0]).toUpperCase()) && (
                                    <>
                                      <br />
                                      <span title="PVP de la habitación doble con el suplemento de pensión del régimen elegido (2 personas)">
                                        PVP hab. ({String(dayComp.boardCode || currentBoard.split(' ')[0]).toUpperCase()}):{' '}
                                        <span className="text-indigo-700 font-black">
                                          {dayComp.hotelBoardPrice > 0 ? dayComp.hotelBoardPrice : '—'} €
                                        </span>
                                      </span>
                                    </>
                                  )}
                                </span>
                                {(() => {
                                  const info = window.CapaSuitePricingService?.getDayEvents?.(date);
                                  if (!info?.known) return <span className="text-[9px] text-slate-400">Eventos: sin datos sincronizados</span>;
                                  if (!info.events.length) return <span className="text-[9px] text-slate-500">Sin eventos registrados</span>;
                                  return <div className="flex flex-col gap-1">{info.events.map((event, index) => (
                                    <div key={`${event.start}-${index}`} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] text-amber-900" title={`${event.start} — ${event.end || event.start}`}>
                                      <strong>{event.desc || 'Evento'}</strong>
                                      {event.prio && <span className="block text-[9px]">Prioridad: {event.prio}</span>}
                                    </div>
                                  ))}</div>;
                                })()}

                              </div>
                              <div className="min-w-0">
                                {(() => {
                                  const availability = window.CapaSuitePricingService?.getDayAvailability?.(formData.Hotel_Asignado, date);
                                  if (availability?.available == null || !availability.capacity) {
                                    return <span className="text-[9px] font-bold text-slate-400">Ocupación: sin datos</span>;
                                  }
                                  const counts = formData.isMultiSegment
                                    ? buildDailyCountsFromSegments(formData.segments || [])[date] || {}
                                    : { ...(formData.roomCounts || {}), ...(formData.dailyConfig?.[date]?.counts || {}) };
                                  const requested = Object.values(counts).reduce((sum, count) => sum + Math.max(0, Number(count) || 0), 0);
                                  const occupied = (availability.occupied || 0) + (availability.blocked || 0);
                                  const percent = occupied / availability.capacity * 100;
                                  const projected = (occupied + requested) / availability.capacity * 100;
                                  return (
                                    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-[11px] leading-relaxed" title={`${availability.source}. Ocupación y cupos bloqueados incluidos. Proyección si este grupo es adicional a la ocupación registrada.`}>
                                      <div className="font-black text-slate-700">Ocupación: {percent.toLocaleString('es-ES', { maximumFractionDigits: 1 })}%</div>
                                      <div className="text-slate-500">{availability.available} hab. libres</div>
                                      <div className={`font-bold ${projected > 100 ? 'text-rose-600' : 'text-indigo-600'}`}>Con grupo: {projected.toLocaleString('es-ES', { maximumFractionDigits: 1 })}%</div>
                                    </div>
                                  );
                                })()}

                              </div>

                              <div className="min-w-0 flex flex-wrap gap-4 items-center justify-center md:justify-start">
                                {selectedTypes.map(type => {
                                  const dailyCounts = formData.dailyConfig?.[date]?.counts || {};
                                  const countVal = formData.isMultiSegment
                                    ? (() => {
                                        const segmentCountsByDate = buildDailyCountsFromSegments(formData.segments);
                                        return segmentCountsByDate[date]?.[type.toUpperCase()] || 0;
                                      })()
                                    : (dailyCounts[type] !== undefined ? dailyCounts[type] : (formData.roomCounts || {})[type] || '');

                                  const offPrice = dayComp.officialPricesByRoom[type];
                                  const recPrice = dayComp.recommendedPricesByRoom[type];

                                  return (
                                    <div key={type} className="flex flex-col gap-0.5 min-w-[125px]">
                                      <label className="text-[7px] font-black text-slate-500 uppercase truncate px-1" title={type}>{type}</label>
                                      <div className="relative group flex gap-1 items-center">
                                        <input
                                          type="number"
                                          value={countVal}
                                          disabled={formData.isMultiSegment}
                                          onChange={e => handleDailyConfigChange(date, 'counts', e.target.value, type)}
                                          className="w-10 px-1 py-1.5 bg-white border border-slate-200 rounded-md text-[10px] font-black text-center outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all [&::-webkit-inner-spin-button]:appearance-none disabled:bg-slate-100 disabled:text-slate-500"
                                          placeholder="Cant."
                                          title={formData.isMultiSegment ? "Calculado automáticamente desde segmentos" : "Cantidad de habitaciones"}
                                        />
                                        <span className="text-[10px] text-slate-400 font-bold mx-0.5">x</span>
                                        <div className="relative group flex w-[68px]">
                                          <input
                                            type="number"
                                            value={(formData.dailyConfig?.[date]?.prices || {})[type] || ''}
                                            onChange={e => handleDailyConfigChange(date, 'prices', e.target.value, type)}
                                            className="w-full pl-2 pr-4 py-1.5 bg-white border border-slate-200 rounded-md text-[10px] font-black text-center outline-none focus:ring-1 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all [&::-webkit-inner-spin-button]:appearance-none"
                                            placeholder="0"
                                            title="Precio"
                                          />
                                          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] text-slate-400 font-black">€</span>
                                        </div>
                                        <div className="relative group flex w-12 ml-0.5 items-center border border-emerald-100 rounded-md bg-emerald-50 px-1 py-1" title="Gratuidades (Habitaciones Gratis)">
                                          <span className="text-[7px] font-black leading-none text-emerald-500 mr-0.5 uppercase tracking-tighter">Grat.</span>
                                          <input
                                            type="number"
                                            min="0"
                                            value={(formData.dailyConfig?.[date]?.gratuities || {})[type] || ''}
                                            onChange={e => handleDailyConfigChange(date, 'gratuities', e.target.value, type)}
                                            className="w-full bg-transparent text-[10px] font-black text-center outline-none text-emerald-700 [&::-webkit-inner-spin-button]:appearance-none placeholder:text-emerald-300"
                                            placeholder="0"
                                          />
                                        </div>
                                      </div>

                                      {/* Comparativa directa y botones de aplicación rápida 1-clic con indicador activo */}
                                      {(() => {
                                        const currentPrice = (formData.dailyConfig?.[date]?.prices || {})[type];
                                        const isOffActive = offPrice !== null && offPrice !== undefined && Number(currentPrice) === Number(offPrice);
                                        const isRecActive = recPrice !== null && recPrice !== undefined && Number(currentPrice) === Number(recPrice);
                                        return (
                                          <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold">
                                            <button
                                              type="button"
                                              onClick={() => offPrice !== null && offPrice !== undefined && handleDailyConfigChange(date, 'prices', offPrice, type)}
                                              className={`px-1.5 py-0.5 rounded transition flex items-center gap-0.5 border ${
                                                isOffActive 
                                                  ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs font-black ring-1 ring-emerald-400/50" 
                                                  : "bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-700 border-slate-200/80"
                                              }`}
                                              title={`Tarifa de Grupos: ${offPrice !== undefined && offPrice !== null ? offPrice + ' €' : '-'} (Clic para aplicar)`}
                                            >
                                              {isOffActive && <i className="fas fa-check text-[7px] mr-0.5"></i>}
                                              <span className={`text-[7px] uppercase ${isOffActive ? "text-emerald-100" : "text-slate-400"}`}>Grupo:</span>
                                              <span className="font-black">{offPrice !== undefined && offPrice !== null ? offPrice + '€' : '-'}</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => recPrice !== null && recPrice !== undefined && handleDailyConfigChange(date, 'prices', recPrice, type)}
                                              className={`px-1.5 py-0.5 rounded transition flex items-center gap-0.5 border ${
                                                isRecActive 
                                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs font-black ring-1 ring-indigo-400/50" 
                                                  : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 border-indigo-200"
                                              }`}
                                              title={`Tarifa Recomendada CapaSuite: PVP Hotel ${dayComp.hotelDayPrice} € con -${discount}% dto. = ${recPrice} € (Clic para aplicar)`}
                                            >
                                              <i className={`fas fa-bolt text-[7px] ${isRecActive ? "text-amber-300" : "text-amber-500"}`}></i>
                                              {isRecActive && <i className="fas fa-check text-[7px] mr-0.5"></i>}
                                              <span className={`text-[7px] uppercase ${isRecActive ? "text-indigo-100" : "text-indigo-500"}`}>Rec:</span>
                                              <span className="font-black">{recPrice !== undefined && recPrice !== null ? recPrice + '€' : '-'}</span>
                                            </button>
                                          </div>
                                        );
                                      })()}
                                    </div>
                                  )
                                })}
                              </div>

                              <div className="min-w-0 grid grid-cols-2 gap-x-2 gap-y-1 items-start">
                                <label className="text-[8px] font-black text-indigo-500 uppercase px-0.5">Tarifa del día</label>
                                <label className="text-[8px] font-black text-indigo-500 uppercase px-0.5">Régimen</label>
                                <select
                                  aria-label={`Tarifa para toda la fila del ${formatDate(date)}`}
                                  title="Aplica a toda la fila y mantiene esta elección al cambiar de régimen"
                                  value={formData.dailyConfig?.[date]?.tariffMode || (selectedTypes.length > 0 && selectedTypes.every(t => {
                                    const price = formData.dailyConfig?.[date]?.prices?.[t];
                                    const recommended = dayComp.recommendedPricesByRoom?.[t];
                                    return price !== undefined && price !== '' && recommended != null && Number(price) === Number(recommended);
                                  }) ? 'recommended' : 'official')}
                                  onChange={e => handleDailyConfigChange(date, 'tariffMode', e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-md px-1 py-1 text-[9px] font-bold text-slate-700"
                                >
                                  {formData.dailyConfig?.[date]?.tariffMode === 'average' && <option value="average">Tarifa media</option>}
                                  {(formData.dailyConfig?.[date]?.tariffMode === 'agreement' || (quoteAgreement?.status === 'active' && Number(String(date).slice(0, 4)) === quoteAgreement.year)) && <option value="agreement">Tarifa del acuerdo</option>}
                                  <option value="official">Tarifa de grupos</option>
                                  <option value="recommended">Recomendada</option>
                                </select>
                                <select
                                  value={(() => {
                                    const b = formData.dailyConfig?.[date]?.board;
                                    if (!b) return 'HD (Alojamiento y Desayuno)';
                                    if (b.startsWith('SA') || b.startsWith('HA')) return 'HA (Solo Alojamiento)';
                                    if (b.startsWith('AD') || b.startsWith('HD')) return 'HD (Alojamiento y Desayuno)';
                                    if (b.startsWith('MP')) return 'MP (Media Pensión)';
                                    if (b.startsWith('PC')) return 'PC (Pensión Completa)';
                                    return b;
                                  })()}
                                  onChange={e => handleDailyConfigChange(date, 'board', e.target.value)}
                                  className="w-full bg-indigo-50/30 border border-indigo-100 text-indigo-700 rounded-md px-2 py-1 text-[9px] font-black uppercase tracking-widest outline-none focus:ring-1 focus:ring-indigo-500/10 transition-all cursor-pointer"
                                >
                                  {BOARD_TYPES.map(board => <option key={board} value={board}>{board.split(' ')[0]}</option>)}
                                </select>
                                <div className="col-span-2">{(() => {
                                  let allOff = selectedTypes.length > 0;
                                  let allRec = selectedTypes.length > 0;
                                  selectedTypes.forEach(t => {
                                    const p = (formData.dailyConfig?.[date]?.prices || {})[t];
                                    const offP = dayComp.officialPricesByRoom[t];
                                    const recP = dayComp.recommendedPricesByRoom[t];
                                    if (p === undefined || p === '' || Number(p) !== Number(offP)) allOff = false;
                                    if (p === undefined || p === '' || Number(p) !== Number(recP)) allRec = false;
                                  });
                                  if (formData.dailyConfig?.[date]?.tariffMode === 'agreement') {
                                    return <span className="text-[9px] font-bold text-emerald-700">Precios del acuerdo</span>;
                                  }
                                  if (allOff) {
                                    return <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-1 py-0.2 rounded text-[7px] font-black uppercase tracking-tight">[OK] Grupos</span>;
                                  } else if (allRec) {
                                    return <span className="bg-indigo-100 text-indigo-800 border border-indigo-300 px-1 py-0.2 rounded text-[7px] font-black uppercase tracking-tight inline-flex items-center gap-0.5"><i className="fas fa-bolt text-amber-500 text-[6px]"></i> Rec. CapaSuite</span>;
                                  } else {
                                    return <span className="bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.2 rounded text-[7px] font-black uppercase tracking-tight">Tarifa Mixta</span>;
                                  }
                                })()}</div>
                                {(() => {
                                  if (!quoteAgreement || quoteAgreement.status !== 'active' || !window.NexusIncentives || Number(String(date).slice(0, 4)) !== quoteAgreement.year) return null;
                                  const board = formData.dailyConfig?.[date]?.board || formData['Régimen'] || 'HD';
                                  const regime = String(board).split(' ')[0].replace(/^AD$/, 'HD').replace(/^SA$/, 'HA');
                                  const boardInAgreement = (quoteAgreement.tariffs || []).map(window.NexusIncentives.tariffDetails).some(t => t.board === regime);
                                  const missing = selectedTypes.filter(t => !window.NexusIncentives.quoteTariff(quoteAgreement, date, t, board, PAX_PER_ROOM[t] || 2));
                                  if (boardInAgreement && !missing.length) return null;
                                  return <p role="alert" className="col-span-2 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-1 text-[9px] font-bold leading-tight text-amber-800">
                                    <i className="fas fa-exclamation-triangle mr-1"></i>{!boardInAgreement ? 'Régimen ' + String(board).split(' ')[0] + ' fuera del acuerdo' : 'Sin tarifa de acuerdo: ' + missing.join(', ')}
                                  </p>;
                                })()}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* Bloque 2: Tarifas por Régimen y Habitación (Modo Grid) */
                <div 
                  id="sec-tarifas"
                  className="nx-card space-y-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  tabIndex="0"
                  onPaste={(e) => {
                    const text = e.clipboardData.getData('text/plain');
                    if (text && /[\t\n|]/.test(text)) {
                      e.preventDefault();
                      handlePasteTarifas(text);
                    }
                  }}
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h4 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
                        <i className="fas fa-th text-indigo-500"></i>
                        Matriz de Precios por Régimen
                      </h4>
                      <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                        Define los precios por tipología y régimen aplicables a todo el presupuesto. Referencia diaria: {formData.Entrada ? formatDate(toInputDate(formData.Entrada)) : 'selecciona una fecha de entrada'}. PVP base de habitación doble en solo alojamiento; las demás tipologías y regímenes se calculan a partir de esta referencia.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPastePreview({ isOpen: true, parsedData: {}, unrecognizedBoards: [], unrecognizedRooms: [] })}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-black tracking-tight transition-all flex items-center gap-1.5"
                      >
                        <i className="fas fa-paste text-[10px]"></i>
                        Pegar desde Excel
                      </button>
                      <button
                        onClick={handleLoadOfficialTariffs}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-black tracking-tight transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                        title="Rellena la tabla con las tarifas oficiales vigentes para este hotel"
                      >
                        <i className="fas fa-magic text-[10px]"></i>
                        Tarifas de Grupos
                      </button>
                      {/* Selector de Descuento y Botón Tarifa Sugerida */}
                      <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 rounded-xl px-2.5 py-1">
                        <span className="text-[10px] font-black text-indigo-700 uppercase tracking-tight">Desc:</span>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          step="1"
                          value={formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 10}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(50, Number(e.target.value) || 0));
                            setFormData({ ...formData, capaSuiteDiscountPercent: val });
                          }}
                          className="w-12 bg-white border border-indigo-200 rounded-lg text-center text-xs font-black text-indigo-900 py-0.5 outline-none focus:ring-2 focus:ring-indigo-400"
                          title="Porcentaje de descuento comercial sugerido sobre la habitación"
                        />
                        <span className="text-xs font-black text-indigo-700">%</span>
                        <button
                          type="button"
                          onClick={() => handleLoadRecommendedTariffs(formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 10)}
                          className="ml-1 bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1 shadow-xs active:scale-95 transition-all"
                          title="Aplica las tarifas sugeridas de CapaSuite con este descuento a toda la matriz"
                        >
                          <i className="fas fa-bolt text-amber-300 text-[10px]"></i>
                          Sugeridas 1.er día
                        </button>
                        <button
                          type="button"
                          disabled={stayDates.length === 0}
                          onClick={() => handleApplyAverageStayTariff(formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 10)}
                          className="ml-1 bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-lg text-xs font-black disabled:opacity-50"
                          title="Calcula cada tipología y régimen con todas las noches de la estancia"
                        >Tarifa Media Estancia ({stayDates.length} noches)</button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextVal = !formData.includeBothHotels;
                          const secHotel = getAlternateHotel(formData.Hotel_Asignado || "Sercotel Guadiana");
                          const parsedY = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027;
                          const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;
                          const hasSec = Object.values(formData.secondaryRatesOnlyGrid || {}).some(b =>
                            Object.values(b || {}).some(p => p !== '' && p !== 0 && p !== null && p !== undefined)
                          );
                          setFormData({
                            ...formData,
                            includeBothHotels: nextVal,
                            secondaryRatesOnlyGrid: (nextVal && !hasSec) ? getOfficialTariffsGrid(secHotel, targetY) : (formData.secondaryRatesOnlyGrid || {})
                          });
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 border ${
                          formData.includeBothHotels
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50"
                        }`}
                        title="Incluir también las tarifas del segundo hotel en el mismo presupuesto y PDF"
                      >
                        <i className={`fas ${formData.includeBothHotels ? "fa-check-circle" : "fa-hotel"} text-[11px]`}></i>
                        {formData.includeBothHotels ? "Ambos Hoteles Activos" : `+ Incluir ${getAlternateHotel(formData.Hotel_Asignado || "Sercotel Guadiana")}`}
                      </button>

                      {formData.isMultiSegment && Array.isArray(formData.segments) && formData.segments.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextSplit = !formData.splitRatesBySegment;
                            const nextSegGrids = { ...(formData.segmentRatesOnlyGrids || {}) };
                            if (nextSplit) {
                              const primaryBase = JSON.parse(JSON.stringify(formData.ratesOnlyGrid || {}));
                              const secondaryBase = JSON.parse(JSON.stringify(formData.secondaryRatesOnlyGrid || {}));
                              const secHotel = getAlternateHotel(formData.Hotel_Asignado || "Sercotel Guadiana");
                              (formData.segments || []).forEach((seg, idx) => {
                                const segKey = String(seg.id || idx + 1);
                                if (!nextSegGrids[segKey]) {
                                  const segY = seg.in ? new Date(toInputDate(seg.in)).getFullYear() : 2027;
                                  const yValid = (!isNaN(segY) && segY >= 2020 && segY <= 2100) ? segY : 2027;
                                  const hasPrim = Object.values(primaryBase).some(b => Object.values(b || {}).some(p => p !== '' && p !== 0 && p !== null));
                                  const hasSec = Object.values(secondaryBase).some(b => Object.values(b || {}).some(p => p !== '' && p !== 0 && p !== null));
                                  nextSegGrids[segKey] = {
                                    primary: hasPrim ? JSON.parse(JSON.stringify(primaryBase)) : getOfficialTariffsGrid(formData.Hotel_Asignado || "Sercotel Guadiana", yValid),
                                    secondary: hasSec ? JSON.parse(JSON.stringify(secondaryBase)) : getOfficialTariffsGrid(secHotel, yValid)
                                  };
                                }
                              });
                            }
                            setFormData({
                              ...formData,
                              splitRatesBySegment: nextSplit,
                              segmentRatesOnlyGrids: nextSegGrids
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 border ${
                            formData.splitRatesBySegment
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                              : "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                          }`}
                          title="Permite indicar tarifas distintas para cada fecha/estancia de la serie en el mismo presupuesto"
                        >
                          <i className={`fas ${formData.splitRatesBySegment ? "fa-calendar-check" : "fa-calendar-alt"} text-[11px]`}></i>
                          {formData.splitRatesBySegment ? "Tarifas Diferenciadas por Fecha" : "Diferenciar tarifas por fecha"}
                        </button>
                      )}

                      {((formData.hiddenGridRows || []).length > 0 || (formData.hiddenGridCols || []).length > 0 || (formData.includeBothHotels && getSecondaryHiddenCols(formData).length > 0)) && (
                        <button
                          onClick={() => setFormData({ ...formData, hiddenGridRows: [], hiddenGridCols: [], secondaryHiddenGridCols: [] })}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                        >
                          <i className="fas fa-eye text-[10px]"></i>
                          Mostrar Ocultos ({ (formData.hiddenGridRows || []).length + (formData.hiddenGridCols || []).length + (formData.includeBothHotels ? getSecondaryHiddenCols(formData).length : 0) })
                        </button>
                      )}
                    </div>
                  </div>

                  {formData.splitRatesBySegment && formData.isMultiSegment && Array.isArray(formData.segments) && formData.segments.length > 1 ? (
                    <div className="space-y-6">
                      {(formData.segments || []).map((seg, segIdx) => {
                        const segKey = String(seg.id || segIdx + 1);
                        const segNights = seg.in && seg.out ? generateDates(seg.in, seg.out) : [];
                        const segY = seg.in ? new Date(toInputDate(seg.in)).getFullYear() : 2027;
                        const targetY = (!isNaN(segY) && segY >= 2020 && segY <= 2100) ? segY : 2027;
                        const primaryHotel = formData.Hotel_Asignado || "Sercotel Guadiana";
                        const secHotel = getAlternateHotel(primaryHotel);
                        const segEntry = (formData.segmentRatesOnlyGrids || {})[segKey] || {};
                        const primGrid = segEntry.primary || formData.ratesOnlyGrid || {};
                        const secGrid = segEntry.secondary || formData.secondaryRatesOnlyGrid || {};
                        const visibleBoards = BOARD_TYPES.filter(b => !(formData.hiddenGridRows || []).includes(b.split(' ')[0]));
                        const primRooms = currentRooms.filter(r => !(formData.hiddenGridCols || []).includes(r));
                        const secRooms = (ROOM_TYPES[secHotel] || ROOM_TYPES["Cumbria Spa&Hotel"] || []).filter(r => !getSecondaryHiddenCols(formData).includes(r));

                        const updateSegCell = (slot, boardKey, room, value) => {
                          const allSegs = { ...(formData.segmentRatesOnlyGrids || {}) };
                          const currSeg = { ...(allSegs[segKey] || { primary: { ...(formData.ratesOnlyGrid || {}) }, secondary: { ...(formData.secondaryRatesOnlyGrid || {}) } }) };
                          const currGrid = { ...(currSeg[slot] || {}) };
                          currGrid[boardKey] = { ...(currGrid[boardKey] || {}), [room]: value };
                          currSeg[slot] = currGrid;
                          allSegs[segKey] = currSeg;
                          setFormData({ ...formData, segmentRatesOnlyGrids: allSegs });
                        };

                        const applyCapaSuiteForSegment = () => {
                          if (!segNights.length) return;
                          const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 10;
                          const computeHotelGrid = (hName, hRooms) => {
                            const out = {};
                            visibleBoards.forEach(board => {
                              const bKey = board.split(' ')[0];
                              out[bKey] = {};
                              const comps = segNights.map(d => getCapaSuiteTariffComparison(hName, d, bKey, discount));
                              hRooms.forEach(room => {
                                const vals = comps.map(c => c?.recommendedPricesByRoom?.[room]).filter(v => v != null && !isNaN(Number(v)));
                                if (vals.length > 0) {
                                  out[bKey][room] = roundRate(vals.reduce((s, v) => s + Number(v), 0) / vals.length);
                                }
                              });
                            });
                            return out;
                          };
                          const allSegs = { ...(formData.segmentRatesOnlyGrids || {}) };
                          const currSeg = { ...(allSegs[segKey] || {}) };
                          currSeg.primary = { ...(currSeg.primary || {}), ...computeHotelGrid(primaryHotel, primRooms) };
                          if (formData.includeBothHotels) {
                            currSeg.secondary = { ...(currSeg.secondary || {}), ...computeHotelGrid(secHotel, secRooms) };
                          }
                          allSegs[segKey] = currSeg;
                          setFormData({ ...formData, segmentRatesOnlyGrids: allSegs });
                        };

                        const renderSegHotelEditor = (slot, hName, hRooms, hGrid, accent) => {
                          const offGrid = getOfficialTariffsGrid(hName, targetY);
                          return (
                            <div key={slot} className="space-y-2">
                              {formData.includeBothHotels && (
                                <div className={`px-3 py-1.5 rounded-lg border text-[11px] font-black uppercase tracking-wider ${accent === 'blue' ? 'bg-blue-50/80 border-blue-200/70 text-blue-900' : 'bg-amber-50/80 border-amber-200/70 text-amber-900'}`}>
                                  {hName}
                                </div>
                              )}
                              <div className={`overflow-x-auto rounded-xl border ${accent === 'blue' ? 'border-blue-100' : 'border-slate-100'}`}>
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead>
                                    <tr className={`${accent === 'blue' ? 'bg-blue-50/50 text-blue-900' : 'bg-slate-50 text-slate-500'} font-black text-[10px] uppercase tracking-widest border-b border-slate-100`}>
                                      <th className="p-3 pl-5">Régimen</th>
                                      {hRooms.map(room => (
                                        <th key={room} className="p-3 text-center group relative">
                                          {room}
                                          <button
                                            type="button"
                                            onClick={() => slot === 'secondary'
                                              ? setFormData({ ...formData, secondaryHiddenGridCols: [...getSecondaryHiddenCols(formData), room] })
                                              : setFormData({ ...formData, hiddenGridCols: [...(formData.hiddenGridCols || []), room] })}
                                            className="absolute top-1/2 -translate-y-1/2 right-1 w-5 h-5 bg-rose-50 text-rose-500 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-rose-100"
                                            title="Ocultar columna"
                                          >
                                            <i className="fas fa-times text-[10px]"></i>
                                          </button>
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {visibleBoards.map(board => {
                                      const bKey = board.split(' ')[0];
                                      return (
                                        <tr key={board}>
                                          <td className="p-3 pl-5 font-bold text-slate-700">{board}</td>
                                          {hRooms.map(room => {
                                            const val = hGrid?.[bKey]?.[room] ?? '';
                                            const offBoard = offGrid?.[bKey] || (bKey === "HA" ? offGrid?.["SA"] : (bKey === "HD" ? offGrid?.["AD"] : {})) || {};
                                            const offVal = offBoard[room] !== undefined && offBoard[room] !== null
                                              ? Number(offBoard[room])
                                              : (offBoard[room.toLowerCase()] !== undefined ? Number(offBoard[room.toLowerCase()]) : null);
                                            const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15;
                                            let segComp = null;
                                            if (segNights.length > 0) {
                                              const comps = segNights.map(d => getCapaSuiteTariffComparison(hName, d, bKey, discount));
                                              const validHotelPrices = comps.map(c => c?.hotelDayPrice).filter(p => p != null && Number.isFinite(Number(p)) && Number(p) > 0);
                                              const recPrices = comps.map(c => c?.recommendedPricesByRoom?.[room]).filter(p => p != null && Number.isFinite(Number(p)));
                                              segComp = {
                                                hotelDayPrice: validHotelPrices.length > 0 ? Math.round((validHotelPrices.reduce((s, p) => s + Number(p), 0) / validHotelPrices.length) * 100) / 100 : 0,
                                                recommended: recPrices.length === segNights.length ? roundRate(recPrices.reduce((s, p) => s + Number(p), 0) / recPrices.length) : null,
                                                source: `Media de ${segNights.length} ${segNights.length === 1 ? 'noche' : 'noches'}`
                                              };
                                            }
                                            const formatMoney = v => Number(v).toLocaleString('es-ES', { maximumFractionDigits: 2 });
                                            const minAllowed = offVal !== null ? Math.round(offVal * 0.85 * 100) / 100 : null;
                                            const numP = parseFloat(val);
                                            const isBelowMin = offVal !== null && !isNaN(numP) && numP > 0 && minAllowed !== null && numP < minAllowed;
                                            return (
                                              <td key={room} className="p-3">
                                                <div className="relative max-w-[165px] mx-auto">
                                                  <div className="relative">
                                                    <input
                                                      type="number"
                                                      step="0.01"
                                                      min="0"
                                                      value={val}
                                                      onChange={e => updateSegCell(slot, bKey, room, e.target.value)}
                                                      placeholder="0.00"
                                                      className={`w-full pl-2 pr-6 py-1.5 rounded-lg text-xs font-black text-center outline-none ${
                                                        isBelowMin
                                                          ? "bg-rose-50 border-2 border-rose-400 text-rose-800"
                                                          : "bg-slate-50 border border-slate-200 focus:border-indigo-500 text-slate-800"
                                                      }`}
                                                    />
                                                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">€</span>
                                                  </div>
                                                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] px-0.5 font-bold">
                                                    <span className="text-slate-500">
                                                      T/grupo: {offVal !== null ? `${formatMoney(offVal)}€` : '—'}
                                                    </span>
                                                    <span className="text-indigo-600">
                                                      - PVP hab. medio (HA): {segComp && segComp.hotelDayPrice > 0 ? `${formatMoney(segComp.hotelDayPrice)}€` : '—'}
                                                    </span>
                                                    {isBelowMin && (
                                                      <span className="text-[9px] font-black text-rose-600 bg-rose-100 px-1 py-0.2 rounded flex items-center gap-0.5">
                                                        <i className="fas fa-exclamation-triangle text-[8px]"></i> Mín {minAllowed}€
                                                      </span>
                                                    )}
                                                  </div>
                                                  {segComp && segComp.recommended != null && (
                                                    <div className="mt-0.5 text-[9px] text-slate-400 px-0.5 leading-snug">
                                                      {segComp.source} · Sugerida {bKey}: <span className="font-bold text-slate-600">{formatMoney(segComp.recommended)}€</span> · dto. {discount}% solo sobre habitación, suplementos completos
                                                    </div>
                                                  )}
                                                </div>
                                              </td>
                                            );
                                          })}
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        };

                        return (
                          <div key={segKey} className="rounded-2xl border-2 border-emerald-200/70 bg-white p-4 space-y-4 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                              <div className="flex items-center gap-2.5">
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                                  Estancia {segIdx + 1}
                                </span>
                                <span className="text-sm font-black text-slate-800">
                                  {formatDate(seg.in)} → {formatDate(seg.out)}
                                </span>
                                <span className="text-xs font-bold text-slate-400">
                                  ({segNights.length} {segNights.length === 1 ? 'noche' : 'noches'} · {seg.pax || 0} pax)
                                </span>
                              </div>
                              <button
                                type="button"
                                disabled={!segNights.length}
                                onClick={applyCapaSuiteForSegment}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-xs disabled:opacity-40 transition-all"
                                title="Calcula la tarifa media recomendada de CapaSuite usando exclusivamente las noches de esta fecha"
                              >
                                <i className="fas fa-bolt text-amber-300"></i>
                                Sugerida CapaSuite ({segNights.length} noches)
                              </button>
                            </div>
                            {renderSegHotelEditor('primary', primaryHotel, primRooms, primGrid, 'amber')}
                            {formData.includeBothHotels && renderSegHotelEditor('secondary', secHotel, secRooms, secGrid, 'blue')}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                  {formData.includeBothHotels && (
                    <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-amber-50/70 border border-amber-200/70">
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                        Hotel 1: {formData.Hotel_Asignado || "Sercotel Guadiana"}
                      </span>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-2xl border border-slate-100">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-black text-[10px] uppercase tracking-widest border-b border-slate-100">
                          <th className="p-4 pl-8">Régimen</th>
                          {currentRooms.filter(r => !(formData.hiddenGridCols || []).includes(r)).map(room => (
                            <th key={room} className="p-4 text-center group relative">
                              {room}
                              <button 
                                onClick={() => setFormData({ ...formData, hiddenGridCols: [...(formData.hiddenGridCols || []), room] })}
                                className="absolute top-1/2 -translate-y-1/2 right-2 w-5 h-5 bg-rose-50 text-rose-500 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-rose-100"
                                title="Ocultar columna"
                              >
                                <i className="fas fa-times text-[10px]"></i>
                              </button>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {BOARD_TYPES.filter(b => !(formData.hiddenGridRows || []).includes(b.split(' ')[0])).map(board => {
                          const boardKey = board.split(' ')[0]; // E.g., "HA", "HD", "MP", "PC"
                          return (
                            <tr key={board} className="group">
                              <td className="p-4 pl-8 font-bold text-slate-700 relative">
                                <button 
                                  onClick={() => setFormData({ ...formData, hiddenGridRows: [...(formData.hiddenGridRows || []), boardKey] })}
                                  className="absolute top-1/2 -translate-y-1/2 left-2 w-5 h-5 bg-rose-50 text-rose-500 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-rose-100"
                                  title="Ocultar fila"
                                >
                                  <i className="fas fa-times text-[10px]"></i>
                                </button>
                                {board}
                              </td>
                              {currentRooms.filter(r => !(formData.hiddenGridCols || []).includes(r)).map(room => {
                                const priceVal = formData.ratesOnlyGrid?.[boardKey]?.[room] || (boardKey === "HA" ? formData.ratesOnlyGrid?.["SA"]?.[room] : (boardKey === "HD" ? formData.ratesOnlyGrid?.["AD"]?.[room] : '')) || '';
                                return (
                                  <td key={room} className="p-4">
                                    {(() => {
                                      const yGrid = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2026;
                                      const offGridYear = getOfficialTariffsGrid(formData.Hotel_Asignado, isNaN(yGrid) ? 2026 : yGrid);
                                      const offBoardYear = offGridYear[boardKey] || (boardKey === "HA" ? offGridYear["SA"] : (boardKey === "HD" ? offGridYear["AD"] : {})) || {};
                                      const offPriceVal = offBoardYear[room] !== undefined && offBoardYear[room] !== null 
                                        ? Number(offBoardYear[room]) 
                                        : (offBoardYear[room.toLowerCase()] !== undefined ? Number(offBoardYear[room.toLowerCase()]) : null);
                                      const refDate = getCurrentStayDates(formData)[0] || (formData.Entrada ? toInputDate(formData.Entrada) : null);
                                      const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 10;
                                      let comparison = refDate ? getCapaSuiteTariffComparison(formData.Hotel_Asignado || 'Sercotel Guadiana', refDate, boardKey, discount) : null;
                                      const isStayAverage = !!formData.averageStayCondition;
                                      if (isStayAverage && comparison) {
                                        const dates = formData.averageStayCondition.dates;
                                        const comps = dates.map(date => getCapaSuiteTariffComparison(formData.Hotel_Asignado || 'Sercotel Guadiana', date, boardKey, discount));
                                        const prices = comps.map(comp => comp.recommendedPricesByRoom?.[room]);
                                        comparison = { ...comparison,
                                          hotelDayPrice: Math.round(comps.reduce((sum, comp) => sum + comp.hotelDayPrice, 0) / comps.length * 100) / 100,
                                          recommendedPricesByRoom: { ...comparison.recommendedPricesByRoom, [room]: prices.every(p => p != null) ? roundRate(prices.reduce((sum, p) => sum + Number(p), 0) / prices.length) : null },
                                          hotelPriceInfo: { source: `Media de ${dates.length} noches`, isEstimated: comps.some(comp => comp.hotelPriceInfo?.isEstimated) }
                                        };
                                      }
                                      const priceInfo = comparison?.hotelPriceInfo;
                                      const recommended = comparison?.recommendedPricesByRoom?.[room];
                                      const formatMoney = value => Number(value).toLocaleString('es-ES', { maximumFractionDigits: 2 });
                                      const minAllowedPrice = offPriceVal !== null ? Math.round(offPriceVal * 0.85 * 100) / 100 : null;
                                      const numP = parseFloat(priceVal);
                                      const isBelowMin = offPriceVal !== null && !isNaN(numP) && numP > 0 && minAllowedPrice !== null && numP < minAllowedPrice;
                                      return (
                                        <div className="relative max-w-[150px] mx-auto">
                                          <div className="relative">
                                            <input
                                              type="number"
                                              step="0.01"
                                              min="0"
                                              value={priceVal}
                                              onChange={e => {
                                                const grid = { ...formData.ratesOnlyGrid };
                                                if (!grid[boardKey]) grid[boardKey] = {};
                                                grid[boardKey][room] = e.target.value;
                                                setFormData({ ...formData, ratesOnlyGrid: grid });
                                              }}
                                              placeholder="0.00"
                                              className={`w-full pl-2 pr-6 py-2 rounded-xl text-xs font-black text-center outline-none transition-all ${
                                                isBelowMin 
                                                  ? "bg-rose-50 border-2 border-rose-400 text-rose-800 ring-2 ring-rose-400/20" 
                                                  : "bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 text-slate-700"
                                              }`}
                                            />
                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">€</span>
                                          </div>
                                          {/* Tarifa de Grupos como Referencia y Aviso de Mínimo */}
                                          <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] px-0.5 font-bold">
                                            <span className="text-slate-500" title="Tarifa de catálogo de grupos para esta habitación y régimen">
                                              T/grupo: {offPriceVal !== null ? `${formatMoney(offPriceVal)}€` : '—'}
                                            </span>
                                            <span className="text-indigo-600" title={priceInfo ? `${formatDate(refDate)} · ${priceInfo.source} · Base doble, solo alojamiento` : 'Selecciona una fecha de entrada para consultar el PVP'}>
                                              - {isStayAverage ? 'PVP hab. medio (HA)' : 'PVP hab. (HA)'}: {comparison ? `${formatMoney(comparison.hotelDayPrice)}€` : '—'}
                                            </span>
                                            {isBelowMin ? (
                                              <span className="text-[9px] font-black text-rose-600 bg-rose-100 px-1 py-0.2 rounded flex items-center gap-0.5" title={`Por debajo del mínimo establecido (${minAllowedPrice} €)`}>
                                                <i className="fas fa-exclamation-triangle text-[8px]"></i> &lt; Mín ({minAllowedPrice.toFixed(0)}€)
                                              </span>
                                            ) : (offPriceVal !== null && !isNaN(numP) && numP > 0 && numP < offPriceVal ? (
                                              <span className="text-[9px] font-extrabold text-emerald-600">
                                                -{Math.round((1 - numP / offPriceVal) * 100)}%
                                              </span>
                                            ) : null)}
                                          </div>
                                          {comparison && (
                                            <div className="mt-1 text-[9px] leading-relaxed text-slate-500">
                                              <div>{priceInfo?.isEstimated ? 'PVP estimado' : priceInfo?.source || 'Referencia del día'}</div>
                                              {recommended != null && <div>Sugerida {boardKey}: {formatMoney(recommended)}€ · dto. {discount}% solo sobre habitación; suplementos completos</div>}
                                            </div>
                                          )}

                                        </div>
                                      );
                                    })()}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {formData.includeBothHotels && (() => {
                    const secHotel = getAlternateHotel(formData.Hotel_Asignado || "Sercotel Guadiana");
                    const secRooms = (ROOM_TYPES[secHotel] || ROOM_TYPES["Cumbria Spa&Hotel"] || [])
                      .filter(r => !getSecondaryHiddenCols(formData).includes(r));
                    const parsedY = formData.Entrada ? new Date(toInputDate(formData.Entrada)).getFullYear() : 2027;
                    const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;
                    const secOffGrid = getOfficialTariffsGrid(secHotel, targetY);
                    return (
                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-xl bg-blue-50/80 border border-blue-200/70">
                          <span className="text-[11px] font-black uppercase tracking-wider text-blue-900">
                            Hotel 2: {secHotel}
                          </span>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, secondaryRatesOnlyGrid: getOfficialTariffsGrid(secHotel, targetY) })}
                            className="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all"
                          >
                            Cargar Tarifa Oficial ({targetY})
                          </button>
                        </div>
                        <div className="overflow-x-auto rounded-2xl border border-blue-100">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-blue-50/50 text-blue-900 font-black text-[10px] uppercase tracking-widest border-b border-blue-100">
                                <th className="p-4 pl-8">Régimen</th>
                                {secRooms.map(room => (
                                  <th key={room} className="p-4 text-center group relative">
                                    {room}
                                    <button
                                      type="button"
                                      onClick={() => setFormData({ ...formData, secondaryHiddenGridCols: [...getSecondaryHiddenCols(formData), room] })}
                                      className="absolute top-1/2 -translate-y-1/2 right-2 w-5 h-5 bg-rose-50 text-rose-500 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-rose-100"
                                      title="Ocultar columna en el Hotel 2"
                                    >
                                      <i className="fas fa-times text-[10px]"></i>
                                    </button>
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {BOARD_TYPES.filter(b => !(formData.hiddenGridRows || []).includes(b.split(' ')[0])).map(board => {
                                const boardKey = board.split(' ')[0];
                                return (
                                  <tr key={board}>
                                    <td className="p-4 pl-8 font-bold text-slate-700">{board}</td>
                                    {secRooms.map(room => {
                                      const secVal = formData.secondaryRatesOnlyGrid?.[boardKey]?.[room] || '';
                                      const secOffBoard = secOffGrid[boardKey] || (boardKey === "HA" ? secOffGrid["SA"] : (boardKey === "HD" ? secOffGrid["AD"] : {})) || {};
                                      const secOffPrice = secOffBoard[room] !== undefined && secOffBoard[room] !== null
                                        ? Number(secOffBoard[room])
                                        : (secOffBoard[room.toLowerCase()] !== undefined ? Number(secOffBoard[room.toLowerCase()]) : null);
                                      const secRefDates = getCurrentStayDates(formData);
                                      const secRefDate = secRefDates[0] || (formData.Entrada ? toInputDate(formData.Entrada) : null);
                                      const discount = formData.capaSuiteDiscountPercent !== undefined ? formData.capaSuiteDiscountPercent : 15;
                                      let secComparison = secRefDate ? getCapaSuiteTariffComparison(secHotel, secRefDate, boardKey, discount) : null;
                                      const isStayAverage = !!formData.averageStayCondition || secRefDates.length > 1;
                                      if (isStayAverage && secComparison && secRefDates.length > 0) {
                                        const datesForAvg = formData.averageStayCondition?.dates?.length ? formData.averageStayCondition.dates : secRefDates;
                                        const comps = datesForAvg.map(d => getCapaSuiteTariffComparison(secHotel, d, boardKey, discount));
                                        const validHotelPrices = comps.map(c => c?.hotelDayPrice).filter(p => p != null && Number.isFinite(Number(p)) && Number(p) > 0);
                                        const prices = comps.map(c => c?.recommendedPricesByRoom?.[room]);
                                        secComparison = {
                                          ...secComparison,
                                          hotelDayPrice: validHotelPrices.length > 0 ? Math.round((validHotelPrices.reduce((s, p) => s + Number(p), 0) / validHotelPrices.length) * 100) / 100 : secComparison.hotelDayPrice,
                                          recommendedPricesByRoom: {
                                            ...secComparison.recommendedPricesByRoom,
                                            [room]: prices.every(p => p != null) ? roundRate(prices.reduce((s, p) => s + Number(p), 0) / prices.length) : null
                                          },
                                          hotelPriceInfo: { source: `Media de ${datesForAvg.length} noches`, isEstimated: comps.some(c => c?.hotelPriceInfo?.isEstimated) }
                                        };
                                      }
                                      const secPriceInfo = secComparison?.hotelPriceInfo;
                                      const secRecommended = secComparison?.recommendedPricesByRoom?.[room];
                                      const formatMoney = value => Number(value).toLocaleString('es-ES', { maximumFractionDigits: 2 });
                                      const minAllowedPrice = secOffPrice !== null ? Math.round(secOffPrice * 0.85 * 100) / 100 : null;
                                      const numP = parseFloat(secVal);
                                      const isBelowMin = secOffPrice !== null && !isNaN(numP) && numP > 0 && minAllowedPrice !== null && numP < minAllowedPrice;
                                      return (
                                        <td key={room} className="p-4">
                                          <div className="relative max-w-[165px] mx-auto">
                                            <div className="relative">
                                              <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={secVal}
                                                onChange={e => {
                                                  const grid = { ...(formData.secondaryRatesOnlyGrid || {}) };
                                                  grid[boardKey] = { ...(grid[boardKey] || {}), [room]: e.target.value };
                                                  setFormData({ ...formData, secondaryRatesOnlyGrid: grid });
                                                }}
                                                placeholder="0.00"
                                                className={`w-full pl-2 pr-6 py-2 rounded-xl text-xs font-black text-center outline-none transition-all ${
                                                  isBelowMin
                                                    ? "bg-rose-50 border-2 border-rose-400 text-rose-800 ring-2 ring-rose-400/20"
                                                    : "bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-slate-700"
                                                }`}
                                              />
                                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">€</span>
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] px-0.5 font-bold">
                                              <span className="text-slate-500" title="Tarifa de catálogo de grupos para esta habitación y régimen">
                                                T/grupo: {secOffPrice !== null ? `${formatMoney(secOffPrice)}€` : '—'}
                                              </span>
                                              <span className="text-indigo-600" title={secPriceInfo ? `${formatDate(secRefDate)} · ${secPriceInfo.source} · Base doble, solo alojamiento` : 'Selecciona una fecha de entrada para consultar el PVP'}>
                                                - {isStayAverage ? 'PVP hab. medio (HA)' : 'PVP hab. (HA)'}: {secComparison && secComparison.hotelDayPrice > 0 ? `${formatMoney(secComparison.hotelDayPrice)}€` : '—'}
                                              </span>
                                              {isBelowMin && (
                                                <span className="text-[9px] font-black text-rose-600 bg-rose-100 px-1 py-0.2 rounded flex items-center gap-0.5" title={`Por debajo del mínimo establecido (${minAllowedPrice} €)`}>
                                                  <i className="fas fa-exclamation-triangle text-[8px]"></i> Mín {minAllowedPrice}€
                                                </span>
                                              )}
                                            </div>
                                            {secComparison && secRecommended != null && (
                                              <div className="mt-0.5 text-[9px] text-slate-400 px-0.5 leading-snug">
                                                {secPriceInfo?.source} · Sugerida {boardKey}: <span className="font-bold text-slate-600">{formatMoney(secRecommended)}€</span> · dto. {discount}% solo sobre habitación, suplementos completos
                                              </div>
                                            )}
                                          </div>
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                    </>
                  )}
                </div>
              )}

              <div id="sec-pagos" className="grid grid-cols-1 gap-4 items-start min-w-0">
              <div className="min-w-0 grid grid-cols-1 gap-4 items-start">
              {/* Comisión plegada cuando es 0 para dejar sitio a los plazos de las series */}
              {!(Number(formData.agencyCommissionPercent) > 0) && !commissionOpen ? (
                <button type="button" onClick={() => setCommissionOpen(true)} aria-expanded="false"
                  className="lg:col-span-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-left hover:border-indigo-300 transition-all">
                  <span className="nx-card-icon bg-violet-50 text-violet-600"><i className="fas fa-percent"></i></span>
                  <span className="nx-card-title">4. Comisión de agencia</span>
                  <span className="text-xs font-semibold text-slate-400">Sin comisión</span>
                  <span className="ml-auto text-xs font-bold text-indigo-600"><i className="fas fa-chevron-down mr-1"></i>Añadir comisión</span>
                </button>
              ) : (
              <div className="nx-card space-y-4">
                <div className="nx-card-head"><div className="nx-card-icon bg-violet-50 text-violet-600"><i className="fas fa-percent"></i></div><h3 className="nx-card-title">4. Comisión de agencia</h3>
                  {!(Number(formData.agencyCommissionPercent) > 0) && <button type="button" onClick={() => setCommissionOpen(false)} className="ml-auto text-xs font-bold text-slate-400 hover:text-slate-700"><i className="fas fa-chevron-up mr-1"></i>Ocultar</button>}
                </div>
                <label className="flex items-center gap-3 text-xs font-bold text-slate-500">
                  Comisión
                  <input type="number" min="0" max="100" step="0.1" value={formData.agencyCommissionPercent || ''}
                    onChange={e => setFormData({ ...formData, agencyCommissionPercent: e.target.value === '' ? '' : Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                    className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-black text-indigo-600 text-right outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="0" />
                  <span className="-ml-1 text-sm font-black text-slate-400">%</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <input type="checkbox" checked={formData.agencyIsClient !== false}
                    onChange={e => setFormData({ ...formData, agencyIsClient: e.target.checked })} />
                  La agencia es el cliente y paga el presupuesto
                </label>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Servicios sujetos a comisión</div>
                <div className="flex flex-wrap gap-1.5">
                  {['Alojamiento', 'Desayuno', 'Almuerzo', 'Cena', 'Salas', 'Spa', 'Otros servicios'].map(service => (
                    <label key={service} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold cursor-pointer transition-all ${(formData.agencyCommissionServices || []).includes(service) ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                      <input type="checkbox" className="accent-indigo-600" checked={(formData.agencyCommissionServices || []).includes(service)}
                        onChange={e => setFormData(prev => ({ ...prev, agencyCommissionServices: e.target.checked
                          ? [...(prev.agencyCommissionServices || []), service]
                          : (prev.agencyCommissionServices || []).filter(item => item !== service) }))} />
                      {service}
                    </label>
                  ))}
                </div>
                {(formData.agencyCommissionServices || []).includes('Otros servicios') && (
                  <input aria-label="Especificar otros servicios sujetos a comisión" value={formData.agencyCommissionOtherServices || ''}
                    onChange={e => setFormData({ ...formData, agencyCommissionOtherServices: e.target.value })}
                    placeholder="Indica los otros servicios" className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs" />
                )}
                <p className="text-xs text-slate-400">La comisión se descuenta del importe a pagar cuando la agencia es el cliente.</p>
              </div>
              )}

              </div>

              {/* Bloque 4.1: Condiciones de pago */}
              <div className="nx-card space-y-4 min-w-0">
                <div className="nx-card-head">
                  <div className="nx-card-icon bg-indigo-50 text-indigo-500"><i className="fas fa-credit-card text-[10px]"></i></div>
                  <h3 className="nx-card-title">4.1 Condiciones de pago y plazos</h3>
                  {paymentScopes.some(scope => scope.key) && <span className="ml-auto text-[10px] font-semibold text-slate-400">Cada estancia con sus pagos y sus plazos</span>}
                  <label className={`${paymentScopes.some(scope => scope.key) ? "ml-3" : "ml-auto"} flex items-center gap-1.5 text-[10px] font-bold text-slate-600 cursor-pointer select-none`}
                    title="Si se desmarca, el documento de presupuesto no muestra las condiciones de pago ni el release; la vista de confirmación los muestra siempre">
                    <input type="checkbox" className="accent-indigo-600" checked={!formData.hidePaymentInQuote}
                      onChange={event => setFormData(prev => ({ ...prev, hidePaymentInQuote: !event.target.checked }))} />
                    Mostrar en el presupuesto
                  </label>
                </div>
                {getContractStays(formData).length > 1 && (
                  <label className="flex items-center gap-3 text-xs font-bold">
                    Gestión de pagos de la serie
                    <select className="border border-slate-200 rounded-lg p-2"
                      disabled={hasRecordedSeriesPayments(formData)}
                      value={getSeriesPaymentMode(formData)}
                      onChange={event => {
                        const mode = event.target.value;
                        const saved = resolvePaymentDates(formData.PaymentPlan_JSON, formData);
                        if (saved.length && !window.confirm("Se sustituirá el plan de pagos actual al guardar. ¿Continuar?")) return;
                        setFormData({ ...formData, seriesPaymentMode: mode,
                          PaymentPlan_JSON: mode === "joint" && !formData.Es_Credito
                            ? JSON.stringify(paymentPlanForForm({ ...formData, uid: null, PaymentPlan_JSON: null }, calculateTotal(formData), linkedAgreement))
                            : "[]", emptySeriesPaymentScopes: [] });
                      }}>
                      <option value="joint">Conjunta</option>
                      <option value="independent">Independiente por estancia</option>
                    </select>
                  </label>
                )}
                {paymentScopes.map(scope => {
                  const { total, data } = scope;
                  const savedPlan = paymentPlanForScope(formData, scope, linkedAgreement);
                  const lockedPlan = Boolean(scope.key && hasRecordedSeriesPayments(formData));
                  const plan = lockedPlan ? savedPlan : normalizePaymentPlan(savedPlan, total, data);
                  const updatePlan = (nextPlan) => {
                    const rows = normalizePaymentPlan(nextPlan, total, data);
                    const others = scope.key ? parsePaymentPlan(formData.PaymentPlan_JSON)
                      .filter(row => row.stayId !== scope.key) : [];
                    const empty = (formData.emptySeriesPaymentScopes || []).filter(key => key !== scope.key);
                    if (scope.key && !rows.length) empty.push(scope.key);
                    setFormData({ ...formData, Es_Credito: false, emptySeriesPaymentScopes: empty,
                      PaymentPlan_JSON: JSON.stringify([...others, ...rows]) });
                  };
                  const setQuickPercent = percent => updatePlan(buildScopedPaymentPlan(scope, percent));
                  const addRow = () => {
                    const currentPlan = plan.length > 0 ? [...plan] : [];
                    const currentPctSum = currentPlan.reduce((acc, r) => acc + (parseFloat(r.percent) || 0), 0);
                    const remainingPct = Math.max(0, cents(100 - currentPctSum));
                    const remainingAmt = cents(total * (remainingPct / 100));

                    const newRow = {
                      id: scope.key ? `${scope.key}:${Date.now()}` : Date.now(),
                      ...(scope.key ? { stayId: scope.key } : {}),
                      label: currentPlan.length === 0
                        ? "Anticipo / depósito para confirmar la reserva"
                        : currentPlan.length === 1
                          ? "Resto pendiente"
                          : `Plazo ${currentPlan.length + 1}`,
                      percent: remainingPct,
                      amount: remainingAmt.toFixed(2),
                      date: getPaymentLimitDate(data, 7),
                      status: "Pendiente",
                      releaseDays: 7,
                      dateMode: "automatic",
                      observations: currentPlan.length === 0 ? "" : "Antes de la llegada",
                      manual: false
                    };
                    updatePlan([...currentPlan, newRow]);
                  };
                  const removeRow = (idxToRemove) => {
                    const nextPlan = plan.filter((_, idx) => idx !== idxToRemove);
                    updatePlan(nextPlan);
                  };
                  const updateRow = (idx, field, value) => {
                    const nextPlan = plan.length > 0 ? [...plan] : buildScopedPaymentPlan(scope);
                    if (!nextPlan[idx]) return;
                    nextPlan[idx] = { ...nextPlan[idx], [field]: value };
                    if (field === "date") nextPlan[idx].dateMode = "manual";
                    if (field === "amount") {
                      nextPlan[idx].manual = true;
                      const valNum = parseFloat(value) || 0;
                      nextPlan[idx].amount = valNum.toFixed(2);
                      nextPlan[idx].percent = total > 0 ? cents((valNum / total) * 100) : 0;
                    }
                    if (field === "percent") {
                      nextPlan[idx].manual = false;
                      const pctNum = parseFloat(value) || 0;
                      nextPlan[idx].percent = pctNum;
                      nextPlan[idx].amount = cents(total * (pctNum / 100)).toFixed(2);

                      // Si hay exactamente 2 filas y modificamos la primera fila, ajustar la segunda automáticamente si no es manual
                      if (nextPlan.length === 2 && idx === 0 && !nextPlan[1].manual) {
                        const restPct = Math.max(0, cents(100 - pctNum));
                        nextPlan[1].percent = restPct;
                        nextPlan[1].amount = cents(total - parseFloat(nextPlan[0].amount)).toFixed(2);
                      }
                    }
                    updatePlan(nextPlan);
                  };

                  const totalPlanPercent = cents(plan.reduce((acc, r) => acc + (parseFloat(r.percent) || 0), 0));
                  const totalPlanAmount = cents(plan.reduce((acc, r) => acc + (parseFloat(r.amount) || 0), 0));
                  const is100Covered = Math.abs(100 - totalPlanPercent) < 0.1 || (total > 0 && Math.abs(total - totalPlanAmount) < 0.5);

                  return (
                    <fieldset disabled={lockedPlan} key={scope.key || "joint"} className={scope.label ? "space-y-3 rounded-2xl border-2 border-slate-200 p-3" : "space-y-3"}>
                      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-3 ${scope.label ? "-mx-3 -mt-3 rounded-t-2xl border-b border-slate-200 bg-slate-50 px-3 py-2" : ""}`}>
                        {scope.label ? <h4 className="text-xs font-black text-indigo-800" style={{ borderLeft: "4px solid #6366f1", paddingLeft: 8 }}>{scope.label} · {formatDate(data.Entrada)} – {formatDate(data.Salida)} · {formatNum(total)} €</h4> : <span />}
                        <div className="flex flex-wrap items-center gap-2">
                          {quoteAgreement?.status === 'active' && (quoteAgreement.paymentPlan?.length > 0 || quoteAgreement.paymentMethod === 'credito') && (
                            <button type="button" title="Carga los plazos de pago pactados en el acuerdo comercial"
                              onClick={() => {
                                if (quoteAgreement.paymentMethod === 'credito') {
                                  setFormData({ ...formData, Es_Credito: true, PaymentPlan_JSON: "[]", emptySeriesPaymentScopes: [] });
                                } else updatePlan(buildAgreementPaymentPlan(scope, quoteAgreement.paymentPlan));
                              }}
                              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[9px] font-black transition-all flex items-center gap-1.5">
                              <i className="fas fa-handshake"></i> Forma de pago del acuerdo
                            </button>
                          )}
                          {[20, 30, 50, 100].map(percent => (
                            <button key={percent} type="button" onClick={() => {
                              setQuickPercent(percent);
                            }} className="px-3 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 border border-slate-100 rounded-xl text-[9px] font-black transition-all">
                              {percent}%
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                Es_Credito: !formData.Es_Credito,
                                PaymentPlan_JSON: "[]",
                                emptySeriesPaymentScopes: []
                              });
                            }}
                            className={`px-3 py-2 border rounded-xl text-[9px] font-black transition-all flex items-center gap-1.5 ${
                              formData.Es_Credito
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                : "bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 border-slate-100"
                            }`}
                          >
                            <i className="fas fa-credit-card text-[8px]"></i> {formData.Es_Credito ? "A Crédito" : "Crédito"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              addRow();
                            }}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-2 rounded-xl border border-indigo-100 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest transition-all shadow-sm"
                          >
                            <i className="fas fa-plus text-[8px]"></i> Añadir Plazo
                          </button>
                        </div>
                      </div>

                      {formData.Es_Credito && plan.length === 0 ? (
                        <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-2xl text-center space-y-1">
                          <p className="text-[10px] font-black text-indigo-700 uppercase tracking-wider">A Crédito (Sin Pago Anticipado)</p>
                          <p className="text-[9px] text-indigo-900/60 font-medium">Este presupuesto se emite con línea de crédito concedida. No se requieren depósitos ni pagos anticipados previos.</p>
                        </div>
                      ) : plan.length === 0 ? (
                        <button type="button" onClick={() => setQuickPercent(30)} className="w-full py-3 border border-dashed border-slate-200 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-indigo-300 hover:text-indigo-500 transition-all">
                          Crear condiciones de pago
                        </button>
                      ) : (
                        <div className="nx-pay">
                          {plan.map((row, idx) => (
                            <div key={row.id || idx} className="grid grid-cols-1 lg:grid-cols-[1.5fr_60px_90px_70px_135px_1.2fr_90px_36px] gap-2 items-end nx-pay-row">
                              <div className="space-y-1">
                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Concepto</label>
                                <input type="text" value={row.label || ""} onChange={e => updateRow(idx, "label", e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-[10px] font-bold text-slate-700 outline-none focus:border-indigo-400" />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">%</label>
                                <input type="number" step="0.01" value={row.percent || 0} onChange={e => updateRow(idx, "percent", e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-[10px] font-black text-slate-700 outline-none focus:border-indigo-400 text-right" />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Importe</label>
                                <input type="number" step="0.01" value={row.amount || 0} onChange={e => updateRow(idx, "amount", e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-[10px] font-black text-slate-700 outline-none focus:border-indigo-400 text-right" />
                              </div>
                              <label className="space-y-1 text-[8px] font-black text-slate-400 uppercase">
                                Días antes
                                <input type="number" min="0" step="1" value={row.releaseDays ?? 7}
                                  onChange={e => updateRow(idx, "releaseDays", Math.max(0, Math.trunc(Number(e.target.value) || 0)))}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-[10px] text-slate-700" />
                              </label>
                              <div className="space-y-1">
                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Fecha límite</label>
                                <input type="date" readOnly={row.dateMode === "automatic"} value={toInputDate(row.date)} onChange={e => updateRow(idx, "date", e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-[10px] font-bold text-slate-700 outline-none focus:border-indigo-400" />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Observaciones</label>
                                <input type="text" value={row.observations || ""} onChange={e => updateRow(idx, "observations", e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-2 py-2 text-[10px] font-bold text-slate-700 outline-none focus:border-indigo-400" />
                              </div>
                              <label className="flex items-center justify-center gap-1.5 h-9 bg-white border border-slate-200 rounded-lg text-[8px] font-black uppercase tracking-widest text-slate-400 cursor-pointer hover:border-slate-300">
                                <input type="checkbox" checked={row.dateMode !== "automatic"} onChange={e => updateRow(idx, "dateMode", e.target.checked ? "manual" : "automatic")} />
                                Fecha manual
                              </label>
                              <button
                                type="button"
                                onClick={() => removeRow(idx)}
                                title="Eliminar condición"
                                className="h-9 w-9 flex items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 transition-all shadow-sm"
                              >
                                <i className="fas fa-trash-alt text-[10px]"></i>
                              </button>
                            </div>
                          ))}

                          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                addRow();
                              }}
                              className="text-[9px] font-black uppercase tracking-wider text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-indigo-50 transition-all"
                            >
                              <i className="fas fa-plus-circle"></i> Añadir otra condición ({plan.length + 1}º plazo)
                            </button>
                            <div className="flex items-center gap-3 text-[10px]">
                              <span className="font-bold text-slate-400">Total planificado:</span>
                              <span className={`px-2.5 py-1 rounded-lg font-black text-[9px] uppercase tracking-wider border ${
                                is100Covered
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}>
                                {totalPlanPercent}% · {formatNum(totalPlanAmount)} € {is100Covered ? "✓" : `(de ${formatNum(total)} €)`}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      {(() => {
                        const baseTerms = scope.key ? formData.seriesOperationalTerms?.[scope.key] || defaultOperationalTerms(linkedAgreement) : operationalTermsForForm(formData, linkedAgreement);
                        const planLinked = !formData.Es_Credito && plan.length > 0;
                        const terms = releaseNotPast(coherentTerms(linkTermsToPlan(baseTerms, formData.Es_Credito ? [] : plan)), data);
                        const setTerm = (key, value) => setFormData(prev => {
                          const current = scope.key ? prev.seriesOperationalTerms?.[scope.key] || defaultOperationalTerms(linkedAgreement) : operationalTermsForForm(prev, linkedAgreement) || defaultOperationalTerms();
                          const days = Math.max(0, Math.trunc(Number(value) || 0));
                          const next = { ...current, [key]: days, ...(key === 'menus' ? { allergies: days } : {}) };
                          return scope.key ? { ...prev, seriesOperationalTerms: { ...prev.seriesOperationalTerms, [scope.key]: next } } : { ...prev, operationalTerms: next };
                        });
                        // «Sin release» solo para este grupo o estancia; al desmarcarlo vuelve al plazo del depósito
                        const toggleNoRelease = checked => setFormData(prev => {
                          const current = scope.key ? prev.seriesOperationalTerms?.[scope.key] || defaultOperationalTerms(linkedAgreement) : operationalTermsForForm(prev, linkedAgreement) || defaultOperationalTerms();
                          const next = { ...current, noRelease: checked, release: checked ? null : (linkedAgreement?.releaseDays ?? terms?.deposit ?? 60) };
                          return scope.key ? { ...prev, seriesOperationalTerms: { ...prev.seriesOperationalTerms, [scope.key]: next } } : { ...prev, operationalTerms: next };
                        });
                        if (!terms) return (
                          <button type="button" className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700" onClick={() => setTerm("release", 60)}>Aplicar plazos predeterminados</button>
                        );
                        const rows = operationalTermsFor(formData).filter(([key]) => !(planLinked && PLAN_LINKED_TERMS.includes(key)));
                        return (
                          <div className="rounded-xl border border-amber-100 bg-amber-50/40 px-3 py-2">
                            <p className="mb-1.5 text-[9px] font-black uppercase tracking-widest text-amber-700"><i className="fas fa-hourglass-half mr-1"></i>Release y plazos operativos</p>
                            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                              {rows.map(([key, label]) => {
                                const date = getPaymentLimitDate(data, terms[key]);
                                const noReleaseToggle = key === "release" && (
                                  <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600 cursor-pointer select-none"
                                    title="Solo para este grupo: quita el release del presupuesto, de la confirmación y de los avisos">
                                    <input type="checkbox" className="accent-indigo-600" checked={!!terms.noRelease} onChange={event => toggleNoRelease(event.target.checked)} />
                                    Sin release
                                  </label>
                                );
                                if (key === "release" && terms.noRelease) return (
                                  <div key={key} className="flex flex-col gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-2">
                                    <span className="text-[11px] font-bold text-slate-700">{label}</span>
                                    <span className="text-[11px] text-slate-500">Este grupo no tiene release</span>
                                    {noReleaseToggle}
                                  </div>
                                );
                                const field = (
                                  <label key={key} className="flex flex-col gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-2">
                                    <span className="text-[11px] font-bold text-slate-700">{label}</span>
                                    <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                      <input type="number" min="0" step="1" key={`${key}-${terms[key] ?? ""}`} defaultValue={terms[key] ?? ""} aria-label={`${label}: días antes${scope.label ? " (" + scope.label + ")" : ""}`}
                                        onKeyDown={event => { if (event.key === "Enter") event.target.blur(); }}
                                        onBlur={event => {
                                          if (String(event.target.value) === String(terms[key] ?? "")) return;
                                          const typed = Math.max(0, Math.trunc(Number(event.target.value) || 0));
                                          setTerm(key, typed);
                                          // Aviso emergente si el plazo tecleado se contradice con otro o queda en el pasado
                                          const effective = releaseNotPast(coherentTerms({ ...terms, [key]: typed }), data);
                                          const today = new Date().toISOString().slice(0, 10);
                                          const typedDate = getPaymentLimitDate(data, typed);
                                          const notes = [];
                                          if (key === "release" && effective.release !== typed) {
                                            const fixedDate = getPaymentLimitDate(data, effective.release);
                                            notes.push(typedDate && typedDate < today
                                              ? `El release de ${typed} días caería el ${formatDate(typedDate)}, una fecha ya pasada. Se deja igual que el depósito: ${effective.release} días (${formatDate(fixedDate)}).`
                                              : `El release no puede ser posterior al depósito (${terms.deposit} días). Se ajusta a ${effective.release} días (${formatDate(fixedDate)}).`);
                                          } else if (typedDate && typedDate < today) {
                                            notes.push(`${label}: ${typed} días antes de la llegada es el ${formatDate(typedDate)}, una fecha ya pasada. Revisa este plazo.`);
                                          }
                                          if (notes.length) setTimeout(() => window.alert("⚠️ " + notes.join("\n\n")), 0);
                                        }}
                                        className="w-12 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-slate-800" />
                                      días antes
                                      <span className="ml-auto tabular-nums">{date ? <time dateTime={date} className="font-bold text-indigo-800">{formatDate(date)}</time> : <span className="text-slate-400">Sin entrada</span>}</span>
                                    </span>
                                  </label>
                                );
                                return key === "release" ? <div key={key} className="flex flex-col gap-1.5">{field}{noReleaseToggle}</div> : field;
                              })}
                            </div>
                            {(() => {
                              const raw = coherentTerms(linkTermsToPlan(baseTerms, formData.Es_Credito ? [] : plan));
                              if (!raw || Number(raw.release) === Number(terms.release)) return null;
                              return <p className="mt-1 rounded-md bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800"><i className="fas fa-triangle-exclamation mr-1"></i>La llegada está a menos de {raw.release} días: el release de {raw.release} días quedaría en una fecha pasada, así que coincide con el depósito ({terms.release} días).</p>;
                            })()}
                            {planLinked && <p className="mt-1 text-[10px] text-slate-500">El depósito y el pago restante son los «Días antes» de los plazos de pago de arriba.{terms.noRelease ? "" : " El release no puede ser posterior al depósito ni quedar en una fecha pasada."}</p>}
                          </div>
                        );
                      })()}
                    </fieldset>
                  );
                })}
              </div>

              </div>

              {/* Bloque 4.5: Otros Cargos / Extras y Suplementos Detallados */}
              <div id="sec-extras" className="nx-card space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="nx-card-icon bg-teal-50 text-teal-600">
                      <i className="fas fa-plus-circle text-xs"></i>
                    </div>
                    <div>
                      <h3 className="nx-card-title">4.5 Otros Cargos / Extras y Suplementos</h3>
                      <p className="text-[10px] text-slate-400 font-bold">Añade cargos desglosados para toda la estancia, para cada día o para un día concreto (por persona, por habitación o por unidad)</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      const groupPax = getGroupTotalPax(formData);
                      const newExtras = [
                        ...(formData.extraCharges || []), 
                        { 
                          id: Date.now(), 
                          scope: 'total', // 'total' | 'daily' | 'YYYY-MM-DD'
                          chargeType: 'pax', // 'pax' | 'room' | 'unit'
                          concept: '', 
                          units: groupPax, 
                          unitPrice: 0, 
                          price: 0 
                        }
                      ];
                      setFormData({ ...formData, extraCharges: newExtras });
                    }}
                    className="bg-teal-50 hover:bg-teal-100 text-teal-700 px-3 py-1.5 rounded-xl border border-teal-200 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider transition-all shadow-2xs active:scale-95"
                  >
                    <i className="fas fa-plus"></i> Añadir Cargo
                  </button>
                </div>

                {/* Header de columnas si hay filas */}
                {(formData.extraCharges || []).length > 0 && (
                  <div className="hidden md:flex gap-2 text-[9px] font-black text-slate-400 uppercase tracking-wider px-2">
                    <div className="w-[150px]">Temporalidad</div>
                    <div className="w-[130px]">Aplicación</div>
                    <div className="flex-1">Concepto</div>
                    <div className="w-16 text-center">Uds/Cant</div>
                    <div className="w-24 text-right">Precio Unit.</div>
                    <div className="w-24 text-right">Subtotal</div>
                    <div className="w-8"></div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {(formData.extraCharges || []).map((extra, index) => {
                    const scope = extra.scope || (extra.date === 'daily' ? 'daily' : (extra.date ? extra.date : 'total'));
                    const chargeType = extra.chargeType || (extra.pax ? 'pax' : 'unit');
                    const nightsCount = Math.max(1, stayDates.length);
                    const u = extra.units !== undefined && extra.units !== '' ? Number(extra.units) : 1;
                    const up = extra.unitPrice !== undefined && extra.unitPrice !== '' ? Number(extra.unitPrice) : (parseFloat(extra.price) || 0);

                    let multiplier = 1;
                    if (scope === 'daily') {
                      multiplier = nightsCount;
                    }
                    const calculatedLineTotal = Math.round(u * up * multiplier * 100) / 100;

                    return (
                      <div key={extra.id || index} className="flex flex-col md:flex-row gap-2 items-stretch md:items-center p-2.5 rounded-2xl bg-slate-50/70 border border-slate-100 hover:border-teal-200 transition-all">
                        {/* Temporalidad */}
                        <div className="w-full md:w-[150px] relative">
                          <select
                            value={scope}
                            onChange={(e) => {
                              const newExtras = [...formData.extraCharges];
                              const newScope = e.target.value;
                              newExtras[index].scope = newScope;
                              newExtras[index].date = (newScope === 'total' || newScope === 'daily') ? '' : newScope;
                              setFormData({ ...formData, extraCharges: newExtras });
                            }}
                            className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-black outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-700"
                          >
                            <option value="total">🏨 Toda la estancia</option>
                            <option value="daily">📅 Cada día (Diario)</option>
                            <optgroup label="Día concreto">
                              {stayDates.map(d => (
                                <option key={d} value={d}>Día {formatDate(d)}</option>
                              ))}
                              {toInputDate(formData.Salida) && !stayDates.includes(toInputDate(formData.Salida)) && (
                                <option value={toInputDate(formData.Salida)}>Salida {formatDate(formData.Salida)}</option>
                              )}
                            </optgroup>
                          </select>
                        </div>

                        {/* Tipo de cargo: Por persona / Por habitación / Por unidad */}
                        <div className="w-full md:w-[130px] relative">
                          <select
                            value={chargeType}
                            onChange={(e) => {
                              const newExtras = [...formData.extraCharges];
                              const newType = e.target.value;
                              newExtras[index].chargeType = newType;
                              if (newType === 'pax') {
                                newExtras[index].units = getGroupTotalPax(formData);
                              } else if (newType === 'room') {
                                newExtras[index].units = getGroupTotalRooms(formData);
                              }
                              const numU = Number(newExtras[index].units) || 0;
                              const numUp = Number(newExtras[index].unitPrice) || 0;
                              newExtras[index].price = numU * numUp;
                              setFormData({ ...formData, extraCharges: newExtras });
                            }}
                            className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] font-black outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-700"
                          >
                            <option value="pax">👤 Por persona</option>
                            <option value="room">🛏️ Por habitación</option>
                            <option value="unit">📦 Por unidad / Fijo</option>
                          </select>
                        </div>

                        {/* Concepto */}
                        <div className="flex-1 min-w-[140px] relative">
                          <input 
                            type="text" 
                            value={extra.concept || ''} 
                            onChange={(e) => {
                              const newExtras = [...formData.extraCharges];
                              newExtras[index].concept = e.target.value;
                              setFormData({ ...formData, extraCharges: newExtras });
                            }}
                            placeholder="Concepto (ej: Almuerzo día de llegada, Sala...)" 
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[11px] font-black outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-slate-700"
                          />
                        </div>

                        <select aria-label="Servicio del cargo sujeto a comisión" value={extra.commissionService || ''}
                          onChange={e => {
                            const newExtras = [...formData.extraCharges];
                            newExtras[index] = { ...extra, commissionService: e.target.value };
                            setFormData({ ...formData, extraCharges: newExtras });
                          }} className="bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-[11px]">
                          <option value="">Sin comisión</option>
                          {['Alojamiento', 'Desayuno', 'Almuerzo', 'Cena', 'Salas', 'Spa', 'Otros servicios'].map(service => <option key={service} value={service}>{service}</option>)}
                        </select>
                        {/* Cantidad / Unidades */}
                        <div className="w-full md:w-16 relative">
                          <input 
                            type="number" 
                            min="0"
                            step="1"
                            value={extra.units !== undefined ? extra.units : ''} 
                            onChange={(e) => {
                              const newExtras = [...formData.extraCharges];
                              const val = e.target.value;
                              newExtras[index].units = val;
                              newExtras[index].pax = val;
                              const numU = Number(val) || 0;
                              const numUp = Number(newExtras[index].unitPrice) || 0;
                              newExtras[index].price = numU * numUp;
                              setFormData({ ...formData, extraCharges: newExtras });
                            }}
                            placeholder="Cant." 
                            className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-[11px] font-black outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-center text-slate-700"
                          />
                        </div>

                        {/* Precio Unitario */}
                        <div className="w-full md:w-24 relative">
                          <input 
                            type="number" 
                            step="0.01"
                            value={extra.unitPrice !== undefined ? extra.unitPrice : ''} 
                            onChange={(e) => {
                              const newExtras = [...formData.extraCharges];
                              const val = e.target.value;
                              newExtras[index].unitPrice = val;
                              const numU = Number(newExtras[index].units || newExtras[index].pax || 0);
                              const numUp = Number(val) || 0;
                              newExtras[index].price = numU * numUp;
                              setFormData({ ...formData, extraCharges: newExtras });
                            }}
                            placeholder="Precio/ud" 
                            className="w-full bg-white border border-slate-200 rounded-xl pl-2 pr-5 py-1.5 text-[11px] font-black outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-right text-slate-700"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-slate-400 font-bold">€</span>
                        </div>

                        {/* Subtotal Calculado */}
                        <div className="w-full md:w-24 bg-white border border-teal-100 rounded-xl px-2.5 py-1.5 text-right font-black text-[11px] text-teal-800 tabular-nums">
                          {formatNum(calculatedLineTotal)} €
                        </div>

                        {/* Botón Eliminar */}
                        <button 
                          type="button" 
                          onClick={() => {
                            const newExtras = formData.extraCharges.filter((_, i) => i !== index);
                            setFormData({ ...formData, extraCharges: newExtras });
                          }}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all"
                          title="Eliminar este cargo"
                        >
                          <i className="fas fa-trash-alt text-xs"></i>
                        </button>
                      </div>
                    );
                  })}

                  {(formData.extraCharges || []).length === 0 && (
                    <div className="p-4 rounded-2xl border border-dashed border-slate-200 text-center">
                      <p className="text-[11px] text-slate-400 font-bold">
                        No hay cargos ni suplementos adicionales configurados.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div id="sec-clausulas" className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
              {/* Bloque 7: Cláusulas de Documentos (Presupuesto y Confirmación) — ancho completo, debajo de los textos */}
              <div className="nx-card space-y-5 xl:col-span-2 order-3">
                <button type="button" onClick={() => setClausesOpen(open => !open)} aria-expanded={clausesOpen}
                  className="w-full flex items-center gap-3 text-left group">
                  <div className="nx-card-icon bg-indigo-50 text-indigo-500">
                    <i className="fas fa-file-signature text-[10px]"></i>
                  </div>
                  <div className="flex-1">
                    <h3 className="nx-card-title">7. Cláusulas de Documentos</h3>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">{clausesOpen ? 'Condiciones legales del presupuesto y de la confirmación' : 'Se aplican las cláusulas generales del hotel. Pulsa para revisarlas o editarlas.'}</p>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-500 group-hover:border-indigo-300 group-hover:text-indigo-700">
                    {clausesOpen ? 'Ocultar' : 'Mostrar'} <i className={`fas fa-chevron-down text-[9px] transition-transform ${clausesOpen ? 'rotate-180' : ''}`}></i>
                  </span>
                </button>

                {clausesOpen && (() => {
                  const fHotel = formData.Hotel_Asignado || formData.Hotel || "";
                  const fIsCumbria = fHotel.toLowerCase().includes("cumbria");
                  const fHotelKey = fIsCumbria ? 'cumbria' : 'guadiana';

                  let defaultBudget = (globalConfig && globalConfig[fHotelKey] && Array.isArray(globalConfig[fHotelKey].clauses) && globalConfig[fHotelKey].clauses.length > 0)
                    ? globalConfig[fHotelKey].clauses
                    : ((globalConfig && globalConfig.common && Array.isArray(globalConfig.common.clauses) && globalConfig.common.clauses.length > 0)
                        ? globalConfig.common.clauses
                        : BUDGET_DEFAULT_CLAUSES);

                  let defaultConf = (globalConfig && globalConfig[fHotelKey] && Array.isArray(globalConfig[fHotelKey].confirmationClauses) && globalConfig[fHotelKey].confirmationClauses.length > 0)
                    ? globalConfig[fHotelKey].confirmationClauses
                    : ((globalConfig && globalConfig.common && Array.isArray(globalConfig.common.confirmationClauses) && globalConfig.common.confirmationClauses.length > 0)
                        ? globalConfig.common.confirmationClauses
                        : CONF_DEFAULT_CLAUSES);

                  // Grupos con plantilla contractual (y los nuevos, que la reciben al guardar): mismas generales que la vista
                  const usesContractClauses = !!(window.NexusContractClauses && (formData.contractClauseVersion || !formData.uid));
                  if (usesContractClauses) {
                    defaultBudget = window.NexusContractClauses.clausesForPhase("budget");
                    defaultConf = window.NexusContractClauses.clausesForPhase(window.NexusContractClauses.phaseForGroup(formData) === "hold" ? "hold" : "confirmation");
                  }

                  const budgetClausesList = formData.hasCustomClauses
                    ? (formData.clauses || [])
                    : defaultBudget;

                  const confClausesList = formData.hasCustomClausesConf
                    ? (formData.clauses_conf || [])
                    : (window.NexusContractClauses.agreedClauses(formData,
                        window.NexusContractClauses.phaseForGroup(formData) === "hold" ? "hold" : "confirmation", { template: true }) || defaultConf);

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Columna Presupuesto */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                               <i className="fas fa-file-invoice text-indigo-400"></i> Presupuesto
                             </h4>
                             {formData.hasCustomClauses ? (
                               <span className="text-[7px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">Personalizadas</span>
                             ) : (
                               <span className="text-[7px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">Generales</span>
                             )}
                           </div>
                           <div className="flex items-center gap-2">
                             <button 
                               type="button"
                               onClick={() => {
                                 if (window.confirm("¿Restablecer las cláusulas de presupuesto a las condiciones generales del hotel?")) {
                                   setFormData({ ...formData, clauses: JSON.parse(JSON.stringify(defaultBudget)), hasCustomClauses: false });
                                 }
                               }}
                               className="text-[8px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-wider"
                               title="Cargar condiciones generales del hotel"
                             >
                               Cargar Generales
                             </button>
                             <button 
                               type="button"
                               onClick={() => {
                                 const current = [...budgetClausesList];
                                 setFormData({ ...formData, clauses: [...current, { title: "Nueva Cláusula", body: "" }], hasCustomClauses: true });
                               }}
                               className="text-[8px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
                             >
                               + Añadir
                             </button>
                           </div>
                        </div>
                        <div className="space-y-3">
                          {budgetClausesList.length === 0 ? (
                            <div className="p-4 text-center border border-dashed border-slate-200 rounded-xl text-slate-400 text-[9px] font-bold">
                              Sin cláusulas de presupuesto para este grupo.
                            </div>
                          ) : (
                            budgetClausesList.map((c, i) => (
                              <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 relative group">
                                <input 
                                  type="text" 
                                  value={c.title} 
                                  onChange={e => {
                                     const n = [...budgetClausesList];
                                     n[i] = { ...n[i], title: e.target.value };
                                     setFormData({ ...formData, clauses: n, hasCustomClauses: true });
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[9px] font-black text-slate-800 outline-none focus:border-indigo-400"
                                  placeholder="Título de la cláusula"
                                />
                                <textarea 
                                  value={c.body} 
                                  onChange={e => {
                                     const n = [...budgetClausesList];
                                     n[i] = { ...n[i], body: e.target.value };
                                     setFormData({ ...formData, clauses: n, hasCustomClauses: true });
                                  }}
                                  rows="2" 
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[9px] text-slate-600 outline-none focus:border-indigo-400 resize-none font-medium"
                                  placeholder="Contenido..."
                                />
                                <button 
                                  type="button"
                                  onClick={() => {
                                     const n = budgetClausesList.filter((_, idx) => idx !== i);
                                     setFormData({ ...formData, clauses: n, hasCustomClauses: true });
                                  }}
                                  className="absolute -top-2 -right-2 w-5 h-5 bg-white border border-slate-200 rounded-full flex items-center justify-center text-rose-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <i className="fas fa-times text-[8px]"></i>
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Columna Confirmación */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                               <i className="fas fa-file-check text-emerald-500"></i> Confirmación
                             </h4>
                             {formData.hasCustomClausesConf ? (
                               <span className="text-[7px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">Personalizadas</span>
                             ) : (
                               <span className="text-[7px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">Generales</span>
                             )}
                           </div>
                           <div className="flex items-center gap-2">
                             <button 
                               type="button"
                               onClick={() => {
                                 if (window.confirm("¿Restablecer las cláusulas de confirmación a las condiciones generales del hotel?")) {
                                   setFormData({ ...formData, clauses_conf: JSON.parse(JSON.stringify(defaultConf)), hasCustomClausesConf: false });
                                 }
                               }}
                               className="text-[8px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-wider"
                               title="Cargar condiciones generales del hotel"
                             >
                               Cargar Generales
                             </button>
                             <button 
                               type="button"
                               onClick={() => {
                                 const current = [...confClausesList];
                                 setFormData({ ...formData, clauses_conf: [...current, { title: "Nueva Cláusula Conf.", body: "" }], hasCustomClausesConf: true });
                               }}
                               className="text-[8px] font-black text-emerald-600 uppercase tracking-widest hover:underline"
                             >
                               + Añadir
                             </button>
                           </div>
                        </div>
                        <div className="space-y-3">
                          {confClausesList.length === 0 ? (
                            <div className="p-4 text-center border border-dashed border-slate-200 rounded-xl text-slate-400 text-[9px] font-bold">
                              Sin cláusulas de confirmación para este grupo.
                            </div>
                          ) : (
                            confClausesList.map((c, i) => (
                              <div key={i} className="bg-emerald-50/30 p-3 rounded-xl border border-emerald-100/50 space-y-2 relative group">
                                <input 
                                  type="text" 
                                  value={c.title} 
                                  onChange={e => {
                                     const n = [...confClausesList];
                                     n[i] = { ...n[i], title: e.target.value };
                                     setFormData({ ...formData, clauses_conf: n, hasCustomClausesConf: true });
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[9px] font-black text-slate-800 outline-none focus:border-emerald-400"
                                  placeholder="Título de la cláusula"
                                />
                                <textarea 
                                  value={c.body} 
                                  onChange={e => {
                                     const n = [...confClausesList];
                                     n[i] = { ...n[i], body: e.target.value };
                                     setFormData({ ...formData, clauses_conf: n, hasCustomClausesConf: true });
                                  }}
                                  rows="2" 
                                  className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[9px] text-slate-600 outline-none focus:border-emerald-400 resize-none font-medium"
                                  placeholder="Contenido..."
                                />
                                <button 
                                  type="button"
                                  onClick={() => {
                                     const n = confClausesList.filter((_, idx) => idx !== i);
                                     setFormData({ ...formData, clauses_conf: n, hasCustomClausesConf: true });
                                  }}
                                  className="absolute -top-2 -right-2 w-5 h-5 bg-white border border-slate-200 rounded-full flex items-center justify-center text-rose-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <i className="fas fa-times text-[8px]"></i>
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Bloque 5: Observaciones para el cliente (salen en el presupuesto) */}
              <div className="nx-card space-y-3 order-1 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="nx-card-icon bg-indigo-50 text-indigo-600">
                    <i className="fas fa-comment-dots text-[10px]"></i>
                  </div>
                  <div>
                    <h3 className="nx-card-title">5. Observaciones para el cliente</h3>
                    <p className="text-[10px] text-slate-400 font-semibold">Salen en el presupuesto y en la confirmación</p>
                  </div>
                </div>
                <textarea
                  value={formData.Observaciones_Cliente || ''}
                  onChange={e => setFormData({ ...formData, Observaciones_Cliente: e.target.value })}
                  placeholder="Ej.: Habitaciones con camas individuales. Se reservan 2 habitaciones adaptadas sujeto a disponibilidad. Agua incluida en las comidas."
                  className="w-full flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 min-h-[160px] resize-y transition-all"
                />
              </div>

              {/* Bloque 6: Notas Internas */}
              <div className="nx-card space-y-3 order-2 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="nx-card-icon bg-slate-100 text-slate-500">
                    <i className="fas fa-lock text-[10px]"></i>
                  </div>
                  <div>
                    <h3 className="nx-card-title">6. Notas Internas & Seguimiento</h3>
                    <p className="text-[10px] text-slate-400 font-semibold">Solo para el equipo · no salen en el presupuesto</p>
                  </div>
                </div>
                <textarea
                  value={formData.Com_Notas}
                  onChange={e => setFormData({ ...formData, Com_Notas: e.target.value })}
                  placeholder="Añade detalles relevantes..."
                  className="w-full flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-medium text-slate-600 outline-none focus:border-indigo-500 min-h-[160px] resize-y transition-all"
                />
              </div>
              </div>
            </fieldset>

            </div>

            <div className="flex gap-3 justify-end pt-2">
              {isFormLocked ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setCurrentView('dashboard')}
                      className="px-6 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-all"
                    >
                      Volver
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateBudget(formData, false)}
                      className="bg-amber-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-amber-700 hover:scale-105 active:scale-95 transition-all shadow-md shadow-amber-200/50 flex items-center gap-2"
                    >
                      <i className="fas fa-copy"></i> Duplicar como Nuevo Presupuesto
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setCurrentView('dashboard')}
                      className="px-6 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all shadow-md shadow-indigo-200/50"
                    >
                      Guardar Cotización
                    </button>
                  </>
                )}
              </div>
            </div>
        );
      };



      const HOTEL_DEFAULTS = {
        guadiana: {
          address: 'C/ Guadiana, 36',
          city: '13002 - Ciudad Real (España)',
          phone: '926 22 33 13',
          email: 'info@hotelguadiana.es',
          web: 'www.hotelguadiana.es'
        },
        cumbria: {
          address: 'Ctra. Toledo, 26',
          city: '13005 - Ciudad Real (España)',
          phone: '(+34) 926 25 04 04',
          email: 'recepcion@hotelcumbria.es',
          web: 'www.hotelcumbria.es'
        }
      };

      // ─── Conexión de PRUEBAS con el PMS (Nexo Hotel) ─────────────────────────
      // Envía las habitaciones del presupuesto al PMS local. Sin coste de Firebase:
      // la dirección y el token se guardan solo en este navegador.
      const PMS_TEST_KEY = 'nexusPmsLink';
      const buildPmsLines = (group) => {
        const nightly = buildRoomingList(group, group.RoomingList_JSON || '[]').filter(item => !item.isService && Number(item.qty) > 0);
        const nextDay = date => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + 1); return toInputDate(d); };
        const buckets = {};
        nightly.forEach(item => {
          const key = [item.type, item.regime, Number(item.price) || 0].join('|');
          (buckets[key] = buckets[key] || {})[toInputDate(item.dateIn)] = Number(item.qty) || 0;
        });
        const lines = {};
        Object.entries(buckets).forEach(([key, byDate]) => {
          const [type, regime, price] = key.split('|');
          let open = [];
          const close = slot => {
            const k = [type, regime, price, slot.in, slot.out].join('|');
            lines[k] = lines[k] || { type, board: regime, rate: Number(price), arrival: slot.in, departure: slot.out, rooms: 0, pax: PAX_PER_ROOM[type] || 2 };
            lines[k].rooms++;
          };
          let prev = null;
          Object.keys(byDate).sort().forEach(date => {
            if (prev && nextDay(prev) !== date) { open.forEach(close); open = []; }
            const qty = byDate[date];
            open.slice(qty).forEach(close);
            open = open.slice(0, qty);
            while (open.length < qty) open.push({ in: date, out: null });
            open.forEach(slot => { slot.out = nextDay(date); });
            prev = date;
          });
          open.forEach(close);
        });
        return Object.values(lines).sort((a, b) => a.arrival.localeCompare(b.arrival) || a.type.localeCompare(b.type));
      };
      const sendToPmsTest = async (group) => {
        let cfg = {};
        try { cfg = JSON.parse(localStorage.getItem(PMS_TEST_KEY) || '{}'); } catch (e) { cfg = {}; }
        if (!cfg.url || !cfg.token) {
          const url = window.prompt('Dirección del PMS (Nexo Hotel):', cfg.url || 'http://localhost:3000');
          if (!url) return;
          const token = window.prompt('Token de Nexus (está en la carpeta pms, archivo data/config.json):', '');
          if (!token) return;
          cfg = { url: url.trim().replace(/\/+$/, ''), token: token.trim() };
          try { localStorage.setItem(PMS_TEST_KEY, JSON.stringify(cfg)); } catch (e) { /* sin almacenamiento */ }
        }
        const lines = buildPmsLines(group);
        if (!lines.length) { alert('Este presupuesto no tiene habitaciones con fechas para enviar al PMS.'); return; }
        const estado = String(group.Estado || '').toUpperCase();
        const payload = {
          budgetId: group.uid || group.id, hotel: group.Hotel_Asignado || group.Hotel || '', name: group['Nombre del Grupo'] || '',
          agency: group['Empresa/Agencia'] || '', board: group['Régimen'] || '',
          status: /ANUL|CANCEL/.test(estado) ? 'cancelado' : /CONFIRM/.test(estado) ? 'confirmado' : 'tentativo',
          contact: { name: group.Com_Nombre_Contacto || '', email: group.Com_Email_Contacto || '', phone: group.Com_Telefono_Contacto || '' },
          lines
        };
        const resumen = lines.map(l => `· ${l.rooms} × ${l.type} (${l.board}) ${formatDate(l.arrival)} → ${formatDate(l.departure)} a ${l.rate} €`).join('\n');
        if (!window.confirm(`Enviar al PMS (${cfg.url})\n\n${resumen}\n\nSe crea o actualiza el bloqueo del grupo. ¿Continuar?`)) return;
        try {
          const response = await fetch(cfg.url + '/api/nexus/sync', {
            method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.token }, body: JSON.stringify(payload)
          });
          const data = await response.json().catch(() => ({}));
          if (response.status === 401) { localStorage.removeItem(PMS_TEST_KEY); throw new Error('El token no es válido. Vuelve a pulsar el botón e introdúcelo de nuevo.'); }
          if (!response.ok) throw new Error(data.error || ('Error ' + response.status));
          const grupos = (data.groups || []).map(x => `· Grupo ${x.id}: ${x.rooms} × ${x.type} — ${x.created} reservas creadas`).join('\n');
          alert(`PMS actualizado (${data.hotel})\n\n${grupos}${data.warnings?.length ? '\n\nAvisos:\n' + data.warnings.map(w => '· ' + w).join('\n') : ''}`);
        } catch (error) {
          const offline = error instanceof TypeError;
          alert('No se pudo enviar al PMS.\n\n' + (offline
            ? 'Comprueba que el PMS (Nexo Hotel) está abierto en este PC y que se ha reiniciado con reiniciar.bat y que el navegador permite el acceso a la red local.'
            : error.message));
        }
      };

  const renderDetail = () => {
        if (!selectedGroup) return null;
        const g = normalizeGroupData(selectedGroup);

        const commissionBreakdown = calculateTotal(g, true);
        const calculatedTotal = commissionBreakdown.total;
        const hotelName = g.Hotel_Asignado || g.Hotel || "N/A";
        const isCumbria = hotelName.toLowerCase().includes("cumbria");
        const currentRooms = ROOM_TYPES[g.Hotel_Asignado] || [];
        const hotelKey = isCumbria ? 'cumbria' : 'guadiana';
        const hotelCfg = (globalConfig && globalConfig[hotelKey]) || {};
        const hotelDefaults = HOTEL_DEFAULTS[hotelKey] || {};
        const hotelInfo = {
          address: hotelCfg.address || hotelDefaults.address || '',
          city: (hotelCfg.cp || hotelCfg.city) ? [hotelCfg.cp, hotelCfg.city].filter(Boolean).join(' - ') : (hotelDefaults.city || ''),
          phone: hotelCfg.tel || hotelDefaults.phone || '',
          email: hotelCfg.email || hotelDefaults.email || '',
          web: hotelCfg.web || hotelDefaults.web || ''
        };
        const contractPhase = g.contractClauseVersion ? window.NexusContractClauses.phaseForGroup(g) : null;
        // Estado real del grupo (el sello "Reserva confirmada" solo sale si de verdad lo está)
        const isGroupConfirmed = contractPhase ? contractPhase === "confirmation" : getBudgetLockedDetails(g).isConfirmed;
        const isHoldDoc = docMode === "confirmacion" && contractPhase === "hold";
        // La vista de confirmación es siempre un documento de confirmación (cabecera, saludo, total y firmas),
        // salvo en tentativa, que se muestra como bloqueo provisional
        const isConfirmationDoc = docMode === 'confirmacion' && !isHoldDoc;
        const brandHex = g.includeBothHotels ? '#1e293b' : (isCumbria ? '#1e3a8a' : '#9a3412');
        const docHotelLabel = g.includeBothHotels ? 'nuestros hoteles' : hotelName;
        const getBoardFullName = (board) => {
          const code = getBoardDisplayName(board);
          const match = BOARD_TYPES.find(b => b.startsWith(code + ' ('));
          return match ? match.slice(code.length + 2, -1) : '';
        };
        const modeKey = docMode === 'confirmacion' ? 'confirmationClauses' : 'clauses';
        const groupKey = docMode === 'confirmacion' ? 'clauses_conf' : 'clauses';
        const documentPaymentScopes = getPaymentScopes(g).map(scope => ({
          ...scope,
          total: scope.key ? g.seriesContractTotals?.[scope.key] ?? scope.total : scope.total,
          rows: resolvePaymentDates(g.PaymentPlan_JSON, scope.data).filter(row =>
            scope.key ? row.stayId === scope.key : true
          ),
          terms: releaseNotPast(coherentTerms(linkTermsToPlan(scope.key ? g.seriesOperationalTerms?.[scope.key] : g.operationalTerms,
            g.Es_Credito ? [] : resolvePaymentDates(g.PaymentPlan_JSON, scope.data).filter(row => scope.key ? row.stayId === scope.key : true))), scope.data)
        }));
        const independentConditions = documentPaymentScopes.some(scope => scope.key);
        const noReleaseInDoc = window.NexusContractClauses.hasNoRelease(g)
          || (isConfirmationDoc && window.NexusContractClauses.usesBudgetTerms(g, "confirmation") && window.NexusContractClauses.releaseIsSettled(g));
        const clauseTitle = title => noReleaseInDoc ? window.NexusContractClauses.textWithoutRelease(title) : title;
        // Opción del presupuesto: sin condiciones de pago ni release (la confirmación las muestra siempre).
        const hidePaymentsInDoc = docMode === 'presupuesto' && !!g.hidePaymentInQuote;

        const isCustomBudget = !!g.hasCustomClauses;
        const isCustomConf = !!g.hasCustomClausesConf;

        const getGeneralClauses = (mode = docMode) => {
          if (g.contractClauseVersion) return window.NexusContractClauses.clausesForPhase(
            // La vista de confirmación muestra siempre las cláusulas de confirmación (o de bloqueo si está en tentativa)
            mode === "confirmacion" ? (window.NexusContractClauses.phaseForGroup(g) === "hold" ? "hold" : "confirmation") : "budget"
          );
          const mKey = mode === 'confirmacion' ? 'confirmationClauses' : 'clauses';
          if (globalConfig && globalConfig[hotelKey] && Array.isArray(globalConfig[hotelKey][mKey]) && globalConfig[hotelKey][mKey].length > 0) return globalConfig[hotelKey][mKey];
          if (globalConfig && globalConfig.common && Array.isArray(globalConfig.common[mKey]) && globalConfig.common[mKey].length > 0) return globalConfig.common[mKey];
          return mode === 'confirmacion' ? CONF_DEFAULT_CLAUSES : BUDGET_DEFAULT_CLAUSES;
        };

        // Lógica de Fallback Multinivel para Cláusulas
        const getEffectiveClauses = () => {
          const isCustom = docMode === 'confirmacion' ? isCustomConf : isCustomBudget;
          // Las cláusulas personalizadas del grupo mandan siempre, también en grupos con plantilla contractual
          if (isCustom && Array.isArray(g[groupKey])) {
            const agreed = docMode === 'confirmacion' && window.NexusContractClauses.agreedClauses(g, isHoldDoc ? "hold" : "confirmation");
            return agreed || g[groupKey];
          }
          // Sin cláusulas propias de confirmación se aplican las pactadas en el presupuesto
          if (docMode === 'confirmacion') {
            const agreed = window.NexusContractClauses.agreedClauses(g, isHoldDoc ? "hold" : "confirmation");
            if (agreed) return agreed;
          }
          return getGeneralClauses(docMode);
        };
        // Las condiciones pactadas en el acuerdo sustituyen a las generales de pago y cancelación
        const applyAgreementTerms = (clauses) => {
          const stored = g.agreementTerms;
          const terms = stored && window.NexusIncentives ? { ...stored,
            payment: window.NexusIncentives.paymentText(stored), cancellation: window.NexusIncentives.cancellationText(stored),
            gratuity: window.NexusIncentives.gratuityText(stored) } : null;
          const restrictions = terms ? window.NexusIncentives.stayClauses(terms) : [];
          if (!terms || (!terms.payment && !terms.cancellation && !terms.gratuity && !restrictions.length) || !Array.isArray(clauses)) return clauses;
          const source = 'según el acuerdo comercial ' + (terms.year || '') + ' con ' + (terms.agency || 'la agencia');
          let paymentDone = false, cancellationDone = false;
          const options = stored.contractOptions || {};
          const fullStayCharges = options.noShow || options.earlyDeparture || stored.cancellationTiers?.some(t => t.fullStayCharges === true);
          const details = [];
          if (options.buffet) details.push('Las tarifas AD incluyen desayuno buffet.');
          if (options.twin) details.push('La habitación doble estándar dispone de dos camas individuales.');
          if (details.length) restrictions.push({ title: 'Habitaciones y desayuno', body: details.join(' ') });
          const result = clauses.map(clause => {
            const title = String(clause.title || '');
            if (fullStayCharges && /^Reducción de habitaciones, no shows y salidas anticipadas$/i.test(title)) {
              return { ...clause, title: 'Reducción de habitaciones',
                body: 'Las reducciones se solicitarán por escrito. Se aplicarán las condiciones de cancelación parcial del acuerdo a las habitaciones canceladas.' };
            }
            if (fullStayCharges && title === 'Confirmación definitiva') {
              return { ...clause, body: clause.body.replace('Las condiciones de cancelación, no show y modificaciones se detallarán en la confirmación definitiva.',
                'La reserva mantendrá las condiciones de cancelación, no presentación y salida anticipada del acuerdo comercial.') };
            }
            if (terms.payment && /pago/i.test(title) && !paymentDone) {
              paymentDone = true;
              return { ...clause, title: 'Forma de pago', body: 'Según el acuerdo comercial ' + (terms.year || '') + ' con ' + (terms.agency || 'la agencia') + '. ' + terms.payment + ' Los importes y fechas límite son los indicados en el apartado Condiciones de pago.' };
            }
            if (terms.cancellation && /cancelaci/i.test(title) && !cancellationDone) {
              cancellationDone = true;
              return { ...clause, title: 'Condiciones de cancelación', body: 'Según el acuerdo comercial ' + (terms.year || '') + ' con ' + (terms.agency || 'la agencia') + '.\n' + terms.cancellation };
            }
            return clause;
          });
          for (const clause of restrictions) {
            const index = result.findIndex(c => c.title === clause.title);
            if (index >= 0) result[index] = clause;
            else result.push(clause);
          }
          if (terms.gratuity) result.push({ title: 'Gratuidades', body: 'Según el acuerdo comercial ' + (terms.year || '') + ' con ' + (terms.agency || 'la agencia') + '. ' + terms.gratuity });
          if (terms.payment && !paymentDone) result.push({ title: 'Forma de pago', body: 'Según el ' + source.replace(/^según el /, '') + '. ' + terms.payment });
          if (terms.cancellation && !cancellationDone) result.push({ title: 'Condiciones de cancelación', body: 'Según el ' + source.replace(/^según el /, '') + '.\n' + terms.cancellation });
          return result;
        };
        // La confirmación redactada desde la ficha ya trae las condiciones del acuerdo
        const documentClauses = () => docMode === 'confirmacion' && window.NexusContractClauses.usesBudgetTerms(g, isHoldDoc ? 'hold' : 'confirmation')
          ? getEffectiveClauses() : documentClauses();
        const effectiveClauses = documentClauses();

        const handleSaveDocClauses = async (mode = 'presupuesto') => {
          const isBudget = mode === 'presupuesto';
          const targetDocId = g.uid || g.Reserva || g.id;
          const clausesToSave = isBudget ? tempClauses : tempClausesConf;
          const fieldKey = isBudget ? 'clauses' : 'clauses_conf';
          const flagKey = isBudget ? 'hasCustomClauses' : 'hasCustomClausesConf';

          // 1. Inmediatamente actualizar selectedGroup en el estado
          setSelectedGroup(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              [fieldKey]: clausesToSave,
              [flagKey]: true
            };
          });

          // 2. Inmediatamente actualizar groups en memoria
          setGroups(prevGroups => prevGroups.map(item => {
            if ((item.uid && item.uid === targetDocId) || (item.Reserva && item.Reserva === targetDocId)) {
              return {
                ...item,
                [fieldKey]: clausesToSave,
                [flagKey]: true
              };
            }
            return item;
          }));

          // 3. Salir del modo edición
          if (isBudget) {
            setIsEditingClauses(false);
          } else {
            setIsEditingClausesConf(false);
          }

          // 4. Guardar en Firestore SOLO para este grupo
          if (targetDocId) {
            try {
              await db.collection("groups").doc(targetDocId).set({
                [fieldKey]: clausesToSave,
                [flagKey]: true,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
              }, { merge: true });
            } catch (err) {
              console.error("Error al guardar cláusulas para el grupo:", err);
              alert("Error al guardar cláusulas en el servidor: " + (err.message || err));
            }
          }
        };

        const handleResetToGeneral = (mode = 'presupuesto') => {
          if (window.confirm("¿Desea restablecer las cláusulas a las condiciones generales del hotel para este grupo?")) {
            const general = getGeneralClauses(mode);
            if (mode === 'presupuesto') {
              setTempClauses(JSON.parse(JSON.stringify(general)));
            } else {
              setTempClausesConf(JSON.parse(JSON.stringify(general)));
            }
          }
        };

        // Función auxiliar para reemplazo de variables
        const parseClauseVariablesBase = (text, title = "") => {
          if (!text) return "";
          if (g.contractClauseVersion) return window.NexusContractClauses.resolveReferences(text, {
            hasPayments: documentPaymentScopes.some(scope => scope.rows.length > 0),
            credit: window.NexusContractClauses.isCredit(g),
            hasOperationalTerms: documentPaymentScopes.some(scope => scope.terms),
            releaseDate: !independentConditions && g.Com_Vencimiento_Rel ? formatDate(g.Com_Vencimiento_Rel) : ""
          });
          if (/^dep[oó]sito, pagos y release$/i.test(title.trim())) return 'Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos.';
          if ((g.operationalTerms || independentConditions) && /^rooming list y confirmación de menús$/i.test(title.trim())) {
            return "La rooming list definitiva, la confirmación de menús y la comunicación de alergias e intolerancias deberán remitirse en las fechas indicadas en Release y plazos operativos.";
          }
          let parsed = text.replace(/{PLAN_PAGOS}/g, "véase el apartado Condiciones de pago");

          // Cargar plan de pagos
          let plan = [];
          try {
            plan = JSON.parse(g.PaymentPlan_JSON || "[]");
          } catch(e){}

          const t = title.toLowerCase();
          const isDepositOrPayment = t.includes("depósito") || t.includes("deposito") || t.includes("pago") || t.includes("confirmaci");

          if (plan && plan.length > 0 && isDepositOrPayment) {
            const firstPayment = plan[0];
            const secondPayment = plan[1];

            // Reemplazar 30% estático con el depósito real
            if (calculatedTotal > 0) {
              parsed = parsed.replace(/30\s*%/g, firstPayment.percent + "% (" + formatNum(firstPayment.amount) + "€)");
              parsed = parsed.replace(/{DEP_30}/g, firstPayment.percent + "% (" + formatNum(firstPayment.amount) + "€)");
            } else {
              parsed = parsed.replace(/30\s*%/g, firstPayment.percent + "%");
              parsed = parsed.replace(/{DEP_30}/g, firstPayment.percent + "%");
            }

            if (secondPayment) {
              // Reemplazar 7 días o 7 dias con la antelación real
              parsed = parsed.replace(/7\s*días/gi, secondPayment.releaseDays + " días");
              parsed = parsed.replace(/7\s*dias/gi, secondPayment.releaseDays + " días");
              parsed = parsed.replace(/{RELEASE_7}/g, secondPayment.releaseDays + " días");

              // Reemplazar 50% o 100% estático con el segundo pago real
              if (calculatedTotal > 0) {
                parsed = parsed.replace(/50\s*%/g, secondPayment.percent + "% (" + formatNum(secondPayment.amount) + "€)");
                parsed = parsed.replace(/{DEP_50}/g, secondPayment.percent + "% (" + formatNum(secondPayment.amount) + "€)");
                parsed = parsed.replace(/100\s*%/g, secondPayment.percent + "% (" + formatNum(secondPayment.amount) + "€)");
                parsed = parsed.replace(/{DEP_100}/g, secondPayment.percent + "% (" + formatNum(secondPayment.amount) + "€)");
              } else {
                parsed = parsed.replace(/50\s*%/g, secondPayment.percent + "%");
                parsed = parsed.replace(/{DEP_50}/g, secondPayment.percent + "%");
                parsed = parsed.replace(/100\s*%/g, secondPayment.percent + "%");
                parsed = parsed.replace(/{DEP_100}/g, secondPayment.percent + "%");
              }
            }
          }

          if (calculatedTotal > 0) {
            parsed = parsed.replace(/{DEP_30}/g, formatNum(calculatedTotal * 0.3) + '€');
            parsed = parsed.replace(/{DEP_50}/g, formatNum(calculatedTotal * 0.5) + '€');
            parsed = parsed.replace(/{DEP_100}/g, formatNum(calculatedTotal) + '€');
          } else {
            parsed = parsed.replace(/{DEP_30}/g, '30% del total');
            parsed = parsed.replace(/{DEP_50}/g, '50% del total');
            parsed = parsed.replace(/{DEP_100}/g, '100% del total');
          }
          
          const getRelDate = (days) => {
            const date = getPaymentLimitDate(g, days);
            return date ? date.split("-").reverse().join("/") : "Pendiente de fijar";
          };

          parsed = parsed.replace(/{RELEASE_30}/g, noReleaseInDoc ? "la fecha acordada por escrito" : getRelDate(coherentTerms(g.operationalTerms || { release: 60 }).release));
          parsed = parsed.replace(/{RELEASE_15}/g, getRelDate(15));
          parsed = parsed.replace(/{RELEASE_7}/g, getRelDate(7));
          return parsed;
        };
        // Sin condiciones de pago en el presupuesto: las cláusulas no remiten a un apartado que no aparece.
        const parseClauseVariables = (text, title = "") => {
          const parsed = parseClauseVariablesWithPayments(text, title);
          return noReleaseInDoc ? window.NexusContractClauses.textWithoutRelease(parsed) : parsed;
        };
        const parseClauseVariablesWithPayments = (text, title = "") => {
          const base = parseClauseVariablesBase(text, title);
          if (!hidePaymentsInDoc || !base) return base;
          const cleanTitle = String(title || "").trim();
          if (/^dep[oó]sito, pagos y release$/i.test(cleanTitle) || /^forma de pago$/i.test(cleanTitle)) {
            return "Las condiciones de pago, depósito y release se indicarán en la confirmación de la reserva. Cuando se haya fijado un release, el cliente deberá comunicar por escrito el cupo que desea mantener en la fecha indicada. Las habitaciones liberadas expresamente dentro de ese plazo se podrán volver a comercializar sin gastos de cancelación.";
          }
          return base
            .replace(/(?:los )?indicad[oa]s en el apartado Condiciones de pago(?: del (?:presente )?documento)?/gi, "que se indiquen en la confirmación de la reserva")
            .replace(/v[ée]ase el apartado Condiciones de pago/gi, "se indicarán en la confirmación de la reserva")
            .replace(/en el plazo indicado para cada estancia/gi, "en el plazo que se indique en la confirmación")
            .replace(/en las fechas indicadas en Release y plazos operativos/gi, "en las fechas que se indiquen en la confirmación");
        };

        const activeRoomsMap = Object.entries(g.roomCounts || {}).reduce((acc, [type, count]) => {
          if (count > 0) {
            const lowerType = type.toLowerCase();
            acc[lowerType] = {
              original: acc[lowerType]?.original || type,
              count: (acc[lowerType]?.count || 0) + Number(count)
            }
          }
          return acc;
        }, {});

        const activeRooms = Object.values(activeRoomsMap).map(v => [v.original, v.count]);
        const dates = getCurrentStayDates(g);
        let calculatedPax = 0;
        activeRooms.forEach(([type, c]) => {
          const t = type.toUpperCase();
          let multiplier = 2;
          if (PAX_PER_ROOM[type] || PAX_PER_ROOM[t]) multiplier = PAX_PER_ROOM[type] || PAX_PER_ROOM[t];
          else if (t.includes('SUPL')) multiplier = 3;
          else if (t.includes('INDIVIDUAL') || t.includes('DUI') || t.includes('SINGLE')) multiplier = 1;
          else if (t.includes('TRIPLE')) multiplier = 3;
          else if (t.includes('CUADRUPLE') || t.includes('CUÁDRUPLE') || t.includes('FAMILIAR')) multiplier = 4;
          else if (t.includes('QUINTUPLE')) multiplier = 5;
          calculatedPax += (multiplier * c);
        });
        const totalPax = calculatedPax > 0 ? calculatedPax : (g["Pax."] || 0);
        const lockedInfo = getBudgetLockedDetails(g);
        const isConfirmedBudget = lockedInfo.isLocked;
        // La reserva puede haber cambiado en su ficha después de confirmar; este documento sale del presupuesto
        const ficha = (g.convertedToReservation && groups.find(item => String(item.Reserva) === String(g.convertedToReservation)))
          || groups.find(item => item.uid && item.uid === g.uid) || g;
        const fichaTotal = NexusUtils.parseNum(ficha["Importe(*)"]);
        const fichaDiffers = !/^(PRES|COT)-/i.test(String(ficha.Reserva || "")) && fichaTotal > 0 && Math.abs(fichaTotal - calculatedTotal) > 0.05;

        return (
          <div className="space-y-6 animate-fade-in w-full pb-10">
            {isConfirmationDoc && fichaDiffers && (
              <div className="no-print rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-sm text-rose-900" role="alert">
                <strong>No envíes esta confirmación.</strong> Aquí se ven los datos del presupuesto ({formatNum(calculatedTotal)} €), pero la reserva {ficha.Reserva} suma ahora {formatNum(fichaTotal)} €.{' '}
                <a className="font-bold underline" href={`Gestion-de-Grupos.html?reserva=${encodeURIComponent(ficha.Reserva)}`}>Abre la ficha del grupo</a> y genera la confirmación desde allí.
              </div>
            )}
            {isConfirmedBudget && (
              <div className={`border-2 px-6 py-4 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm print:hidden ${
                lockedInfo.isTentativa ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-emerald-50 border-emerald-300 text-emerald-950'
              }`}>
                <div className="flex items-center gap-3.5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md text-white ${
                    lockedInfo.isTentativa ? 'bg-amber-500 shadow-amber-200' : 'bg-emerald-600 shadow-emerald-200'
                  }`}>
                    <i className="fas fa-lock text-base"></i>
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider">
                      Presupuesto en {lockedInfo.label} — Modo Solo Consulta {lockedInfo.pmsId ? `(ID Reserva PMS: #${lockedInfo.pmsId})` : ''}
                    </h4>
                    <p className={`text-[11px] font-medium mt-0.5 ${lockedInfo.isTentativa ? 'text-amber-800' : 'text-emerald-800'}`}>
                      {lockedInfo.hasPmsId 
                        ? `Este presupuesto ya cuenta con ID de reserva del PMS (#${lockedInfo.pmsId}) y se encuentra en estado ${lockedInfo.label}. No se puede modificar; queda guardado exclusivamente como consulta.`
                        : `Este presupuesto está en estado ${lockedInfo.label} y se conserva como referencia histórica inmutable de consulta.`
                      } Para emitir cambios o generar una nueva oferta, utiliza la opción "Duplicar".
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => duplicateBudget(g, false)}
                  className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 flex items-center justify-center gap-2 shadow-md active:scale-95 text-white ${
                    lockedInfo.isTentativa ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-200' : 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-200'
                  }`}
                >
                  <i className="fas fa-copy"></i> Duplicar / Crear Nueva Oferta
                </button>
              </div>
            )}

            {/* HEADER DETALLE */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 print:hidden">
              <div className="flex items-center gap-4">
                <button onClick={() => setCurrentView('dashboard')} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 hover:text-slate-800 transition-all border border-slate-100 flex-shrink-0">
                  <i className="fas fa-arrow-left"></i>
                </button>
                <div>
                  <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block mb-1">
                    {hotelName} {g.Reserva ? `• ${g.Reserva}` : ''} {isConfirmedBudget ? `• [${lockedInfo.label} - SOLO CONSULTA]` : ''}
                  </label>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">{g["Nombre del Grupo"]}</h2>
                  <div className="mt-2 flex flex-col gap-1.5">
                    <p className="text-xs text-slate-400 flex flex-wrap items-center gap-3">
                      <span className="flex items-center gap-1.5"><i className="far fa-calendar text-slate-300"></i> {formatDate(g.Entrada)} a {formatDate(g.Salida)}</span>
                      <span className="text-slate-200">|</span>
                      <span className="flex items-center gap-1.5"><i className="fas fa-users text-slate-300"></i> {totalPax} pax</span>
                      <span className="text-slate-200">|</span>
                      <span className="text-indigo-600 font-bold">{formatNum(calculatedTotal)} €</span>
                    </p>
                    {(g.Com_Email_Contacto || g.Email || g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"] || g.Com_Nombre_Contacto || g.Persona_Contacto) && (
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight flex flex-wrap items-center gap-x-4 gap-y-1">
                        {(g.Com_Nombre_Contacto || g.Persona_Contacto) && (
                          <span className="flex items-center gap-1.5 text-slate-500">
                            <i className="far fa-user text-slate-300"></i> {g.Com_Nombre_Contacto || g.Persona_Contacto}
                          </span>
                        )}
                        {(g.Com_Email_Contacto || g.Email) && (
                          <a href={`mailto:${g.Com_Email_Contacto || g.Email}`} className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors">
                            <i className="far fa-envelope text-slate-300"></i> {g.Com_Email_Contacto || g.Email}
                          </a>
                        )}
                        {(g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"]) && (
                          <a href={`tel:${g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"]}`} className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors">
                            <i className="fas fa-phone-alt text-slate-300 text-[8px]"></i> {g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"]}
                          </a>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                {isConfirmedBudget ? (
                  <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Fase:</span>
                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm ${
                      lockedInfo.isTentativa
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}>
                      <i className="fas fa-lock text-[9px]"></i> {lockedInfo.label} (SOLO CONSULTA)
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2">Fase Actual:</span>
                    <select 
                      value={(g.Com_Estado_Interno || g.Estado || '').toUpperCase()} 
                      onChange={e => { 
                        const newStatus = e.target.value;
                        updateStatus(g.uid, newStatus);
                      }}
                      className="bg-white text-indigo-700 border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black outline-none focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer uppercase"
                    >
                      <option value="PRESUPUESTO">Presupuesto</option>
                      <option value="ENVIADO">Enviado</option>
                      <option value="SEGUIMIENTO">Seguimiento</option>
                      <option value="TENTATIVA">Tentativa</option>
                      <option value="CONFIRMADO">Confirmado</option>
                      <option value="CANCELADO">Cancelado</option>
                      <option value="DESESTIMADO">Desestimado</option>
                      <option value="CADUCADO">Caducado</option>
                    </select>
                  </div>
                )}

                {g.uid && (
                  <button
                    type="button"
                    onClick={() => sendToPmsTest(g)}
                    className="flex-1 md:flex-none px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                    title="Modo de pruebas: crea o actualiza el bloqueo del grupo en el PMS local (Nexo Hotel)"
                  >
                    <i className="fas fa-plug"></i> Enviar al PMS
                  </button>
                )}
                {isConfirmedBudget ? (
                  <button 
                    onClick={() => duplicateBudget(g, false)}
                    className={`flex-1 md:flex-none px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest border transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2 ${
                      lockedInfo.isTentativa
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}
                    title="Crea una nueva cotización editable a partir de esta referencia"
                  >
                    <i className="fas fa-copy"></i> Duplicar Presupuesto
                  </button>
                ) : (
                  <>
                    {(g.isRatesOnly || g.includeBothHotels || (g.isMultiSegment && g.segments && g.segments.length > 1)) && (
                      <button
                        type="button"
                        onClick={() => openAcceptOptionModal(g)}
                        className="flex-1 md:flex-none px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                        title="Selecciona la fecha, hotel y régimen que ha aceptado el cliente para generar el presupuesto cerrado"
                      >
                        <i className="fas fa-check-double"></i> Elegir Opción Aceptada
                      </button>
                    )}
                    <button 
                      onClick={() => { setFormData(g); setCurrentView('create'); }}
                      className="flex-1 md:flex-none px-6 py-3 bg-white hover:bg-slate-50 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-slate-200 transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                    >
                      <i className="fas fa-edit"></i> Editar Datos
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* SIDEBAR: CLIENTE Y CRM */}
              <div className="lg:col-span-4 space-y-6 print:hidden">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                      <i className="fas fa-users text-sm"></i>
                    </div>
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Datos de Contacto</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Empresa / Agencia</p>
                      <p className="text-sm font-black text-slate-800 uppercase">{g["Empresa/Agencia"] || "Venta Directa"}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Contacto</p>
                        <div className="flex items-center gap-3 bg-white border border-slate-100 p-3 rounded-xl">
                          <i className="far fa-user text-indigo-400"></i>
                          <span className="text-xs font-bold text-slate-600">{g.Com_Nombre_Contacto || g.Persona_Contacto || "No indicado"}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Email</p>
                        <div className="flex items-center gap-3 bg-white border border-slate-100 p-3 rounded-xl overflow-hidden">
                          <i className="far fa-envelope text-indigo-400"></i>
                          <span className="text-xs font-bold text-slate-600 truncate">{g.Com_Email_Contacto || g.Email || "No indicado"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {g.isRatesOnly && (
                  <div className="bg-indigo-50 border border-indigo-100/50 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                        <i className="fas fa-info-circle"></i>
                      </div>
                      <h4 className="text-xs font-black text-indigo-900 uppercase tracking-widest leading-none">Modo Solo Tarifas</h4>
                    </div>
                    <p className="text-xs text-indigo-700/80 leading-relaxed font-medium">
                      Este presupuesto se basa en una grid de tarifas informativas y no tiene un importe total cerrado.
                    </p>
                    <p className="text-xs text-indigo-700/80 leading-relaxed font-medium">
                      Si el cliente te confirma la distribución, haz clic en <strong>Editar Datos</strong>, selecciona <strong>"Con Distribución"</strong> y define el cupo de habitaciones para transferir los precios automáticamente.
                    </p>
                  </div>
                )}

                {/* SEGUIMIENTO & CHAT-STYLE NOTES */}
                <div id="budget-tracking-wall" className="bg-slate-900 rounded-3xl p-6 shadow-xl shadow-slate-200/50 flex flex-col h-full max-h-[600px]">
                   <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400">
                          <i className="fas fa-history text-sm"></i>
                        </div>
                        <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Muro de Seguimiento</h3>
                      </div>
                      <span className="text-[8px] font-black text-slate-500 uppercase">{(Array.isArray(g.tracking) ? g.tracking : []).length} Entradas</span>
                   </div>
                   
                   {/* Formulario Nueva Nota */}
                   <form onSubmit={addTrackingNote} className="mb-6">
                      <div className="relative group">
                        <textarea
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          placeholder="Añadir nota de seguimiento..."
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-12 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none min-h-[80px] custom-scrollbar"
                        />
                        <button 
                          type="submit"
                          disabled={!newNote.trim()}
                          className="absolute right-3 bottom-3 w-8 h-8 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-500 transition-all disabled:opacity-30 disabled:hover:bg-indigo-600"
                        >
                          <i className="fas fa-paper-plane text-[10px]"></i>
                        </button>
                      </div>
                   </form>

                   <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                     {g.Com_Notas && (
                       <div className="relative pl-6 border-l-2 border-amber-500/30 pb-4">
                         <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
                         <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
                           <div className="flex justify-between items-start mb-1">
                             <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Nota Principal</span>
                           </div>
                           <p className="text-xs text-amber-200/80 leading-relaxed whitespace-pre-wrap italic">{g.Com_Notas}</p>
                         </div>
                       </div>
                     )}

                     {!Array.isArray(g.tracking) || (g.tracking.length === 0 && !g.Com_Notas) ? (
                       <div className="py-10 text-center opacity-30">
                         <i className="fas fa-comments text-2xl mb-2 text-slate-400"></i>
                         <p className="text-[9px] font-black text-slate-500 uppercase">Sin historial aún</p>
                       </div>
                     ) : (
                       (Array.isArray(g.tracking) ? g.tracking : []).map((t, i) => (
                         <div key={t?.id || i} className="relative pl-6 border-l-2 border-white/5 pb-4 last:pb-0">
                           <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                           <div className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition-all group">
                             <div className="flex justify-between items-start mb-1">
                               <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">{t?.date || 'N/A'}</span>
                             </div>
                             <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{t?.text || ''}</p>
                           </div>
                         </div>
                       ))
                     )}
                   </div>
                </div>
              </div>

              {/* DOCUMENTO DE PROPUESTA */}
              <div className="lg:col-span-8 print:col-span-12">
                <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden text-slate-800 print:shadow-none print:border-none print:overflow-visible">
                  <div className="p-8 md:p-10 print:p-8" id="quote-document">
                    <div className={`flex items-center justify-between gap-6 border-b-2 pb-4 mb-8 print:mb-4 print:pb-3 ${g.includeBothHotels ? 'border-slate-800' : (isCumbria ? 'border-blue-900' : 'border-orange-600')}`}>
                      {g.includeBothHotels ? (
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <img
                            src="Logos/Sercotel Guadiana.jpg"
                            alt="Sercotel Guadiana"
                            className="max-h-16 print:max-h-12 w-auto object-contain"
                          />
                          <div className="h-10 w-px bg-slate-200"></div>
                          <img
                            src="Logos/Cumbria Spa&Hotel.jpg"
                            alt="Cumbria Spa & Hotel"
                            className="max-h-16 print:max-h-12 w-auto object-contain"
                          />
                        </div>
                      ) : (
                        <img
                          src={isCumbria ? "Logos/Cumbria Spa&Hotel.jpg" : "Logos/Sercotel Guadiana.jpg"}
                          alt={hotelName}
                          className="max-h-20 print:max-h-14 w-auto object-contain flex-shrink-0"
                        />
                      )}
                      <div className="text-right">
                        <h1 className={`text-xl md:text-2xl print:text-lg font-black uppercase tracking-tighter ${g.includeBothHotels ? 'text-slate-900' : (isCumbria ? 'text-blue-900' : 'text-orange-800')}`}>
                          {isConfirmationDoc
                            ? 'Confirmación de Grupo'
                            : isHoldDoc ? 'Bloqueo provisional'
                            : (g.includeBothHotels ? 'Propuesta Conjunta de Alojamiento' : 'Propuesta de Alojamiento')}
                        </h1>
                        {g.includeBothHotels && (
                          <p className="text-[10px] print:text-[8px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                            Sercotel Guadiana &amp; Cumbria Spa &amp; Hotel
                          </p>
                        )}
                        <p className="text-[10px] print:text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
                          Ref: {g.Reserva}
                          {(g.Presupuesto_Origen || g.sourceQuoteId) && String(g.Presupuesto_Origen || g.sourceQuoteId).trim() !== String(g.Reserva).trim() && (
                            <span className="ml-2 text-indigo-600 font-bold">
                              (Pto: {g.Presupuesto_Origen || g.sourceQuoteId})
                            </span>
                          )}
                        </p>
                        {isConfirmationDoc && isGroupConfirmed && (
                          <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] print:text-[7px] font-black uppercase tracking-widest" style={{WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                            <i className="fas fa-check-circle"></i> Reserva confirmada
                          </span>
                        )}
                      </div>
                    </div>

                    {g.isMultiSegment && g.segments && g.segments.length > 0 ? (
                      <div className="quote-summary grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 print:mb-4 bg-slate-50/60 p-3.5 print:p-2.5 rounded-xl border border-slate-200/70" style={{WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                        {(() => {
                          const stats = getSegmentStats(g.segments);
                          return (
                            <>
                              <div className="space-y-0.5">
                                <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest block">Cliente / Grupo</span>
                                <p className="text-xs print:text-[10px] font-bold text-slate-800 uppercase">{g["Nombre del Grupo"]}</p>
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest block">{g.segments.length === 1 ? 'Estancia' : `Estancias (${g.segments.length})`}</span>
                                {g.segments.length > 2 ? (() => {
                                  // Con muchas estancias no se repite la lista: el detalle está en "Distribución por estancias".
                                  const ins = g.segments.map(seg => toInputDate(seg.in)).filter(Boolean).sort();
                                  const outs = g.segments.map(seg => toInputDate(seg.out)).filter(Boolean).sort();
                                  return <p className="text-xs print:text-[10px] font-bold text-slate-800 leading-tight">Del {formatDate(ins[0])} al {formatDate(outs[outs.length - 1])}<span className="block text-[10px] print:text-[8px] font-semibold text-slate-400">Detalle en la distribución por estancias</span></p>;
                                })() : g.segments.map((seg, i) => (
                                  <p key={seg.id || i} className="text-xs print:text-[10px] font-bold text-slate-800 leading-tight">{formatDate(seg.in)} – {formatDate(seg.out)}</p>
                                ))}
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest block">Total Pax</span>
                                <p className="text-xs print:text-[10px] font-bold text-slate-800">{stats.totalPax} personas</p>
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest block">Habitaciones</span>
                                <p className="text-xs print:text-[10px] font-bold text-slate-800">{stats.maxSimultaneous} hab. · {stats.roomNights} hab./noche</p>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="quote-summary grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 print:mb-6">
                        <div className="space-y-0.5">
                          <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Cliente / Grupo</span>
                          <p className="text-xs print:text-[10px] font-bold text-slate-800 uppercase">{g["Nombre del Grupo"]}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Estancia</span>
                          <p className="text-xs print:text-[10px] font-bold text-slate-800">{formatDate(g.Entrada)} - {formatDate(g.Salida)}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Pax Estimados</span>
                          <p className="text-xs print:text-[10px] font-bold text-slate-800">{totalPax} personas</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Noches</span>
                          <p className="text-xs print:text-[10px] font-bold text-slate-800">{dates.length} {dates.length === 1 ? 'noche' : 'noches'}</p>
                        </div>
                      </div>
                    )}

                    {(g.Com_Nombre_Contacto || g.Persona_Contacto || g.Com_Email_Contacto || g.Email || g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"]) && (
                      <div className="quote-contact grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 print:mb-6 border-t border-slate-50 pt-4">
                        {(g.Com_Nombre_Contacto || g.Persona_Contacto) && (
                          <div className="space-y-0.5">
                            <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Contacto</span>
                            <p className="text-xs print:text-[10px] font-bold text-slate-800 uppercase">{g.Com_Nombre_Contacto || g.Persona_Contacto}</p>
                          </div>
                        )}
                        {(g.Com_Email_Contacto || g.Email) && (
                          <div className="space-y-0.5">
                            <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Email</span>
                            <p className="text-xs print:text-[10px] font-bold text-slate-800">{g.Com_Email_Contacto || g.Email}</p>
                          </div>
                        )}
                        {(g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"]) && (
                          <div className="space-y-0.5">
                            <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Teléfono</span>
                            <p className="text-xs print:text-[10px] font-bold text-slate-800">{g.Com_Telefono_Contacto || g.Telefono || g["Tel\u00c3\u00a9fono"]}</p>
                          </div>
                        )}
                        {g["Empresa/Agencia"] && g["Empresa/Agencia"] !== "Venta Directa" && (
                          <div className="space-y-0.5">
                            <span className="text-[9px] print:text-[7px] font-black text-slate-400 uppercase tracking-widest">Empresa / Agencia</span>
                            <p className="text-xs print:text-[10px] font-bold text-slate-800 uppercase">{g["Empresa/Agencia"]}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <p className="quote-intro text-xs text-slate-600 leading-relaxed mb-5 print:mb-3">
                      {isHoldDoc ? (
                        <>Bloqueo provisional para <strong>{g["Nombre del Grupo"]}</strong> en {docHotelLabel}, sujeto a los plazos y condiciones indicados.</>
                      ) : isConfirmationDoc ? (
                        <>Nos complace confirmar la reserva del grupo <strong className="text-slate-800">{g["Nombre del Grupo"]}</strong> en {docHotelLabel}, en las fechas y condiciones que se detallan a continuación.</>
                      ) : (
                        <>Gracias por su interés en {docHotelLabel}. Le presentamos nuestra propuesta para el grupo <strong className="text-slate-800">{g["Nombre del Grupo"]}</strong>, preparada según las fechas y la distribución solicitadas.</>
                      )}
                    </p>

                    {g.isMultiSegment && g.segments && g.segments.length > 0 && (
                      <div className="space-y-3 mb-6 print:mb-4">
                        <h3 className={`text-xs print:text-[10px] font-black uppercase tracking-widest border-l-4 ${g.includeBothHotels ? 'border-slate-700 text-slate-700' : (isCumbria ? 'border-blue-900 text-blue-900' : 'border-orange-600 text-orange-800')} pl-3`}>
                          Distribución por Estancias
                        </h3>
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                          <table className="w-full text-left border-collapse text-xs print:text-[9.5px]">
                            <thead>
                              <tr className="bg-slate-50 text-slate-500 font-black text-[10px] print:text-[8px] uppercase tracking-widest border-b border-slate-200">
                                <th className="py-2.5 px-3 print:py-1.5 print:px-2 w-10 text-center">#</th>
                                <th className="py-2.5 px-3 print:py-1.5 print:px-2">Pax</th>
                                <th className="py-2.5 px-3 print:py-1.5 print:px-2">Entrada</th>
                                <th className="py-2.5 px-3 print:py-1.5 print:px-2">Salida</th>
                                <th className="py-2.5 px-3 print:py-1.5 print:px-2 text-center">Noches</th>
                                <th className="py-2.5 px-3 print:py-1.5 print:px-2">Distribución</th>
                                {g.segments.some(s => clientSegmentNote(s)) && <th className="py-2.5 px-3 print:py-1.5 print:px-2">Notas</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {g.segments.map((seg) => {
                                const segNights = seg.in && seg.out ? generateDates(seg.in, seg.out) : [];
                                const nightsCount = segNights.length;
                                const offNights = segNights.filter(d => isNightUnavailable(g, d));
                                const allOff = nightsCount > 0 && offNights.length === nightsCount;
                                return (
                                  <tr key={seg.id} className={allOff ? 'bg-rose-50' : 'hover:bg-slate-50/50'} style={allOff ? { backgroundColor: '#fff1f2', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } : undefined}>
                                    <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-center font-black text-slate-500">{seg.id}</td>
                                    <td className="py-2.5 px-3 print:py-1.5 print:px-2 font-bold text-slate-700">{seg.pax} pax</td>
                                    <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-slate-700 font-medium">{formatDate(seg.in)}</td>
                                    <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-slate-700 font-medium">{formatDate(seg.out)}</td>
                                    <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-center font-bold text-slate-700">{nightsCount}</td>
                                    <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-slate-700">
                                      {allOff ? (
                                        <span className="font-black uppercase tracking-wider text-rose-700 text-[10px] print:text-[8px]">Sin disponibilidad</span>
                                      ) : (() => {
                                        const allocs = seg.roomAllocations && seg.roomAllocations.length > 0
                                          ? seg.roomAllocations
                                          : [{ pax: seg.pax || 1, rooms: seg.rooms || seg.pax || 1, roomType: seg.roomType || 'DOBLE DE USO INDIVIDUAL' }];
                                        return <>
                                          {allocs.map((a, i) => (
                                            <div key={i} className="mb-0.5 last:mb-0 font-medium">
                                              {a.rooms} {Number(a.rooms) === 1 ? 'hab.' : 'habs.'} {getRoomDisplayName(a.roomType).toLowerCase()}
                                            </div>
                                          ))}
                                          {offNights.length > 0 && (
                                            <div className="mt-0.5 font-black text-rose-700 text-[10px] print:text-[8px]">Sin disponibilidad la noche del {offNights.map(formatDate).join(', ')}</div>
                                          )}
                                        </>;
                                      })()}
                                    </td>
                                    {g.segments.some(s => clientSegmentNote(s)) && <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-slate-500 italic text-[11px] print:text-[9px]">{clientSegmentNote(seg)}</td>}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    <div className="quote-economic space-y-5 print:space-y-3">
                      <h3 className="text-xs print:text-[10px] font-black text-slate-600 uppercase tracking-widest border-l-4 border-slate-700 pl-3">Itinerario y Condiciones Económicas</h3>
                      {g.averageStayCondition && (
                        g.isMultiSegment && Array.isArray(g.segments) && g.segments.length > 1 ? (
                          <div className="quote-stay-condition rounded-xl border border-slate-200 bg-slate-50 p-3 print:p-2 text-xs print:text-[9px] text-slate-700 break-inside-avoid">
                            <strong>Tarifa calculada para las estancias completas indicadas</strong> ({g.segments.map(s => `${formatDate(s.in)}–${formatDate(s.out)}`).join(' y ')}). Cualquier modificación de fechas o reducción de noches requerirá recalcular la tarifa.
                          </div>
                        ) : (
                          <div className="quote-stay-condition rounded-xl border border-amber-200 bg-amber-50 p-4 print:p-2 text-xs print:text-[9px] text-slate-800 break-inside-avoid">
                            <strong>{isConfirmationDoc ? 'Precio confirmado' : 'Oferta válida'} para una estancia mínima de {g.averageStayCondition.nights} noches.</strong> Tarifa media calculada para la estancia completa en las fechas {g.averageStayCondition.dates.map(formatDate).join(', ')}. Cualquier reducción o cambio de fechas requiere recalcular la tarifa; este precio medio no se mantiene para una estancia diferente.
                          </div>
                        )
                      )}
                      {dates.length > 0 || g.isRatesOnly ? (
                        g.isRatesOnly ? (
                          <div className="space-y-6 print:space-y-4">
                            {(() => {
                              const parsedY = g.Entrada ? new Date(toInputDate(g.Entrada)).getFullYear() : 2027;
                              const targetY = (!isNaN(parsedY) && parsedY >= 2020 && parsedY <= 2100) ? parsedY : 2027;
                              const primaryGrid = (g.ratesOnlyGrid && Object.keys(g.ratesOnlyGrid).length > 0)
                                ? g.ratesOnlyGrid
                                : getOfficialTariffsGrid(hotelName, targetY);
                              const secHotel = getAlternateHotel(hotelName);
                              const secIsCumbria = secHotel.toLowerCase().includes("cumbria");
                              const secRoomsList = (ROOM_TYPES[secHotel] || ROOM_TYPES["Cumbria Spa&Hotel"] || []);
                              const secondaryGrid = (g.secondaryRatesOnlyGrid && Object.keys(g.secondaryRatesOnlyGrid).length > 0)
                                ? g.secondaryRatesOnlyGrid
                                : getOfficialTariffsGrid(secHotel, targetY);

                              const renderRatesTable = (hName, hIsCumbria, hRooms, hGrid, hideFooter, hiddenCols = (g.hiddenGridCols || [])) => {
                                const visibleRooms = hRooms.filter(r => !hiddenCols.includes(r));
                                return (
                                  <div key={hName} className="overflow-hidden print:overflow-visible rounded-xl border border-slate-200 text-xs print:text-[9.5px] bg-white break-inside-avoid">
                                    {g.includeBothHotels && (
                                      <div className={`px-3.5 py-2 print:py-1.5 flex items-center justify-between border-b ${hIsCumbria ? 'bg-slate-900 text-white border-slate-800' : 'bg-amber-900 text-amber-50 border-amber-800'}`} style={{backgroundColor: hIsCumbria ? '#0f172a' : '#78350f', color: 'white', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                                        <span className="text-[11px] print:text-[9px] font-black uppercase tracking-widest">
                                          {hIsCumbria ? 'Cumbria Spa & Hotel' : 'Sercotel Guadiana'}
                                        </span>
                                      </div>
                                    )}
                                    <table className="w-full text-left border-collapse">
                                      <thead>
                                        <tr className={`${g.includeBothHotels ? 'bg-slate-50 text-slate-600 border-b border-slate-200' : (hIsCumbria ? 'bg-slate-900 text-white border-b border-blue-950' : 'bg-amber-950 text-amber-50 border-b border-orange-950')} font-black text-[10px] print:text-[8px] uppercase tracking-widest`} style={g.includeBothHotels ? {backgroundColor: '#f8fafc', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'} : {backgroundColor: hIsCumbria ? '#0f172a' : '#451a03', color: 'white', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                                          <th className="py-2.5 px-3 print:py-1.5 print:px-2 font-extrabold">Régimen</th>
                                          {visibleRooms.map(room => (
                                            <th key={room} className="py-2.5 px-3 print:py-1.5 print:px-2 text-center font-extrabold">{getRoomDisplayName(room)}</th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {BOARD_TYPES.filter(b => !(g.hiddenGridRows || []).includes(b.split(' ')[0])).map((board, idx) => {
                                          const boardKey = board.split(' ')[0];
                                          const hasPrices = visibleRooms.some(room => hGrid?.[boardKey]?.[room]);
                                          if (!hasPrices) return null;
                                          return (
                                            <tr key={board} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}>
                                              <td className="py-2.5 px-3 print:py-1.5 print:px-2 align-middle font-bold text-slate-800 uppercase tracking-tight">{getBoardDisplayName(board)}</td>
                                              {visibleRooms.map(room => {
                                                const price = hGrid?.[boardKey]?.[room];
                                                return (
                                                  <td key={room} className="py-2.5 px-3 print:py-1.5 print:px-2 text-center align-middle">
                                                    {price ? (
                                                      <span className="inline-block whitespace-nowrap px-2.5 py-0.5 rounded-md bg-slate-100/80 text-slate-900 text-xs print:text-[9.5px] font-extrabold tabular-nums" style={{WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact', whiteSpace: 'nowrap'}}>
                                                        {formatNum(price)}{'\u00A0'}€
                                                      </span>
                                                    ) : (
                                                      <span className="text-slate-300 font-medium">-</span>
                                                    )}
                                                  </td>
                                                );
                                              })}
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                    {!hideFooter && (
                                      <div className="bg-slate-50 text-slate-500 border-t border-slate-100 px-4 py-2 print:py-1.5 text-center uppercase tracking-widest text-[9px] print:text-[7.5px] font-bold" style={{backgroundColor: '#f8fafc', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                                        Tarifas por habitación y noche · IVA incluido
                                      </div>
                                    )}
                                  </div>
                                );
                              };

                              if (g.splitRatesBySegment && g.isMultiSegment && Array.isArray(g.segments) && g.segments.length > 1) {
                                return (
                                  <div className="space-y-4 print:space-y-3">
                                    {g.segments.map((seg, segIdx) => {
                                      const segKey = String(seg.id || segIdx + 1);
                                      const segEntry = (g.segmentRatesOnlyGrids || {})[segKey] || {};
                                      const segPrimary = (segEntry.primary && Object.keys(segEntry.primary).length > 0) ? segEntry.primary : primaryGrid;
                                      const segSecondary = (segEntry.secondary && Object.keys(segEntry.secondary).length > 0) ? segEntry.secondary : secondaryGrid;
                                      const segNightsCount = seg.in && seg.out ? generateDates(seg.in, seg.out).length : 0;
                                      return (
                                        <div key={segKey} className="space-y-2 print:space-y-1.5 break-inside-avoid">
                                          <div className="flex items-center justify-between px-3.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-800" style={{backgroundColor: '#f1f5f9', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                                            <span className="text-[11px] print:text-[9px] font-black uppercase tracking-wider">
                                              Estancia {segIdx + 1}: {formatDate(seg.in)} – {formatDate(seg.out)}
                                            </span>
                                            <span className="text-[10px] print:text-[8px] font-bold text-slate-500 uppercase tracking-wider">
                                              {segNightsCount} {segNightsCount === 1 ? 'noche' : 'noches'} · {seg.pax || 0} pax
                                            </span>
                                          </div>
                                          <div className={g.includeBothHotels ? "grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3 print:gap-2.5" : ""}>
                                            {renderRatesTable(hotelName + '-' + segKey, isCumbria, currentRooms, segPrimary, true)}
                                            {g.includeBothHotels && renderRatesTable(secHotel + '-' + segKey, secIsCumbria, secRoomsList, segSecondary, true, getSecondaryHiddenCols(g))}
                                          </div>
                                        </div>
                                      );
                                    })}
                                    <p className="text-center uppercase tracking-widest text-[9px] print:text-[7.5px] font-bold text-slate-400 pt-1">
                                      Tarifas por habitación y noche · IVA incluido
                                    </p>
                                  </div>
                                );
                              }

                              if (g.includeBothHotels) {
                                return (
                                  <div className="space-y-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4 print:gap-3">
                                      {renderRatesTable(hotelName, isCumbria, currentRooms, primaryGrid, true)}
                                      {renderRatesTable(secHotel, secIsCumbria, secRoomsList, secondaryGrid, true, getSecondaryHiddenCols(g))}
                                    </div>
                                    <p className="text-center uppercase tracking-widest text-[9px] print:text-[7.5px] font-bold text-slate-400 pt-1">
                                      Tarifas por habitación y noche · IVA incluido
                                    </p>
                                  </div>
                                );
                              }

                              return renderRatesTable(hotelName, isCumbria, currentRooms, primaryGrid, false);
                            })()}
                          </div>
                        ) : (
                          <div className="overflow-hidden print:overflow-visible rounded-2xl border border-slate-100 text-xs print:text-[10px]">
                            <table className="quote-service-table w-full text-left border-collapse">
                              <colgroup><col style={{width:'14%'}} /><col style={{width:'24%'}} /><col style={{width:'48%'}} /><col style={{width:'14%'}} /></colgroup>
                              <thead>
                                <tr className="bg-slate-50 text-slate-500 font-black text-[10px] print:text-[8px] uppercase tracking-widest border-b border-slate-100">
                                  <th className="px-3 py-2 print:py-1 print:px-2">Noche</th>
                                  <th className="px-3 py-2 print:py-1 print:px-2">Régimen</th>
                                  <th className="px-3 py-2 print:py-1 print:px-2">Habitaciones · precio hab./noche</th>
                                  <th className="px-3 py-2 print:py-1 print:px-2 text-right">Subtotal</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {dates.flatMap((date, idx) => {
                                   if (isNightUnavailable(g, date)) {
                                     // Con tabla de estancias, la falta de disponibilidad ya se indica allí.
                                     if (g.isMultiSegment && Array.isArray(g.segments) && g.segments.length > 0) return [];
                                     return [(
                                       <tr key={`${date}-unavailable`} className="bg-rose-50" style={{backgroundColor: '#fff1f2', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'}}>
                                         <td className="px-3 py-2 print:py-1 print:px-2 align-top font-bold text-slate-800">{formatDate(date)}</td>
                                         <td className="px-3 py-2 print:py-1 print:px-2 align-top text-rose-700 font-black uppercase text-[10px] print:text-[8px] tracking-widest" colSpan={2}>Sin disponibilidad para esta fecha</td>
                                         <td className="px-3 py-2 print:py-1 print:px-2 align-top text-right font-black text-rose-700">—</td>
                                       </tr>
                                     )];
                                   }
                                   let subtotalDate = 0;
                                   const config = g.dailyConfig?.[date] || {};
                                   const boardTitle = config.board || g.Regimen || '';

                                   const dailyExtrasRows = (g.extraCharges || []).filter(ext => {
                                      const sc = ext.scope || ext.date;
                                      return sc === date || sc === 'daily';
                                    }).map((ext, extIdx) => {
                                       const u = ext.units !== undefined && ext.units !== '' ? Number(ext.units) : (ext.pax || 0);
                                       const up = ext.unitPrice !== undefined && ext.unitPrice !== '' ? Number(ext.unitPrice) : Number(ext.price || 0);
                                       const px = (u > 0 ? u : 1) * up;
                                       const isDaily = (ext.scope === 'daily' || ext.date === 'daily');
                                       const typeLabel = ext.chargeType === 'pax' ? 'pax' : (ext.chargeType === 'room' ? 'hab.' : 'ud.');
                                       return (
                                          <tr key={`ext-${date}-${extIdx}`} className="bg-slate-50 border-t border-slate-100">
                                            <td className="px-3 py-2 print:py-1 print:px-2 align-top font-bold text-slate-800">{formatDate(date)}</td>
                                            <td className="px-3 py-2 print:py-1 print:px-2 align-top text-slate-500 font-black uppercase text-[9px] tracking-widest italic opacity-60">
                                              {isDaily ? 'Extra Diario' : 'Cargo Extra'}
                                            </td>
                                            <td className="px-3 py-2 print:py-1 print:px-2 text-slate-600 font-bold italic">
                                              {ext.description || ext.concept} ({u > 0 ? u : 1} {typeLabel} x {formatNum(up)}€)
                                            </td>
                                            <td className="px-3 py-2 print:py-1 print:px-2 align-top text-right font-black text-slate-800 tabular-nums">{formatNum(px)} €</td>
                                          </tr>
                                       );
                                    });

                                    const roomListItems = activeRooms.map(([type, count]) => {
                                     const typeKey = type.toUpperCase();
                                     const currentCount = config.counts && config.counts[typeKey] !== undefined && config.counts[typeKey] !== ''
                                       ? Number(config.counts[typeKey])
                                       : count;

                                     if (currentCount <= 0) return null;

                                     let price = 0;
                                     let gratuities = 0;
                                     let lineSubtotal = 0;
                                     let roomBoard = '';

                                     if (config.prices) {
                                        const pk = Object.keys(config.prices).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                                        if (pk !== undefined) {
                                           price = Number(config.prices[pk] || 0);
                                           
                                           const tk = Object.keys(config).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                                           if (tk && config[tk]) {
                                              roomBoard = config[tk]?.board || '';
                                           }
                                           
                                           const gratKey = config.gratuities ? Object.keys(config.gratuities).find(k => k.trim().toLowerCase() === type.trim().toLowerCase()) : null;
                                           gratuities = gratKey ? parseInt(config.gratuities[gratKey] || 0) : 0;
                                           
                                           lineSubtotal = Math.max(0, currentCount - gratuities) * price;
                                        }
                                     } else {
                                        const tk = Object.keys(config).find(k => k.trim().toLowerCase() === type.trim().toLowerCase());
                                        if (tk && config[tk]) {
                                           price = parseFloat(config[tk].price || 0);
                                           roomBoard = config[tk].board || '';
                                           gratuities = parseInt(config[tk].gratuities || 0);
                                           lineSubtotal = Math.max(0, currentCount - gratuities) * price;
                                        }
                                     }
                                     if (price === 0 && lineSubtotal === 0 && gratuities === 0) return null;

                                     subtotalDate += lineSubtotal;
                                     return (
                                       <li key={type} className="text-slate-600 leading-snug">
                                         <div className="flex flex-wrap items-baseline gap-x-2">
                                           <span className="text-slate-700">{currentCount} × {getRoomDisplayName(type)}{roomBoard && roomBoard !== boardTitle ? ` (${getBoardDisplayName(roomBoard)})` : ''}</span>
                                           <span className="text-slate-400 tabular-nums whitespace-nowrap">a {formatNum(price)} €</span>
                                           {gratuities > 0 && <span className="text-emerald-700 font-bold text-[10px] whitespace-nowrap">({gratuities} gratis)</span>}
                                           <span className="ml-auto text-slate-500 tabular-nums whitespace-nowrap">{formatNum(lineSubtotal)} €</span>
                                         </div>
                                       </li>
                                     );
                                   }).filter(Boolean);

                                   if (roomListItems.length === 0) {
                                     return dailyExtrasRows;
                                   }

                                   const roomRow = (
                                     <tr key={`${date}-base`} className="group hover:bg-slate-50/50">
                                       <td className="px-3 py-2 print:py-1 print:px-2 align-top font-bold text-slate-800">{formatDate(date)}</td>
                                       <td className="px-3 py-2 print:py-1 print:px-2 align-top">
                                         <span className="font-black" style={{color: brandHex}}>{getBoardDisplayName(boardTitle) || boardTitle}</span>
                                         {getBoardFullName(boardTitle) && <span className="block text-[10px] text-slate-500 font-semibold">{getBoardFullName(boardTitle)}</span>}
                                       </td>
                                       <td className="px-3 py-2 print:py-1 print:px-2">
                                         <ul className="text-[11px] print:text-[9px]">
                                           {roomListItems}
                                         </ul>
                                       </td>
                                       <td className="px-3 py-2 print:py-1 print:px-2 align-bottom text-right font-black text-slate-800 tabular-nums">{formatNum(subtotalDate)} €</td>
                                     </tr>
                                   );

                                   return [roomRow, ...dailyExtrasRows];
                                })}

                                {(g.extraCharges || []).filter(ext => {
                                   const sc = ext.scope || ext.date;
                                   return !sc || sc === 'total' || sc === 'Todas' || (!dates.includes(sc) && sc !== 'daily');
                                 }).map((ext, idx) => {
                                   const specificDate = ext.scope || ext.date;
                                   const isDatedCharge = /^\d{4}-\d{2}-\d{2}$/.test(specificDate || '');
                                   const u = ext.units !== undefined && ext.units !== '' ? Number(ext.units) : (ext.pax || 0);
                                   const up = ext.unitPrice !== undefined && ext.unitPrice !== '' ? Number(ext.unitPrice) : parseFloat(ext.price || 0);
                                   const px = (u > 0 ? u : 1) * up;
                                   const typeLabel = ext.chargeType === 'pax' ? 'pax' : (ext.chargeType === 'room' ? 'hab.' : 'ud.');
                                   return (
                                     <tr key={`ext-global-${idx}`} className="bg-indigo-50/30 border-t border-indigo-100/50 italic">
                                       <td className="px-3 py-2 print:py-1 print:px-2 align-top font-bold text-indigo-900">{isDatedCharge ? `${specificDate === toInputDate(g.Salida) ? 'Salida' : 'Día'} ${formatDate(specificDate)}` : 'Estancia Completa'}</td>
                                       <td className="px-3 py-2 print:py-1 print:px-2 align-top text-indigo-400 font-black uppercase text-[9px] tracking-widest">{isDatedCharge ? 'Extra puntual' : 'Extra Global'}</td>
                                       <td className="px-3 py-2 print:py-1 print:px-2 text-indigo-800 font-bold">{ext.description || ext.concept} ({u > 0 ? u : 1} {typeLabel} x {formatNum(up)}€)</td>
                                       <td className="px-3 py-2 print:py-1 print:px-2 align-bottom text-right font-black text-indigo-900 tabular-nums">{formatNum(px)} €</td>
                                     </tr>
                                   );
                                 })}
                               </tbody>
                               <tbody className="quote-totals font-black break-inside-avoid print:break-inside-avoid">
                                 {(() => {
                                   const docBreakdown = {
                                     descuentos: parseFloat(g.Descuentos) || 0,
                                     totalNet: calculatedTotal
                                   };
                                   docBreakdown.totalGross = commissionBreakdown.grossTotal + docBreakdown.descuentos;
                                   const hasDiscount = (docBreakdown.descuentos || 0) > 0;
                                   const gross = docBreakdown.totalGross;
                                   const net = docBreakdown.totalNet;

                                   if (hasDiscount || commissionBreakdown.commissionDeduction > 0) {
                                     return (
                                       <>
                                         <tr className="border-b border-slate-700/50 text-slate-300">
                                           <td colSpan="3" className="px-6 py-4 print:py-2 print:px-3 text-right uppercase tracking-widest text-[10px] print:text-[8px]">Subtotal antes de descuentos:</td>
                                           <td className="px-6 py-4 print:py-2 print:px-3 text-right tabular-nums whitespace-nowrap">{formatNum(gross)} €</td>
                                         </tr>
                                         {hasDiscount && (
                                           <tr className="border-b border-slate-700/50 text-rose-300">
                                             <td colSpan="3" className="px-6 py-3 print:py-1.5 print:px-3 text-right uppercase tracking-widest text-[10px] print:text-[8px]">- Descuentos aplicados:</td>
                                             <td className="px-6 py-3 print:py-1.5 print:px-3 text-right tabular-nums whitespace-nowrap">-{formatNum(docBreakdown.descuentos)} €</td>
                                           </tr>
                                         )}
                                         {commissionBreakdown.commissionDeduction > 0 && (
                                           <tr className="border-b border-slate-700/50 text-indigo-300">
                                             <td colSpan="3" className="px-6 py-3 print:py-1.5 print:px-3 text-right text-[10px]">− Comisión de agencia ({formatNum(g.agencyCommissionPercent)}% sobre {formatNum(commissionBreakdown.commissionBase)} €):</td>
                                             <td className="px-6 py-3 print:py-1.5 print:px-3 text-right whitespace-nowrap">−{formatNum(commissionBreakdown.commissionDeduction)} €</td>
                                           </tr>
                                         )}
                                         <tr className="quote-total-row" style={{borderTop: `2px solid ${brandHex}`}}>
                                           <td colSpan="3" className="px-6 py-5 print:py-3 print:px-3 text-right uppercase tracking-[0.2em] text-xs print:text-[10px] font-black">{isConfirmationDoc ? 'Total confirmado' : 'Total presupuesto'} <span className="normal-case tracking-normal font-semibold text-slate-400">(IVA incluido)</span>:</td>
                                           <td className="px-6 py-5 print:py-3 print:px-3 text-right text-xl print:text-lg tabular-nums whitespace-nowrap" style={{fontWeight:800, color: brandHex}}>{formatNum(net)} €</td>
                                         </tr>
                                       </>
                                     );
                                   }

                                   return (
                                     <tr className="quote-total-row" style={{borderTop: `2px solid ${brandHex}`}}>
                                       <td colSpan="3" className="px-6 py-5 print:py-3 print:px-3 text-right uppercase tracking-[0.2em] text-xs print:text-[10px] font-black">{isConfirmationDoc ? 'Total confirmado' : 'Total presupuesto'} <span className="normal-case tracking-normal font-semibold text-slate-400">(IVA incluido)</span>:</td>
                                       <td className="px-6 py-5 print:py-3 print:px-3 text-right text-xl print:text-lg tabular-nums whitespace-nowrap" style={{fontWeight:800, color: brandHex}}>{formatNum(calculatedTotal)} €</td>
                                     </tr>
                                   );
                                 })()}
                              </tbody>
                            </table>
                          </div>
                        )) : (
                        <div className="bg-slate-50 p-8 rounded-2xl text-center border border-slate-200">
                          <p className="text-lg font-black text-indigo-700">{formatNum(calculatedTotal)} € (Total Estimado)</p>
                          <p className="text-xs text-slate-400 mt-2">Detalle de noches no configurado aún.</p>
                        </div>
                      )}

                      {independentConditions && !hidePaymentsInDoc && (
                        <p className="text-xs font-bold text-slate-700">
                          Las condiciones de contratación se aplican de forma independiente a cada estancia de la serie.
                        </p>
                      )}
                      {!hidePaymentsInDoc && documentPaymentScopes.filter(scope => scope.rows.length || scope.terms || scope.key).map(scope => (
                        <section key={scope.key || "joint"} className={scope.label ? "quote-stay-block break-inside-avoid rounded-2xl print:rounded-lg border border-slate-300 overflow-hidden" : "space-y-2 break-inside-avoid"}>
                          {scope.label && (
                            <h4 className="quote-stay-head flex items-center justify-between gap-3 px-4 py-2 text-xs font-black text-slate-800 bg-slate-100 border-b border-slate-300" style={{ borderLeft: `4px solid ${brandHex}` }}>
                              <span>{scope.label} · {formatDate(scope.data.Entrada)} – {formatDate(scope.data.Salida)}</span>
                              <span className="whitespace-nowrap">{formatNum(scope.total)} €</span>
                            </h4>
                          )}
                          {scope.rows.length > 0 && (
                            <div className="quote-payment-plan rounded-2xl border border-slate-100 overflow-hidden print:overflow-visible">
                              <h4 className="bg-slate-50 px-4 py-2 text-[10px] font-black uppercase tracking-widest">
                                Condiciones de pago
                              </h4>
                              <div className="divide-y divide-slate-100">
                                {scope.rows.map((row, index) => (
                                  <div key={row.id || index} className="grid grid-cols-[1fr_auto] gap-4 px-4 py-2 text-xs print:text-[9px]">
                                    <div>
                                      <p className="font-bold">{formatNum(row.percent || 0)}% · {(isConfirmationDoc ? String(row.label || "").replace(/\s+para confirmar la reserva$/i, "") : row.label) || "Pago"}</p>
                                      <p className="text-[9px] text-slate-500">
                                        {[row.date && `Fecha límite: ${formatDate(row.date)}`, row.observations].filter(Boolean).join(" · ")}
                                      </p>
                                    </div>
                                    <span className="font-black whitespace-nowrap">{formatNum(row.amount || 0)} €</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {scope.terms && (
                            <div className="quote-terms space-y-1">
                              <h4 className="text-[10px] font-black uppercase">{scope.terms.noRelease || noReleaseInDoc ? "Plazos operativos" : "Release y plazos operativos"}</h4>
                              <ul className="grid grid-cols-2 gap-1 text-[9px]">
                                {operationalTermsFor(g).filter(([key]) => !(key === "release" && (scope.terms.noRelease || noReleaseInDoc))).map(([key, label]) => {
                                  const date = getPaymentLimitDate(scope.data, scope.terms[key]);
                                  return <li key={key}>{label} · {date ? formatDate(date) : "Entrada pendiente"}</li>;
                                })}
                              </ul>
                            </div>
                          )}
                        </section>
                      ))}

                      {String(g.Observaciones_Cliente || '').trim() && (
                        <section className="quote-client-notes rounded-2xl print:rounded-lg border border-slate-200 bg-slate-50 p-4 print:p-2 break-inside-avoid" style={{ borderLeft: `4px solid ${brandHex}`, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                          <h4 className="text-[10px] print:text-[8px] font-black uppercase tracking-widest text-slate-700 mb-1.5">Observaciones</h4>
                          <p className="text-xs print:text-[9px] text-slate-700 leading-relaxed whitespace-pre-wrap">{String(g.Observaciones_Cliente).trim()}</p>
                        </section>
                      )}

                      <div id="quote-clauses" className="quote-clauses space-y-8 print:space-y-4">
                        {noReleaseInDoc && (documentClauses() || []).some(c => /release/i.test(clauseTitle(c.title) + " " + parseClauseVariables(c.body, c.title))) && (
                          <p className="no-print rounded-md bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800"><i className="fas fa-triangle-exclamation mr-1"></i>Este grupo está marcado «Sin release», pero alguna de sus cláusulas todavía lo menciona. Revísala antes de enviar el documento.</p>
                        )}
                        <div className="flex items-center justify-between no-print mb-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                          <div className="flex gap-1">
                            <button onClick={() => setDocMode('presupuesto')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${docMode === 'presupuesto' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-400 hover:text-slate-600'}`}>Vista Presupuesto</button>
                            <button onClick={() => setDocMode('confirmacion')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${docMode === 'confirmacion' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white text-slate-400 hover:text-slate-600'}`}>Vista Confirmación</button>
                          </div>
                        </div>

                        <div className={`space-y-16 print:space-y-6 ${docMode === 'confirmacion' ? 'print-break-before' : ''}`}>
                          {docMode === 'presupuesto' && (
                            <div className="relative group">
                              <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                  <div className={`h-4 w-1 rounded-full ${isCumbria ? 'bg-blue-800' : 'bg-orange-600'}`}></div>
                                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Cláusulas de Presupuesto</h4>
                                  <div className="no-print">
                                    {isCustomBudget ? (
                                      <span className="text-[8px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                                        <i className="fas fa-bookmark text-[7px]"></i> Específicas de este grupo
                                      </span>
                                    ) : (
                                      <span className="text-[8px] font-bold text-slate-400 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                                        <i className="fas fa-hotel text-[7px]"></i> Condiciones generales ({isCumbria ? 'Cumbria' : 'Guadiana'})
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="no-print flex items-center gap-2">
                                  {isEditingClauses ? (
                                    <>
                                      <button 
                                        onClick={() => handleResetToGeneral('presupuesto')}
                                        className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all flex items-center gap-1.5"
                                        title="Recargar condiciones generales del hotel"
                                      >
                                        <i className="fas fa-undo text-[9px]"></i> Cargar Generales
                                      </button>
                                      <button 
                                        onClick={() => setIsEditingClauses(false)}
                                        className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
                                      >
                                        Cancelar
                                      </button>
                                      <button 
                                        onClick={() => handleSaveDocClauses('presupuesto')}
                                        className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm flex items-center gap-1.5"
                                      >
                                        <i className="fas fa-check text-[9px]"></i> Guardar
                                      </button>
                                    </>
                                  ) : (
                                    !isConfirmedBudget && !g.contractClauseVersion && (
                                      <button 
                                        onClick={() => {
                                          setTempClauses(JSON.parse(JSON.stringify(effectiveClauses)));
                                          setIsEditingClauses(true);
                                        }}
                                        className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center gap-1.5"
                                      >
                                        <i className="fas fa-pen text-[9px]"></i> Editar
                                      </button>
                                    )
                                  )}
                                </div>
                              </div>

                              <div className="quote-clause-grid grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-x-8 gap-y-6 print:gap-x-4 print:gap-y-2">
                                {(() => {
                                  const cls = isEditingClauses ? tempClauses : effectiveClauses;
                                  if ((!cls || cls.length === 0) && !isEditingClauses) {
                                    return (
                                      <div className="col-span-full py-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                                        <p className="text-xs font-bold text-slate-400">No hay cláusulas definidas para este presupuesto.</p>
                                      </div>
                                    );
                                  }
                                  return cls.map((c, i) => {
                                    if (isEditingClauses) {
                                      return (
                                        <div key={i} className="border-l-2 border-slate-200 pl-3 py-1 bg-slate-50/50 rounded-r-xl">
                                          <div className="flex justify-between mb-2 gap-2">
                                            <input type="text" value={c.title} onChange={e => { const n = [...tempClauses]; n[i].title = e.target.value; setTempClauses(n); }} className="flex-1 bg-white border border-slate-200 rounded px-2 py-1 text-[10px] font-black text-slate-800" placeholder="Título de cláusula" />
                                            <button onClick={() => handleTranslateClause(i, 'budget')} title="Traducir al inglés" className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[9px] font-black hover:bg-indigo-600 hover:text-white"><i className="fas fa-language"></i></button>
                                            <button onClick={() => setTempClauses(tempClauses.filter((_, idx) => idx !== i))} title="Eliminar cláusula" className="text-rose-500 hover:text-rose-700 px-1"><i className="fas fa-trash-alt text-[10px]"></i></button>
                                          </div>
                                          <textarea value={c.body} onChange={e => { const n = [...tempClauses]; n[i].body = e.target.value; setTempClauses(n); }} rows="3" className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[10px] text-slate-600 resize-none font-medium" placeholder="Texto de la cláusula..."></textarea>
                                        </div>
                                      );
                                    }
                                    return (
                                      <div key={i} className={`border-l-2 ${isCumbria ? 'border-blue-200' : 'border-orange-100'} pl-3 print:pl-2 py-1`}>
                                        <p className="text-[10px] print:text-[7.5px] font-black uppercase tracking-wider mb-0.5 text-slate-800">
                                          <span className="text-slate-400 mr-1">{i + 1}.</span>{clauseTitle(c.title)}
                                        </p>
                                        <div className="text-[9.5px] print:text-[7px] text-slate-500 leading-snug">{renderClauseText(parseClauseVariables(c.body, c.title))}</div>
                                      </div>
                                    );
                                  });
                                })()}
                                {isEditingClauses && (
                                  <button onClick={() => setTempClauses([...tempClauses, { title: "Nueva Cláusula", body: "" }])} className="no-print border-2 border-dashed border-slate-200 rounded-xl p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-400 transition-all flex items-center justify-center gap-2">
                                    <i className="fas fa-plus"></i> Añadir Cláusula
                                  </button>
                                )}
                              </div>
                            </div>
                          )}

                          {docMode === 'confirmacion' && (
                            <div className="relative group">
                              <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                  <div className="h-4 w-1 rounded-full bg-emerald-500"></div>
                                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Cláusulas de Confirmación</h4>
                                  <div className="no-print">
                                    {isCustomConf ? (
                                      <span className="text-[8px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                                        <i className="fas fa-bookmark text-[7px]"></i> Específicas de este grupo
                                      </span>
                                    ) : (
                                      <span className="text-[8px] font-bold text-slate-400 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                                        <i className="fas fa-hotel text-[7px]"></i> Condiciones generales ({isCumbria ? 'Cumbria' : 'Guadiana'})
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="no-print flex items-center gap-2">
                                  {isEditingClausesConf ? (
                                    <>
                                      <button 
                                        onClick={() => handleResetToGeneral('confirmacion')}
                                        className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all flex items-center gap-1.5"
                                        title="Recargar condiciones generales del hotel"
                                      >
                                        <i className="fas fa-undo text-[9px]"></i> Cargar Generales
                                      </button>
                                      <button 
                                        onClick={() => setIsEditingClausesConf(false)}
                                        className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
                                      >
                                        Cancelar
                                      </button>
                                      <button 
                                        onClick={() => handleSaveDocClauses('confirmacion')}
                                        className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm flex items-center gap-1.5"
                                      >
                                        <i className="fas fa-check text-[9px]"></i> Guardar
                                      </button>
                                    </>
                                  ) : (
                                    !isConfirmedBudget && !g.contractClauseVersion && (
                                      <button 
                                        onClick={() => {
                                          setTempClausesConf(JSON.parse(JSON.stringify(effectiveClauses)));
                                          setIsEditingClausesConf(true);
                                        }}
                                        className="px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all bg-slate-100 text-slate-400 hover:bg-slate-200 flex items-center gap-1.5"
                                      >
                                        <i className="fas fa-pen text-[9px]"></i> Editar
                                      </button>
                                    )
                                  )}
                                </div>
                              </div>

                              <div className="quote-clause-grid grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-x-8 gap-y-6 print:gap-x-4 print:gap-y-2">
                                {(() => {
                                  const cls = isEditingClausesConf ? tempClausesConf : effectiveClauses;
                                  if ((!cls || cls.length === 0) && !isEditingClausesConf) {
                                    return (
                                      <div className="col-span-full py-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                                        <p className="text-xs font-bold text-slate-400">No hay cláusulas de confirmación definidas para este grupo.</p>
                                      </div>
                                    );
                                  }
                                  return cls.map((c, i) => {
                                    if (isEditingClausesConf) {
                                      return (
                                        <div key={i} className="border-l-2 border-emerald-100 pl-3 py-1 bg-slate-50/50 rounded-r-xl">
                                          <div className="flex justify-between mb-2 gap-2">
                                            <input type="text" value={c.title} onChange={e => { const n = [...tempClausesConf]; n[i].title = e.target.value; setTempClausesConf(n); }} className="flex-1 bg-white border border-slate-200 rounded px-2 py-1 text-[10px] font-black text-slate-800" placeholder="Título de cláusula" />
                                            <button onClick={() => handleTranslateClause(i, 'confirmation')} title="Traducir al inglés" className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-[9px] font-black hover:bg-emerald-600 hover:text-white"><i className="fas fa-language"></i></button>
                                            <button onClick={() => setTempClausesConf(tempClausesConf.filter((_, idx) => idx !== i))} title="Eliminar cláusula" className="text-rose-500 hover:text-rose-700 px-1"><i className="fas fa-trash-alt text-[10px]"></i></button>
                                          </div>
                                          <textarea value={c.body} onChange={e => { const n = [...tempClausesConf]; n[i].body = e.target.value; setTempClausesConf(n); }} rows="3" className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-[10px] text-slate-600 resize-none font-medium" placeholder="Texto de la cláusula..."></textarea>
                                        </div>
                                      );
                                    }
                                    return (
                                      <div key={i} className="border-l-2 border-emerald-100 pl-3 print:pl-2 py-1">
                                        <p className="text-[10px] print:text-[7.5px] font-black uppercase tracking-wider mb-0.5 text-emerald-900">
                                          <span className="text-emerald-700 mr-1">{i + 1}.</span>{clauseTitle(c.title)}
                                        </p>
                                        <div className="text-[9.5px] print:text-[7px] text-slate-500 leading-snug whitespace-pre-line">{renderClauseText(parseClauseVariables(c.body, c.title))}</div>
                                      </div>
                                    );
                                  });
                                })()}
                                {isEditingClausesConf && (
                                  <button onClick={() => setTempClausesConf([...tempClausesConf, { title: "Nueva Cláusula Conf.", body: "" }])} className="no-print border-2 border-dashed border-emerald-100 rounded-xl p-4 text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:border-emerald-400 hover:text-emerald-500 transition-all flex items-center justify-center gap-2">
                                    <i className="fas fa-plus"></i> Añadir Cláusula de Confirmación
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="quote-legal-note !mt-3 print:!mt-2 text-center text-[9px] print:text-[6.5px] italic text-slate-400">Este documento no tiene validez como factura</p>
                      </div>


                      {(() => {
                        // Firma del comercial y datos del hotel como pie de página
                        const signer = String(g.Com_Comercial || '').trim() || getCurrentCommercialName();
                        let signerEmail = '';
                        try {
                          const u = typeof window.getNexusCurrentUser === 'function' ? window.getNexusCurrentUser() : null;
                          if (u?.email && signer && [u.name, u.email].some(v => String(v || '').trim().toLowerCase() === signer.toLowerCase())) signerEmail = u.email;
                        } catch (e) {}
                        if (/@/.test(signer)) signerEmail = '';
                        const accent = isCumbria ? 'text-blue-900' : 'text-orange-800';
                        const department = isCumbria ? 'Departamento de Eventos y Grupos' : 'Departamento de Grupos';
                        const docDate = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
                        return (
                          <div className="quote-footer">
                            <div className="flex items-end justify-between gap-6 pt-6 print:pt-3">
                              <div className="print:pl-2">
                                <p className="text-[11px] print:text-[8px] text-slate-500">Atentamente,</p>
                                <p className={`quote-signer mt-3 print:mt-2 text-base print:text-[11px] font-bold ${accent}`}>{signer || department}</p>
                                <p className="text-[11px] print:text-[8px] text-slate-600">{signer ? department + ' · ' : ''}{hotelName}</p>
                                {signerEmail && <p className="text-[11px] print:text-[8px] text-slate-500">{signerEmail}</p>}
                              </div>
                              <p className="text-[11px] print:text-[8px] text-slate-500 text-right">
                                {[hotelInfo.city, docDate].filter(Boolean).join(', ')}
                              </p>
                            </div>
                            <div className={`quote-hotel-info mt-6 print:mt-3 pt-2 border-t ${isCumbria ? 'border-blue-900/30' : 'border-orange-600/30'} text-center text-[9px] print:text-[6.5px] leading-relaxed text-slate-400`}>
                              <p>{[hotelName, hotelInfo.address, hotelInfo.city].filter(Boolean).join(' · ')}</p>
                              <p>{[hotelInfo.phone && `Tel. ${hotelInfo.phone}`, hotelInfo.email, hotelInfo.web].filter(Boolean).join(' · ')}</p>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end no-print">
                  <button onClick={async () => {
                      const originalTitle = document.title;
                      const reserva = g.Reserva || '';
                      const grupo = g['Nombre del Grupo'] || '';
                      // Hotel u hoteles al final del nombre, como en el resto de documentos ("… - Cumbria Spa&Hotel")
                      const docHotels = g.includeBothHotels
                        ? [hotelName, getAlternateHotel(hotelName)].filter(h => h && h !== 'N/A').join(' y ')
                        : (hotelName !== 'N/A' ? hotelName : '');
                      document.title = [reserva, grupo || (reserva ? '' : 'Propuesta'), docHotels].filter(Boolean).join(' - ');
                      // Las impresoras PDF de Windows (Microsoft Print to PDF, Foxit) no reciben el título:
                      // se copia el nombre (sin caracteres no válidos en Windows) para pegarlo con Ctrl+V.
                      const fileName = document.title.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
                      let copied = false;
                      try { await navigator.clipboard.writeText(fileName); copied = true; } catch (e) { /* sin portapapeles */ }
                      if (copied) {
                        const tip = document.createElement('div');
                        tip.className = 'no-print';
                        tip.textContent = `Nombre del PDF copiado: si la ventana de guardar sale vacía, pulsa Ctrl+V → ${fileName}`;
                        tip.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;max-width:90vw;padding:10px 16px;border-radius:10px;background:#0f172a;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)';
                        document.body.appendChild(tip);
                        setTimeout(() => tip.remove(), 12000);
                      }
                      window.print();
                      setTimeout(() => { document.title = originalTitle; }, 500);
                    }} className="bg-slate-900 hover:bg-black text-white px-8 py-3 rounded-2xl font-black transition-all shadow-xl flex items-center gap-3">
                    <i className="fas fa-print"></i> IMPRIMIR PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      };

      return (
        <div className="flex flex-col min-h-screen">
          <main className="flex-grow p-4 md:p-8 w-full max-w-full">
            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-500 rounded-full animate-spin"></div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Conectando...</p>
              </div>
            ) : (
              <>
                {currentView === 'dashboard' && renderDashboard()}
                {currentView === 'create' && renderCreate()}
                {currentView === 'detail' && renderDetail()}
              </>
            )}
          </main>

          {seriesConfirm && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="series-confirm-title">
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h3 id="series-confirm-title" className="text-sm font-black text-slate-900">Localizadores PMS por grupo</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Se creará una reserva por cada grupo. Indica el localizador del PMS de cada fecha.</p>
                </div>
                <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
                  {seriesConfirm.rows.map((row, i) => (
                    <label key={row.key} className="flex items-center gap-3 px-5 py-2.5">
                      <span className="w-10 shrink-0 rounded-md bg-indigo-50 py-1 text-center text-[11px] font-black text-indigo-700">{row.group}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-bold text-slate-800">{formatDate(row.in)} – {formatDate(row.out)}</span>
                        <span className="block truncate text-[10px] text-slate-500">{row.rooms}</span>
                      </span>
                      <input type="text" autoFocus={i === 0} value={row.value} placeholder="Localizador PMS"
                        onChange={e => {
                          const rows = seriesConfirm.rows.map((r, j) => j === i ? { ...r, value: e.target.value } : r);
                          setSeriesConfirm({ ...seriesConfirm, rows, error: '' });
                        }}
                        onKeyDown={e => { if (e.key === 'Enter') submitSeriesConfirm(); }}
                        className="w-36 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" />
                    </label>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50/60">
                  {seriesConfirm.error && <p role="alert" className="mr-auto text-[11px] font-semibold text-rose-700">{seriesConfirm.error}</p>}
                  <button type="button" onClick={() => closeSeriesConfirm(null)} className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancelar</button>
                  <button type="button" onClick={submitSeriesConfirm} className="px-4 py-2 rounded-lg bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700">Crear {seriesConfirm.rows.length} reservas</button>
                </div>
              </div>
            </div>
          )}

          {/* Modal Previsualización Paste Tarifas */}
          {pastePreview.isOpen && (() => {
            const previewRooms = getRoomTypesForHotel(formData.Hotel_Asignado);
            return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
              <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-slide-up">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                      <i className="fas fa-clipboard-check text-lg"></i>
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Previsualización de Tarifas</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">Revisa los datos detectados antes de aplicar</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setPastePreview({ ...pastePreview, isOpen: false })}
                    className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-all"
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                </div>
                
                <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                  {Object.keys(pastePreview.parsedData).length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tarifas Reconocidas</h4>
                        <button
                          type="button"
                          onClick={() => setPastePreview({ ...pastePreview, parsedData: {}, unrecognizedBoards: [], unrecognizedRooms: [] })}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1 shadow-sm"
                        >
                          <i className="fas fa-edit"></i> Pegar otra tabla
                        </button>
                      </div>
                      <div className="overflow-x-auto border border-slate-100 rounded-xl">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                             <tr className="bg-slate-50 text-slate-500 font-black text-[9px] uppercase tracking-widest border-b border-slate-100">
                               <th className="p-3">Régimen</th>
                               {previewRooms.map(room => (
                                 <th key={room} className="p-3 text-center">{room}</th>
                               ))}
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                             {BOARD_TYPES.map(board => {
                               const boardKey = board.split(' ')[0]; // SA, AD, MP, PC
                               const hasAnyData = previewRooms.some(room => pastePreview.parsedData[boardKey]?.[room] !== undefined);
                               if (!hasAnyData) return null;

                               return (
                                 <tr key={board}>
                                   <td className="p-3 font-bold text-slate-700">{board}</td>
                                   {previewRooms.map(room => {
                                     const price = pastePreview.parsedData[boardKey]?.[room];
                                     return (
                                       <td key={room} className="p-3 text-center">
                                         {price !== undefined ? (
                                           <span className="font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
                                             {price.toFixed(2)} €
                                           </span>
                                         ) : (
                                           <span className="text-slate-300">-</span>
                                         )}
                                       </td>
                                     );
                                   })}
                                 </tr>
                               );
                             })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-center py-2">
                        <i className="fas fa-clipboard text-3xl text-indigo-400 mb-2"></i>
                        <p className="text-xs font-bold text-slate-700">Pega aquí tu tabla de tarifas</p>
                        <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                          Copia la tabla desde Excel o Word, haz clic abajo y presiona Ctrl + V
                        </p>
                      </div>
                      <textarea
                        autoFocus
                        placeholder="Haz clic aquí y pulsa Ctrl+V para pegar..."
                        className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                        onPaste={(e) => {
                          const text = e.clipboardData.getData('text/plain');
                          if (text) {
                            e.preventDefault();
                            const result = parseTarifasString(text);
                            if (result && Object.keys(result.parsedData).length > 0) {
                              setPastePreview({
                                ...pastePreview,
                                parsedData: result.parsedData,
                                unrecognizedBoards: result.unrecognizedBoards,
                                unrecognizedRooms: result.unrecognizedRooms
                              });
                            } else {
                              alert("No se han reconocido datos de tarifas en el texto pegado. Asegúrate de copiar las cabeceras de régimen y tipo de habitación.");
                            }
                          }
                        }}
                        onChange={(e) => {
                          const text = e.target.value;
                          if (text && text.includes('\t')) {
                            const result = parseTarifasString(text);
                            if (result && Object.keys(result.parsedData).length > 0) {
                              setPastePreview({
                                ...pastePreview,
                                parsedData: result.parsedData,
                                unrecognizedBoards: result.unrecognizedBoards,
                                unrecognizedRooms: result.unrecognizedRooms
                              });
                            }
                          }
                        }}
                      />
                    </div>
                  )}

                  {(pastePreview.unrecognizedBoards.length > 0 || pastePreview.unrecognizedRooms.length > 0) && (
                    <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-100">
                      <h4 className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <i className="fas fa-info-circle"></i> Elementos no reconocidos
                      </h4>
                      {pastePreview.unrecognizedBoards.length > 0 && (
                        <div className="mb-2">
                           <span className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Regímenes: </span>
                           <span className="text-[10px] text-amber-800">{pastePreview.unrecognizedBoards.join(", ")}</span>
                        </div>
                      )}
                      {pastePreview.unrecognizedRooms.length > 0 && (
                        <div>
                           <span className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Habitaciones no reconocidas o no disponibles en este hotel: </span>
                           <span className="text-[10px] text-amber-800">{pastePreview.unrecognizedRooms.join(", ")}</span>
                        </div>
                      )}
                      <p className="text-[9px] text-amber-600/70 mt-2 font-medium leading-tight">Estos elementos no se importarán. Solo se actualizarán las celdas reconocidas en la tabla principal.</p>
                    </div>
                  )}
                </div>
                
                <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setPastePreview({ ...pastePreview, isOpen: false })}
                    className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-xs hover:bg-slate-50 transition-all uppercase tracking-widest"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={applyPastedTarifas}
                    disabled={Object.keys(pastePreview.parsedData).length === 0}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all text-xs font-black shadow-lg shadow-emerald-200 flex items-center gap-2 uppercase tracking-widest disabled:opacity-60"
                  >
                    <i className="fas fa-check"></i> Aplicar Datos
                  </button>
                </div>
              </div>
            </div>
            );
          })()}

          {showEmailParseModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-100 animate-scale-in">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Parsear Email con IA</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">La IA extraerá automáticamente los segmentos y datos de contacto</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowEmailParseModal(false)}
                    className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-all"
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                </div>
                
                <div className="p-6 space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block ml-1">Pega el contenido del Email</label>
                    <textarea
                      value={emailContent}
                      onChange={e => setEmailContent(e.target.value)}
                      disabled={isParsingEmail}
                      placeholder="Querido Hotel, me gustaría reservar habitaciones para 9 personas de nuestra compañía...

3 personas: Entrada 14 junio, Salida 19 junio.
Y del 21 de junio al..."
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all min-h-[250px] resize-none"
                    />
                  </div>
                </div>
                
                <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowEmailParseModal(false)}
                    disabled={isParsingEmail}
                    className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-xs hover:bg-slate-50 transition-all uppercase tracking-widest"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleParseEmailIA}
                    disabled={isParsingEmail || !emailContent.trim()}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all text-xs font-black shadow-lg shadow-indigo-200 flex items-center gap-2 uppercase tracking-widest disabled:opacity-60"
                  >
                    {isParsingEmail ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Procesando...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sparkles"></i>
                        Extraer Datos
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL: ELEGIR OPCIÓN ACEPTADA DE PROPUESTA COMBINADA */}
          {acceptOptionModal.open && (
            <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
              <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden">
                <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                      <i className="fas fa-check-double"></i>
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider">Elegir Opción Aceptada</h3>
                      <p className="text-[11px] text-slate-400">
                        {acceptOptionModal.sourceGroup?.["Nombre del Grupo"]} · Ref. {acceptOptionModal.sourceGroup?.Reserva}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAcceptOptionModal(prev => ({ ...prev, open: false }))}
                    className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                </div>

                {acceptOptionModal.createdResults && acceptOptionModal.createdResults.length > 0 ? (
                  <div className="p-6 space-y-4">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                      <i className="fas fa-check-circle text-emerald-600 text-lg mt-0.5"></i>
                      <div>
                        <p className="text-sm font-black text-emerald-900">
                          ¡Se han generado {acceptOptionModal.createdResults.length} presupuestos cerrados!
                        </p>
                        <p className="text-xs text-emerald-800 mt-0.5">
                          La propuesta conjunta original se conserva intacta en el histórico. Selecciona cualquiera para abrirlo y confirmarlo:
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      {acceptOptionModal.createdResults.map(doc => (
                        <div key={doc.Reserva} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-black text-slate-800 uppercase">{doc["Nombre del Grupo"]}</p>
                            <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                              {doc.Reserva} · {doc.Hotel_Asignado} · {doc["Régimen"]} · {formatDate(doc.Entrada)} – {formatDate(doc.Salida)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-black text-emerald-700 tabular-nums">{formatNum(doc.totalAmount)} €</span>
                            <button
                              type="button"
                              onClick={() => {
                                setAcceptOptionModal({ open: false, sourceGroup: null, rows: [], availableHotels: [], availableBoards: [], saving: false, createdResults: [] });
                                setSelectedGroup(doc);
                                setCurrentView('detail');
                              }}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                            >
                              Abrir
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Marca las estancias que ha aceptado el cliente y elige el <strong>hotel</strong> y el <strong>régimen</strong> ganador para cada una. Se creará automáticamente el presupuesto cerrado con su importe y su plan de pagos, y la propuesta original pasará a <strong>Desestimado</strong>.
                      </p>

                      <div className="space-y-3">
                        {acceptOptionModal.rows.map((row, idx) => {
                          const estTotal = estimateAcceptedRowTotal(acceptOptionModal.sourceGroup, row);
                          const nightsCount = row.in && row.out ? generateDates(row.in, row.out).length : 0;
                          return (
                            <div
                              key={row.segId}
                              className={`p-4 rounded-2xl border-2 transition-all ${row.selected ? 'bg-white border-emerald-400 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-60'}`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={row.selected}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setAcceptOptionModal(prev => ({
                                        ...prev,
                                        rows: prev.rows.map((r, i) => i === idx ? { ...r, selected: checked } : r)
                                      }));
                                    }}
                                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                  />
                                  <span className="text-xs font-black text-slate-800 uppercase">
                                    Estancia {idx + 1}: {formatDate(row.in)} – {formatDate(row.out)}
                                  </span>
                                  <span className="text-[11px] font-bold text-slate-400">
                                    ({nightsCount} {nightsCount === 1 ? 'noche' : 'noches'} · {row.pax} pax)
                                  </span>
                                </label>
                                {row.selected && (
                                  <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black tabular-nums">
                                    Total: {formatNum(estTotal)} €
                                  </span>
                                )}
                              </div>

                              {row.selected && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                                  <div>
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Hotel Aceptado</label>
                                    <select
                                      value={row.hotel}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setAcceptOptionModal(prev => ({
                                          ...prev,
                                          rows: prev.rows.map((r, i) => i === idx ? { ...r, hotel: val } : r)
                                        }));
                                      }}
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                                    >
                                      {acceptOptionModal.availableHotels.map(h => (
                                        <option key={h} value={h}>{h}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Régimen Aceptado</label>
                                    <div className="flex flex-wrap gap-1.5">
                                      {acceptOptionModal.availableBoards.map(code => (
                                        <button
                                          key={code}
                                          type="button"
                                          onClick={() => {
                                            setAcceptOptionModal(prev => ({
                                              ...prev,
                                              rows: prev.rows.map((r, i) => i === idx ? { ...r, board: code } : r)
                                            }));
                                          }}
                                          className={`flex-1 min-w-[54px] py-2 rounded-xl text-xs font-black border transition-all ${
                                            row.board === code
                                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-300'
                                          }`}
                                        >
                                          {code}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={acceptOptionModal.saving}
                        onClick={() => setAcceptOptionModal(prev => ({ ...prev, open: false }))}
                        className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-xs hover:bg-slate-100 uppercase tracking-widest"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={acceptOptionModal.saving || !acceptOptionModal.rows.some(r => r.selected)}
                        onClick={handleConfirmAcceptedOptions}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-200 flex items-center gap-2 disabled:opacity-50 transition-all"
                      >
                        {acceptOptionModal.saving ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Generando...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-check-double"></i>
                            Aplicar Opción Aceptada ({acceptOptionModal.rows.filter(r => r.selected).length})
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  
