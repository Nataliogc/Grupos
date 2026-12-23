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

  const isoDate = value => {
    const text = String(value || "").trim();
    const local = text.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    const iso = local ? [local[3], local[2].padStart(2, "0"), local[1].padStart(2, "0")].join("-") : text.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : "";
  };
  const shortDate = iso => iso.split("-").reverse().join("/");
  const daysBefore = (iso, days) => {
    const date = new Date(iso + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().slice(0, 10);
  };
  const plural = (count, one, many) => count + " " + (count === 1 ? one : many);
  const joinList = parts => parts.length > 1 ? parts.slice(0, -1).join(", ") + " y " + parts[parts.length - 1] : parts.join("");
  const euros = value => {
    const [whole, cents] = Number(value).toFixed(2).split(".");
    return whole.replace(/\B(?=(\d{3})+$)/g, ".") + "," + cents + " €";
  };

  function paymentRows(group, context) {
    let rows = context && context.payments;
    if (!rows) {
      try { rows = typeof group.PaymentPlan_JSON === "string" ? JSON.parse(group.PaymentPlan_JSON || "[]") : group.PaymentPlan_JSON; } catch (_) { rows = []; }
    }
    // Por fecha, no por el orden en que se añadieron: el primero es el anticipo y el último marca la fecha límite del 100 %
    return (Array.isArray(rows) ? rows : []).filter(row => row && (Number(row.amount) > 0 || Number(row.percent) > 0))
      .sort((a, b) => (isoDate(a.date) || "9999").localeCompare(isoDate(b.date) || "9999"));
  }

  // En una reserva confirmada el release sobra si vence el mismo día que el anticipo: ese pago ya fija las habitaciones
  function releaseIsSettled(group, context) {
    if (hasNoRelease(group)) return true;
    const first = paymentRows(group, context)[0];
    const release = releaseDate(group);
    // Sin ninguna fecha de release no hay plazo al que remitir
    return !release || Boolean(first && isoDate(first.date) === release);
  }

  function releaseDate(group) {
    const days = (group.operationalTerms || {}).release, arrival = isoDate(group.Entrada);
    return hasNoRelease(group) ? "" : isoDate(group.Com_Vencimiento_Rel) || (Number.isInteger(days) && arrival ? daysBefore(arrival, days) : "");
  }

  // El plazo de cambios es el de la rooming list; si ya ha vencido no se ofrece
  function changesDeadline(group, context) {
    const days = (group.operationalTerms || {}).rooming;
    const arrival = isoDate(group.Entrada);
    if (!arrival || !Number.isInteger(days) || days <= 0) return null;
    const limit = daysBefore(arrival, days);
    const now = new Date();
    const today = (context && context.today) || [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    return limit >= today ? { days, date: shortDate(limit) } : null;
  }

  function stayText(group) {
    const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const from = isoDate(group.Entrada), to = isoDate(group.Salida);
    if (!from || !to) return "";
    const [y1, m1, d1] = from.split("-").map(Number), [y2, m2, d2] = to.split("-").map(Number);
    const start = d1 + (y1 !== y2 ? ` de ${months[m1 - 1]} de ${y1}` : m1 !== m2 ? ` de ${months[m1 - 1]}` : "");
    return `, para la estancia del ${start} al ${d2} de ${months[m2 - 1]} de ${y2}`;
  }

  // Tarifa media del presupuesto: el precio solo vale para la estancia completa con la que se calculó.
  // matches=false si las fechas de la reserva ya no son las de ese cálculo (hay que revisar el precio).
  function stayRate(group) {
    const condition = group && group.averageStayCondition;
    const nights = condition && Array.isArray(condition.dates) ? [...new Set(condition.dates.map(isoDate).filter(Boolean))].sort() : [];
    if (nights.length < 2) return null;
    const several = group.isMultiSegment && Array.isArray(group.segments) && group.segments.filter(s => s && s.in && s.out).length > 1;
    const consecutive = nights.every((night, i) => i === 0 || night === daysBefore(nights[i - 1], -1));
    const from = nights[0], to = daysBefore(nights[nights.length - 1], -1);
    const quoted = consecutive ? `del ${shortDate(from)} al ${shortDate(to)}` : `noches del ${joinList(nights.map(shortDate))}`;
    const recalculation = "Cualquier reducción de noches o cambio de fechas requerirá recalcular la tarifa. Ese recálculo afecta a las noches que se mantengan y es independiente de las condiciones de cancelación.";
    return {
      nights: nights.length, quoted,
      matches: Boolean(several) || !consecutive || (isoDate(group.Entrada) === from && isoDate(group.Salida) === to),
      text: several ? `El precio se ha calculado para las estancias completas indicadas. ${recalculation}`
        : `El precio es una tarifa media calculada para la estancia completa de ${nights.length} noches (${quoted}), que es la estancia mínima exigida, y no se mantiene para una estancia diferente. ${recalculation}`
    };
  }

  // Para cláusulas que no se redactan desde la ficha: añade la condición si no está ya recogida
  function withStayRate(clauses, group) {
    const rate = stayRate(group);
    if (!rate || !rate.matches || clauses.some(clause => /tarifa media|estancia mínima|estancias completas/i.test([clause && clause.title, clause && clause.body].join(" ")))) return clauses;
    return [...clauses, { title: "Tarifa y estancia mínima", body: rate.text }];
  }

  const ROOM_LABELS = [
    [/individual|\bdui\b|single|\bsgl\b/i, "habitación de uso individual", "habitaciones de uso individual"],
    [/supl.*ni[nñ]o/i, "habitación doble con cama supletoria para niño", "habitaciones dobles con cama supletoria para niño"],
    [/triple.*supl/i, "habitación triple con cama supletoria", "habitaciones triples con cama supletoria"],
    [/supl/i, "habitación doble con cama supletoria", "habitaciones dobles con cama supletoria"],
    [/triple|\btpl\b/i, "habitación triple", "habitaciones triples"],
    [/cu[aá]druple|familiar/i, "habitación cuádruple", "habitaciones cuádruples"],
    [/suite superior/i, "suite superior", "suites superiores"],
    [/suite/i, "suite", "suites"],
    [/doble|\bdbl\b|twin/i, "habitación doble", "habitaciones dobles"]
  ];
  // context.rooms: [{ type, count }] solo si la distribución es la misma todas las noches
  function distributionText(group, { rooms = [], pax = 0, drivers = 0 } = {}) {
    if (!rooms.length || !(pax > 0)) return "";
    const counts = new Map();
    for (const { type, count } of rooms) {
      const label = ROOM_LABELS.find(([pattern]) => pattern.test(type)) || [null, "habitación (" + type + ")", "habitaciones (" + type + ")"];
      const entry = counts.get(label[1]) || { label, count: 0 };
      entry.count += count;
      counts.set(label[1], entry);
    }
    const total = rooms.reduce((sum, room) => sum + room.count, 0);
    const people = drivers > 0 && drivers < pax
      ? ` (${plural(pax - drivers, "participante", "participantes")} y ${plural(drivers, "chófer", "chóferes")})` : "";
    const detail = joinList([...counts.values()].map(({ label, count }) => plural(count, label[1], label[2])));
    return `\nLa reserva comprende ${plural(total, "habitación", "habitaciones")} para ${plural(pax, "persona", "personas")}${people}, ${total === 1 ? "distribuida" : "distribuidas"} en ${detail}${stayText(group)}.`;
  }

  const sentences = text => String(text || "").split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ])/).map(s => s.trim()).filter(Boolean);

  // Impago del primer pago: aviso y 48 horas. Solo si vence 15 días o más antes de la llegada; más cerca,
  // liberar «sin cargo» permitiría eludir las penalizaciones del 75 % y el 100 % simplemente no pagando
  function unpaidText(group, rows) {
    const first = rows[0], due = first && isoDate(first.date), arrival = isoDate(group.Entrada);
    if (!due || !arrival || due > daysBefore(arrival, 15) || /^(cobrado|pagado)$/i.test(String(first.status || ""))) return "";
    const name = rows.length > 1 ? "el anticipo" : "el pago";
    return `Si ${name} no se recibe en su fecha límite, el hotel lo comunicará por escrito al cliente y le concederá un plazo adicional de 48 horas desde esa comunicación. Transcurrido ese plazo sin recibir el pago, el hotel podrá cancelar la reserva y liberar las habitaciones, sin cargo para el cliente.`;
  }

  // Impago del último tramo: sin otras 48 horas, porque desde ese vencimiento ya rige el 100 %
  function unpaidRestText(rows, standard) {
    const last = rows[rows.length - 1];
    if (!standard || rows.length < 2 || !isoDate(last.date) || /^(cobrado|pagado)$/i.test(String(last.status || ""))) return "";
    return "Si el pago restante no se recibe en su fecha límite, el hotel podrá requerir su abono y, en caso de incumplimiento, adoptar las medidas correspondientes conforme a las condiciones de cancelación y a las obligaciones económicas asumidas por el cliente.";
  }

  function paymentLines(rows, template) {
    return (template ? [] : rows).map((row, index) => {
      const percent = Number(row.percent) > 0 ? String(Number(Number(row.percent).toFixed(2))).replace(".", ",") + " %" : "";
      const last = index === rows.length - 1;
      const name = index === 0 && !last ? "Anticipo" : "Pago";
      const paid = /^(cobrado|pagado)$/i.test(String(row.status || "")) ? ", abonado" : isoDate(row.date) ? `, con fecha límite ${shortDate(isoDate(row.date))}` : "";
      return `- ${name}${percent ? ` del ${percent}` : ""}${last && index > 0 ? " restante" : ""}${Number(row.amount) > 0 ? `: ${euros(row.amount)}` : ""}${paid}.`;
    });
  }

  // Se rehacen con la ficha los plazos e importes; lo demás que se pactara en la cláusula se conserva
  function keptPaymentText(body, settled) {
    const isRelease = s => /release|habitaciones liberadas|El vencimiento por sí solo/i.test(s);
    return sentences(body).filter(s => !/^Los importes y (?:las )?fechas límite/i.test(s)
      && !/^(?:Para esta (?:contratación|reserva) se establecen|(?:Primer|Segundo|Tercer|Último) pago|(?:Ambos|Todos los) pagos)/i.test(s)
      && !/^Si se ha concedido crédito/i.test(s) && !(settled && isRelease(s))).join(" ");
  }

  function paymentClause(clause, rows, settled, credit, template, unpaid) {
    const lines = paymentLines(rows, template);
    const kept = keptPaymentText(clause.body, settled);
    return { ...clause, title: !rows.length && settled ? "Condiciones de pago" : settled ? "Depósito y condiciones de pago" : "Depósito, pagos y release", body: [
      rows.length ? "Los importes y fechas límite de pago son los indicados en el apartado de condiciones de pago de esta confirmación."
        : credit ? "La reserva se abonará según las condiciones de crédito acordadas por escrito."
          : "Las condiciones de pago están pendientes de acordar por escrito.",
      ...(lines.length ? ["Para esta reserva se establecen las siguientes condiciones particulares:", ...lines] : []),
      ...(rows.length ? ["Los pagos anticipados a cuenta se aplicarán a las penalizaciones que correspondan conforme a las condiciones de cancelación recogidas en este documento."] : []),
      ...(unpaid ? [unpaid] : []),
      ...(kept ? [kept] : [])
    ].join("\n") };
  }

  const isApplicationClause = clause => /aplicaci[oó]n de los pagos/i.test(String((clause && clause.title) || ""));

  // Escala general (pagos a cuenta / 75 % / 100 %) con pagos anticipados: norma del hotel: los pagos del calendario
  // ya realizados no se devuelven si cancela el cliente; se descuentan de la penalización y solo se reclama lo que falte.
  // Otras escalas o devoluciones pactadas se respetan tal cual.
  function usesStandardScale(group, context) {
    if ((agreementFor(group) || {}).cancellation) return false;
    const source = paymentRows(group, context).length ? confirmationSource(group) || ownClauses(group) : null;
    const bodies = (source || []).map(clause => String((clause && clause.body) || ""));
    return Boolean(source && source.some(isApplicationClause)
      && bodies.some(body => /15 días o más[^.;]*pérdida de los pagos a cuenta/i.test(body) && /14 y 8 días[^.;]*75 %/i.test(body) && /7 días o menos[^.;]*100 %/i.test(body))
      && !bodies.some(body => /devolver|devoluci[oó]n|reintegr|(?<!no )reembolsar/i.test(body)));
  }

  function scaleText(body) {
    return body
      .replace(/(15 días o más de antelación(?: a la llegada)?)\s*[:,]\s*pérdida de los pagos a cuenta correspondientes a los servicios cancelados/gi,
        "$1: pérdida de los pagos del calendario ya realizados que correspondan a los servicios cancelados")
      .replace(/(14 y 8 días(?: antes de la llegada)?)\s*[:,]\s*(?:penalización del )?75 % de su importe/gi, "$1: penalización del 75 % del importe de los servicios cancelados")
      .replace(/(7 días o menos(?: de antelación)?)\s*[:,]\s*(?:penalización del )?100 %(?: de su importe)?/gi, "$1: penalización del 100 % del importe de los servicios cancelados");
  }

  // Fecha límite de cancelación: la del pago final (nunca posterior a la llegada)
  function finalPaymentDate(group, rows) {
    const last = rows.length ? isoDate(rows[rows.length - 1].date) : "", arrival = isoDate(group.Entrada);
    return last && arrival && last > arrival ? arrival : last;
  }

  // La escala general por días se sustituye por el calendario de pagos del grupo; sin fecha de pago final se deja la escala
  function calendarText(body, group, rows, template) {
    const limit = finalPaymentDate(group, rows);
    const scaled = scaleText(body);
    if (!limit) return scaled;
    const single = rows.length === 1;
    const exception = single && unpaidText(group, rows) ? ", salvo lo previsto para el impago en las condiciones de pago" : "";
    return scaled.replace(/- Con 15 días[^\n]*\n- Entre 14 y 8 días[^\n]*\n- Con 7 días[^\n]*/i, [
      `- Antes ${template ? `de la fecha límite del ${single ? "pago" : "pago final"}` : `del ${shortDate(limit)}`}: en caso de cancelación total o parcial, el hotel retendrá los importes efectivamente abonados correspondientes a los servicios cancelados, sin reclamar el importe de los pagos todavía no vencidos.`,
      `- Desde ${template ? "esa fecha" : `el ${shortDate(limit)}`}, inclusive: en caso de cancelación total o parcial, se aplicará una penalización del 100 % del importe de los servicios cancelados${exception}.`
    ].join("\n"));
  }

  // Misma frontera que la cláusula de cancelaciones: antes del pago final no se reclama nada más
  function applicationText(body, group, rows, template) {
    const limit = finalPaymentDate(group, rows);
    const kept = sentences(body).filter(s => !/se (?:descontarán|descuentan)|carácter no reembolsable|diferencia pendiente/i.test(s));
    const exception = rows.length === 1 && unpaidText(group, rows) ? ", salvo lo previsto para el impago en las condiciones de pago" : "";
    const single = rows.length === 1 ? "pago" : "pago final";
    return [...(limit ? [
      "Los pagos realizados conforme al calendario establecido tendrán carácter no reembolsable y se aplicarán a las cantidades correspondientes por cancelación.",
      `Cuando la cancelación se produzca antes ${template ? `de la fecha límite del ${single}` : `del ${shortDate(limit)}`}, el hotel retendrá los importes efectivamente abonados correspondientes a los servicios cancelados, sin reclamar cantidades adicionales por los pagos todavía no vencidos.`,
      `Cuando la cancelación se produzca desde ${template ? "esa fecha" : `el ${shortDate(limit)}`}, inclusive, se aplicará la penalización del 100 % del importe de los servicios cancelados${exception}. Los pagos ya realizados que correspondan a esos servicios se descontarán de dicha penalización y el hotel podrá reclamar únicamente la diferencia pendiente.`
    ] : [
      "Los pagos realizados conforme al calendario de pagos no se devolverán en caso de cancelación por parte del cliente, en la parte que corresponda a los servicios cancelados.",
      "Esos pagos se descontarán del importe que corresponda por la cancelación. Si ese importe supera lo abonado, el hotel podrá reclamar únicamente la diferencia; si es igual o inferior, no habrá ningún cargo adicional ni devolución."
    ]),
      ...(kept.length ? [kept.join(" ")] : [])].join("\n");
  }

  // «Términos de pago» de la primera página; los tramos y fechas salen del plan de pagos del grupo
  function paymentTerms(group, context) {
    const rows = paymentRows(group, context);
    if (!rows.length) return ["Los pagos a cuenta que se realicen se imputarán a las penalizaciones que correspondan conforme a las condiciones de cancelación de esta confirmación."];
    const pending = rows.map((row, index) => ({ row, index })).filter(({ row }) => isoDate(row.date) && !/^(cobrado|pagado)$/i.test(String(row.status || "")));
    const parts = pending.map(({ row, index }) => {
      const percent = Number(row.percent) > 0 ? String(Number(Number(row.percent).toFixed(2))).replace(".", ",") + " %" : "";
      const last = index === rows.length - 1;
      const name = index === 0 && !last ? `el anticipo${percent && ` del ${percent}`}`
        : last && index > 0 ? (percent ? `el ${percent} restante` : "el pago restante") : `el pago${percent && ` del ${percent}`}`;
      return `${name}, como máximo el ${shortDate(isoDate(row.date))}`;
    });
    const due = parts.length ? "Deberá abonarse " + (parts.length > 1 ? parts.slice(0, -1).join("; ") + "; y " + parts[parts.length - 1] : parts[0]) + ". " : "";
    if (documentPhase(group) === "hold" && usesBudgetTerms(group, "hold")) return [
      "Este documento es un bloqueo provisional: el siguiente calendario se aplicará al confirmarse la reserva. Cada pago realizado será no reembolsable desde su recepción por el hotel, conforme a las condiciones de cancelación.",
      ...(due ? [due.trim()] : [])
    ];
    if (usesBudgetTerms(group, "confirmation") && (agreementFor(group) || {}).cancellation) return [
      "Los pagos a cuenta se aplicarán conforme a las condiciones de cancelación del acuerdo comercial, recogidas en las cláusulas de esta confirmación.",
      ...(due ? [due.trim()] : [])
    ];
    if (usesStandardScale(group, context)) return [
      "Cada pago realizado conforme al calendario establecido tendrá carácter no reembolsable desde el momento de su recepción por el hotel. En caso de cancelación total o parcial por parte del cliente, los importes abonados correspondientes a los servicios cancelados no serán objeto de devolución y se aplicarán conforme a las condiciones de cancelación de esta confirmación.",
      ...(due ? [due.trim()] : [])
    ];
    return [
      "Los pagos a cuenta realizados tendrán carácter no reembolsable y se aplicarán a las penalizaciones que correspondan conforme a las condiciones de cancelación de esta confirmación.",
      due + "El carácter no reembolsable de los importes abonados se aplicará conforme a las condiciones y porcentajes de cancelación establecidos en este documento."
    ];
  }

  // Deja expreso en la cláusula de cancelaciones que los pagos hechos no se devuelven
  function withNonRefundable(body) {
    if (/no reembolsable/i.test(body)) return body;
    const text = "Los pagos a cuenta realizados tendrán carácter no reembolsable y se imputarán a la penalización correspondiente, sin que puedan acumularse penalizaciones adicionales sobre los importes ya abonados.";
    const at = body.search(/(?:En caso de cancelación parcial|Si la cancelación es parcial)/i);
    return at < 0 ? body.trimEnd() + "\n" + text : body.slice(0, at).trimEnd() + "\n" + text + "\n" + body.slice(at);
  }

  function continuingText(text, settled) {
    const body = String(text || "")
      .replace(/^\s*a rooming list/, "La rooming list")
      .replace(/condiciones de pago del (?:presente )?presupuesto/gi, "condiciones de pago de esta confirmación")
      .replace(/(pérdida de los pagos a cuenta correspondientes a) (?:esos|dichos|estos|los) servicios(?: cancelados)?(?:,? sin superar el importe de la penalización que resulte aplicable)?/gi,
        "$1 los servicios cancelados")
      .replace(/\ben esta oferta\b/gi, "en esta confirmación")
      .replace(/(?:tendrán|tienen) carácter no reembolsable conforme a las condiciones de cancelación y se (descontarán|descuentan)/gi, "se $1")
      .replace(/Los pagos a cuenta asociados a los servicios cancelados se (descontarán|descuentan) de la penalización aplicable/gi, "Los pagos a cuenta realizados que correspondan a los servicios cancelados se $1 de la penalización aplicable")
      .replace(/\s*Los pagos a cuenta ya realizados se imputarán a la penalización correspondiente, conforme a la cláusula \d+\./gi, "")
      .replace(/(sobre los servicios cancelados:)\s*(Con 15 días[^.]*\.)\s*(Entre 14 y 8 días[^.]*\.)\s*(Con 7 días[^.]*\.)\s*/i, "$1\n- $2\n- $3\n- $4\n")
      .replace(/(sobre los servicios cancelados:)\s*con (15 días[^;]*);\s*entre (14 y 8 días[^;]*);\s*con (7 días[^.]*)\.\s*/i, "$1\n- Con $2.\n- Entre $3.\n- Con $4.\n");
    return settled ? textWithoutRelease(body) : body;
  }

  // Presupuesto con cláusulas propias ya confirmado: los apartados de oferta pasan a describir la reserva firme
  function buildClauses(clauses, source, context) {
    const group = withDefaultTerms(source);
    const agreement = agreementFor(group);
    const rows = paymentRows(group, context);
    const settled = releaseIsSettled(group, context);
    const standard = usesStandardScale(group, context);
    const rate = stayRate(group);
    const cancelText = text => standard ? calendarText(text, group, rows, context && context.template) : withNonRefundable(text);
    const titleOf = clause => String(clause.title || "").replace(/^\s*\d+[.)]\s*/, "").trim();
    const kept = clauses.filter(clause => clause && (clause.title || clause.body)
      && !/^(?:validez de la oferta|disponibilidad y bloqueo|servicios y precio|paso a confirmaci[oó]n)$/i.test(titleOf(clause)));
    const deposit = kept.find(clause => /^dep[oó]sito|^forma de pago|^condiciones de pago/i.test(titleOf(clause)));
    const head = [
      { title: "Alcance de la confirmación", body: "La presente confirmación corresponde exclusivamente a las estancias y servicios identificados en este documento, conforme a las fechas, distribución de habitaciones, ocupación y regímenes indicados." + distributionText(group, context) },
      { title: "Servicios y precio", body: "El importe confirmado corresponde exclusivamente a las estancias y servicios detallados en este documento. El precio se calcula atendiendo al número de personas efectivamente contratado, la distribución de las habitaciones y los regímenes indicados.\nCualquier modificación de fechas, cantidad o tipo de habitaciones, ocupación, régimen o servicios podrá requerir una valoración económica actualizada." + (rate && rate.matches ? "\n" + rate.text : "") },
      { title: "Condiciones de la reserva", body: "Las habitaciones y servicios incluidos en esta confirmación quedan reservados conforme al alcance indicado en el documento.\nCualquier reducción o modificación de los servicios contratados deberá comunicarse por escrito y estará sujeta a las condiciones de modificación y cancelación establecidas en estas cláusulas." }
    ];
    const result = [
      ...head.map(clause => ({ ...clause, source: "head" })),
      ...kept.map(clause => clause === deposit ? { ...paymentClause(clause, rows, settled, isCredit(group), context && context.template, [unpaidText(group, rows), unpaidRestText(rows, standard)].filter(Boolean).join("\n")), source: clause }
        : { ...clause, title: settled ? textWithoutRelease(clause.title) : clause.title, body: rows.length && /cancelaci/i.test(titleOf(clause)) ? cancelText(continuingText(clause.body, settled))
          : standard && isApplicationClause(clause) ? applicationText(continuingText(clause.body, settled), group, rows, context && context.template) : continuingText(clause.body, settled), source: clause })
    ];
    const deadline = changesDeadline(group, context);
    if (deadline && !kept.some(clause => /modificaci/i.test(titleOf(clause)))) {
      const words = ["", "un día", "dos días", "tres días", "cuatro días", "cinco días", "seis días", "siete días", "ocho días", "nueve días", "diez días"];
      const at = result.findIndex(clause => /^cambios/i.test(titleOf(clause)));
      result.splice(at < 0 ? result.length : at, 0, { title: "Modificaciones de la reserva", body:
        `Se admitirán solicitudes de modificación hasta ${words[deadline.days] || deadline.days + " días"} antes de la fecha de llegada${context && context.template ? "" : `, es decir, hasta el ${deadline.date}`}.\n`
        + "Todas las modificaciones deberán comunicarse por escrito y estarán sujetas a disponibilidad. Los cambios que afecten al número de habitaciones, tipo de habitación, ocupación, régimen o servicios contratados podrán implicar una actualización del importe de la reserva.\n"
        + "El plazo indicado permite solicitar modificaciones de la reserva, pero no supone una autorización automática de las mismas ni exime de las condiciones de cancelación aplicables a las reducciones de habitaciones o servicios. La aceptación estará sujeta a disponibilidad y confirmación expresa del hotel, por escrito." });
    }
    if (agreement) {
      if (agreement.cancellation) {
        const at = result.findIndex(clause => /cancelaci/i.test(titleOf(clause)));
        const clause = { ...(at < 0 ? {} : result[at]), title: "Condiciones de cancelación", body: agreement.source + "\n" + agreement.cancellation };
        if (at < 0) result.push(clause); else result[at] = clause;
        const apply = result.findIndex(isApplicationClause);
        if (apply >= 0) result[apply] = { ...result[apply], body: "Los pagos a cuenta se aplicarán conforme a las condiciones de cancelación del acuerdo comercial recogidas en este documento." };
      }
      for (const clause of [...agreement.stay, ...(agreement.gratuity ? [{ title: "Gratuidades", body: agreement.source + " " + agreement.gratuity }] : [])]) {
        const at = result.findIndex(item => item.title === clause.title);
        if (at >= 0) result[at] = clause; else result.push(clause);
      }
    }
    return result.map(clause => ({ ...clause, body: clause.body
      .replace(/(cl[aá]usula\s+)(\d{1,2})(?!\d)/gi, (match, label, number) => {
        const target = clauses[Number(number) - 1];
        const position = target ? result.findIndex(item => item.source === target) : -1;
        return position < 0 ? match : label + (position + 1);
      }) }));
  }

  // Bloqueo provisional: aún no hay reserva en firme. Se regula el plazo, cómo se confirma y, solo para cuando
  // se confirme, el mismo calendario de pagos y cancelación que llevará la confirmación.
  function holdClauses(clauses, source, context) {
    const group = withDefaultTerms(source);
    const rows = paymentRows(group, context);
    const agreement = agreementFor(group);
    const standard = usesStandardScale(group, context);
    const template = context && context.template;
    const release = releaseDate(group);
    const until = release && !template ? `hasta el ${shortDate(release)}, inclusive` : "hasta la fecha de release comunicada por el hotel";
    const untouched = new Set(budget.map(plain));
    const titleOf = clause => String(clause.title || "").replace(/^\s*\d+[.)]\s*/, "").trim();
    const kept = clauses.filter(clause => clause && (clause.title || clause.body)
      && !/^(?:validez de la oferta|disponibilidad y bloqueo)$/i.test(titleOf(clause)) && !untouched.has(plain(clause)));
    const text = body => textWithoutRelease(continuingText(body, true)).replace(/(de|en) esta confirmación/g, "$1 este documento");
    const result = [
      { title: "Alcance del bloqueo", body: "Este documento recoge un bloqueo provisional, no una reserva en firme. Se limita a las estancias y servicios indicados."
        + distributionText(group, context).replace("La reserva comprende", "El bloqueo comprende") },
      { title: "Plazo del bloqueo y release", body: (release
        ? `Las habitaciones se mantienen bloqueadas ${until}. Dentro de ese plazo el cliente deberá comunicar por escrito cuáles confirma, y podrá reducir o anular el resto sin gastos.\nSi termina el plazo sin confirmación, el hotel podrá liberar las habitaciones, comunicándolo por escrito, sin cargo para el cliente.`
        : "Las habitaciones se mantienen bloqueadas durante el plazo que el hotel comunique por escrito. Mientras dure, el cliente podrá reducirlas o anularlas sin gastos.\nPara liberarlas, el hotel lo comunicará por escrito, sin cargo para el cliente.") },
      { title: "Paso a reserva confirmada", body: "La reserva será firme cuando el cliente acepte por escrito las habitaciones, servicios y condiciones, y el hotel lo confirme expresamente."
        + (rows.length ? " El pago realizado por el cliente equivale a su aceptación." : "") }
    ];
    for (const clause of kept) {
      const title = titleOf(clause), general = common.some(item => plain(item) === plain(clause));
      if (/^dep[oó]sito|^forma de pago|^condiciones de pago/i.test(title)) {
        const lines = paymentLines(rows, template);
        const extra = general ? "" : keptPaymentText(clause.body, true);
        result.push({ title: "Condiciones de pago al confirmar", body: [
          rows.length ? "Al confirmarse la reserva se aplicará el siguiente calendario de pagos:" : isCredit(group) ? "Al confirmarse la reserva se aplicarán las condiciones de crédito acordadas por escrito." : "Las condiciones de pago se concretarán en la confirmación.",
          ...(lines.length ? lines : rows.length ? ["- Los importes y fechas límite indicados en el apartado de condiciones de pago."] : []),
          ...(rows.length ? ["Cada pago realizado conforme a ese calendario será no reembolsable desde su recepción por el hotel, conforme a las condiciones de cancelación."] : []),
          ...(extra ? [text(extra)] : [])].join("\n") });
      } else if (/cancelaci/i.test(title)) {
        const body = agreement && agreement.cancellation ? agreement.source + "\n" + agreement.cancellation
          : text(standard ? calendarText(continuingText(clause.body, true), group, rows, template) : continuingText(clause.body, true));
        result.push({ title: "Cancelación", body: "Mientras el bloqueo sea provisional y no se haya realizado ningún pago, no se aplicarán gastos de cancelación.\nUna vez confirmada la reserva se aplicarán estas condiciones:\n" + body });
      } else if (isApplicationClause(clause) && (general || standard)) {
        continue; // ya queda recogido en el calendario de pagos y en la cancelación
      } else if (/no present|no show/i.test(title) && general) {
        result.push({ ...clause, body: "Una vez confirmada la reserva, en caso de no presentación o salida anticipada se aplicará el 100 % del importe de los servicios afectados, salvo acuerdo escrito con el hotel." });
      } else result.push({ title: clause.title, body: text(clause.body) });
    }
    for (const clause of agreement ? [...agreement.stay, ...(agreement.gratuity ? [{ title: "Gratuidades", body: agreement.source + " " + agreement.gratuity }] : [])] : []) result.push(clause);
    return withStayRate(result, group);
  }

  const confirmedClauses = (...args) => buildClauses(...args).map(({ source, ...clause }) => clause);

  // Cláusulas propias del grupo: lo escrito a mano se respeta, pero lo que siga siendo texto general
  // (también la escala general de cancelación) se redacta con el criterio vigente y los pagos de la ficha
  function refreshedOwnClauses(own, group, context) {
    const current = buildClauses(quote, group, context);
    const rows = paymentRows(group, context);
    const settled = releaseIsSettled(group, context);
    const standard = usesStandardScale(group, context);
    return own.map(clause => {
      const general = common.find(item => plain(item) === plain(clause));
      const updated = plain(clause) === plain(confirmation[0]) ? current[0] : general && current.find(item => item.source === general);
      if (updated) return { title: updated.title, body: updated.body };
      if (standard && /cancelaci/i.test(clause.title || "")) return { ...clause, body: calendarText(continuingText(clause.body, settled), group, rows, context && context.template) };
      if (standard && isApplicationClause(clause)) return { ...clause, body: applicationText(continuingText(clause.body, settled), group, rows, context && context.template) };
      return clause;
    });
  }

  // Fechas de la cabecera de cláusulas cuando la confirmación nace de un presupuesto con cláusulas propias
  function confirmedSummary(source, context) {
    const group = withDefaultTerms(source);
    const rows = paymentRows(group, context).filter(row => isoDate(row.date));
    const settled = documentPhase(group) === "hold" ? !releaseDate(group) : releaseIsSettled(group, context);
    const operational = operationalSummary(group).filter(line => !(settled && /^Release/.test(line.label)))
      .map(line => line.label === "Rooming list" ? { ...line, label: "Rooming list definitiva" } : line);
    const pay = rows.map((row, i) => ({ date: shortDate(isoDate(row.date)),
      label: i === 0 && rows.length > 1 ? "Anticipo" : i > 0 && i === rows.length - 1 ? "Pago restante" : "Pago" }));
    const deadline = documentPhase(group) === "hold" ? null : changesDeadline(group, context);
    if (documentPhase(group) === "hold") return [...operational.filter(line => /^Release/.test(line.label)), ...pay, ...operational.filter(line => !/^Release/.test(line.label))];
    return [...pay.slice(0, 1), ...operational, ...pay.slice(1),
      ...(deadline ? [{ label: "Fecha límite de modificaciones", date: deadline.date }] : [])];
  }

  // Cláusulas de partida de una confirmación: las pactadas en el presupuesto o, si no se tocaron, las generales.
  // null si el grupo tiene unas propias de confirmación o es anterior a la plantilla contractual.
  // Cláusulas de confirmación escritas a mano para el grupo
  function ownClauses(group) {
    return !(keepsSavedClauses(group) && !group.contractClauseVersion) && isOn(group.hasCustomClausesConf) && Array.isArray(group.clauses_conf)
      && !sameClauses(group.clauses_conf, clausesForPhase("confirmation")) ? group.clauses_conf : null;
  }

  function confirmationSource(group) {
    const custom = isOn(group.hasCustomClauses) && Array.isArray(group.clauses) && group.clauses.length > 0 && !sameClauses(group.clauses, quote);
    // Unas cláusulas escritas para la confirmación no valen para un bloqueo
    if (ownClauses(group) && documentPhase(group) !== "hold") return null;
    if (group.contractClauseVersion) return custom ? group.clauses : quote;
    return legacySource(group, custom);
  }

  const keepsSavedClauses = group => (group.ProformaCustomFields || {}).clausesDecision === "guardadas";

  // Fase del documento que sale de la ficha. Una oferta es la que aún tiene número de presupuesto:
  // un estado interno «Pendiente» o «Seguimiento» no convierte en oferta una reserva con número propio.
  function documentPhase(group) {
    const phase = phaseForGroup(group);
    const isQuote = /^(PRES|COT)-/i.test(String(group.Reserva || group.id || ""));
    return phase === "hold" ? "hold" : phase === "budget" && isQuote ? "budget" : "confirmation";
  }

  // Grupos anteriores a la plantilla contractual, una vez confirmados: cláusulas generales más lo que se personalizara en su
  // presupuesto. Se respeta el texto guardado en el documento solo si se decide mantenerlo (clausesDecision).
  function legacySource(group, custom) {
    if (keepsSavedClauses(group)) return null;
    const title = clause => String((clause && clause.title) || "");
    const agreed = custom ? group.clauses.filter(clause => clause && (clause.title || clause.body)
      && !/validez|disponibilidad|servicios y precio|paso a confirmaci|confirmaci[oó]n definitiva|^\s*modificaciones\s*$/i.test(title(clause))) : [];
    const topics = [/dep[oó]sito|forma de pago|condiciones de pago/i, /cancelaci/i, /aplicaci[oó]n de los pagos|no reembols/i, /no present|no show/i, /rooming/i, /^cambios|incumplimiento/i];
    return [...budget, ...agreed, ...common.filter((clause, i) => !agreed.some(own => topics[i].test(title(own))))];
  }

  // Los plazos operativos que los grupos antiguos no llevaban en su ficha son los generales: 7 días
  function withDefaultTerms(group) {
    if (!group || group.contractClauseVersion || !usesBudgetTerms(group, "confirmation")) return group;
    return { ...group, operationalTerms: { rooming: 7, menus: 7, ...(group.operationalTerms || {}) } };
  }

  // Condiciones del acuerdo comercial de la agencia: mandan sobre las generales
  function agreementFor(group) {
    const terms = group && group.agreementTerms;
    const texts = root.NexusIncentives || (typeof require === "function" ? require("../incentives-core.js") : null);
    if (!terms || !texts) return null;
    return { source: ("Según el acuerdo comercial " + (terms.year || "")).trim() + " con " + (terms.agency || "la agencia") + ".",
      cancellation: texts.cancellationText(terms), gratuity: texts.gratuityText(terms), stay: texts.stayClauses(terms) };
  }

  // Importes citados en un texto guardado que ya no corresponden al total ni a los pagos de la reserva
  function staleAmounts(clauses, group, context) {
    const valid = new Set([...(context && context.total ? [context.total] : []), ...((context && context.prices) || []), ...paymentRows(group, context).map(row => Number(row.amount))].map(n => Number(n).toFixed(2)));
    const found = (clauses || []).flatMap(clause => String((clause && clause.body) || "").match(/\d{1,3}(?:\.\d{3})*,\d{2}(?=\s*(?:EUR|€))/g) || []);
    return [...new Set(found)].filter(text => !valid.has(Number(text.replace(/\./g, "").replace(",", ".")).toFixed(2)));
  }

  function usesBudgetTerms(group, phase) {
    return Boolean(group && (phase === "confirmation" || phase === "hold") && confirmationSource(group));
  }

  // Cláusulas propias del grupo para un documento, o null si se aplican las generales.
  // Orden: personalizadas de la confirmación, pactadas en el presupuesto, generales.
  function agreedClauses(group, phase, context) {
    if (!group) return null;
    if (usesBudgetTerms(group, phase)) return phase === "hold" ? holdClauses(confirmationSource(group), group, context) : confirmedClauses(confirmationSource(group), group, context);
    if (phase === "budget") return isOn(group.hasCustomClauses) && Array.isArray(group.clauses) && group.clauses.length
      && !sameClauses(group.clauses, quote) ? group.clauses : null;
    const own = ownClauses(group);
    return own ? refreshedOwnClauses(own, group, context) : null;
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
      .replace(/Tras el plazo de release, si lo (?:hay|hubiera), se/gi, "Se")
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

  const api = { version, clausesForPhase, agreedClauses, usesBudgetTerms, documentPhase, staleAmounts, stayRate, withStayRate, paymentTerms, confirmedSummary, releaseIsSettled, resolveReferences, isCredit, operationalSummary, phaseForGroup, hasNoRelease, textWithoutRelease };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NexusContractClauses = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
