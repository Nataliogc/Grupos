/* Nexus Groups access gate — staging, no production deployment.
 * Covers direct navigation to modules, not just the login page.
 * This is UI gating only: real authorization belongs to Firestore Rules
 * and privileged Cloud Functions.
 */
(function () {
  'use strict';
  // Aviso de carga mientras se verifica el acceso: la página está oculta hasta entonces
  // y sin esto parece una pantalla en blanco (error). Se dibuja sobre <html>, fuera del <body> oculto.
  if (!document.getElementById('nexus-auth-loader-style')) {
    const style = document.createElement('style');
    style.id = 'nexus-auth-loader-style';
    style.textContent = [
      '@keyframes nexusAuthSpin { to { transform: translate(-50%, -50%) rotate(360deg); } }',
      'html:not(.nexus-auth-verified)::before {',
      '  content: ""; position: fixed; left: 50%; top: calc(50% - 22px); width: 38px; height: 38px;',
      '  border: 4px solid #d1e7dc; border-top-color: #2f5d45; border-radius: 50%;',
      '  transform: translate(-50%, -50%); animation: nexusAuthSpin .8s linear infinite; z-index: 2147483647;',
      '}',
      'html:not(.nexus-auth-verified)::after {',
      '  content: "Nexus Groups · Cargando…"; position: fixed; left: 50%; top: calc(50% + 22px);',
      '  transform: translateX(-50%); font: 600 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;',
      '  letter-spacing: .04em; color: #475569; white-space: nowrap; z-index: 2147483647;',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }
  const roleNames = { admin: 'Administrador', direction: 'Dirección', reception: 'Recepción', commercial: 'Comercial', administration: 'Administración' };
  function deny(message) {
    window.nexusVerifiedMember = null;
    sessionStorage.removeItem('nexus_session');
    document.documentElement.classList.remove('nexus-auth-verified');
    const text = encodeURIComponent(message || 'Acceso no autorizado');
    // Never fall back to a local PIN or an offline privileged session.
    window.location.replace('index.html?authError=' + text);
  }
  if (!window.firebase || typeof firebase.auth !== 'function' ||
      !window.db || typeof window.db.collection !== 'function') {
    deny('No se puede verificar Firebase Authentication');
    return;
  }
  let sequence = 0;
  // Recheck membership when returning to a workstation tab.
  window.addEventListener('pageshow', event => { if (event.persisted) window.location.reload(); });
  firebase.auth().onAuthStateChanged(async user => {
    const run = ++sequence;
    if (!user) { deny('Inicia sesión con Firebase'); return; }
    try {
      if (typeof user.getIdToken === 'function') {
        // Sin forzar renovación: las reglas no usan claims personalizados y así cada página no espera una llamada extra a Google.
        await user.getIdToken();
      }
      const snapshot = await window.db.collection('access_members').doc(user.uid).get({source: 'server'});
      if (run !== sequence) return;
      const access = snapshot.exists ? snapshot.data() : null;
      if (user.email?.toLowerCase() === 'demo@hotel.com' || !access || access.active !== true || !Object.hasOwn(roleNames, access.role)) {
        deny('Tu cuenta no tiene permiso para Nexus Groups'); return;
      }
      // UI state only; never accepted as proof of a role by the server.
      sessionStorage.setItem('nexus_session', JSON.stringify({
        uid: user.uid, id: user.uid, email: user.email,
        name: access.name || user.displayName || user.email,
        role: roleNames[access.role], roleKey: access.role,
        hotels: Array.isArray(access.hotels) ? access.hotels : [],
        canConvertBudget: access.canConvertBudget === true,
        loginTime: Date.now()
      }));
      window.nexusVerifiedMember = JSON.parse(sessionStorage.getItem('nexus_session'));
      localStorage.removeItem('nexus_user');
      document.documentElement.classList.remove('nexus-auth-pending');
      document.documentElement.classList.add('nexus-auth-verified');
      window.dispatchEvent(new CustomEvent('nexus-auth-verified', { detail: { uid: user.uid } }));
    } catch (error) {
      if (run !== sequence) return;
      deny('No fue posible verificar los permisos de tu cuenta');
    }
  }, () => deny('Error de verificación de identidad'));
})();
