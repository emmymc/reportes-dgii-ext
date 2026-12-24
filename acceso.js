/* Cuentas y datos en Firebase. Cada persona lee y escribe solo en users/{su uid}; lo hacen cumplir firestore.rules. */
(() => {
const caja = document.getElementById('acceso');
const $ = s => caja.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = t => window.App.toast(t);
const CFG = window.FIREBASE_CONFIG || {};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

let auth, fs, vista = '', codigo = '', adentro = false, creando = false;

/* ---------- pantallas ---------- */
const campo = (id, l, tipo, ac, ph = '') => `<div class="campo"><label for="${id}">${l}</label>${tipo === 'password' ? `<div class="ac-p"><input id="${id}" type="password" autocomplete="${ac}" placeholder="${ph}"><button type="button" data-a="ver" data-i="${id}" aria-label="Mostrar contraseña">Ver</button></div>` : `<input id="${id}" type="${tipo}" autocomplete="${ac}" placeholder="${ph}">`}</div>`;
const form = (f, cuerpo, boton) => `<form data-f="${f}" novalidate>${cuerpo}<p class="ac-e" id="a-e" role="alert"></p><button class="btn" type="submit">${boton}</button></form>`;
const ira = (v, t) => `<button type="button" class="ac-l" data-v="${v}">${t}</button>`;
const legal = '<p class="ac-leg">Al continuar aceptas los <a href="terminos.html">términos</a> y la <a href="privacidad.html">política de privacidad</a>.</p>';
const correo = () => esc(auth?.currentUser?.email || 'tu correo');
const VISTAS = {
  entrar: () => `<h1>Iniciar sesión</h1>${form('entrar', campo('a-c', 'Correo', 'email', 'username', 'tu@correo.com') + campo('a-p', 'Contraseña', 'password', 'current-password'), 'Iniciar sesión')}<p class="ac-pie">${ira('olvide', 'Olvidé mi contraseña')}<br>¿No tienes cuenta? ${ira('crear', 'Crear cuenta')}</p>${legal}`,
  crear: () => `<h1>Crear cuenta</h1>${form('crear', campo('a-n', 'Nombre', 'text', 'name') + campo('a-c', 'Correo', 'email', 'email', 'tu@correo.com') + campo('a-p', 'Contraseña', 'password', 'new-password', 'Mínimo 8 caracteres'), 'Crear cuenta')}<p class="ac-pie">¿Ya tienes cuenta? ${ira('entrar', 'Iniciar sesión')}</p>${legal}`,
  olvide: () => `<h1>Recuperar contraseña</h1><p>Te enviamos un enlace para crear una nueva.</p>${form('olvide', campo('a-c', 'Correo', 'email', 'email', 'tu@correo.com'), 'Enviar enlace')}<p class="ac-pie">${ira('entrar', 'Volver a iniciar sesión')}</p>`,
  enviado: () => `<h1>Revisa tu correo</h1><p class="ac-ok">Si hay una cuenta con ese correo, te llegó un enlace para crear una contraseña nueva. Mira también en spam.</p><p class="ac-pie">${ira('entrar', 'Volver a iniciar sesión')}</p>`,
  nueva: () => `<h1>Nueva contraseña</h1>${form('nueva', campo('a-p', 'Contraseña nueva', 'password', 'new-password', 'Mínimo 8 caracteres'), 'Guardar contraseña')}`,
  verificar: () => `<h1>Verifica tu correo</h1><p>Enviamos un enlace a <b>${correo()}</b>. Ábrelo y vuelve aquí. Mira también en spam.</p>${form('verificar', '', 'Ya lo verifiqué')}<p class="ac-pie"><button type="button" class="ac-l" data-a="reenviar">Reenviar correo</button><br><button type="button" class="ac-l" data-a="otro">Usar otro correo</button></p>`,
  config: () => '<h1>Falta conectar Firebase</h1><p>Completa el archivo firebase-config.js con los datos de tu proyecto.</p>'
};
function ver(v) {
  vista = v; document.body.classList.add('fuera');
  caja.innerHTML = `<div class="ac"><aside class="ac-m"><img src="logo-oscuro.png" alt="emmymc"><div><h2>Tus reportes de la DGII, <span>en orden.</span></h2><p>Registra tus facturas y prepara el 606, el 607, el IT-1 y el IR-1.</p></div><small>Cada cuenta ve solo su propia información.</small></aside><main class="ac-f"><div class="ac-c">${VISTAS[v]()}</div></main></div>`;
}

/* ---------- errores ---------- */
function error(e) {
  const c = e?.code || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'Correo o contraseña incorrectos.';
  return ({
    'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Inicia sesión o recupera tu contraseña.',
    'auth/weak-password': 'Esa contraseña es muy débil.',
    'auth/password-does-not-meet-requirements': 'Esa contraseña no cumple los requisitos. Prueba una más larga, con números.',
    'auth/invalid-email': 'Ese correo no parece válido.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.',
    'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
    'auth/expired-action-code': 'El enlace venció. Pide uno nuevo.',
    'auth/invalid-action-code': 'El enlace ya se usó o no es válido. Pide uno nuevo.',
    'auth/user-disabled': 'Esta cuenta está desactivada.',
    'auth/operation-not-allowed': 'Esa forma de entrar todavía no está activada.',
    'auth/unauthorized-domain': 'Esta dirección web no está autorizada para iniciar sesión.'
  })[c] || 'Algo salió mal. Inténtalo de nuevo.' + (c ? ' (' + c + ')' : '');
}
/* el enlace del correo regresa a la app */
async function conRegreso(fn) {
  try { return await fn({ url: location.origin + location.pathname }); }
  catch (e) { if (/continue-ur[il]|unauthorized/.test(e?.code || '')) return fn(); throw e; }
}

/* ---------- acciones de acceso ---------- */
caja.addEventListener('click', async e => {
  const v = e.target.closest('[data-v]'); if (v) return ver(v.dataset.v);
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, err = t => { const x = $('#a-e'); if (x) x.textContent = t; };
  if (a === 'ver') { const i = $('#' + b.dataset.i), m = i.type === 'password'; i.type = m ? 'text' : 'password'; b.textContent = m ? 'Ocultar' : 'Ver'; b.setAttribute('aria-label', m ? 'Ocultar contraseña' : 'Mostrar contraseña'); return; }
  if (a === 'otro') return auth.signOut();
  b.disabled = true; err('');
  try {
    if (a === 'reenviar') { await conRegreso(o => auth.currentUser.sendEmailVerification(o)); toast('Correo reenviado'); setTimeout(() => { b.disabled = false; }, 30000); return; }
  } catch (x) { err(error(x)); }
  b.disabled = false;
});
caja.addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  const f = e.target, t = f.dataset.f, val = id => $('#' + id)?.value || '', c = val('a-c').trim(), p = val('a-p'), b = f.querySelector('[type=submit]');
  const mal = (m, id) => { $('#a-e').textContent = m; if (id) $('#' + id).focus(); };
  mal('');
  if (t === 'crear' && !val('a-n').trim()) return mal('Escribe tu nombre.', 'a-n');
  if ($('#a-c') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c)) return mal('Escribe un correo válido.', 'a-c');
  if ((t === 'crear' || t === 'nueva') && p.length < 8) return mal('La contraseña debe tener al menos 8 caracteres.', 'a-p');
  if (t === 'entrar' && !p) return mal('Escribe tu contraseña.', 'a-p');
  b.disabled = true;
  try {
    if (t === 'entrar') await auth.signInWithEmailAndPassword(c, p);
    if (t === 'crear') {
      creando = true;
      try {
        const u = (await auth.createUserWithEmailAndPassword(c, p)).user;
        await u.updateProfile({ displayName: val('a-n').trim().slice(0, 60) }).catch(() => {});
        await conRegreso(o => u.sendEmailVerification(o)).catch(() => toast('No salió el correo. Toca «Reenviar correo».'));
        ver('verificar');
      } finally { creando = false; }
    }
    if (t === 'olvide') { await conRegreso(o => auth.sendPasswordResetEmail(c, o)).catch(x => { if (!/user-not-found/.test(x.code)) throw x; }); ver('enviado'); }
    if (t === 'nueva') { await auth.confirmPasswordReset(codigo, p); codigo = ''; ver('entrar'); toast('Contraseña guardada. Inicia sesión.'); }
    if (t === 'verificar' && !await comprobar()) mal('Todavía no aparece verificado. Abre el enlace del correo e inténtalo de nuevo.');
  } catch (x) { if ($('#a-e')) mal(error(x)); else toast(error(x)); }
  b.disabled = false;
});
async function comprobar() {
  const u = auth.currentUser; if (!u) { ver('entrar'); return true; }
  await u.reload(); if (!auth.currentUser.emailVerified) return false;
  await auth.currentUser.getIdToken(true); entrar(auth.currentUser); return true;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && vista === 'verificar') comprobar().catch(() => {}); });

/* ---------- archivos: se guardan en partes porque cada documento admite hasta 1 MB ---------- */
const TIPOS = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'], PARTE = 900 * 1024, MAX = 5 * 1024 * 1024;
function crearArchivos(col) {
  const urls = {}, blobs = {};
  const Blob_ = firebase.firestore.Blob;
  async function achicar(f) {
    if (!/^image\//.test(f.type) || (TIPOS.includes(f.type) && f.size < 700 * 1024)) return f;
    try {
      const m = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(m.width, m.height)), c = document.createElement('canvas');
      c.width = Math.round(m.width * k); c.height = Math.round(m.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(b => r(b || f), 'image/jpeg', .82));
    } catch { return f; }
  }
  async function poner(id, blob) {
    const d = new Uint8Array(await blob.arrayBuffer()), total = Math.max(1, Math.ceil(d.length / PARTE));
    for (let n = 0; n < total; n++) await col.doc(id + '-' + n).set({ tipo: blob.type, n, total, datos: Blob_.fromUint8Array(d.slice(n * PARTE, (n + 1) * PARTE)) });
  }
  async function traer(id) {
    const p = await col.doc(id + '-0').get(); if (!p.exists) throw new Error('no existe');
    const { total, tipo } = p.data(), resto = await Promise.all(Array.from({ length: total - 1 }, (_, i) => col.doc(id + '-' + (i + 1)).get()));
    return new Blob([p, ...resto].map(x => x.data().datos.toUint8Array()), { type: TIPOS.includes(tipo) ? tipo : 'application/octet-stream' });
  }
  const blob = id => blobs[id] ||= traer(id).catch(e => { delete blobs[id]; throw e; });
  return {
    async upload(f) {
      if (!navigator.onLine) throw new Error('necesitas conexión');
      const b = await achicar(f);
      if (!TIPOS.includes(b.type)) throw new Error('solo PDF o fotos');
      if (b.size > MAX) throw new Error('el máximo es 5 MB');
      const id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { await poner(id, b); } catch { throw new Error('revisa tu conexión'); }
      blobs[id] = Promise.resolve(b); return { id, contentType: b.type };
    },
    async url(a) { return urls[a.id] ||= URL.createObjectURL(await blob(a.id)); },
    async delete(id) {
      const p = await col.doc(id + '-0').get(), total = p.exists ? p.data().total : 1;
      for (let n = total - 1; n >= 0; n--) await col.doc(id + '-' + n).delete();
      if (urls[id]) URL.revokeObjectURL(urls[id]); delete urls[id]; delete blobs[id];
    },
    async exportar(l) {
      const out = [];
      for (const a of l) {
        const b = await blob(a.id).catch(e => { if (e.message === 'no existe') return null; throw e; }); if (!b) continue;
        const datos = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(b); });
        out.push({ id: a.id, tipo: b.type, datos });
      }
      return out;
    },
    async importar(l) {
      for (const a of l) {
        if (!TIPOS.includes(a.tipo) || typeof a.datos !== 'string') continue;
        await poner(a.id, new Blob([Uint8Array.from(atob(a.datos), c => c.charCodeAt(0))], { type: a.tipo }));
        delete blobs[a.id]; delete urls[a.id];
      }
    }
  };
}
const descargas = {
  async save({ filename, data }) {
    const type = { json: 'application/json', csv: 'text/csv', txt: 'text/plain' }[filename.split('.').pop().toLowerCase()] || 'application/octet-stream';
    const b = new Blob([data], { type });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare) {
      const file = new File([b], filename, { type });
      if (navigator.canShare({ files: [file] })) try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') throw new Error('cancel'); }
    }
    const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
  }
};

/* ---------- sesión ---------- */
const COLECCIONES = ['compras', 'ventas', 'contactos', 'meses', 'secuencias', 'gastos', 'recurrentes', 'config', 'archivos'];
const mia = u => fs.collection('users').doc(u.uid);
function entrar(u) {
  if (adentro) return; adentro = true; vista = ''; caja.innerHTML = ''; document.body.classList.remove('fuera');
  const base = mia(u);
  window.App.iniciar({
    db: { collection: c => base.collection(c), doc: p => fs.doc(base.path + '/' + p), batch: () => fs.batch() },
    archivos: crearArchivos(base.collection('archivos')), descargas,
    usuario: { email: u.email, nombre: u.displayName || '' }
  });
}
/* al salir se borra la copia de los datos que queda en este dispositivo */
async function limpiar() { try { await fs.terminate(); await fs.clearPersistence(); } catch {} }
window.Acceso = {
  async salir() {
    const subido = await Promise.race([fs.waitForPendingWrites().then(() => true, () => false), new Promise(r => setTimeout(() => r(false), 4000))]);
    if (!subido && !await window.App.confirmar('Hay cambios sin subir', 'Necesitas conexión para guardarlos. Si cierras la sesión ahora, se pierden.', 'Cerrar sesión')) return;
    await limpiar(); await auth.signOut();
  },
  async cambiarClave() {
    try { await conRegreso(o => auth.sendPasswordResetEmail(auth.currentUser.email, o)); toast('Te enviamos un enlace para cambiarla'); } catch (e) { toast(error(e)); }
  },
  eliminar() {
    const u = auth.currentUser, d = document.getElementById('dlg');
    d.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="t-el"><form class="sheet chico" id="f-el" novalidate><h2 id="t-el">¿Eliminar tu cuenta?</h2><p class="muted">Se borran para siempre tu cuenta, tus facturas y tus PDF. Descarga un respaldo antes si lo necesitas.</p>${campo('el-p', 'Escribe tu contraseña', 'password', 'current-password').replace(/<button.*?<\/button>/, '')}<p class="ac-e" role="alert" style="margin-top:10px"></p><div class="acciones"><button type="button" class="btn gh" data-no>Cancelar</button><button class="btn rojo" type="submit">Eliminar todo</button></div></form></div>`;
    const f = d.querySelector('form'), er = f.querySelector('.ac-e'), b = f.querySelector('.rojo');
    f.querySelector('[data-no]').onclick = () => { d.innerHTML = ''; };
    f.onsubmit = async e => {
      e.preventDefault(); e.stopPropagation(); b.disabled = true; er.textContent = '';
      try {
        await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, f.querySelector('input').value));
        b.textContent = 'Eliminando…';
        for (const c of COLECCIONES) for (;;) {
          const s = await mia(u).collection(c).limit(c === 'archivos' ? 8 : 400).get({ source: 'server' }); if (s.empty) break;
          const l = fs.batch(); s.docs.forEach(x => l.delete(x.ref)); await l.commit();
        }
        await limpiar(); await u.delete();
      } catch (x) { er.textContent = error(x); b.disabled = false; b.textContent = 'Eliminar todo'; }
    };
    f.querySelector('input').focus();
  }
};

/* ---------- arranque ---------- */
if (!CFG.apiKey || !CFG.projectId) return ver('config');
firebase.initializeApp(CFG);
auth = firebase.auth(); auth.languageCode = 'es';
fs = firebase.firestore();
fs.settings({ ignoreUndefinedProperties: true, merge: true });
if (window.EMULADOR) window.EMULADOR(auth, fs);
fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
/* enlaces de los correos, si abren la app directamente */
(async () => {
  const q = new URLSearchParams(location.search), modo = q.get('mode'), cod = q.get('oobCode'); if (!modo || !cod) return;
  history.replaceState(null, '', location.pathname);
  try {
    if (modo === 'resetPassword') { await auth.verifyPasswordResetCode(cod); if (auth.currentUser) await auth.signOut(); codigo = cod; ver('nueva'); }
    if (modo === 'verifyEmail') { await auth.applyActionCode(cod); toast('Correo verificado'); if (auth.currentUser) await comprobar(); }
  } catch (e) { toast(error(e)); }
})();
auth.onAuthStateChanged(u => {
  if (u && u.emailVerified) return entrar(u);
  if (adentro) return location.replace(location.pathname);
  if (u) { if (!creando) ver('verificar'); return; }
  if (!codigo && !['entrar', 'crear', 'olvide', 'enviado'].includes(vista)) ver('entrar');
});
})();
