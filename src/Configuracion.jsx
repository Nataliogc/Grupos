
        const BUDGET_MODEL_TEMPLATES = [{"title":"Validez de la oferta","body":"Cotización válida durante 7 días naturales desde la fecha de envío. Transcurrido este plazo, tarifas y disponibilidad deberán ser revisadas."},{"title":"Disponibilidad y bloqueo","body":"La disponibilidad indicada no supone reserva en firme. Las habitaciones solo quedarán bloqueadas mediante confirmación expresa por escrito del hotel."},{"title":"Condiciones comerciales","body":"Tarifas especiales aplicables exclusivamente a este grupo y no acumulables a otras ofertas, descuentos o comisiones, salvo acuerdo por escrito. Gratuidad: 1 habitación individual por cada 25 personas de pago."},{"title":"Modificaciones","body":"Cualquier cambio en fechas, número de habitaciones, régimen o servicios podrá implicar una revisión de tarifas, disponibilidad y condiciones."},{"title":"Confirmación definitiva","body":"Las condiciones de pago, release y plazos operativos indicadas en esta propuesta son las que se aplicarán a la reserva. Las condiciones de cancelación, no show y modificaciones se detallarán en la confirmación definitiva."}];
        const CONF_MODEL_TEMPLATES = [{"title":"Confirmación del grupo","body":"La reserva del grupo quedará confirmada una vez aceptada la propuesta por escrito y cumplidas las condiciones de confirmación establecidas por el hotel. Para mantener la reserva deberán respetarse los plazos de pago, condiciones de cancelación, fecha de release, envío de rooming list, confirmación de menús y demás condiciones recogidas en la presente propuesta."},{"title":"Depósito, pagos y release","body":"Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos."},{"title":"Cancelaciones parciales o totales","body":"Cualquier cancelación, ya sea total o parcial, deberá comunicarse siempre **por escrito**. Se aplicarán las siguientes penalizaciones: - **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta. - **De 14 a 8 días antes de la llegada:** 75 % de gastos sobre el importe de los servicios cancelados. - **Con 7 días o menos de antelación:** 100 % de gastos sobre el importe de los servicios cancelados. Estas condiciones serán aplicables tanto a la cancelación total del grupo como a reducciones parciales de habitaciones, regímenes o servicios previamente confirmados."},{"title":"Carácter no reembolsable de los pagos","body":"Todas las cantidades entregadas a cuenta (**depósito y pagos posteriores**) tienen carácter de garantía y **no serán reembolsables** en caso de cancelación total o parcial, cualquiera que sea la fecha en que se produzca. Dichas cantidades se aplicarán a las penalizaciones que correspondan según la cláusula de cancelaciones; **en ningún caso se devolverán importes ya abonados**."},{"title":"Reducción de habitaciones, no shows y salidas anticipadas","body":"Cualquier reducción del número de habitaciones deberá solicitarse **por escrito** y quedará sujeta a las condiciones de cancelación indicadas anteriormente. Las habitaciones canceladas dentro de los **7 días anteriores a la llegada** se facturarán al **100 % de la estancia confirmada**. Los **no shows** y las **salidas anticipadas** se facturarán igualmente al **100 % de la estancia y servicios previamente confirmados**, salvo acuerdo expreso y por escrito por parte del hotel."},{"title":"Rooming list y confirmación de menús","body":"La **rooming list definitiva** deberá enviarse al hotel como mínimo **7 días antes de la llegada**, incluyendo los nombres de los huéspedes, distribución de habitaciones y cualquier información necesaria para la correcta gestión del grupo. En caso de tener contratado régimen de **media pensión, pensión completa o servicios de restauración**, deberá confirmarse un **menú único para todo el grupo y para cada servicio contratado**, como mínimo **7 días antes de la llegada**. Las alergias, intolerancias alimentarias o necesidades dietéticas especiales deberán comunicarse igualmente dentro de dicho plazo."},{"title":"Modificaciones del grupo","body":"Cualquier modificación relativa a habitaciones, fechas, nombres de huéspedes, régimen contratado, menús, horarios, salas o servicios adicionales deberá solicitarse **por escrito**. Las modificaciones quedarán sujetas a disponibilidad, operativa del hotel y aceptación expresa por parte del establecimiento. El hotel no podrá garantizar cambios solicitados fuera de los plazos establecidos."},{"title":"Incumplimiento de condiciones","body":"El incumplimiento de los plazos de pago, condiciones de cancelación, envío de rooming list, confirmación de menús o cualquier otra condición pactada podrá dar lugar a la revisión de los servicios contratados y, en su caso, a la cancelación de la reserva. Cualquier excepción a estas condiciones deberá constar expresamente **por escrito y ser aceptada por ambas partes**."}];

        const OLD_CANCEL_TEXT = 'Una vez superada la fecha de release, se aplicarán las siguientes penalizaciones sobre el importe de los servicios cancelados: - **De 14 a 8 días antes de la llegada:** 75 % de gastos.';
        const NEW_CANCEL_TEXT = 'Se aplicarán las siguientes penalizaciones: - **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta. - **De 14 a 8 días antes de la llegada:** 75 % de gastos sobre el importe de los servicios cancelados.';

        // Release coherente con el depósito: hasta el release no hay gastos; después se pierde lo entregado a cuenta
        const PREV_CANCEL_SUB = '- **Hasta 15 días antes de la llegada (antes o después de la fecha de release):** pérdida de las cantidades entregadas a cuenta.';
        const NEW_CANCEL_SUB = '- **Hasta la fecha de release:** sin gastos. En esa fecha, que coincide con la del depósito, se confirma el número definitivo de habitaciones y se liberan las no confirmadas. - **Desde la fecha de release hasta 15 días antes de la llegada:** pérdida de las cantidades entregadas a cuenta.';

        const OLD_PAYMENT_TEXT = 'Para garantizar la reserva, el cliente deberá abonar un **depósito del 30 % del importe total** en el momento de la confirmación. El **70 % restante deberá abonarse, como máximo, 7 días antes de la fecha de llegada** del grupo.';
        const NEW_PAYMENT_TEXT = 'Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos.';

        // Textos ya guardados que se sustituyen por la versión coherente (release = depósito)
        const CLAUSE_TEXT_UPDATES = [
            [PREV_CANCEL_SUB, NEW_CANCEL_SUB],
            ['Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite establecidos en el apartado Condiciones de pago del presente documento. Los plazos de release y demás condiciones operativas serán los establecidos para cada grupo o estancia.', 'Para garantizar la reserva, el cliente deberá realizar los pagos en los importes y fechas límite indicados en el apartado Condiciones de pago. La **fecha de release coincide con la del depósito**: en ella el cliente confirma el **número definitivo de habitaciones** y abona el depósito sobre esas habitaciones; las habitaciones no confirmadas se liberan **sin gastos**. Las fechas concretas de cada grupo o estancia figuran en Release y plazos operativos.'],
            ['Las condiciones de depósito, pago, cancelación, release y rooming list se detallarán en la confirmación definitiva de la reserva.', 'Las condiciones de pago, release y plazos operativos indicadas en esta propuesta son las que se aplicarán a la reserva. Las condiciones de cancelación, no show y modificaciones se detallarán en la confirmación definitiva.']
        ];
        const updateClauseTexts = (list) => {
            if (!Array.isArray(list)) return { list, changed: false };
            let changed = false;
            const out = list.map(c => {
                if (!c || typeof c.body !== 'string') return c;
                let body = c.body;
                CLAUSE_TEXT_UPDATES.forEach(([from, to]) => { if (body.includes(from)) body = body.split(from).join(to); });
                if (body !== c.body) { changed = true; return { ...c, body }; }
                return c;
            });
            return { list: out, changed };
        };

        const { useState, useEffect, useRef } = React;

        // LucideIcon cargado desde js/icons.js (window.LucideIcon)

        // --- FIREBASE ---
        const db = window.db;

        const App = () => {
            const urlParams = new URLSearchParams(window.location.search);
            const initialTab = urlParams.get('tab') || 'guadiana';
            if (initialTab === 'users') { window.location.replace('Usuarios.html'); return null; }
            const [activeHotel, setActiveHotel] = useState(initialTab);
            const hotelName = activeHotel === 'guadiana' ? 'Sercotel Guadiana' : activeHotel === 'cumbria' ? 'Cumbria Spa&Hotel' : '';
            const [loading, setLoading] = useState(false);
            const [message, setMessage] = useState(null);
            const [editingCommercialIdx, setEditingCommercialIdx] = useState(null);
            const [editingCommercialName, setEditingCommercialName] = useState('');
            const [config, setConfig] = useState({
                guadiana: {
                    name: "Hotel",
                    subname: "Guadiana",
                    company: "SWEETMOON DESARROLLOS S.L.",
                    nif: "B87067302",
                    legal: "Inscrito en la hoja CR-00035559 del Registro Mercantil de Ciudad Real. Folio electrónico. Inscripción/anotación 4",
                    irus: "1000292995580",
                    address: "C/ Guadiana, 36",
                    cp: "13002",
                    city: "Ciudad Real",
                    tel: "926 22 33 13",
                    email: "info@hotelguadiana.es",
                    web: "www.hotelguadiana.es",
                    bank: "Globalcaja",
                    iban: "ES30 3190 3953 1851 8526 3521",
                    paymentGateway: "",
                    clauses: [
          {
                    "title": "Cupo y Disponibilidad",
                    "body": "La presente oferta es válida por 48 horas. Dado que se requiere el bloqueo total de instalaciones, la disponibilidad no se garantiza hasta el primer depósito. [EN] This offer is valid for 48 hours. Since total facility blocking is required, availability is not guaranteed until the first deposit."
          },
          {
                    "title": "Confirmación y Depósito",
                    "body": "Bloqueo confirmado al recibir el 30% del total ({DEP_30}). El 70% restante deberá liquidarse 7 días antes de la entrada. [EN] Booking confirmed upon receipt of 30% of the total ({DEP_30}). The remaining 70% must be settled 7 days before entry."
          },
          {
                    "title": "Política de Cancelación",
                    "body": "Al ser un evento de carácter exclusivo con bloqueo de inventario, todos los depósitos entregados tienen carácter de NO REEMBOLSABLES. [EN] Being an exclusive event with inventory blocking, all deposits delivered are NON-REFUNDABLE."
          },
          {
                    "title": "Rooming List",
                    "body": "La relación detallada de ocupantes deberá entregarse 5 días hábiles antes de la llegada del primer pasajero. [EN] The detailed list of occupants must be delivered 5 business days before the arrival of the first passenger."
          }
],
                    confirmationClauses: [
          {
                    "title": "Confirmación y Depósito",
                    "body": "Para garantizar la reserva definitiva, se requiere un primer depósito del 30% ({DEP_30}) en concepto de garantía. La reserva no se considerará confirmada hasta la recepción del mismo. [EN] To guarantee the definitive reservation, a first deposit of 30% ({DEP_30}) is required as a guarantee. The reservation will not be considered confirmed until it is received."
          },
          {
                    "title": "Calendario de Pagos y Release",
                    "body": "Se establece un release de 30 días previos a la entrada ({RELEASE_30}), fecha en la cual el hotel deberá haber recibido el 50% del total ({DEP_50}). El pago final del 100% ({DEP_100}) deberá estar liquidado 7 días antes de la llegada ({RELEASE_7}). [EN] A release is established 30 days prior to entry ({RELEASE_30}), by which date the hotel must have received 50% of the total ({DEP_50}). The final payment of 100% ({DEP_100}) must be settled 7 days before arrival ({RELEASE_7})."
          },
          {
                    "title": "Reducciones y Cancelaciones",
                    "body": "Se permite una reducción de hasta el 10% del número de habitaciones contratadas sin gastos hasta 15 días antes de la llegada ({RELEASE_15}). Cancelaciones totales posteriores a esta fecha incurrirán en un 100% de gastos. [EN] A reduction of up to 10% of the number of rooms contracted without charge is allowed until 15 days before arrival ({RELEASE_15}). Total cancellations after this date will incur 100% charges."
          },
          {
                    "title": "Rooming List y Régimen",
                    "body": "La lista definitiva de ocupantes (Rooming List) deberá ser enviada antes del {RELEASE_7}. Cualquier cambio posterior queda sujeto a disponibilidad. [EN] The final list of occupants (Rooming List) must be sent before {RELEASE_7}. Any subsequent change is subject to availability."
          }
]
                },
                cumbria: {
                    name: "Cumbria",
                    subname: "Spa&Hotel",
                    company: "MOON FREE PORT, S.L.",
                    nif: "B87895058",
                    legal: "Inscrito en el tomo 699 de libro 0 folio 2 hoja CR-32491 inscripción 2ª",
                    irus: "",
                    address: "Ctra. Fuencaliente, s/n",
                    cp: "13004",
                    city: "Ciudad Real",
                    tel: "926 25 10 25",
                    email: "recepcion@hotelcumbria.es",
                    web: "www.hotelcumbria.es",
                    bank: "Caixabank",
                    iban: "ES19 3081 0601 0850 0004 8966",
                    paymentGateway: "",
                    clauses: [
          {
                    "title": "Cupo y Disponibilidad",
                    "body": "La presente oferta es válida por 48 horas. Dado que se requiere el bloqueo total de instalaciones, la disponibilidad no se garantiza hasta el primer depósito. [EN] This offer is valid for 48 hours. Since total facility blocking is required, availability is not guaranteed until the first deposit."
          },
          {
                    "title": "Confirmación y Depósito",
                    "body": "Bloqueo confirmado al recibir el 30% del total ({DEP_30}). El 70% restante deberá liquidarse 7 días antes de la entrada. [EN] Booking confirmed upon receipt of 30% of the total ({DEP_30}). The remaining 70% must be settled 7 days before entry."
          },
          {
                    "title": "Política de Cancelación",
                    "body": "Al ser un evento de carácter exclusivo con bloqueo de inventario, todos los depósitos entregados tienen carácter de NO REEMBOLSABLES. [EN] Being an exclusive event with inventory blocking, all deposits delivered are NON-REFUNDABLE."
          },
          {
                    "title": "Rooming List",
                    "body": "La relación detallada de ocupantes deberá entregarse 5 días hábiles antes de la llegada del primer pasajero. [EN] The detailed list of occupants must be delivered 5 business days before the arrival of the first passenger."
          }
],
                    confirmationClauses: [
          {
                    "title": "Confirmación y Depósito",
                    "body": "Para garantizar la reserva definitiva, se requiere un primer depósito del 30% ({DEP_30}) en concepto de garantía. La reserva no se considerará confirmada hasta la recepción del mismo. [EN] To guarantee the definitive reservation, a first deposit of 30% ({DEP_30}) is required as a guarantee. The reservation will not be considered confirmed until it is received."
          },
          {
                    "title": "Calendario de Pagos y Release",
                    "body": "Se establece un release de 30 días previos a la entrada ({RELEASE_30}), fecha en la cual el hotel deberá haber recibido el 50% del total ({DEP_50}). El pago final del 100% ({DEP_100}) deberá estar liquidado 7 días antes de la llegada ({RELEASE_7}). [EN] A release is established 30 days prior to entry ({RELEASE_30}), by which date the hotel must have received 50% of the total ({DEP_50}). The final payment of 100% ({DEP_100}) must be settled 7 days before arrival ({RELEASE_7})."
          },
          {
                    "title": "Reducciones y Cancelaciones",
                    "body": "Se permite una reducción de hasta el 10% del número de habitaciones contratadas sin gastos hasta 15 días antes de la llegada ({RELEASE_15}). Cancelaciones totales posteriores a esta fecha incurrirán en un 100% de gastos. [EN] A reduction of up to 10% of the number of rooms contracted without charge is allowed until 15 days before arrival ({RELEASE_15}). Total cancellations after this date will incur 100% charges."
          },
          {
                    "title": "Rooming List y Régimen",
                    "body": "La lista definitiva de ocupantes (Rooming List) deberá ser enviada antes del {RELEASE_7}. Cualquier cambio posterior queda sujeto a disponibilidad. [EN] The final list of occupants (Rooming List) must be sent before {RELEASE_7}. Any subsequent change is subject to availability."
          }
]
                },
                system: {
                    geminiModel: "gemini-2.4-flash",
                    iaStatus: "Online",
                    commercials: ["NATALIO", "EMILIA", "CANDELARIA", "MARTA"],
                    users: []
                },
                common: {
                    services: [
                        { label: "Habitación Doble (DBL)", pax: 2, isService: false },
                        { label: "Hab. Doble Uso Individual (DUI)", pax: 1, isService: false },
                        { label: "Habitación Triple (TPL)", pax: 3, isService: false },
                        { label: "Habitación Triple Niño (TPL Niño)", pax: 3, isService: false },
                        { label: "Habitación Cuádruple (CUA)", pax: 4, isService: false },
                        { label: "Habitación Individual (IND)", pax: 1, isService: false },
                        { label: "Suite (SUI)", pax: 2, isService: false },
                        { label: "Suite Superior (S.SUP)", pax: 2, isService: false },
                        { label: "Junior Suite", pax: 2, isService: false },
                        { label: "Suite", pax: 2, isService: false },
                        { label: "Almuerzo", pax: 1, isService: true },
                        { label: "Cena", pax: 1, isService: true },
                        { label: "Desayuno", pax: 1, isService: true }
                    ],
                    clauses: [
          {
                    "title": "VALIDEZ Y DISPONIBILIDAD / VALIDITY & AVAILABILITY",
                    "body": "Este presupuesto tiene una validez de 7 días. Las habitaciones no quedan bloqueadas y, pasado este plazo, tanto la disponibilidad como las tarifas pueden presentar cambios. [EN] This quote is valid for 7 days. Rooms are not blocked and, after this period, both availability and rates are subject to change."
          },
          {
                    "title": "CÓMO CONFIRMAR / HOW TO CONFIRM",
                    "body": "Para confirmar su reserva, simplemente responda a este correo manifestando su aceptación. Una vez recibida su respuesta, procederemos a bloquear las habitaciones y le enviaremos la confirmación definitiva. [EN] To confirm your booking, simply reply to this email stating your acceptance. Upon receipt, we will proceed to block the rooms and send you the final confirmation."
          }
],
                    confirmationClauses: [
          {
                    "title": "CONFIRMACIÓN Y DEPÓSITO / CONFIRMATION & DEPOSIT",
                    "body": "Para garantizar la reserva definitiva, se requiere un primer depósito del 30% ({DEP_30}) en concepto de garantía. La reserva no se considerará confirmada hasta la recepción del mismo. [EN] To guarantee the definitive reservation, a first deposit of 30% ({DEP_30}) is required as a guarantee. The reservation will not be considered confirmed until it is received."
          },
          {
                    "title": "CALENDARIO DE PAGOS / PAYMENT SCHEDULE",
                    "body": "El pago restante deberá realizarse según los plazos establecidos en el plan de pagos adjunto. [EN] The remaining payment must be made according to the deadlines established in the attached payment plan."
          }
]
                }
            });

            useEffect(() => {
                // Cargar config desde Firestore si existe
                db.collection("settings").doc("main").get().then(doc => {
                    if (doc.exists) {
                        const data = doc.data();
                        setConfig(prev => {
                            // MIGRATION: Migrate clauses from guadiana to common if missing
                            const migratedCommon = { ...prev.common, ...(data.common || {}) };
                            if (!migratedCommon.clauses || migratedCommon.clauses.length === 0) {
                                migratedCommon.clauses = (data.guadiana && data.guadiana.clauses) ? data.guadiana.clauses : BUDGET_MODEL_TEMPLATES;
                            }
                            if (!migratedCommon.confirmationClauses || migratedCommon.confirmationClauses.length === 0) {
                                migratedCommon.confirmationClauses = (data.guadiana && data.guadiana.confirmationClauses) ? data.guadiana.confirmationClauses : CONF_MODEL_TEMPLATES;
                            }

                            // ACTUALIZACIÓN: cláusula de no reembolso + penalización hasta 15 días (se aplica al pulsar Guardar)
                            if (Array.isArray(migratedCommon.confirmationClauses)) {
                                let changed = false;
                                let list = migratedCommon.confirmationClauses.map(c => {
                                    if (c && typeof c.body === 'string' && c.body.includes(OLD_CANCEL_TEXT)) {
                                        changed = true;
                                        return { ...c, body: c.body.replace(OLD_CANCEL_TEXT, NEW_CANCEL_TEXT) };
                                    }
                                    if (c && typeof c.body === 'string' && c.body.includes(PREV_CANCEL_SUB)) {
                                        changed = true;
                                        return { ...c, body: c.body.replace(PREV_CANCEL_SUB, NEW_CANCEL_SUB) };
                                    }
                                    if (c && typeof c.body === 'string' && c.body.includes(OLD_PAYMENT_TEXT)) {
                                        changed = true;
                                        return { ...c, body: c.body.replace(OLD_PAYMENT_TEXT, NEW_PAYMENT_TEXT) };
                                    }
                                    return c;
                                });
                                const hasNoRefund = list.some(c => /no\s+(ser[aá]n\s+)?reembolsable/i.test(`${c?.title || ''} ${c?.body || ''}`));
                                if (!hasNoRefund) {
                                    const nr = CONF_MODEL_TEMPLATES.find(c => c.title === "Carácter no reembolsable de los pagos");
                                    const cancelIdx = list.findIndex(c => /cancelaci/i.test(c?.title || ''));
                                    list = cancelIdx >= 0 ? [...list.slice(0, cancelIdx + 1), nr, ...list.slice(cancelIdx + 1)] : [...list, nr];
                                    changed = true;
                                }
                                const upd = updateClauseTexts(list);
                                if (upd.changed) { list = upd.list; changed = true; }
                                const budgetUpd = updateClauseTexts(migratedCommon.clauses);
                                if (budgetUpd.changed) { migratedCommon.clauses = budgetUpd.list; changed = true; }
                                ['guadiana', 'cumbria'].forEach(k => {
                                    if (!data[k]) return;
                                    const hc = updateClauseTexts(data[k].clauses);
                                    const hcc = updateClauseTexts(data[k].confirmationClauses);
                                    if (hc.changed || hcc.changed) {
                                        data[k] = { ...data[k], clauses: hc.list, confirmationClauses: hcc.list };
                                        changed = true;
                                    }
                                });
                                if (changed) {
                                    migratedCommon.confirmationClauses = list;
                                    setTimeout(() => setMessage({ type: 'success', text: 'Cláusulas de confirmación actualizadas (release coherente con el depósito, pagos según la ficha y no reembolso). Revisa y pulsa Guardar para aplicarlas.' }), 0);
                                }
                            }

                            // El SWIFT estaba escrito en el antiguo campo IRUS: se pasa a su campo propio
                            ['guadiana', 'cumbria'].forEach(k => {
                                const h = data[k];
                                if (!h || typeof h.irus !== 'string') return;
                                const m = h.irus.match(/SWIFT\s*[:/-]?\s*([A-Z0-9]{8,11})/i);
                                if (m && !h.swift) data[k] = { ...h, swift: m[1].toUpperCase() };
                            });

                            return {
                                ...prev,
                                ...data,
                                common: migratedCommon,
                                system: {
                                    ...prev.system,
                                    ...(data.system || {}),
                                    users: []
                                }
                            };
                        });
                        setConfig(prev => {
                            if (!prev.system) return prev;
                            const cleanSystem = { ...prev.system };
                            delete cleanSystem.geminiApiKey;
                            delete cleanSystem.pin;
                            return { ...prev, system: cleanSystem };
                        });
                    }
                });
                // Lucide se maneja ahora a través del componente LucideIcon
            }, []);

            const saveConfig = async () => {
                setLoading(true);
                try {
                    const dataToSave = { ...config, system: { ...config.system } };
                    delete dataToSave.system.users;
                    delete dataToSave.system.pin;
                    delete dataToSave.system.geminiApiKey;
                    if (dataToSave.guadiana) { delete dataToSave.guadiana.clauses; delete dataToSave.guadiana.confirmationClauses; }
                    if (dataToSave.cumbria) { delete dataToSave.cumbria.clauses; delete dataToSave.cumbria.confirmationClauses; }
                    await db.collection("settings").doc("main").set(dataToSave);
                    setMessage({ type: 'success', text: 'Configuración guardada correctamente en la nube.' });
                } catch (e) {
                    setMessage({ type: 'error', text: 'Error al persistir datos. Revisa permisos.' });
                }
                setLoading(false);
                setTimeout(() => setMessage(null), 3000);
            };

            const handleResetAllGroups = async () => {
                if (!window.confirm("ATENCIÓN: Esto borrará las cláusulas personalizadas de TODOS los presupuestos/grupos guardados. Todos volverán a heredar las cláusulas generales que tengas aquí configuradas. ¿Estás absolutamente seguro de continuar?")) return;
                setLoading(true);
                try {
                    const groupsQuery = typeof window.getNexusGroupsQuery === "function"
                        ? window.getNexusGroupsQuery(db)
                        : db.collection("groups");
                    const snapshot = await groupsQuery.get();
                    const batch = db.batch();
                    let count = 0;
                    snapshot.forEach(doc => {
                        batch.update(doc.ref, {
                            hasCustomClausesConf: false,
                            hasCustomClauses: false
                        });
                        count++;
                    });
                    if (count > 0) {
                        await batch.commit();
                        setMessage({ type: 'success', text: `Se han reseteado las cláusulas de ${count} presupuestos correctamente.` });
                    } else {
                        setMessage({ type: 'info', text: 'No hay presupuestos para actualizar.' });
                    }
                } catch (e) {
                    console.error(e);
                    setMessage({ type: 'error', text: 'Error al resetear grupos: ' + e.message });
                } finally {
                    setLoading(false);
                }
            };

            const handleTranslateClause = async (idx, fieldKey, hotel) => {
                const currentList = [...(config[hotel][fieldKey] || [])];
                const textToTranslate = currentList[idx].body.split('[EN]')[0].trim();
                if (!textToTranslate) return;

                try {
                    const prompt = `Traduce el siguiente texto de un presupuesto de hotel al inglés. Mantén un tono profesional y corporativo. Devuelve SOLO el texto traducido, sin comillas ni introducciones: "${textToTranslate}"`;
                    const aiResult = await window.callGemini(prompt);
                    if (aiResult?.ok) {
                        currentList[idx].body = `${textToTranslate} [EN] ${aiResult.text.trim()}`;
                        handleChange(hotel, fieldKey, currentList);
                    } else {
                        alert("Error en la traducción: " + (aiResult?.error || "Desconocido"));
                    }
                } catch (e) {
                    alert("Error al conectar con la IA.");
                }
            };

            const handleChange = (hotel, field, value) => {
                setConfig(prev => ({
                    ...prev,
                    [hotel]: {
                        ...prev[hotel],
                        [field]: value
                    }
                }));
            };

            return (
                <div className="min-h-screen">
                    {/* Contenido Principal */}
                    <main className={hotelName ? "hotel-profile" : "p-6 lg:p-10 w-full max-w-full"}>
                        <header className="mb-12 flex justify-between items-end">
                            <div>
                                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Configuración <span className="text-[#2d5a43]">{hotelName || 'general'}</span></h1>
                                <p className="text-slate-500 mt-2">{hotelName ? 'Datos del establecimiento para facturas y documentos oficiales.' : 'Mantenimiento de bases de datos maestras y parámetros globales.'}</p>
                            </div>
                        <button
                            onClick={saveConfig}
                            disabled={loading}
                            className="mt-2 px-4 bg-[#2d5a43] text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-[#1e3a2c] transition-all flex items-center justify-center gap-2 "
                        >
                            <LucideIcon name="save" className="w-4 h-4" />
                            {loading ? 'Guardando...' : 'Guardar Todo'}
                        </button>
                            {message && (
                                <div className={`px-6 py-3 rounded-2xl border text-xs font-bold animate-fade-in ${message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                                    {message.text}
                                </div>
                            )}
                        </header>

                        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                            {!hotelName && <div className="bg-slate-50 p-8 border-b border-slate-100 flex items-center gap-4">
                                <div className="p-4 bg-white rounded-2xl shadow-sm">
                                    <LucideIcon name={activeHotel === 'users' ? 'shield-check' : activeHotel === 'system' ? 'settings-2' : activeHotel === 'commercials' ? 'users' : activeHotel === 'services' ? 'box' : 'building-2'} className="w-6 h-6 text-[#2d5a43]" />
                                </div>
                                {activeHotel === 'services' ? (
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 uppercase">Catálogo de Servicios</h3>
                                        <p className="text-xs text-slate-400">Inventario global de habitaciones, complementos y servicios extra.</p>
                                    </div>
                                ) : (
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 uppercase">
                                            {activeHotel === 'system' ? 'Parámetros del Sistema' : `Configuración ${activeHotel.charAt(0).toUpperCase() + activeHotel.slice(1)}`}
                                        </h3>
                                        <p className="text-xs text-slate-400">Edita los valores que aparecerán en las facturas y documentos oficiales.</p>
                                    </div>
                                )}
                            </div>}

                            <div className="p-10">
                                {activeHotel === 'commercials' ? (
                                    <div><div>
                                        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
                                            <div className="flex justify-between items-center mb-6">
                                                <div>
                                                    <h4 className="font-bold text-slate-800 tracking-tight">Agentes Comerciales</h4>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Personal de Ventas</p>
                                                </div>
                                                <LucideIcon name="users" className="text-[#2d5a43] opacity-20 w-8 h-8" />
                                            </div>

                                            <div className="flex gap-2 mb-8 mt-2">
                                                <input
                                                    type="text"
                                                    id="new-commercial-input"
                                                    placeholder="Añadir nuevo comercial..."
                                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:border-[#2d5a43] outline-none transition-all"
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && e.target.value.trim()) {
                                                            const val = e.target.value.trim().toUpperCase();
                                                            const currentList = config.system.commercials || [];
                                                            const exists = currentList.some(comm => (typeof comm === 'object' ? comm.name : comm) === val);
                                                            if (!exists) {
                                                                handleChange('system', 'commercials', [...currentList, { name: val, active: true }]);
                                                                e.target.value = '';
                                                            }
                                                        }
                                                    }}
                                                />
                                                <button
                                                    onClick={() => {
                                                        const input = document.getElementById('new-commercial-input');
                                                        const val = input.value.trim().toUpperCase();
                                                        const currentList = config.system.commercials || [];
                                                        const exists = currentList.some(comm => (typeof comm === 'object' ? comm.name : comm) === val);
                                                        if (val && !exists) {
                                                            handleChange('system', 'commercials', [...currentList, { name: val, active: true }]);
                                                            input.value = '';
                                                        }
                                                    }}
                                                    className="bg-[#2d5a43] text-white px-6 rounded-xl font-bold text-sm hover:bg-[#1e3a2c] transition-all"
                                                >
                                                    Añadir
                                                </button>
                                            </div>

                                            {(() => {
                                                const allCommercials = (config.system.commercials || []).map((comm, idx) => {
                                                    const isObject = typeof comm === 'object' && comm !== null;
                                                    return {
                                                        comm,
                                                        originalIdx: idx,
                                                        name: isObject ? comm.name : comm,
                                                        isActive: isObject ? comm.active !== false : true,
                                                        isObject
                                                    };
                                                });

                                                const activeCommercials = allCommercials.filter(c => c.isActive);
                                                const inactiveCommercials = allCommercials.filter(c => !c.isActive);

                                                const renderComm = ({ comm, originalIdx: idx, name, isActive, isObject }) => (
                                                    <div key={idx} className={`border p-3 rounded-xl flex items-center justify-between gap-4 transition-all group ${isActive ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-75'}`}>
                                                        {editingCommercialIdx === idx ? (
                                                            <div className="flex-1 flex gap-2 items-center">
                                                                <input
                                                                    type="text"
                                                                    value={editingCommercialName}
                                                                    onChange={e => setEditingCommercialName(e.target.value.toUpperCase())}
                                                                    className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 focus:border-[#2d5a43] outline-none shadow-sm"
                                                                    autoFocus
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') {
                                                                            const val = editingCommercialName.trim();
                                                                            if (val) {
                                                                                const newList = [...config.system.commercials];
                                                                                const currentObj = typeof newList[idx] === 'object' ? newList[idx] : { name: newList[idx], active: true };
                                                                                newList[idx] = { ...currentObj, name: val };
                                                                                handleChange('system', 'commercials', newList);
                                                                            }
                                                                            setEditingCommercialIdx(null);
                                                                        } else if (e.key === 'Escape') {
                                                                            setEditingCommercialIdx(null);
                                                                        }
                                                                    }}
                                                                />
                                                                <button
                                                                    onClick={() => {
                                                                        const val = editingCommercialName.trim();
                                                                        if (val) {
                                                                            const newList = [...config.system.commercials];
                                                                            const currentObj = typeof newList[idx] === 'object' ? newList[idx] : { name: newList[idx], active: true };
                                                                            newList[idx] = { ...currentObj, name: val };
                                                                            handleChange('system', 'commercials', newList);
                                                                        }
                                                                        setEditingCommercialIdx(null);
                                                                    }}
                                                                    className="bg-[#2d5a43] text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-[#1e3a2c] flex items-center gap-1.5 whitespace-nowrap"
                                                                >
                                                                    <LucideIcon name="check" size={14} /> Guardar
                                                                </button>
                                                                <button
                                                                    onClick={() => setEditingCommercialIdx(null)}
                                                                    className="bg-slate-100 text-slate-600 px-3 py-2 rounded-lg text-xs font-bold hover:bg-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                                                                >
                                                                    <LucideIcon name="x" size={14} /> Cancelar
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                                    <button
                                                                        onClick={() => {
                                                                            const newList = [...config.system.commercials];
                                                                            if (isObject) {
                                                                                newList[idx] = { ...comm, active: !isActive };
                                                                            } else {
                                                                                newList[idx] = { name: comm, active: false };
                                                                            }
                                                                            handleChange('system', 'commercials', newList);
                                                                        }}
                                                                        className={`relative w-12 h-6 rounded-full transition-colors flex items-center shrink-0 ${isActive ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                                                                        title={isActive ? "Marcar como Inactivo" : "Marcar como Activo"}
                                                                    >
                                                                        <div className={`absolute left-0.5 w-5 h-5 bg-white rounded-full transition-transform transform shadow-sm ${isActive ? 'translate-x.6' : 'translate-x-0'}`} style={{ transform: isActive ? 'translateX(1.3rem)' : 'translateX(0)' }} />
                                                                    </button>
                                                                    <span className={`text-sm font-bold truncate ${isActive ? 'text-slate-700' : 'text-slate-400 line-through'}`}>{name}</span>
                                                                    {!isActive && <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase shrink-0">Inactivo</span>}
                                                                </div>
                                                                <div className="flex items-center gap-1 shrink-0">
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingCommercialIdx(idx);
                                                                            setEditingCommercialName(name);
                                                                        }}
                                                                        className="text-slate-400 hover:text-[#2d5a43] transition-colors p-2 rounded-lg hover:bg-emerald-50"
                                                                        title="Editar"
                                                                    >
                                                                        <LucideIcon name="pencil" size={16} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            if (window.confirm(`¿Estás seguro de eliminar a ${name}?`)) {
                                                                                const newList = config.system.commercials.filter((_, i) => i !== idx);
                                                                                handleChange('system', 'commercials', newList);
                                                                            }
                                                                        }}
                                                                        className="text-slate-400 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-red-50"
                                                                        title="Eliminar"
                                                                    >
                                                                        <LucideIcon name="trash-2" size={16} />
                                                                    </button>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                );

                                                return (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                                                        <div className="flex flex-col gap-3">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Activos</h5>
                                                            </div>
                                                            {activeCommercials.length > 0 ? activeCommercials.map(renderComm) : (
                                                                <div className="text-center p-6 border-2 border-dashed border-slate-100 rounded-xl text-xs text-slate-400 italic">No hay comerciales activos</div>
                                                            )}
                                                        </div>
                                                        <div className="flex flex-col gap-3">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                                                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Inactivos</h5>
                                                            </div>
                                                            {inactiveCommercials.length > 0 ? inactiveCommercials.map(renderComm) : (
                                                                <div className="text-center p-6 border-2 border-dashed border-slate-100 rounded-xl text-xs text-slate-400 italic">No hay comerciales inactivos</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                        </div>
                                    </div>
                                ) : activeHotel === 'services' ? (
                                    <div className="w-full space-y-8 animate-fade-in">
                                        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
                                            <div className="flex justify-between items-center mb-6">
                                                <div>
                                                    <h4 className="font-bold text-slate-800 tracking-tight">Inventario de Desplegables</h4>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Añade o edita servicios</p>
                                                </div>
                                                <button
                                                    onClick={() => handleChange('common', 'services', [...(config.common?.services || []), { label: "Nuevo Servicio", pax: 1, isService: true }])}
                                                    className="bg-[#2d5a43] text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-[#1e3a2c] transition-all flex items-center gap-2"
                                                >
                                                    <LucideIcon name="plus" className="w-4 h-4" />
                                                    Añadir Servicio
                                                </button>
                                            </div>
                                            
                                            <div className="space-y-4">
                                                {(config.common?.services || []).map((srv, idx) => (
                                                    <div key={idx} className="flex flex-wrap md:flex-nowrap gap-3 items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                                                        <div className="flex-1 min-w-[200px]">
                                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-1">Nombre</label>
                                                            <input
                                                                type="text"
                                                                value={srv.label}
                                                                onChange={(e) => {
                                                                    const arr = [...config.common.services];
                                                                    arr[idx].label = e.target.value;
                                                                    handleChange('common', 'services', arr);
                                                                }}
                                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:border-[#2d5a43] outline-none"
                                                            />
                                                        </div>
                                                        <div className="w-24">
                                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-1">Pax / Uds</label>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                value={srv.pax}
                                                                onChange={(e) => {
                                                                    const arr = [...config.common.services];
                                                                    arr[idx].pax = Number(e.target.value) || 0;
                                                                    handleChange('common', 'services', arr);
                                                                }}
                                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-center focus:border-[#2d5a43] outline-none"
                                                            />
                                                        </div>
                                                        <div className="w-32">
                                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-1">Tipo</label>
                                                            <select
                                                                value={srv.isService ? 'true' : 'false'}
                                                                onChange={(e) => {
                                                                    const arr = [...config.common.services];
                                                                    arr[idx].isService = e.target.value === 'true';
                                                                    handleChange('common', 'services', arr);
                                                                }}
                                                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:border-[#2d5a43] outline-none"
                                                            >
                                                                <option value="false">Habitación</option>
                                                                <option value="true">Servicio Extra</option>
                                                            </select>
                                                        </div>
                                                        <button
                                                            onClick={() => {
                                                                const arr = config.common.services.filter((_, i) => i !== idx);
                                                                handleChange('common', 'services', arr);
                                                            }}
                                                            className="mt-5 w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                            title="Eliminar"
                                                        >
                                                            <LucideIcon name="trash-2" className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                ))}
                                                {(!config.common?.services || config.common.services.length === 0) && (
                                                    <div className="text-center py-8 text-slate-400 font-bold text-sm">
                                                        No hay servicios registrados.
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                ) : activeHotel === 'clauses' ? (
                                    <div className="w-full space-y-8 animate-fade-in">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 uppercase">Textos Legales</h3>
                                            <p className="text-xs text-slate-400">Configuración global de las cláusulas para todos los presupuestos y confirmaciones.</p>
                                        </div>
                                        {/* CLÁUSULAS */}
                                        <div className="mt-0">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="p-2 bg-slate-100 rounded-lg">
                                                    <LucideIcon name="file-text" className="w-5 h-5 text-slate-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-lg font-bold text-slate-800 tracking-tight">Cláusulas y Condiciones</h4>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Textos legales para el final del presupuesto</p>
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 md:p-8">
                                                <div className="mb-4 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-3">
                                                    <LucideIcon name="info" className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                                                    <div className="text-xs text-indigo-700 leading-relaxed">
                                                        <strong>Variables disponibles:</strong> Puedes usar <code>{'{PLAN_PAGOS}'}</code> (condiciones de pago de la ficha de cada grupo: porcentajes, importes y fechas), <code>{'{RELEASE_30}'}</code> (fecha 30 días antes de la entrada) o <code>{'{DEP_30}'}</code> (30% del presupuesto). Puedes añadir tantas cláusulas como consideres necesarias.
                                                    </div>
                                                </div>

                                                <div className="space-y-6">
                                                    {(config['common'].clauses || []).map((clause, idx) => (
                                                        <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative group hover:border-indigo-200 transition-all">
                                                            <button
                                                                onClick={() => {
                                                                    const newClauses = [...config['common'].clauses];
                                                                    newClauses.splice(idx, 1);
                                                                    handleChange('common', 'clauses', newClauses);
                                                                }}
                                                                className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors bg-white p-2 rounded-xl opacity-0 group-hover:opacity-100 shadow-sm border border-slate-100"
                                                                title="Eliminar cláusula">
                                                                <LucideIcon name="trash-2" size={16} />
                                                            </button>

                                                            <div className="flex items-center gap-4 mb-4 pr-12">
                                                                <span className="w-8 h-8 shrink-0 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center font-black text-indigo-600 text-xs">
                                                                    {idx + 1}
                                                                </span>
                                                                <div className="flex-1 flex gap-3">
                                                                    <input
                                                                        type="text"
                                                                        value={clause.title}
                                                                        placeholder="Título de la cláusula (ej. Cupo y Disponibilidad)"
                                                                        onChange={(e) => {
                                                                            const newClauses = [...config['common'].clauses];
                                                                            newClauses[idx].title = e.target.value;
                                                                            handleChange('common', 'clauses', newClauses);
                                                                        }}
                                                                        className="flex-1 bg-transparent border-b border-slate-200 py-1 text-sm font-black text-slate-800 outline-none focus:border-indigo-500 transition-colors"
                                                                    />
                                                                    <button 
                                                                        onClick={() => handleTranslateClause(idx, 'clauses', 'common')}
                                                                        className="bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-xl text-[10px] font-black hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-2"
                                                                    >
                                                                        <LucideIcon name="languages" className="w-3.5 h-3.5" />
                                                                        TRADUCIR
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <textarea
                                                                rows="3"
                                                                value={clause.body}
                                                                placeholder="Contenido descriptivo de la cláusula..."
                                                                onChange={(e) => {
                                                                    const newClauses = [...config['common'].clauses];
                                                                    newClauses[idx].body = e.target.value;
                                                                    handleChange('common', 'clauses', newClauses);
                                                                }}
                                                                className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-slate-600 text-sm outline-none focus:border-indigo-400 transition-all resize-none ml-12 w-[calc(100%-3rem)] font-medium"
                                                            />
                                                        </div>
                                                    ))}

                                                    <button
                                                        onClick={() => {
                                                            const current = config['common'].clauses || [];
                                                            handleChange('common', 'clauses', [...current, { title: "Nueva Cláusula", body: "" }]);
                                                        }}
                                                        className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-[#2d5a43] hover:text-[#2d5a43] hover:bg-emerald-50/50 transition-all text-sm"
                                                    >
                                                        <LucideIcon name="plus" className="w-4 h-4" />
                                                        Añadir Nueva Cláusula</button><button onClick={() => handleChange('common', "clauses", BUDGET_MODEL_TEMPLATES)} className="w-full flex items-center justify-center gap-2 py-3 mt-2 bg-indigo-50 text-indigo-600 rounded-2xl font-bold hover:bg-indigo-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"><LucideIcon name="refresh-cw" className="w-3 h-3" /> Cargar Modelo Estándar (Presupuesto)
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* CLÁUSULAS DE CONFIRMACIÓN */}
                                        <div className="mt-8 pt-8 border-t border-slate-100">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="p-2 bg-emerald-50 rounded-lg">
                                                    <LucideIcon name="check-square" className="w-5 h-5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-lg font-bold text-slate-800 tracking-tight">Cláusulas de Confirmación</h4>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Textos legales para la carta de confirmación</p>
                                                </div>
                                            </div>
                                            <div className="bg-slate-50 border border-emerald-100 rounded-[2rem] p-6 md:p-8">
                                                <div className="space-y-6">
                                                    {(config['common'].confirmationClauses || []).map((clause, idx) => (
                                                        <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative group hover:border-emerald-200 transition-all">
                                                            <button
                                                                onClick={() => {
                                                                    const nc = [...(config['common'].confirmationClauses || [])];
                                                                    nc.splice(idx, 1);
                                                                    handleChange('common', 'confirmationClauses', nc);
                                                                }}
                                                                className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors bg-white p-2 rounded-xl opacity-0 group-hover:opacity-100 shadow-sm border border-slate-100"
                                                                title="Eliminar cláusula">
                                                                <LucideIcon name="trash-2" size={16} />
                                                            </button>
                                                            <div className="flex items-center gap-4 mb-4 pr-12">
                                                                <span className="w-8 h-8 shrink-0 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center font-black text-emerald-700 text-xs">{idx + 1}</span>
                                                                <div className="flex-1 flex gap-3">
                                                                    <input
                                                                        type="text"
                                                                        value={clause.title}
                                                                        placeholder="Título (ej. Firma y Aceptación)"
                                                                        onChange={(e) => {
                                                                            const nc = [...(config['common'].confirmationClauses || [])];
                                                                            nc[idx].title = e.target.value;
                                                                            handleChange('common', 'confirmationClauses', nc);
                                                                        }}
                                                                        className="flex-1 bg-transparent border-b border-slate-200 py-1 text-sm font-black text-slate-800 outline-none focus:border-emerald-500 transition-colors"
                                                                    />
                                                                    <button 
                                                                        onClick={() => handleTranslateClause(idx, 'confirmationClauses', 'common')}
                                                                        className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[10px] font-black hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-2"
                                                                    >
                                                                        <LucideIcon name="languages" className="w-3.5 h-3.5" />
                                                                        TRADUCIR
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <textarea
                                                                rows="3"
                                                                value={clause.body}
                                                                placeholder="Contenido de la cláusula..."
                                                                onChange={(e) => {
                                                                    const nc = [...(config['common'].confirmationClauses || [])];
                                                                    nc[idx].body = e.target.value;
                                                                    handleChange('common', 'confirmationClauses', nc);
                                                                }}
                                                                className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-5 py-4 text-slate-600 text-sm outline-none focus:border-emerald-400 transition-all resize-none ml-12 w-[calc(100%-3rem)] font-medium"
                                                            />
                                                        </div>
                                                    ))}
                                                    <button
                                                        onClick={() => {
                                                            const current = config['common'].confirmationClauses || [];
                                                            handleChange('common', 'confirmationClauses', [...current, { title: "Nueva Cláusula Conf.", body: "" }]);
                                                        }}
                                                        className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-emerald-200 rounded-2xl text-emerald-500 font-bold hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-sm"
                                                    >
                                                        <LucideIcon name="plus" className="w-4 h-4" />
                                                        Añadir Cláusula de Confirmación</button>
                                                    <div className="grid grid-cols-2 gap-2 mt-2">
                                                        <button onClick={() => handleChange('common', "confirmationClauses", CONF_MODEL_TEMPLATES)} className="flex items-center justify-center gap-2 py-3 bg-emerald-50 text-emerald-600 rounded-2xl font-bold hover:bg-emerald-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"><LucideIcon name="refresh-cw" className="w-3 h-3" /> Cargar Modelo Estándar</button>
                                                        <button onClick={handleResetAllGroups} className="flex items-center justify-center gap-2 py-3 bg-rose-50 text-rose-600 rounded-2xl font-bold hover:bg-rose-600 hover:text-white transition-all text-[10px] uppercase tracking-widest"><LucideIcon name="alert-triangle" className="w-3 h-3" /> Resetear Todos los Grupos</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : activeHotel === 'system' ? (
                                    <div className="w-full space-y-8">
                                        <div className="bg-[#2d5a43] p-8 rounded-3xl text-white shadow-lg relative overflow-hidden">
                                            <LucideIcon name="cpu" className="absolute right-[-10px] bottom-[-10px] w-32 h-32 opacity-10" />
                                            <div className="relative z-10">
                                                <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                                                    Motor IA Estratégica
                                                    <span className="bg-emerald-400 text-[#2d5a43] px-2 py-0.5 rounded text-[8px] uppercase tracking-widest">Activo</span>
                                                </h4>
                                                <p className="text-xs text-emerald-50 opacity-70 mb-6">Configuración del conector para análisis de riesgos y proyecciones.</p>
                                                <div className="space-y-4">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-emerald-200 uppercase tracking-widest mb-1">Modelo Seleccionado</label>
                                                        <select value={config.system.geminiModel} onChange={(e) => handleChange('system', 'geminiModel', e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white font-bold outline-none focus:bg-white/20 transition-all">
                                                            <option className="text-slate-800" value="gemini-2.0-flash">Gemini 2.0 Flash (Más rápido)</option>
                                                            <option className="text-slate-800" value="gemini-1.5-pro">Gemini 1.5 Pro (Alta Precisión)</option>
                                                            <option className="text-slate-800" value="gemini-1.5-flash">Gemini 1.5 Flash (Estándar)</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-emerald-200 uppercase tracking-widest mb-1">Credenciales de Gemini</label>
                                                        <p className="text-xs text-emerald-50/90 bg-white/10 border border-white/20 rounded-xl px-4 py-3 leading-relaxed">
                                                            Gestionadas exclusivamente en servidor mediante Google Cloud Secret Manager (<code className="font-mono">GEMINI_KEY</code>) y Cloud Functions autenticadas. No se almacenan claves API en el navegador ni en Firestore.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col justify-center">
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Autenticación de Acceso</p>
                                                <p className="text-xs text-slate-600 leading-relaxed">El PIN compartido ha sido retirado. Todos los accesos se gestionan exclusivamente mediante cuentas individuales en Firebase Authentication.</p>
                                            </div>
                                            <div className="p-6 bg-slate-900 rounded-3xl text-white flex flex-col justify-center">
                                                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Backup Cloud</p>
                                                <p className="text-xs opacity-70 leading-relaxed">Los cambios se guardan automáticamente en tu servidor Firestore de nivel industrial.</p>
                                            </div>
                                        </div>

                                        {/* Usuarios Autorizados NexusGroups */}
                                        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                                                        <LucideIcon name="users" size={16} className="text-[#2d5a43]" />
                                                        Usuarios Autorizados NexusGroups
                                                    </h4>
                                                    <p className="text-[11px] text-slate-400">Cuentas con acceso a la plataforma.</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => window.location.assign('Usuarios.html')}
                                                    className="text-[10px] bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold px-3 py-1.5 rounded-xl border border-emerald-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                                                >
                                                    <LucideIcon name="shield-check" size={13} />
                                                    Administrar Accesos
                                                </button>
                                            </div>


                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-6"><h2>Datos fiscales</h2>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nombre comercial</label>
                                                    <input type="text" value={config[activeHotel].tradeName || (activeHotel === 'cumbria' ? 'Cumbria Spa&Hotel' : activeHotel === 'guadiana' ? 'Sercotel Guadiana' : '')} onChange={(e) => handleChange(activeHotel, 'tradeName', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" placeholder="Nombre que aparece en documentos y correos" />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Razón Social</label>
                                                    <input type="text" value={config[activeHotel].company} onChange={(e) => handleChange(activeHotel, 'company', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">NIF / CIF</label>
                                                    <input type="text" value={config[activeHotel].nif} onChange={(e) => handleChange(activeHotel, 'nif', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Inscripción Registro Mercantil</label>
                                                    <textarea rows="2" value={config[activeHotel].legal} onChange={(e) => handleChange(activeHotel, 'legal', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all resize-none" />
                                                </div>
                                                <h2>Datos bancarios</h2>
                                                <div className="grid grid-cols-1 gap-4">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Entidad Bancaria</label>
                                                        <input type="text" value={config[activeHotel].bank || ""} onChange={(e) => handleChange(activeHotel, 'bank', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" placeholder="Nombre del Banco" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">IBAN de Cobro</label>
                                                        <input type="text" value={config[activeHotel].iban} onChange={(e) => handleChange(activeHotel, 'iban', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-emerald-700 font-bold focus:border-[#2d5a43] outline-none transition-all tracking-tighter text-sm" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">SWIFT / BIC</label>
                                                        <input type="text" value={config[activeHotel].swift || ""} onChange={(e) => handleChange(activeHotel, 'swift', e.target.value.toUpperCase().replace(/\s+/g, ''))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold focus:border-[#2d5a43] outline-none transition-all tracking-wider text-sm" placeholder="Ej.: ERSVES22" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Enlace TPV fijo (opcional)</label>
                                                        <p className="text-[10px] text-slate-400 mb-2 ml-1">Déjalo vacío: los cobros se hacen con el enlace PayGold de cada grupo. Solo se usaría si un grupo no tiene enlace propio.</p>
                                                        <input type="text" value={config[activeHotel].paymentGateway || ""} onChange={(e) => handleChange(activeHotel, 'paymentGateway', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all text-xs" placeholder="https://..." />
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="space-y-6"><h2>Dirección y contacto</h2>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Dirección Física</label>
                                                    <input type="text" value={config[activeHotel].address} onChange={(e) => handleChange(activeHotel, 'address', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="col-span-1">
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">C.P.</label>
                                                        <input type="text" value={config[activeHotel].cp} onChange={(e) => handleChange(activeHotel, 'cp', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                    </div>
                                                    <div className="col-span-1">
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Ciudad</label>
                                                        <input type="text" value={config[activeHotel].city} onChange={(e) => handleChange(activeHotel, 'city', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email</label>
                                                        <input type="email" value={config[activeHotel].email} onChange={(e) => handleChange(activeHotel, 'email', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Teléfono</label>
                                                        <input type="text" value={config[activeHotel].tel} onChange={(e) => handleChange(activeHotel, 'tel', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Web Oficial</label>
                                                    <input type="text" value={config[activeHotel].web || ""} onChange={(e) => handleChange(activeHotel, 'web', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-semibold focus:border-[#2d5a43] outline-none transition-all" />
                                                </div>
                                            </div>
                                        </div>

                                    </>
                                )}
                            </div>
                        </div>

                        <footer className="mt-12 pt-8 border-t border-slate-200 flex justify-between items-center opacity-40">
                            <p className="text-[10px] font-bold uppercase tracking-widest">Nexus Groups Deployment v1.2</p>
                            <img src="Nexus Groups/Nexus_Groups_ICO-removebg-preview.png" className="h-8 w-8 grayscale" />
                        </footer>
                    </main >

                </div >
            );
        };

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);
    