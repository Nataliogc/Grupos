(function (root) {
  "use strict";

  const version = 1;
  const isCredit = group => [group.Es_Credito, group.Com_Es_Credito]
    .some(value => value === true || value === "true");

  const budget = [
    { title: "Validez de la oferta", body: "La oferta será válida durante 7 días naturales desde su envío, salvo que el presupuesto indique otro plazo. Transcurrido ese plazo, el hotel deberá revisar las tarifas y la disponibilidad." },
    { title: "Disponibilidad y bloqueo", body: "El presupuesto es una oferta. El bloqueo requiere comunicación expresa por escrito del hotel y se limita a las fechas, habitaciones y servicios que esa comunicación identifique." },
    { title: "Servicios y precio", body: "La valoración corresponde a las estancias y servicios detallados en el presupuesto. Los cambios de fechas, cantidad o tipo de habitaciones, ocupación, régimen o servicios podrán requerir una valoración actualizada." },
    { title: "Paso a confirmación", body: "La aceptación indicará las estancias y servicios solicitados. El hotel confirmará por escrito el alcance aceptado y las condiciones aplicables. Cualquier cambio respecto del presupuesto deberá acordarse por escrito." }
  ];

  const common = [
    { title: "Depósito, pagos y release", body: "Los importes y fechas límite de pago son los indicados en el apartado Condiciones de pago del documento. Si se ha concedido crédito, se aplican las condiciones de crédito acordadas por escrito. Cuando se haya fijado un release, el cliente deberá comunicar por escrito el cupo que desea mantener en la fecha indicada para la estancia. Las habitaciones liberadas expresamente dentro de ese plazo se podrán volver a comercializar sin gastos de cancelación. El vencimiento por sí solo no cancela ni libera habitaciones." },
    { title: "Cancelaciones parciales o totales", body: "Toda cancelación se comunicará por escrito. Tras el plazo de release, si lo hay, se aplicarán las condiciones siguientes sobre los servicios cancelados: con 15 días o más de antelación, pérdida de los pagos a cuenta correspondientes a esos servicios; entre 14 y 8 días, 75 % de su importe; con 7 días o menos, 100 %. Si la cancelación es parcial, los servicios que se mantienen quedan fuera del cálculo." },
    { title: "Aplicación de los pagos a cuenta", body: "Los pagos a cuenta asociados a los servicios cancelados tienen carácter no reembolsable conforme a las condiciones de cancelación y se descuentan de la penalización aplicable. Solo se podrá reclamar como penalización adicional la diferencia pendiente." },
    { title: "No presentación y salidas anticipadas", body: "En caso de no presentación o salida anticipada, se aplicará el 100 % del importe de los servicios afectados, salvo acuerdo escrito con el hotel." },
    { title: "Rooming list y restauración", body: "La rooming list incluirá los nombres y la distribución de los huéspedes y se entregará en el plazo indicado para cada estancia. Cuando haya restauración contratada, el menú y las alergias o intolerancias se comunicarán en los plazos operativos aplicables. El detalle de menús, bebidas y gratuidades será el que figure en los servicios aceptados." },
    { title: "Cambios e incumplimiento", body: "Las modificaciones y excepciones se acordarán por escrito. Un incumplimiento podrá dar lugar a una revisión de los servicios, que el hotel comunicará antes de aplicar cambios a la reserva." }
  ];

  const confirmation = [
    { title: "Alcance de la confirmación", body: "La confirmación se refiere a las estancias y servicios identificados en el documento. Los pagos pendientes se regirán por los importes y fechas límite indicados en el apartado Condiciones de pago." },
    ...common
  ];

  const quote = [...budget, ...common];

  function clausesForPhase(phase) {
    const hold = [
      { title: "Alcance del bloqueo", body: "El bloqueo se limita a las estancias y servicios indicados y queda sujeto al plazo y a las condiciones comunicadas por escrito. La confirmación definitiva requiere la aceptación del cliente y la confirmación expresa del hotel." },
      ...common
    ];
    return ({ confirmation, hold }[phase] || quote).map(clause => ({ ...clause }));
  }

  const isOn = value => value === true || value === "true";
  const plain = clause => [clause && clause.title, clause && clause.body]
    .map(text => String(text || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim().toLowerCase()).join("|");
  const sameClauses = (a, b) => a.length === b.length && a.every((clause, i) => plain(clause) === plain(b[i]));

  // Cláusulas pactadas en el presupuesto llevadas a la confirmación (o al bloqueo provisional).
  // Solo se retiran las que dejan de tener sentido al aceptar la oferta: su validez, el aviso de que
  // no hay reserva y los textos generales de oferta que nadie ha modificado.
  function clausesFromBudget(clauses, phase) {
    const untouched = new Set(budget.map(plain));
    const agreed = clauses.filter(clause => clause && (clause.title || clause.body)
      && !/^\s*(?:\d+[.)]\s*)?(?:validez de la oferta|disponibilidad y bloqueo)\s*$/i.test(String(clause.title || ""))
      && !untouched.has(plain(clause)));
    // Las remisiones entre cláusulas («conforme a la cláusula 7») siguen la nueva numeración
    const renumber = (match, label, number) => {
      const position = agreed.indexOf(clauses[Number(number) - 1]);
      return position < 0 ? match : label + (position + 2);
    };
    return [clausesForPhase(phase)[0], ...agreed.map(clause => ({
      ...clause, body: String(clause.body || "")
        .replace(/condiciones de pago del (?:presente )?presupuesto/gi, "condiciones de pago del documento")
        .replace(/(cl[aá]usula\s+)(\d{1,2})(?!\d)/gi, renumber)
    }))];
  }

  // Cláusulas propias del grupo para un documento, o null si se aplican las generales.
  // Orden: personalizadas de la confirmación, pactadas en el presupuesto, generales.
  function agreedClauses(group, phase) {
    if (!group) return null;
    const custom = isOn(group.hasCustomClauses) && Array.isArray(group.clauses) && group.clauses.length
      && !sameClauses(group.clauses, quote) ? group.clauses : null;
    if (phase === "budget") return custom;
    const own = isOn(group.hasCustomClausesConf) && Array.isArray(group.clauses_conf) ? group.clauses_conf : null;
    // Una copia sin cambios de las generales no anula lo pactado en el presupuesto
    if (own && !(custom && sameClauses(own, clausesForPhase(phase)))) return own;
    return custom ? clausesFromBudget(custom, phase) : null;
  }

  // Grupo marcado «Sin release» en sus condiciones (en series con pagos independientes, todas las estancias)
  function hasNoRelease(group) {
    if (!group) return false;
    const stays = group.seriesPaymentMode === "independent" ? Object.values(group.seriesOperationalTerms || {}) : [];
    return stays.length ? stays.every(terms => Boolean(terms && terms.noRelease))
      : Boolean(group.operationalTerms && group.operationalTerms.noRelease);
  }

  // Retira el release de los textos conocidos; las demás condiciones de pago y cancelación no cambian
  function textWithoutRelease(text) {
    return String(text || "")
      .replace(/\s*La \*{0,2}fecha de release coincide con la del depósito\*{0,2}:[^.]*\.(?:\s*Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos\.)?/gi, "")
      .replace(/\s*Cuando se haya fijado un release,[^.]*\./gi, "")
      .replace(/\s*Las habitaciones liberadas expresamente dentro de ese plazo[^.]*\./gi, "")
      .replace(/\s*El vencimiento por sí solo no cancela ni libera habitaciones\./gi, "")
      .replace(/-\s*\*{0,2}Hasta la fecha de release:\*{0,2}\s*sin gastos\.(?:\s*En esa fecha,[^.]*\.)?\s*/gi, "")
      .replace(/Desde la fecha de release hasta/gi, "Hasta")
      .replace(/\s*\(antes o después de la fecha de release\)/gi, "")
      .replace(/Tras el plazo de release, si lo hay, se/gi, "Se")
      .replace(/Una vez superada la fecha de release, se/gi, "Se")
      .replace(/, fecha de release,/gi, ",")
      .replace(/condiciones de pago, depósito y release/gi, "condiciones de pago y depósito")
      .replace(/pago, release y plazos operativos/gi, "pago y plazos operativos")
      .replace(/pago, cancelación, release y/gi, "pago, cancelación y")
      .replace(/, pagos y release/gi, " y pagos")
      .replace(/Release y plazos operativos/gi, "Plazos operativos");
  }

  function resolveReferences(body, { hasPayments, credit, hasOperationalTerms, releaseDate }) {
    const payment = hasPayments ? "véase el apartado Condiciones de pago"
      : credit ? "se aplican las condiciones de crédito acordadas por escrito"
        : "las condiciones de pago están pendientes de acordar por escrito";
    return String(body || "")
      .replace(/\{PLAN_PAGOS\}|\{DEP_(?:30|50|100)\}/g, payment)
      .replace(/\{RELEASE_30\}/g, releaseDate || "la fecha de release acordada por escrito")
      .replace(/\{RELEASE_(?:7|15)\}/g, hasOperationalTerms
        ? "la fecha indicada para este trámite" : "la fecha acordada por escrito");
  }

  function phaseForGroup(group) {
    const status = String(group.Com_Estado_Interno || group.Estado || "").trim().toUpperCase();
    if (["CONFIRMADO", "CONFIRMADA", "DESGLOSADO", "ALOJADO", "FINALIZADO"].includes(status)) return "confirmation";
    if (/TENTAT|TANTEO|BLOQUE|OPCI/.test(status)) return "hold";
    return "budget";
  }

  function operationalSummary(group) {
    const entry = String(group.Entrada || "").trim();
    const localDate = entry.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    const iso = localDate ? [localDate[3], localDate[2], localDate[1]].join("-") : entry.slice(0, 10);
    const arrival = new Date(iso + "T00:00:00Z");
    const format = value => String(value).split("-").reverse().join("/");
    const terms = group.operationalTerms || {};
    const lines = [];
    const isMealBoard = board => /^(MP|PC|TI)\b|MEDIA PENSI|PENSI[OÓ]N COMPLETA|TODO INCLUIDO/i.test(String(board || "").trim());
    const hasMeals = isMealBoard(group["Régimen"])
      || Object.entries(group.dailyConfig || {}).some(([date, day]) => (!iso || date >= iso) && isMealBoard(day && day.board))
      || (group.extraCharges || []).some(extra => /almuerzo|cena|comida|men[uú]|c[oó]ctel|coffee|restaura/i.test(
        [extra && extra.commissionService, extra && extra.concept, extra && extra.description].filter(Boolean).join(" ")));
    const noRelease = hasNoRelease(group);
    for (const [key, label] of [
      ["release", "Release de habitaciones"],
      ["rooming", "Rooming list"],
      ["menus", "Menús, alergias e intolerancias"]
    ]) {
      if (noRelease && key === "release") continue;
      if (!hasMeals && (key === "menus" || key === "allergies")) continue;
      const explicit = key === "release" ? String(group.Com_Vencimiento_Rel || "") : "";
      if (/^\d{4}-\d{2}-\d{2}$/.test(explicit)) {
        lines.push({ label, date: format(explicit) });
      } else if (Number.isInteger(terms[key]) && terms[key] >= 0 && !Number.isNaN(arrival.getTime())) {
        const deadline = new Date(arrival);
        deadline.setUTCDate(deadline.getUTCDate() - terms[key]);
        lines.push({ label, date: format(deadline.toISOString().slice(0, 10)) });
      }
    }
    return lines;
  }

  const api = { version, clausesForPhase, agreedClauses, resolveReferences, isCredit, operationalSummary, phaseForGroup, hasNoRelease, textWithoutRelease };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NexusContractClauses = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
