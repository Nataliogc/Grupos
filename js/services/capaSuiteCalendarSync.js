(function () {
    'use strict';
    if (window.CapaSuiteCalendarSync) return;
    var session, ready, stopData, stopAuth, stopConnection, refreshPending;
    var generation = 0, revision = 0, retryTimer, retryDelay = 5000, sourceError = '';
    var state = { status: 'Conectando con CapaSuite...', connected: false, authenticated: false, shared: false, data: null, updatedAt: null };
    var stores = { compData: 'revenue_data_v2', hotelData: 'hotel_manager_db_v2', customEvents: 'custom_events', manualCupos: 'manual_cupos_v1' };

    function notify() {
        window.dispatchEvent(new CustomEvent('capasuite-calendar-state', { detail: state }));
    }
    function cancelRetry() {
        if (retryTimer) clearTimeout(retryTimer);
        retryTimer = null;
    }
    function retry(work) {
        if (retryTimer) return;
        retryTimer = setTimeout(function () {
            retryTimer = null;
            work();
        }, retryDelay);
        retryDelay = Math.min(retryDelay * 2, 60000);
    }
    function listen(version) {
        if (version !== generation || !state.uid) return;
        if (stopData) stopData();
        stopData = session.listen(state.uid, function (snapshot) { apply(snapshot, version); }, function () {
            if (version !== generation) return;
            sourceError = 'Error de acceso al calendario de CapaSuite';
            state.status = sourceError;
            notify();
            retry(function () { listen(version); });
        });
    }
    function apply(snapshot, version) {
        if (version !== generation) return;
        try {
            var raw = snapshot.val();
            if (!raw || raw.compData == null) throw new Error('Sin calendario');
            var values = {};
            Object.keys(stores).forEach(function (field) {
                var value = raw[field];
                values[stores[field]] = value == null ? (field === 'customEvents' ? [] : {}) : typeof value === 'string' ? JSON.parse(value) : value;
            });
            var revenue = values.revenue_data_v2;
            var production = values.hotel_manager_db_v2;
            if (!revenue || typeof revenue !== 'object' || !production || typeof production !== 'object' || Array.isArray(production) ||
                !Array.isArray(values.custom_events) || !values.manual_cupos_v1 || typeof values.manual_cupos_v1 !== 'object') throw new Error('Formato de calendario no válido');
            var days = Array.isArray(revenue) ? revenue : revenue.data !== undefined ? revenue.data : revenue;
            if (!days || typeof days !== 'object') throw new Error('Fechas no válidas');
            Object.values(days).forEach(function (day) {
                if (!day || typeof day !== 'object' || Array.isArray(day) ||
                    (day.hotels !== undefined && (!day.hotels || typeof day.hotels !== 'object'))) throw new Error('Precio diario no válido');
            });
            sourceError = '';
            cancelRetry();
            retryDelay = 5000;
            revision++;
            state.data = values;
            state.shared = false;
            state.updatedAt = new Date();
            state.status = state.connected ? 'CapaSuite actualizado' : 'CapaSuite: datos guardados, sin conexión';
            publishShared(values);
            // Memory is authoritative; storage is an optional offline copy.
            Object.keys(values).forEach(function (key) {
                try { localStorage.setItem('v3_' + key, JSON.stringify(values[key])); } catch (error) {}
            });
            try { localStorage.setItem('v3_capasuite_last_sync', state.updatedAt.toISOString()); } catch (error) {}
            notify();
        } catch (error) {
            sourceError = 'CapaSuite: no se pudo leer el calendario';
            state.status = sourceError;
            notify();
        }
    }
    function start() {
        if (ready) return ready;
        ready = import('./capaSuiteSession.mjs?v=2').then(function (sdk) {
            session = sdk.createSession();
            stopConnection = session.observeConnection(function (connected) {
                state.connected = connected;
                if (state.authenticated) {
                    state.status = connected ? (sourceError || (state.data ? 'CapaSuite actualizado' : 'Recibiendo calendario de CapaSuite...')) : 'CapaSuite sin conexión';
                } else if (!connected && !sharedValues) {
                    state.status = 'CapaSuite sin conexión';
                }
                notify();
            });
            return new Promise(function (resolve, reject) {
                stopAuth = session.observeAuth(function (user) {
                    generation++;
                    if (stopData) stopData();
                    stopData = null;
                    cancelRetry();
                    sourceError = '';
                    state.authenticated = !!user;
                    state.data = user ? null : sharedValues;
                    state.shared = !user && !!sharedValues;
                    state.updatedAt = user ? null : sharedUpdatedAt;
                    state.uid = user ? user.uid : null;
                    state.status = user ? 'Recibiendo calendario de CapaSuite...' : (sharedValues ? SHARED_STATUS : 'CapaSuite: inicia sesión para sincronizar');
                    notify();
                    if (user) {
                        listen(generation);
                    } else if (typeof localStorage !== 'undefined') {
                        try {
                            var savedAuth = localStorage.getItem('nexus_capasuite_auth');
                            if (savedAuth) {
                                var creds = JSON.parse(savedAuth);
                                if (creds && creds.email && creds.pass) {
                                    state.status = 'Restaurando sesión de CapaSuite...';
                                    notify();
                                    session.signIn(creds.email, atob(creds.pass)).catch(function () {
                                        state.status = 'CapaSuite: inicia sesión para sincronizar';
                                        notify();
                                    });
                                }
                            }
                        } catch (e) {}
                    }
                    resolve();
                }, reject);
            });
        }).catch(function (error) {
            if (typeof stopAuth === 'function') stopAuth();
            if (typeof stopConnection === 'function') stopConnection();
            ready = null;
            state.status = 'No se pudo conectar con CapaSuite';
            notify();
            retry(function () { start().catch(function () {}); });
            throw error;
        });
        return ready;
    }
    // ── Calendario compartido para todo el personal ──
    // CapaSuite guarda el calendario en users/<uid> de cada cuenta CapaSuite, así que
    // solo quien tenía esa cuenta podía verlo. Cuando Dirección/Admin sincroniza, se
    // publica una copia en Firestore (settings/capasuite_calendar*), que cualquier
    // miembro activo de Nexus puede leer según firestore.rules.
    var SHARED_DOC = 'capasuite_calendar', SHARED_PART = 'capasuite_calendar_part_', SHARED_CHUNK = 300000, SHARED_PARTS_PER_BATCH = 10;
    var SHARED_STATUS = 'Calendario compartido de CapaSuite';
    var sharedValues = null, sharedUpdatedAt = null, sharedHash = '', lastPublished = '';
    var sharedStop = null, sharedLoad = 0, publishTimer = null;
    function nexusMember() { return window.nexusVerifiedMember || null; }
    function nexusDb() {
        var d = window.db;
        return d && typeof d.collection === 'function' && typeof d.batch === 'function' ? d : null;
    }
    function hashText(text) {
        var h = 5381;
        for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
        return text.length + ':' + (h >>> 0).toString(36);
    }
    function canPublish() {
        var m = nexusMember();
        return !!(m && (m.roleKey === 'admin' || m.roleKey === 'direction'));
    }
    function publishShared(values) {
        if (!canPublish() || !nexusDb()) return;
        var text;
        try { text = JSON.stringify(values); } catch (e) { return; }
        var hash = hashText(text);
        if (hash === lastPublished || hash === sharedHash) return;
        if (publishTimer) clearTimeout(publishTimer);
        publishTimer = setTimeout(function () {
            publishTimer = null;
            var d = nexusDb();
            if (!d) return;
            var parts = Math.max(1, Math.ceil(text.length / SHARED_CHUNK));
            var col = d.collection('settings');
            // Firestore admite ~10 MB por lote: las partes se suben en lotes pequeños y el
            // índice va al final, así los lectores nunca ven una copia a medias (cada parte lleva el hash).
            var writes = Promise.resolve();
            for (var start = 0; start < parts; start += SHARED_PARTS_PER_BATCH) {
                (function (from) {
                    writes = writes.then(function () {
                        var batch = d.batch();
                        for (var i = from; i < Math.min(parts, from + SHARED_PARTS_PER_BATCH); i++) {
                            batch.set(col.doc(SHARED_PART + i), { hash: hash, index: i, chunk: text.slice(i * SHARED_CHUNK, (i + 1) * SHARED_CHUNK) });
                        }
                        return batch.commit();
                    });
                })(start);
            }
            writes.then(function () {
                return col.doc(SHARED_DOC).set({ hash: hash, parts: parts, updatedAt: new Date().toISOString(), updatedBy: (nexusMember() || {}).email || '' });
            }).then(function () {
                lastPublished = hash;
                sharedHash = hash;
            }).catch(function (error) {
                console.warn('[CapaSuite] No se pudo compartir el calendario:', error && (error.code || error.message));
            });
        }, 3000);
    }
    function loadShared(meta) {
        if (!meta || !meta.hash || !(meta.parts > 0) || meta.hash === sharedHash) return;
        var d = nexusDb();
        if (!d) return;
        var load = ++sharedLoad, col = d.collection('settings'), reads = [];
        for (var i = 0; i < meta.parts; i++) reads.push(col.doc(SHARED_PART + i).get());
        Promise.all(reads).then(function (snaps) {
            if (load !== sharedLoad) return;
            var text = '';
            for (var j = 0; j < snaps.length; j++) {
                var part = snaps[j] && snaps[j].exists ? snaps[j].data() : null;
                if (!part || part.hash !== meta.hash || typeof part.chunk !== 'string') return;
                text += part.chunk;
            }
            var values = JSON.parse(text);
            if (!values || typeof values !== 'object' || !values.revenue_data_v2) return;
            sharedHash = meta.hash;
            sharedValues = values;
            sharedUpdatedAt = meta.updatedAt ? new Date(meta.updatedAt) : new Date();
            state.sharedBy = meta.updatedBy || '';
            // Una sesión propia de CapaSuite con datos en vivo tiene prioridad.
            if (state.authenticated && state.data && !state.shared) return;
            state.data = values;
            state.shared = true;
            state.updatedAt = sharedUpdatedAt;
            state.status = SHARED_STATUS;
            Object.keys(values).forEach(function (key) {
                try { localStorage.setItem('v3_' + key, JSON.stringify(values[key])); } catch (error) {}
            });
            try { localStorage.setItem('v3_capasuite_last_sync', sharedUpdatedAt.toISOString()); } catch (error) {}
            notify();
        }).catch(function (error) {
            console.warn('[CapaSuite] No se pudo leer el calendario compartido:', error && (error.code || error.message));
        });
    }
    function startShared() {
        if (sharedStop || !nexusDb() || !nexusMember()) return;
        var ref = nexusDb().collection('settings').doc(SHARED_DOC);
        var onSnap = function (snap) { loadShared(snap && snap.exists ? snap.data() : null); };
        var onError = function (error) {
            sharedStop = null;
            console.warn('[CapaSuite] Sin acceso al calendario compartido:', error && (error.code || error.message));
        };
        sharedStop = typeof window.nexusListen === 'function' ? window.nexusListen(ref, onSnap, onError) : ref.onSnapshot(onSnap, onError);
    }
    if (typeof window !== 'undefined') {
        window.addEventListener('nexus-auth-verified', startShared);
        if (window.nexusVerifiedMember) startShared();
    }

    window.CapaSuiteCalendarSync = {
        state: state,
        start: start,
        canLink: canPublish,
        signIn: async function (email, password) {
            await start();
            var res = await session.signIn(email, password);
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('nexus_capasuite_auth', JSON.stringify({ email: email, pass: btoa(password) }));
                }
            } catch (e) {}
            return res;
        },
        signOut: function () {
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.removeItem('nexus_capasuite_auth');
                }
            } catch (e) {}
        },
        refresh: function () {
            if (refreshPending) return refreshPending;
            refreshPending = (async function () {
                await start();
                if (!state.uid) return false;
                var version = generation, initialRevision = revision;
                try {
                    var snapshot = await session.read(state.uid);
                    // A slower manual/focus read must not replace a newer live snapshot.
                    if (revision === initialRevision) apply(snapshot, version);
                    return true;
                } catch (error) {
                    if (version === generation && revision === initialRevision) {
                        sourceError = 'No se pudo actualizar CapaSuite';
                        state.status = sourceError;
                        notify();
                        retry(function () { window.CapaSuiteCalendarSync.refresh().catch(function () {}); });
                    }
                    throw error;
                }
            })().finally(function () { refreshPending = null; });
            return refreshPending;
        }
    };
    if (typeof document !== 'undefined') {
        start().catch(function () {});
    }
    window.addEventListener('load', function () { start().catch(function () {}); });
    window.addEventListener('online', function () {
        window.CapaSuiteCalendarSync.refresh().catch(function () {
            state.status = 'No se pudo actualizar CapaSuite';
            notify();
        });
    });
    window.addEventListener('focus', function () {
        window.CapaSuiteCalendarSync.refresh().catch(function () {});
    });
})();
