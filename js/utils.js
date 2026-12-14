// Auto-recuperación proactiva si la cuota de localStorage está agotada al arrancar
(function () {
  var storage = null;
  try {
    if (typeof window !== "undefined" && window.localStorage) storage = window.localStorage;
    else if (typeof localStorage !== "undefined") storage = localStorage;
  } catch (_) {}
  if (!storage) return;

  try {
    var probeKey = "__nexus_quota_probe__";
    storage.setItem(probeKey, "1");
    storage.removeItem(probeKey);
  } catch (e) {
    var isQuota = Boolean(
      e && (
        e.name === "QuotaExceededError" ||
        e.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
        e.code === 22 ||
        e.code === 1014 ||
        (e.message && (e.message.indexOf("quota") !== -1 || e.message.indexOf("Quota") !== -1 || e.message.indexOf("exceeded") !== -1))
      )
    );
    if (isQuota) {
      console.warn("[Nexus Storage] Cuota de almacenamiento agotada detectada al inicio. Purgando cachés temporales pesadas...");
      var expendable = [
        "v3_hotel_manager_db_v2", "hotel_manager_db_v2",
        "v3_revenue_data_v2", "revenue_data_v2",
        "v3_upload_segment_db_v2", "upload_segment_db_v2",
        "v3_custom_events", "custom_events",
        "v3_manual_cupos_v1", "manual_cupos_v1"
      ];
      for (var i = 0; i < expendable.length; i++) {
        try { storage.removeItem(expendable[i]); } catch (_) {}
      }
    }
  }
})();

// Group handoff: session storage has a separate quota from persistent caches.
(function () {
  if (typeof window === "undefined") return;
  window.NexusDraftStorage = {
    getItem: function (key) {
      try { var value = sessionStorage.getItem(key); if (value !== null) return value; } catch (_) {}
      try { return localStorage.getItem(key); } catch (_) { return null; }
    },
    setItem: function (key, value) {
      // Keep the old draft until the new copy has been stored successfully.
      try {
        localStorage.setItem(key, value);
        try { sessionStorage.removeItem(key); } catch (_) {}
        return true;
      } catch (_) {}
      try { sessionStorage.setItem(key, value); return true; } catch (_) {}
      return false;
    },
    removeItem: function (key) {
      try { localStorage.removeItem(key); } catch (_) {}
      try { sessionStorage.removeItem(key); } catch (_) {}
    }
  };
})();

(function () {
  if (typeof window === "undefined") return;
  var key = "selectedGroup";
  window.NexusSelectedGroupStorage = {
    getItem: function () {
      try { var value = sessionStorage.getItem(key); if (value !== null) return value; } catch (_) {}
      try { return localStorage.getItem(key); } catch (_) { return null; }
    },
    setItem: function (_, value) {
      // Remove the previous handoff only; never evict reservation caches or drafts.
      try { sessionStorage.removeItem(key); } catch (_) {}
      try { localStorage.removeItem(key); } catch (_) {}
      try { sessionStorage.setItem(key, value); return; } catch (_) {}
      try { localStorage.setItem(key, value); return; } catch (_) {}
      throw new Error("No hay espacio para abrir la ficha completa. Cierra otras pestañas de Nexus Groups y vuelve a intentarlo.");
    },
    removeItem: function () {
      try { sessionStorage.removeItem(key); } catch (_) {}
      try { localStorage.removeItem(key); } catch (_) {}
    }
  };
})();

/**
 * ═══════════════════════════════════════════════════════════
 * NEXUS GROUPS — Utilidades Compartidas
 * ═══════════════════════════════════════════════════════════
 * Módulo centralizado de funciones de utilidad.
 * Se carga antes que cualquier script de página.
 *
 * Uso: <script src="js/utils.js"></script>
 *      Luego acceder via window.NexusUtils.*
 * ═══════════════════════════════════════════════════════════
 */

(function () {
  "use strict";

  // ── Parseo numérico robusto ─────────────────────────────
  function parseNum(v) {
    if (v === null || v === undefined || v === "") return 0;
    if (typeof v === "number") return v;

    var s = String(v).trim().replace(/[^\d.,\-]/g, "");
    if (s === "" || s === "-" || s === "---" || s === "N/A" || s === "undefined") return 0;

    var dotCount = (s.match(/\./g) || []).length;
    var commaCount = (s.match(/,/g) || []).length;

    if (dotCount > 0 && commaCount > 0) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (commaCount > 1) {
      s = s.replace(/,/g, "");
    } else if (dotCount > 1) {
      s = s.replace(/\./g, "");
    } else if (commaCount === 1) {
      if (s.split(",").pop().length === 3 && s.length > 4) s = s.replace(",", "");
      else s = s.replace(",", ".");
    } else if (dotCount === 1) {
      if (s.split(".").pop().length === 3 && s.length > 4) s = s.replace(/\./g, "");
    }

    var res = parseFloat(s);
    if (isNaN(res)) return 0;
    if (res > 100000000) {
      console.error("NexusUtils.parseNum: valor absurdo suprimido:", res);
      return 0;
    }
    return res;
  }

  // ── Normalización de IDs de Firestore ──────────────────
  function normalizeId(id) {
    if (!id) return "";
    return String(id).trim().replace(/^#\s*/, "").replace(/\.0+$/, "").replace(/[\/\\]/g, "-");
  }

  // ── Extracción de ID base ──────────────────────────────
  function getBaseId(id) {
    if (!id) return "";
    return String(id).trim().replace(/^#\s*/, "").replace(/\.0+$/, "").split("_")[0];
  }

  // ── Normalización de nombre de hotel ───────────────────
  function normalizeHotelName(h) {
    if (!h) return "N/A";
    var s = String(h).toLowerCase();
    if (s.includes("guadiana")) return "SERCOTEL GUADIANA";
    if (s.includes("cumbria")) return "Cumbria Spa&Hotel";
    return h;
  }

  // ── Formateo de fecha (YYYY-MM-DD → DD/MM/YYYY) ───────
  function formatDate(dateStr) {
    if (!dateStr) return "";
    if (dateStr instanceof Date) {
      if (isNaN(dateStr.getTime())) return "";
      var day = String(dateStr.getDate()).padStart(2, "0");
      var month = String(dateStr.getMonth() + 1).padStart(2, "0");
      var year = String(dateStr.getFullYear()).padStart(4, "0");
      return day + "/" + month + "/" + year;
    }
    var s = String(dateStr).trim();
    if (s.includes("T")) s = s.split("T")[0];

    var num = parseFloat(s);
    if (!isNaN(num) && num > 40000 && num < 60000) {
      var date = new Date(Math.round((num - 25569) * 86400 * 1000));
      return date.toLocaleDateString("es-ES");
    }

    if (s.includes("/") || s.includes("-")) {
      var parts = s.split(/[-\/]/);
      if (parts.length === 3) {
        var d = parts[0], m = parts[1], y = parts[2];
        if (y && y.length === 2) y = "20" + y;
        if (d && d.length === 4) {
          return parts[2].padStart(2, "0") + "/" + parts[1].padStart(2, "0") + "/" + parts[0];
        }
        return d.padStart(2, "0") + "/" + m.padStart(2, "0") + "/" + y;
      }
    }
    return s;
  }

  // ── Normalización a formato input (YYYY-MM-DD) ───────
  function toInputDate(val) {
    if (!val) return "";
    if (val instanceof Date) {
      if (isNaN(val.getTime())) return "";
      var y = val.getFullYear();
      var m = String(val.getMonth() + 1).padStart(2, "0");
      var d = String(val.getDate()).padStart(2, "0");
      return String(y).padStart(4, "0") + "-" + m + "-" + d;
    }
    var str = String(val).trim();

    // Caso 1: Excel Serial (ej: 46129)
    var num = parseFloat(str);
    if (!isNaN(num) && num > 40000 && num < 60000) {
      try {
        var date = new Date(Math.round((num - 25569) * 86400 * 1000));
        if (!isNaN(date.getTime())) return date.toISOString().split("T")[0];
      } catch (e) { }
    }

    // Caso 2: DD/MM/YYYY -> YYYY-MM-DD
    if (str.indexOf("/") !== -1) {
      var parts = str.split("/");
      if (parts.length === 3) {
        var d = parts[0], m = parts[1], yRaw = parts[2];
        var y = parseInt(yRaw);
        if (y < 100) y += 2000;
        return String(y).padStart(4, "0") + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
      }
    }

    // Caso 3: DD.MM.YYYY -> YYYY-MM-DD
    if (str.indexOf(".") !== -1) {
      var parts = str.split(".");
      if (parts.length === 3) {
        var d = parts[0], m = parts[1], yRaw = parts[2];
        var y = parseInt(yRaw);
        if (y < 100) y += 2000;
        var yrStr = String(y);
        if (yrStr.length === 4 || yrStr.length === 2) {
          return yrStr + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
        }
        if (d.length === 4) return d + "-" + m.padStart(2, "0") + "-" + String(y).padStart(2, "0");
      }
    }

    // Caso 4: YYYY-MM-DD o DD-MM-YYYY
    if (str.indexOf("-") !== -1) {
      var parts = str.split(/[-T ]/);
      if (parts[0] && parts[0].length === 4) return parts.slice(0, 3).join("-"); // YYYY-MM-DD
      if (parts[2] && (parts[2].length === 4 || parts[2].length === 2)) {
        var d = parts[0], m = parts[1], yRaw = parts[2];
        var y = parseInt(yRaw);
        if (y < 100) y += 2000;
        return String(y).padStart(4, "0") + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
      }
    }

    return str;
  }

  // ── Formateo numérico español ──────────────────────────
  function formatNum(num, decimals = 2) {
    if (num === null || num === undefined) return "0,00";
    var n = parseFloat(num);
    if (isNaN(n)) return "0,00";
    
    // Garantizar que decimals es un valor válido para Intl.NumberFormat
    var d = Math.max(0, Math.min(20, parseInt(decimals) || 0));
    
    // El mínimo siempre será 2 a menos que decimals sea menor
    var minD = Math.min(d, 2);

    return n.toLocaleString("es-ES", {
      minimumFractionDigits: minD,
      maximumFractionDigits: d,
      useGrouping: true
    });
  }

  // ── Formateo numérico con separador de miles (ej: 1.000,00 €) ──────────
  function formatCurrency(n) {
    var val = Number(n) || 0;
    var sign = val < 0 ? "-" : "";
    var parts = Math.abs(val).toFixed(2).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return sign + parts.join(",") + " €";
  }

  // ── Liberación de cachés secundarias / prescindibles cuando se agota la cuota ──
  var EXPENDABLE_STORAGE_KEYS = [
    "v3_hotel_manager_db_v2", "hotel_manager_db_v2",
    "v3_revenue_data_v2", "revenue_data_v2",
    "v3_upload_segment_db_v2", "upload_segment_db_v2",
    "v3_custom_events", "custom_events",
    "v3_manual_cupos_v1", "manual_cupos_v1"
  ];

  function isQuotaExceededError(err) {
    return Boolean(
      err && (
        err.name === "QuotaExceededError" ||
        err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
        err.code === 22 ||
        err.code === 1014 ||
        (err.message && (
          err.message.indexOf("quota") !== -1 ||
          err.message.indexOf("Quota") !== -1 ||
          err.message.indexOf("exceeded") !== -1
        ))
      )
    );
  }

  function clearExpendableStorage() {
    try {
      if (typeof localStorage === "undefined") return false;
      var freed = 0;
      for (var i = 0; i < EXPENDABLE_STORAGE_KEYS.length; i++) {
        var k = EXPENDABLE_STORAGE_KEYS[i];
        if (localStorage.getItem(k) !== null) {
          localStorage.removeItem(k);
          freed++;
        }
      }
      if (freed > 0) {
        console.warn("[Nexus Storage] Se han liberado " + freed + " entradas de caché pesadas para restaurar cuota.");
      }
      return true;
    } catch (e) {
      console.warn("[Nexus Storage] Error liberando almacenamiento prescindible:", e);
      return false;
    }
  }

  // ── Acceso seguro a localStorage con auto-recuperación ante QuotaExceededError ─
  var safeStorage = {
    getItem: function (key) {
      try { return localStorage.getItem(key); }
      catch (e) { console.warn("Storage access blocked for key: " + key, e); return null; }
    },
    setItem: function (key, value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (e) {
        if (isQuotaExceededError(e)) {
          console.warn("[Nexus Storage] Cuota excedida al guardar '" + key + "'. Liberando cachés y reintentando...");
          clearExpendableStorage();
          try {
            localStorage.setItem(key, value);
            return true;
          } catch (retryErr) {
            console.warn("[Nexus Storage] No se pudo guardar '" + key + "' tras liberar espacio:", retryErr);
            return false;
          }
        }
        console.warn("Storage set failed for key: " + key, e);
        return false;
      }
    },
    removeItem: function (key) {
      try { localStorage.removeItem(key); }
      catch (e) { console.warn("Storage remove failed for key: " + key, e); }
    },
    clearExpendable: clearExpendableStorage,
    isQuotaError: isQuotaExceededError
  };

  // ── Validación de fecha completa (evita valores incompletos al teclear) ──
  function isCompleteDate(val) {
    if (!val) return false;
    var str = toInputDate(val);
    if (!str) return false;
    var parts = str.split("-");
    if (parts.length !== 3 || parts[0].length !== 4) return false;
    var y = parseInt(parts[0], 10);
    if (isNaN(y) || y < 1990 || y > 2150) return false;
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(m) || m < 1 || m > 12 || isNaN(d) || d < 1 || d > 31) return false;
    var dateObj = new Date(str + "T00:00:00");
    return !isNaN(dateObj.getTime());
  }

  // ── Generación de array de fechas ──────────────────────
  function generateDates(start, end) {
    if (!start || !end) return [];
    try {
      var sStart = toInputDate(start);
      var sEnd = toInputDate(end);
      if (!sStart || !sEnd) return [];
      var d1 = new Date(sStart + "T00:00:00");
      var d2 = new Date(sEnd + "T00:00:00");
      if (isNaN(d1.getTime()) || isNaN(d2.getTime()) || d1 >= d2) return [];
      var y1 = d1.getFullYear();
      var y2 = d2.getFullYear();
      // Verificación de año realista (evita desbordamientos al teclear manualmente años incompletos ej: 0002)
      if (y1 < 1990 || y1 > 2150 || y2 < 1990 || y2 > 2150) return [];
      var diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
      // Máximo rango de estancia admisible (366 días) para evitar bloqueos del navegador
      if (diffDays <= 0 || diffDays > 366) return [];
      var dates = [];
      var current = new Date(d1);
      while (current < d2) {
        var year = String(current.getFullYear()).padStart(4, "0");
        var month = String(current.getMonth() + 1).padStart(2, "0");
        var day = String(current.getDate()).padStart(2, "0");
        dates.push(year + "-" + month + "-" + day);
        current.setDate(current.getDate() + 1);
      }
      return dates;
    } catch (e) { return []; }
  }

  // ── Generación de fechas para una serie (múltiples rangos) ──
  function generateSeriesDates(ranges) {
    if (!ranges || !Array.isArray(ranges) || ranges.length === 0) return [];
    var allDates = new Set();
    ranges.forEach(function(r) {
      if (r.in && r.out) {
        var dates = generateDates(r.in, r.out);
        dates.forEach(function(d) { allDates.add(d); });
      }
    });
    return Array.from(allDates).sort();
  }

  // One source of occupied dates for pricing, totals and rooming.
  function getStayDates(data) {
    data = data || {};
    if (data.isMultiSegment && Array.isArray(data.segments) && data.segments.length) {
      return generateSeriesDates(data.segments);
    }
    var ranges = Array.isArray(data.DateRanges_JSON) ? data.DateRanges_JSON : [];
    // Preserve legacy series with multiple stays; a single imported range
    // must not override the arrival/departure shown in the editor.
    if (ranges.length > 1) return generateSeriesDates(ranges);
    if (data.Entrada || data.Salida) return generateDates(data.Entrada, data.Salida);
    return generateSeriesDates(ranges);
  }

  // ── Regla de estancia mínima en fin de semana ─────────
  // Si una estancia incluye la noche del viernes o del sábado, debe ser de al menos 2 noches.
  // Devuelve las estancias que la incumplen: [{in, out, nights, weekendNights:[fechas]}]
  function getStayRanges(data) {
    data = data || {};
    if (data.isMultiSegment && Array.isArray(data.segments) && data.segments.length) {
      return data.segments.filter(function (s) { return s && s.in && s.out; }).map(function (s) { return { in: toInputDate(s.in), out: toInputDate(s.out) }; });
    }
    var ranges = Array.isArray(data.DateRanges_JSON) ? data.DateRanges_JSON : [];
    if (ranges.length > 1) {
      return ranges.filter(function (r) { return r && r.in && r.out; }).map(function (r) { return { in: toInputDate(r.in), out: toInputDate(r.out) }; });
    }
    if (data.Entrada && data.Salida) return [{ in: toInputDate(data.Entrada), out: toInputDate(data.Salida) }];
    return [];
  }

  function findWeekendMinStayViolations(data, minNights) {
    minNights = minNights || 2;
    var daily = (data && data.dailyConfig) || {};
    var out = [];
    getStayRanges(data).forEach(function (r) {
      var nights = generateDates(r.in, r.out).filter(function (d) { return !(daily[d] && daily[d].unavailable); });
      if (!nights.length || nights.length >= minNights) return;
      var weekend = nights.filter(function (d) {
        var day = new Date(d + "T12:00:00").getDay();
        return day === 5 || day === 6; // viernes o sábado
      });
      if (weekend.length) out.push({ in: r.in, out: r.out, nights: nights.length, weekendNights: weekend });
    });
    return out;
  }

  // ── Paleta de colores compartida ───────────────────────
  var COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d", "#ff5722", "#795548"];

  // ── Status helpers ─────────────────────────────────────
  function getStatusColor(status) {
    var s = (status || "").toUpperCase();
    if (s.includes("CONFIRM")) return "bg-green-100 text-green-700 border-green-200";
    if (s.includes("ENVIADO")) return "bg-blue-100 text-blue-700 border-blue-200";
    if (s.includes("SEGUIMIENTO")) return "bg-indigo-100 text-indigo-700 border-indigo-200";
    if (s.includes("DESESTIMADO") || s.includes("CANCEL") || s.includes("CADUCADO")) return "bg-red-100 text-red-700 border-red-200";
    return "bg-amber-100 text-amber-700 border-amber-200";
  }

  // ── Saneado de campos de contacto (al teclear/pegar) ──
  // Email: solo caracteres válidos en direcciones (varias separadas por ; o ,), sin espacios internos.
  function sanitizeEmailInput(val) {
    return String(val == null ? "" : val)
      .replace(/[\s]+/g, "")
      .replace(/[^A-Za-z0-9.!#$%&'*+\/=?^_`{|}~@;,-]/g, "");
  }
  // Teléfono: dígitos, espacios, guiones, paréntesis y un "+" solo al principio.
  function sanitizePhoneInput(val) {
    var s = String(val == null ? "" : val).replace(/[^0-9+\s()\-]/g, "");
    var lead = /^\s*\+/.test(s) ? "+" : "";
    return (lead + s.replace(/\+/g, "")).replace(/\s{2,}/g, " ").replace(/^\s+/, "").slice(0, 25);
  }
  function isValidEmail(val) {
    var s = String(val || "").trim();
    if (!s) return false;
    return s.split(/[;,]/).filter(Boolean).every(function (e) {
      return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(e.trim());
    });
  }

  // ── Exportar al scope global y módulos ────────────────
  var utilsExport = {
    parseNum: parseNum,
    normalizeId: normalizeId,
    getBaseId: getBaseId,
    normalizeHotelName: normalizeHotelName,
    formatDate: formatDate,
    formatNum: formatNum,
    formatCurrency: formatCurrency,
    safeStorage: safeStorage,
    clearExpendableStorage: clearExpendableStorage,
    isQuotaExceededError: isQuotaExceededError,
    getStayDates: getStayDates,
    getStayRanges: getStayRanges,
    findWeekendMinStayViolations: findWeekendMinStayViolations,
    generateDates: generateDates,
    generateSeriesDates: generateSeriesDates,
    getStatusColor: getStatusColor,
    toInputDate: toInputDate,
    isCompleteDate: isCompleteDate,
    COLORS: COLORS,
    sanitizeEmailInput: sanitizeEmailInput,
    sanitizePhoneInput: sanitizePhoneInput,
    isValidEmail: isValidEmail,
  };

  if (typeof window !== "undefined") {
    window.NexusUtils = utilsExport;
    window.nxEmailInput = sanitizeEmailInput;
    window.nxPhoneInput = sanitizePhoneInput;
    window.nxIsValidEmail = isValidEmail;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = utilsExport;
  }

})();
