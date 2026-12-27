'use strict';

const APP_VERSION = '1.4';
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBa4XTJo47f3ZutCwIabO89SNTopQqTljc",
  authDomain: "finanzas-bugueno.firebaseapp.com",
  projectId: "finanzas-bugueno",
  storageBucket: "finanzas-bugueno.firebasestorage.app",
  messagingSenderId: "745240953305",
  appId: "1:745240953305:web:37595a80c087fef80799c8"
};

const NINOS = {
  isidora: { nombre: 'Isidora', color: 'linear-gradient(135deg,#e0a458,#c47f35)' },
  gabriel: { nombre: 'Gabriel', color: 'linear-gradient(135deg,#5aa88a,#3d7d64)' }
};
const MOMENTOS = { manana: 'MAÑANA', tarde: 'TARDE', noche: 'NOCHE' };
const DAY_KEYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

const SEED_TAREAS = [
  { nino: 'isidora', titulo: 'Hacer mi cama', momento: 'manana', estrellas: 1 },
  { nino: 'isidora', titulo: 'Vestirme sola', momento: 'manana', estrellas: 1 },
  { nino: 'isidora', titulo: 'Ordenar mi pieza', momento: 'tarde', estrellas: 2 },
  { nino: 'isidora', titulo: 'Leer 15 minutos', momento: 'tarde', estrellas: 2 },
  { nino: 'isidora', titulo: 'Mochila lista para mañana', momento: 'noche', estrellas: 1 },
  { nino: 'isidora', titulo: 'Lavarse los dientes', momento: 'noche', estrellas: 1 },
  { nino: 'gabriel', titulo: 'Vestirme', momento: 'manana', estrellas: 1 },
  { nino: 'gabriel', titulo: 'Guardar mis juguetes', momento: 'tarde', estrellas: 2 },
  { nino: 'gabriel', titulo: 'Poner mi plato en el lavaplatos', momento: 'tarde', estrellas: 1 },
  { nino: 'gabriel', titulo: 'Ordenar mis zapatos', momento: 'noche', estrellas: 1 },
  { nino: 'gabriel', titulo: 'Lavarse manos y dientes', momento: 'noche', estrellas: 1 }
];

let db = null, authUser = null, cloudStarted = false;
let tareas = [], hechas = [], config = { nota: '', eventos: [], recompensas: [] };
let ninoSel = 'isidora';
let menuHoy = '', menuManana = '', menuSemana = {};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function hoyISO(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function tareasDe(nino) {
  return tareas.filter(t => t.nino === nino || t.nino === 'ambos')
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
}
function hechaHoy(tareaId, nino) {
  const f = hoyISO();
  return hechas.some(h => h.fecha === f && h.tareaId === tareaId && h.nino === nino);
}
function progresoHoy(nino) {
  const lista = tareasDe(nino);
  const hechasHoy = lista.filter(t => hechaHoy(t.id, nino)).length;
  return { hechas: hechasHoy, total: lista.length, pct: lista.length ? Math.round(hechasHoy / lista.length * 100) : 0 };
}
function estrellasTotales(nino) {
  return hechas.filter(h => h.nino === nino).reduce((s, h) => s + (h.estrellas || 1), 0);
}
function estrellasHoy(nino) {
  const f = hoyISO();
  return hechas.filter(h => h.nino === nino && h.fecha === f).reduce((s, h) => s + (h.estrellas || 1), 0);
}
function etapaMascota(total) {
  if (total >= 150) return 4;
  if (total >= 80) return 3;
  if (total >= 35) return 2;
  if (total >= 10) return 1;
  return 0;
}
const ETAPA_TEXTO = { isidora: ['Huevito de unicornio', '¡Nació el unicornio!', 'Unicornio joven', 'Unicornio', '¡Unicornio con alas!'], gabriel: ['Huevito de dinosaurio', '¡Nació el dinosaurio!', 'Dinosaurio joven', 'Dinosaurio', '¡Dinosaurio legendario!'] };

function mascotaSVG(etapa, nino) {
  const escala = [0.55, 0.7, 0.85, 1, 1.12][etapa];
  let cuerpo;
  if (etapa === 0) {
    const color = nino === 'gabriel' ? '#cfe8c9' : '#f6dcf0';
    const linea = nino === 'gabriel' ? '#8fbf83' : '#e3a8d4';
    cuerpo = '<ellipse cx="50" cy="58" rx="26" ry="32" fill="' + color + '"/><path d="M28 52l8 6 7-8 7 8 7-8 8 6" stroke="' + linea + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  } else if (nino === 'gabriel') {
    cuerpo = '<ellipse cx="50" cy="62" rx="30" ry="24" fill="#7fc97f"/>' +
      '<circle cx="74" cy="42" r="16" fill="#7fc97f"/>' +
      '<ellipse cx="84" cy="48" rx="10" ry="7" fill="#a8ddb0"/>' +
      '<path d="M24 58q-16 2-20 14 12 2 24-4z" fill="#7fc97f"/>' +
      '<path d="M34 42l6-12 6 12M50 38l6-12 6 12" fill="#4e9e57"/>' +
      '<ellipse cx="50" cy="70" rx="17" ry="13" fill="#e6f4d9"/>' +
      '<circle cx="76" cy="40" r="3.2" fill="#23301f"/>' +
      '<path d="M80 50q5 3 9 0" stroke="#23301f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      (etapa >= 4 ? '<path d="M50 6l3 6.2 6.8.9-4.9 4.7 1.2 6.7L50 21.3l-6.1 3.2 1.2-6.7-4.9-4.7 6.8-.9z" fill="#f2c14e"/>' : '');
  } else {
    cuerpo = '<circle cx="50" cy="58" r="29" fill="#fdf6fb"/>' +
      '<path d="M50 6l6 22H44z" fill="#f2c14e"/>' +
      '<path d="M24 44q-10 18 2 34 2-18 8-26z" fill="#f4a9d8"/>' +
      '<path d="M76 44q10 18-2 34-2-18-8-26z" fill="#a9c8f4"/>' +
      '<ellipse cx="50" cy="70" rx="15" ry="11" fill="#fbe3f1"/>' +
      '<circle cx="40" cy="56" r="3.4" fill="#3a2b3f"/><circle cx="60" cy="56" r="3.4" fill="#3a2b3f"/>' +
      '<circle cx="33" cy="66" r="4.5" fill="#f7c3e0"/><circle cx="67" cy="66" r="4.5" fill="#f7c3e0"/>' +
      '<path d="M45 68q5 4 10 0" stroke="#3a2b3f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      (etapa >= 4 ? '<path d="M14 58q-12-14-4-26 10 8 12 20z" fill="#d9e8fd"/><path d="M86 58q12-14 4-26-10 8-12 20z" fill="#d9e8fd"/>' : '');
  }
  return '<svg viewBox="0 0 100 100"><g transform="translate(50 52) scale(' + escala + ') translate(-50 -52)">' + cuerpo + '</g></svg>';
}

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2400);
}

// ---------- Render ----------
function renderNinos() {
  const cont = document.getElementById('ninos');
  cont.innerHTML = Object.keys(NINOS).map(k => {
    const p = progresoHoy(k);
    return '<button class="nino' + (ninoSel === k ? ' sel' : '') + '" data-nino="' + k + '">' +
      '<div class="avatar" style="background:' + NINOS[k].color + '">' + NINOS[k].nombre.charAt(0) + '</div>' +
      '<div class="nombre">' + NINOS[k].nombre + '</div>' +
      '<div class="progreso">' + p.hechas + ' de ' + p.total + ' tareas hoy · ★ ' + estrellasHoy(k) + '</div>' +
      '<div class="barra"><div class="relleno" style="width:' + p.pct + '%"></div></div>' +
    '</button>';
  }).join('');
  cont.querySelectorAll('[data-nino]').forEach(b => b.addEventListener('click', () => { ninoSel = b.dataset.nino; renderHoy(); }));
}

function renderMascota() {
  const total = estrellasTotales(ninoSel);
  const etapa = etapaMascota(total);
  const sig = [10, 35, 80, 150][etapa];
  document.getElementById('mascota-card').innerHTML =
    '<div class="pet">' + mascotaSVG(etapa, ninoSel) + '</div>' +
    '<div><div class="titulo">' + ETAPA_TEXTO[ninoSel][etapa] + '</div>' +
    '<div class="estrellas">' + NINOS[ninoSel].nombre + ' lleva <b>★ ' + total + '</b> en total' +
    (sig ? '<br>Faltan ★ ' + (sig - total) + ' para que crezca' : '') + '</div></div>';
}

function renderTareasHoy() {
  const cont = document.getElementById('tareas-hoy');
  const lista = tareasDe(ninoSel);
  if (!lista.length) {
    cont.innerHTML = '<div class="sin-tareas">Todavía no hay tareas para ' + NINOS[ninoSel].nombre + '.<br>Agrega la primera en la pestaña Tareas.</div>';
    return;
  }
  let html = '';
  ['manana', 'tarde', 'noche'].forEach(m => {
    const grupo = lista.filter(t => t.momento === m);
    if (!grupo.length) return;
    html += '<div class="momento">' + MOMENTOS[m] + '</div>';
    grupo.forEach(t => {
      const hecha = hechaHoy(t.id, ninoSel);
      html += '<button class="tarea' + (hecha ? ' hecha' : '') + '" data-tarea="' + t.id + '">' +
        '<span class="check">✓</span><span class="titulo">' + esc(t.titulo) + '</span>' +
        '<span class="stars">★ ' + (t.estrellas || 1) + '</span></button>';
    });
  });
  cont.innerHTML = html;
  cont.querySelectorAll('[data-tarea]').forEach(b => b.addEventListener('click', () => toggleTarea(b.dataset.tarea)));
}

function renderHoy() { renderNinos(); renderMascota(); renderTareasHoy(); }

function renderGestionTareas() {
  const cont = document.getElementById('lista-tareas');
  let html = '';
  Object.keys(NINOS).concat(['ambos']).forEach(k => {
    const lista = tareas.filter(t => t.nino === k);
    if (!lista.length) return;
    html += '<div class="grupo-titulo">' + (k === 'ambos' ? 'AMBOS' : NINOS[k].nombre.toUpperCase()) + '</div><div class="card">';
    lista.forEach(t => {
      html += '<div class="item"><div class="info"><div class="t">' + esc(t.titulo) + '</div>' +
        '<div class="d">' + MOMENTOS[t.momento] + ' · ★ ' + (t.estrellas || 1) + '</div></div>' +
        '<button class="borrar" data-borrar-tarea="' + t.id + '">Borrar</button></div>';
    });
    html += '</div>';
  });
  cont.innerHTML = html || '<div class="sin-tareas">Sin tareas todavía.</div>';
  cont.querySelectorAll('[data-borrar-tarea]').forEach(b => b.addEventListener('click', async () => {
    await db.collection('familia_tareas').doc(b.dataset.borrarTarea).delete();
    toast('Tarea borrada');
  }));
}

function renderPanel() {
  const md = config.metaDiaria || {};
  const setVal = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el && v) el.value = v; };
  setVal('md-premio', md.premio); setVal('md-isidora', md.isidora); setVal('md-gabriel', md.gabriel);
  const nota = document.getElementById('nota-input');
  if (document.activeElement !== nota) nota.value = config.nota || '';
  const ev = document.getElementById('lista-eventos');
  const eventos = (config.eventos || []).slice().sort((a, b) => a.fecha.localeCompare(b.fecha));
  ev.innerHTML = eventos.length ? eventos.map((e, i) =>
    '<div class="item"><div class="info"><div class="t">' + esc(e.titulo) + '</div>' +
    '<div class="d">' + e.fecha + (e.hora ? ' · ' + esc(e.hora) : '') + '</div></div>' +
    '<button class="borrar" data-borrar-evento="' + i + '">Borrar</button></div>').join('')
    : '<p class="sub">Sin eventos.</p>';
  ev.querySelectorAll('[data-borrar-evento]').forEach(b => b.addEventListener('click', async () => {
    const lista = eventos.slice();
    lista.splice(Number(b.dataset.borrarEvento), 1);
    await guardarConfig({ eventos: lista });
    toast('Evento borrado');
  }));

  const rc = document.getElementById('lista-recompensas');
  const recs = config.recompensas || [];
  rc.innerHTML = recs.length ? recs.map((r, i) => {
    const total = estrellasTotales(r.nino);
    const pct = Math.min(100, Math.round(total / r.meta * 100));
    return '<div class="item"><div class="info"><div class="t">' + esc(r.titulo) + '</div>' +
      '<div class="d">' + NINOS[r.nino].nombre + ' · ★ ' + total + ' de ' + r.meta + '</div>' +
      '<div class="barra"><div class="relleno" style="width:' + pct + '%"></div></div></div>' +
      '<button class="borrar" data-borrar-rec="' + i + '">Borrar</button></div>';
  }).join('') : '<p class="sub">Sin recompensas. Agrega una meta para motivar.</p>';
  rc.querySelectorAll('[data-borrar-rec]').forEach(b => b.addEventListener('click', async () => {
    const lista = recs.slice();
    lista.splice(Number(b.dataset.borrarRec), 1);
    await guardarConfig({ recompensas: lista });
    toast('Recompensa borrada');
  }));
}

function renderTodo() { renderHoy(); renderGestionTareas(); renderPanel(); }

// ---------- Acciones ----------
async function toggleTarea(tareaId) {
  const tarea = tareas.find(t => t.id === tareaId);
  if (!tarea || !db) return;
  const docId = hoyISO() + '_' + tareaId + '_' + ninoSel;
  if (hechaHoy(tareaId, ninoSel)) {
    await db.collection('familia_hechas').doc(docId).delete();
  } else {
    await db.collection('familia_hechas').doc(docId).set({
      fecha: hoyISO(), tareaId: tareaId, nino: ninoSel,
      estrellas: tarea.estrellas || 1, ts: Date.now()
    });
    const p = progresoHoy(ninoSel);
    if (p.total && p.hechas + 1 >= p.total) toast('¡' + NINOS[ninoSel].nombre + ' completó todo hoy!');
    else toast('★ +' + (tarea.estrellas || 1) + ' para ' + NINOS[ninoSel].nombre);
  }
}

async function guardarConfig(parcial) {
  config = Object.assign({}, config, parcial);
  await db.collection('config').doc('familia_app').set(config);
}

// ---------- Snapshot público para la tele ----------
async function publicarSnapshot() {
  if (!db) return;
  try {
    const snap = {
      actualizado: Date.now(),
      fecha: hoyISO(),
      nota: config.nota || '',
      eventos: (config.eventos || []).filter(e => e.fecha >= hoyISO()).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 3),
      menuHoy: menuHoy, menuManana: menuManana, menuSemana: menuSemana,
      ninos: {}
    };
    Object.keys(NINOS).forEach(k => {
      const p = progresoHoy(k);
      const rec = (config.recompensas || []).find(r => r.nino === k);
      snap.ninos[k] = {
        hechas: p.hechas, total: p.total, pct: p.pct,
        estrellasHoy: estrellasHoy(k), estrellasTotal: estrellasTotales(k),
        etapa: etapaMascota(estrellasTotales(k)),
        tareas: tareasDe(k).map(t => ({ titulo: t.titulo, hecha: hechaHoy(t.id, k) })),
        recompensa: rec ? { titulo: rec.titulo, meta: rec.meta } : null,
        metaDiaria: (config.metaDiaria && config.metaDiaria[k]) ? { premio: config.metaDiaria.premio || '', estrellas: config.metaDiaria[k] } : null
      };
    });
    await db.collection('panel_publico').doc('estado').set(snap);
  } catch (e) { /* la tele usa el último snapshot */ }
}

function mondayOf(iso) {
  const d = new Date(iso + 'T12:00:00');
  const dia = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dia);
  return hoyISO(d);
}

async function cargarMenu() {
  try {
    const hoy = hoyISO();
    const manana = hoyISO(new Date(Date.now() + 86400000));
    const recetas = {};
    const snapR = await db.collection('menu_recetas').get();
    snapR.forEach(d => { recetas[d.id] = d.data().name || ''; });
    const buscar = async iso => {
      const doc = await db.collection('menu_planes').doc(mondayOf(iso)).get();
      if (!doc.exists) return '';
      const dia = (doc.data().days || {})[iso];
      return dia && dia.rid ? (recetas[dia.rid] || '') : '';
    };
    menuSemana = {};
    for (let i = 0; i < 7; i++) {
      const iso = hoyISO(new Date(Date.now() + i * 86400000));
      menuSemana[iso] = await buscar(iso);
    }
    menuHoy = await buscar(hoy);
    menuManana = await buscar(manana);
  } catch (e) { menuHoy = ''; menuManana = ''; }
}

// ---------- Nube ----------
async function startCloud() {
  if (cloudStarted) return;
  cloudStarted = true;
  db = firebase.firestore();
  try { await db.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
  document.getElementById('sync-dot').classList.add('on');
  document.getElementById('cuenta-email').textContent = authUser ? authUser.email : '';

  db.collection('familia_tareas').onSnapshot(async snap => {
    if (snap.empty && !localStorage.getItem('familia-seeded')) {
      localStorage.setItem('familia-seeded', '1');
      const batch = db.batch();
      SEED_TAREAS.forEach((t, i) => {
        batch.set(db.collection('familia_tareas').doc(), Object.assign({ orden: i }, t));
      });
      await batch.commit();
      return;
    }
    tareas = [];
    snap.forEach(d => { const x = d.data(); x.id = d.id; tareas.push(x); });
    renderTodo();
    publicarSnapshot();
  });
  db.collection('familia_hechas').onSnapshot(snap => {
    hechas = [];
    snap.forEach(d => hechas.push(d.data()));
    renderTodo();
    publicarSnapshot();
  });
  db.collection('config').doc('familia_app').onSnapshot(doc => {
    if (doc.exists) config = Object.assign({ nota: '', eventos: [], recompensas: [] }, doc.data());
    renderPanel();
    publicarSnapshot();
  });
  await cargarMenu();
  publicarSnapshot();
  setInterval(async () => { await cargarMenu(); publicarSnapshot(); }, 30 * 60 * 1000);
}

function loginMsg(t) { document.getElementById('login-msg').textContent = t || ''; }

function initAuth(esperado) {
  if (typeof firebase === 'undefined') {
    esperado = esperado || 0;
    if (esperado < 5000) { setTimeout(() => initAuth(esperado + 500), 500); return; }
    loginMsg('Sin conexión para verificar tu sesión.');
    return;
  }
  if (!(firebase.apps && firebase.apps.length)) firebase.initializeApp(FIREBASE_CONFIG);
  firebase.auth().onAuthStateChanged(user => {
    if (!user || user.isAnonymous) {
      if (user) firebase.auth().signOut().catch(() => {});
      authUser = null;
      document.body.classList.remove('unlocked');
      return;
    }
    authUser = user;
    document.body.classList.add('unlocked');
    startCloud();
  });
}

function init() {
  const now = new Date();
  const h = now.getHours();
  document.getElementById('saludo').textContent = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  document.getElementById('fecha').textContent = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  document.getElementById('version-txt').textContent = 'Versión ' + APP_VERSION;

  document.getElementById('login-btn').addEventListener('click', () => {
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-pass').value;
    if (!email || !pass) { loginMsg('Escribe tu correo y tu contraseña.'); return; }
    firebase.auth().signInWithEmailAndPassword(email, pass).catch(err => {
      loginMsg(err && err.code === 'auth/too-many-requests'
        ? 'Demasiados intentos. Espera unos minutos.'
        : 'No pudimos ingresar: revisa el correo y la contraseña.');
    });
  });
  document.getElementById('logout-btn').addEventListener('click', () => {
    firebase.auth().signOut().then(() => location.reload());
  });

  document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + b.dataset.view));
  }));
  document.getElementById('view-hoy').classList.add('active');

  document.getElementById('nt-btn').addEventListener('click', async () => {
    const titulo = document.getElementById('nt-titulo').value.trim();
    if (!titulo) { toast('Escribe el título de la tarea'); return; }
    await db.collection('familia_tareas').add({
      titulo: titulo,
      nino: document.getElementById('nt-nino').value,
      momento: document.getElementById('nt-momento').value,
      estrellas: Number(document.getElementById('nt-estrellas').value),
      orden: tareas.length
    });
    document.getElementById('nt-titulo').value = '';
    toast('Tarea agregada');
  });

  document.getElementById('nota-btn').addEventListener('click', async () => {
    await guardarConfig({ nota: document.getElementById('nota-input').value.trim() });
    toast('Nota guardada, ya va a la tele');
  });

  document.getElementById('ev-btn').addEventListener('click', async () => {
    const titulo = document.getElementById('ev-titulo').value.trim();
    const fecha = document.getElementById('ev-fecha').value;
    if (!titulo || !fecha) { toast('Falta el evento o la fecha'); return; }
    const lista = (config.eventos || []).concat([{ titulo: titulo, fecha: fecha, hora: document.getElementById('ev-hora').value.trim() }]);
    await guardarConfig({ eventos: lista });
    document.getElementById('ev-titulo').value = '';
    document.getElementById('ev-hora').value = '';
    toast('Evento agregado');
  });

  document.getElementById('md-btn').addEventListener('click', async () => {
    await guardarConfig({ metaDiaria: {
      premio: document.getElementById('md-premio').value.trim(),
      isidora: Number(document.getElementById('md-isidora').value) || 6,
      gabriel: Number(document.getElementById('md-gabriel').value) || 6
    }});
    toast('Meta diaria guardada');
    publicarSnapshot();
  });
  document.getElementById('rc-btn').addEventListener('click', async () => {
    const titulo = document.getElementById('rc-titulo').value.trim();
    const meta = Number(document.getElementById('rc-meta').value);
    if (!titulo || !meta) { toast('Falta la recompensa o la meta'); return; }
    const lista = (config.recompensas || []).concat([{
      titulo: titulo, nino: document.getElementById('rc-nino').value, meta: meta
    }]);
    await guardarConfig({ recompensas: lista });
    document.getElementById('rc-titulo').value = '';
    toast('Recompensa agregada');
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  initAuth();
}

if (typeof document !== 'undefined' && document.addEventListener) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { APP_VERSION, etapaMascota, hoyISO, mondayOf };
}
