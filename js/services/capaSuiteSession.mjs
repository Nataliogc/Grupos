// Isolated modular SDK: isolated app instance for CapaSuite to avoid collision with Groups compat app
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js';
import { getDatabase, ref, onValue, get } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';

const FIELDS = ['compData', 'hotelData', 'customEvents', 'manualCupos'];
const GZIP = 'gz1:';

// CapaSuite guarda sus módulos comprimidos desde la v2.7.161 (los antiguos siguen siendo texto normal).
export async function decode(raw) {
    if (typeof raw !== 'string' || !raw.startsWith(GZIP)) return raw;
    const bytes = Uint8Array.from(atob(raw.slice(GZIP.length)), ch => ch.charCodeAt(0));
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
}

// Descarga mínima: se vigila solo la ficha _fieldSync (unos bytes) y se baja cada módulo cuando cambia su marca.
// Lo comprimido se conserva en el navegador para no repetir la descarga en cada página.
export function createReader(getPath, storage) {
    const values = {}, stamps = {};
    let account = null, queue = Promise.resolve();
    async function load(uid, field, stamp) {
        const key = 'capasuite_gz_' + field;
        try {
            const saved = JSON.parse((storage && storage.getItem(key)) || 'null');
            if (saved && stamp != null && saved.uid === uid && saved.stamp === stamp) return await decode(saved.raw);
        } catch (e) {}
        const raw = await getPath('users/' + uid + '/' + field);
        const text = await decode(raw);
        try {
            if (stamp != null && typeof raw === 'string' && raw.startsWith(GZIP)) storage.setItem(key, JSON.stringify({ uid, stamp, raw }));
            else storage.removeItem(key);
        } catch (e) {}
        return text;
    }
    // Devuelve { changed, val() } con el mismo formato que la antigua lectura de users/<uid>.
    function update(uid, meta) {
        const run = queue.then(async () => {
            if (account !== uid) {
                account = uid;
                FIELDS.forEach(f => { delete values[f]; delete stamps[f]; });
            }
            const pending = FIELDS.filter(f => {
                const stamp = meta ? meta[f] : undefined;
                return !(f in values) || !meta || (stamp ?? null) !== stamps[f];
            });
            const loaded = await Promise.all(pending.map(f => load(uid, f, meta ? meta[f] : null)));
            pending.forEach((f, i) => { values[f] = loaded[i]; stamps[f] = (meta && meta[f]) ?? null; });
            const copy = { ...values };
            return { changed: pending.length > 0, val: () => copy };
        });
        queue = run.catch(() => {});
        return run;
    }
    return { update, read: async uid => update(uid, await getPath('users/' + uid + '/_fieldSync')) };
}

export function createSession() {
    const config = {
        apiKey: 'AIzaSyCBa1EEt-9wK7zHoz6c_ZSrB9ZsbX0qCtM',
        authDomain: 'capasuite.firebaseapp.com',
        databaseURL: 'https://capasuite-default-rtdb.europe-west1.firebasedatabase.app/',
        projectId: 'capasuite',
        appId: '1:1066499289752:web:3b2edef8bdec54c52c56ed'
    };
    let app;
    try {
        const apps = typeof getApps === 'function' ? getApps() : [];
        app = apps.find(a => a && (a.name === 'capasuite' || (a.options && a.options.projectId === 'capasuite')));
        if (!app) {
            app = initializeApp(config, 'capasuite');
        }
    } catch (e) {
        try {
            app = initializeApp(config);
        } catch (err) {
            app = typeof getApp === 'function' ? getApp() : null;
        }
    }
    const auth = getAuth(app);
    const db = getDatabase(app);
    const reader = createReader(async path => (await get(ref(db, path))).val(), typeof localStorage !== 'undefined' ? localStorage : null);
    return {
        observeAuth: (next, error) => onAuthStateChanged(auth, next, error),
        observeConnection: next => onValue(ref(db, '.info/connected'), snapshot => next(snapshot.val() === true)),
        signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
        listen: (uid, next, error) => {
            let first = true, stopped = false;
            const stop = onValue(ref(db, 'users/' + uid + '/_fieldSync'), snapshot => {
                reader.update(uid, snapshot.val()).then(result => {
                    if (stopped || (!first && !result.changed)) return;
                    first = false;
                    next(result);
                }).catch(e => { if (!stopped) error(e); });
            }, error);
            return () => { stopped = true; stop(); };
        },
        read: uid => reader.read(uid)
    };
}
