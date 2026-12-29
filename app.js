'use strict';

const APP_VERSION = '5.5';
const LAT = 40.5622, LON = -111.9297; // South Jordan, Utah
const DAY_KEYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const DAY_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const ICONS = {
  sol: '<svg viewBox="0 0 24 24" fill="none" stroke="#f0d95a" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="#f0d95a" stroke="none"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19"/></svg>',
  nubeSol: '<svg viewBox="0 0 24 24" fill="none" stroke="#dfe7ef" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="8" r="3" fill="#f0d95a" stroke="none"/><path d="M8 2.2v1.6M2.2 8h1.6M4 4l1.1 1.1M12 4L10.9 5.1"/><path d="M10 20.5h7.2a3.6 3.6 0 0 0 .6-7.1 5 5 0 0 0-9.6 1.2A3.4 3.4 0 0 0 10 20.5z" fill="rgba(223,231,239,0.25)"/></svg>',
  nube: '<svg viewBox="0 0 24 24" fill="none" stroke="#dfe7ef" stroke-width="1.8" stroke-linecap="round"><path d="M7 19.5h10.2a4.2 4.2 0 0 0 .7-8.3 5.8 5.8 0 0 0-11.2 1.4A4 4 0 0 0 7 19.5z" fill="rgba(223,231,239,0.25)"/></svg>',
  lluvia: '<svg viewBox="0 0 24 24" fill="none" stroke="#7fc4e8" stroke-width="1.8" stroke-linecap="round"><path d="M7 15.5h10.2a4.2 4.2 0 0 0 .7-8.3 5.8 5.8 0 0 0-11.2 1.4A4 4 0 0 0 7 15.5z" stroke="#dfe7ef" fill="rgba(223,231,239,0.25)"/><path d="M8.5 18.5l-.8 2M12.5 18.5l-.8 2M16.5 18.5l-.8 2"/></svg>',
  nieve: '<svg viewBox="0 0 24 24" fill="none" stroke="#eaf4fb" stroke-width="1.8" stroke-linecap="round"><path d="M7 15.5h10.2a4.2 4.2 0 0 0 .7-8.3 5.8 5.8 0 0 0-11.2 1.4A4 4 0 0 0 7 15.5z" stroke="#dfe7ef" fill="rgba(223,231,239,0.25)"/><path d="M8.5 18.6h.01M12.5 19.6h.01M16.5 18.6h.01" stroke-width="2.6"/></svg>',
  tormenta: '<svg viewBox="0 0 24 24" fill="none" stroke="#f0d95a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14.5h10.2a4.2 4.2 0 0 0 .7-8.3 5.8 5.8 0 0 0-11.2 1.4A4 4 0 0 0 7 14.5z" stroke="#dfe7ef" fill="rgba(223,231,239,0.25)"/><path d="M12.6 15.5L10.4 19h2.2l-1.2 3 3.4-4.2h-2.3l1.4-2.3z" fill="#f0d95a" stroke="none"/></svg>',
  niebla: '<svg viewBox="0 0 24 24" fill="none" stroke="#cfd8e3" stroke-width="1.8" stroke-linecap="round"><path d="M5 10h14M7 14h10M5 18h14"/></svg>'
};

const WEATHER = {
  0: ['sol', 'Despejado'], 1: ['nubeSol', 'Mayormente despejado'],
  2: ['nubeSol', 'Parcialmente nublado'], 3: ['nube', 'Nublado'],
  45: ['niebla', 'Niebla'], 48: ['niebla', 'Niebla'],
  51: ['lluvia', 'Llovizna leve'], 53: ['lluvia', 'Llovizna'], 55: ['lluvia', 'Llovizna intensa'],
  56: ['lluvia', 'Llovizna helada'], 57: ['lluvia', 'Llovizna helada'],
  61: ['lluvia', 'Lluvia leve'], 63: ['lluvia', 'Lluvia'], 65: ['lluvia', 'Lluvia intensa'],
  66: ['lluvia', 'Lluvia helada'], 67: ['lluvia', 'Lluvia helada'],
  71: ['nieve', 'Nieve leve'], 73: ['nieve', 'Nieve'], 75: ['nieve', 'Nieve intensa'],
  77: ['nieve', 'Nieve granulada'],
  80: ['lluvia', 'Chubascos leves'], 81: ['lluvia', 'Chubascos'], 82: ['lluvia', 'Chubascos intensos'],
  85: ['nieve', 'Chubascos de nieve'], 86: ['nieve', 'Chubascos de nieve'],
  95: ['tormenta', 'Tormenta'], 96: ['tormenta', 'Tormenta con granizo'], 99: ['tormenta', 'Tormenta con granizo']
};

function greetingForHour(h) {
  if (h < 12) return 'Buenos días, familia';
  if (h < 20) return 'Buenas tardes, familia';
  return 'Buenas noches, familia';
}

function weatherInfo(code) {
  return WEATHER[code] || ['nube', 'Sin datos'];
}

function menuForDate(panel, date) {
  const todayKey = DAY_KEYS[date.getDay()];
  const tomorrow = new Date(date.getTime() + 24 * 60 * 60 * 1000);
  const tomorrowKey = DAY_KEYS[tomorrow.getDay()];
  const almuerzos = (panel && panel.almuerzos) || {};
  return {
    today: almuerzos[todayKey] || 'Sin menú definido',
    tomorrow: almuerzos[tomorrowKey] || 'Sin menú definido'
  };
}

let panelData = null;
let snapshot = null; // estado en vivo desde la app Familia

function tickClock() {
  const now = new Date();
  const hh = now.getHours();
  const mm = String(now.getMinutes()).padStart(2, '0');
  const clock = document.getElementById('clock');
  if (clock) clock.textContent = hh + ':' + mm;
  const greet = document.getElementById('chip-greeting');
  if (greet) greet.textContent = 'Familia Bugueño';
  const fecha = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  const d = document.getElementById('date');
  if (d) d.textContent = fecha;
  const chip = document.getElementById('chip-date');
  if (chip) chip.textContent = fecha;
  if (panelData) renderMenu();
}

function renderMenu() {
  const m = menuForDate(panelData, new Date());
  const t = document.getElementById('menu-today');
  const isoHoy = new Date().toLocaleDateString('en-CA');
  const isoManana = new Date(Date.now() + 86400000).toLocaleDateString('en-CA');
  const sem = snapshot && snapshot.menuSemana;
  if (t) t.textContent = (sem && sem[isoHoy]) || (snapshot && snapshot.menuHoy) || m.today;
  const tm = document.getElementById('menu-tomorrow');
  if (tm) tm.textContent = 'Mañana: ' + ((sem && sem[isoManana]) || (snapshot && snapshot.menuManana) || m.tomorrow);
}

function anilloSVG(pct, color) {
  const r = 52, c = 2 * Math.PI * r;
  const lleno = c * Math.min(pct, 100) / 100;
  return '<svg viewBox="0 0 120 120">' +
    '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="10"/>' +
    '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + lleno + ' ' + c + '"/>' +
  '</svg>';
}


const MASCOTAS = {
  isidora: [['🥚','Huevito de unicornio'],['🦄','Unicornio bebé'],['🦄','Unicornio joven'],['🦄','Unicornio'],['🦄✨','Unicornio con alas']],
  gabriel: [['🥚','Huevito de dinosaurio'],['🦕','Dinosaurio bebé'],['🦖','Dinosaurio joven'],['🦖','Dinosaurio'],['🦖✨','Dinosaurio legendario']]
};
function listaTareasHTML(prog) {
  if (!prog.tareas || !prog.tareas.length) return '';
  return '<div class="lista-tareas">' + prog.tareas.slice(0, 9).map(t =>
    '<div class="tarea' + (t.hecha ? ' hecha' : '') + '">' + (t.hecha ? '✓ ' : '○ ') + t.titulo + '</div>'
  ).join('') + '</div>';
}

function huevoSVG(clave, estrellas) {
  const esDino = clave === 'gabriel';
  const base = esDino ? '#bfe6b8' : '#fbe3f1';
  const mancha = esDino ? '#7fc97f' : '#f4a9d8';
  const grieta = estrellas >= 7
    ? '<path d="M30 46l7 6 6-8 7 8 6-7 7 6" stroke="#8a6d4f" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M43 52l-3 8M57 52l3 8" stroke="#8a6d4f" stroke-width="2.2" stroke-linecap="round"/>'
    : estrellas >= 4
    ? '<path d="M34 48l6 5 6-7 6 7 6-5" stroke="#8a6d4f" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    : '';
  const detalle = esDino
    ? '<circle cx="38" cy="38" r="6" fill="' + mancha + '"/><circle cx="62" cy="30" r="4.5" fill="' + mancha + '"/><circle cx="64" cy="66" r="7" fill="' + mancha + '"/><circle cx="40" cy="74" r="4" fill="' + mancha + '"/>'
    : '<path d="M50 4l5 16H45z" fill="#f2c14e"/>' +
      '<path d="M36 34l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#f2c14e"/>' +
      '<circle cx="63" cy="62" r="4" fill="' + mancha + '"/><circle cx="42" cy="76" r="3" fill="#a9c8f4"/>';
  return '<svg class="huevo" viewBox="0 0 100 100"><ellipse cx="50" cy="56" rx="30" ry="38" fill="' + base + '"/>' + detalle + grieta + '</svg>';
}
function mascotaHTML(prog, clave) {
  const etapa = prog.etapa || 0;
  const m = (MASCOTAS[clave] || MASCOTAS.isidora)[etapa];
  if (etapa === 0) return '<span class="mascota-wrap">' + huevoSVG(clave, prog.estrellasTotal || 0) + '<span>' + m[1] + '</span></span>';
  return '<span class="mascota-wrap"><span class="mascota-emoji">' + m[0] + '</span><span>' + m[1] + '</span></span>';
}


function huevoGrandeHTML(prog, clave) {
  const etapa = prog.etapa || 0;
  const m = (MASCOTAS[clave] || MASCOTAS.isidora)[etapa];
  const faltan = [10, 35, 80, 150][etapa];
  const sub = faltan ? 'Faltan ★ ' + Math.max(0, faltan - (prog.estrellasTotal || 0)) + ' para crecer' : '¡Legendaria!';
  const figura = etapa === 0 ? huevoSVG(clave, prog.estrellasTotal || 0) : '<div class="mascota-grande">' + m[0] + '</div>';
  return '<div class="huevo-col">' + figura + '<div class="huevo-nombre">' + m[1] + '</div><div class="huevo-sub">' + sub + '</div></div>';
}

function metaDiariaHTML(prog) {
  if (!prog.metaDiaria) return '';
  const hoy = prog.estrellasHoy || 0, meta = prog.metaDiaria.estrellas;
  if (hoy >= meta) return '<div class="meta-diaria cumplida">★ Meta de hoy cumplida' + (prog.metaDiaria.premio ? ': ' + prog.metaDiaria.premio : '') + '</div>';
  return '<div class="meta-diaria">Hoy ★ ' + hoy + ' de ' + meta + (prog.metaDiaria.premio ? ' para ' + prog.metaDiaria.premio : '') + '</div>';
}
function metaHTML(prog, clave) {
  const m = (MASCOTAS[clave] || MASCOTAS.isidora)[prog.etapa || 0];
  const etapa = '';
  let h = '<div class="meta"><div class="meta-top"><span>Mascota: ' + etapa + '</span>';
  if (prog.recompensa) {
    const pct = Math.min(100, Math.round(prog.estrellasTotal / prog.recompensa.meta * 100));
    h += '<span>Meta: ' + prog.recompensa.titulo + '</span></div>' +
      '<div class="meta-barra"><div style="width:' + pct + '%"></div></div>' +
      '<div class="meta-sub">' + (prog.estrellasTotal >= prog.recompensa.meta ? '★ ¡Meta cumplida! Ya pueden canjearla' : prog.estrellasTotal + ' de ' + prog.recompensa.meta + ' estrellas') + '</div></div>';
  } else {
    h += '</div></div>';
  }
  return h;
}

function renderNinos() {
  const cont = document.getElementById('ninos');
  if (!cont) return;
  const familia = ((panelData && panelData.familia) || [])
    .filter(p => ['isidora', 'gabriel'].includes(p.nombre.toLowerCase()));
  cont.innerHTML = familia.map(p => {
    const clave = p.nombre.toLowerCase();
    const prog = snapshot && snapshot.ninos && snapshot.ninos[clave];
    const color = clave === 'isidora' ? '#f0b95a' : '#5fd3ae';
    const foto = panelData && panelData.fotos && panelData.fotos[clave];
    return '<div class="glass nino">' +
      (foto ? '<img class="foto" src="' + foto + '" alt="' + p.nombre + '">'
            : '<div class="avatar" style="background:' + p.color + '">' + p.nombre.charAt(0) + '</div>') +
      '<div class="nombre">' + p.nombre + '</div>' +
      '<div class="detalle">' + (p.detalle || '') + '</div>' +
      (prog
        ? '<div class="estrellas-grandes">★ ' + prog.estrellasTotal + ' estrellas</div>' +
          '<div class="detalle">' + prog.hechas + ' de ' + prog.total + ' tareas hoy</div>' +
          metaDiariaHTML(prog) +
          '<div class="tareas-huevo">' + listaTareasHTML(prog) + huevoGrandeHTML(prog, clave) + '</div>' + metaHTML(prog, clave)
        : '<div class="sin-datos">Abre la app Familia en el celu para empezar a ganar estrellas</div>') +
    '</div>';
  }).join('');
}

function renderEventos() {
  const cont = document.getElementById('eventos');
  if (!cont) return;
  const deCalendario = (panelData && panelData.eventos) || [];
  const manuales = (snapshot && snapshot.eventos) || [];
  const vistos = new Set();
  const eventos = deCalendario.concat(manuales)
    .filter(e => {
      const k = e.fecha + '|' + e.titulo;
      if (vistos.has(k)) return false;
      vistos.add(k);
      return new Date(e.fecha + 'T23:59:59') >= new Date();
    })
    .sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')))
    .slice(0, 4);
  if (!eventos.length) {
    cont.innerHTML = '<div class="sin-eventos">Sin eventos próximos</div>';
    return;
  }
  cont.innerHTML = eventos.map(e => {
    const f = new Date(e.fecha + 'T12:00:00');
    return '<div class="evento">' +
      '<div class="cuando"><div class="d">' + f.getDate() + '</div>' +
      '<div class="m">' + DAY_SHORT[f.getDay()] + ' ' + MONTH_SHORT[f.getMonth()] + '</div></div>' +
      '<div><div class="que">' + e.titulo + '</div>' +
      (e.hora ? '<div class="hora">' + e.hora + '</div>' : '') + '</div>' +
    '</div>';
  }).join('');
}

async function loadPanel() {
  try {
    const res = await fetch('panel.json?t=' + Date.now());
    if (!res.ok) throw new Error('panel ' + res.status);
    panelData = await res.json();
    renderMenu();
    renderNinos();
    renderEventos();
    const n = document.getElementById('note-text');
    if (n) n.textContent = panelData.nota || 'Sin nota para hoy';
  } catch (e) {
    const t = document.getElementById('menu-today');
    if (t && !panelData) t.textContent = 'Sin conexión al menú';
  }
}

function renderForecast(daily) {
  const cont = document.getElementById('forecast');
  if (!cont || !daily) return;
  cont.innerHTML = daily.time.slice(1, 4).map((fecha, i) => {
    const f = new Date(fecha + 'T12:00:00');
    const info = weatherInfo(daily.weather_code[i + 1]);
    return '<div class="mini-dia">' +
      '<div class="d">' + DAY_SHORT[f.getDay()] + '</div>' +
      ICONS[info[0]] +
      '<div class="t">' + Math.round(daily.temperature_2m_max[i + 1]) + '° <span>' + Math.round(daily.temperature_2m_min[i + 1]) + '°</span></div>' +
    '</div>';
  }).join('');
}


// Fondo dinamico segun el clima y la hora
function escenaDe(code, isDay, sunrise, sunset) {
  const ahora = Date.now();
  const amanecer = sunrise ? new Date(sunrise).getTime() : 0;
  const atardecer = sunset ? new Date(sunset).getTime() : 0;
  if (amanecer && Math.abs(ahora - amanecer) < 45 * 60 * 1000) return 'amanecer';
  if (atardecer && Math.abs(ahora - atardecer) < 45 * 60 * 1000) return 'atardecer';
  if ([95, 96, 99].includes(code)) return 'tormenta';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'nieve';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'lluvia';
  if ([45, 48].includes(code)) return 'niebla';
  if ([2, 3].includes(code)) return isDay ? 'nublado' : 'nublado-noche';
  return isDay ? 'despejado' : 'noche';
}

let particulas = null;
let ultimoClima = null;
function dibujarParticulas(tipo) {
  const cv = document.getElementById('particulas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  if (particulas) cancelAnimationFrame(particulas);
  if (!tipo) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
  const n = tipo === 'estrellas' ? 130 : tipo === 'nieve' ? 110 : 130;
  const ps = Array.from({ length: n }, () => ({
    x: Math.random() * cv.width, y: Math.random() * cv.height,
    r: tipo === 'lluvia' ? 0 : 0.8 + Math.random() * 2.2,
    v: tipo === 'estrellas' ? 0 : tipo === 'nieve' ? 0.4 + Math.random() * 0.9 : 9 + Math.random() * 7,
    d: (Math.random() - 0.5) * 0.6, f: Math.random() * Math.PI * 2
  }));
  const paso = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeStyle = 'rgba(200,220,245,0.5)';
    ctx.lineWidth = 1.4;
    for (const p of ps) {
      if (tipo === 'lluvia') {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 16); ctx.stroke();
      } else {
        ctx.globalAlpha = tipo === 'estrellas' ? 0.45 + 0.55 * Math.abs(Math.sin(p.f)) : 0.9;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      p.y += p.v; p.x += p.d; p.f += 0.02;
      if (p.y > cv.height + 20) { p.y = -20; p.x = Math.random() * cv.width; }
      if (p.x > cv.width + 20) p.x = -20;
      if (p.x < -20) p.x = cv.width + 20;
    }
    ctx.globalAlpha = 1;
    particulas = requestAnimationFrame(paso);
  };
  paso();
}

function aplicarEscena(code, isDay, sunrise, sunset) {
  ultimoClima = { code, sunrise, sunset };
  const ahora = new Date();
  const hora = ahora.getHours() + ahora.getMinutes() / 60;
  if (sunrise && sunset) {
    const sr = new Date(sunrise), ss = new Date(sunset);
    isDay = ahora >= sr && ahora <= ss ? 1 : 0;
  } else {
    isDay = hora >= 7 && hora < 19 ? 1 : 0;
  }
  const escena = escenaDe(code, isDay, sunrise, sunset);
  document.body.dataset.escena = escena;
  const tipo = { noche: 'estrellas', nieve: 'nieve', lluvia: 'lluvia', tormenta: 'lluvia' }[escena] || null;
  dibujarParticulas(tipo);
}

function pintarClima(temp, code) {
  const info = weatherInfo(code);
  const icon = document.getElementById('weather-icon');
  if (icon) icon.innerHTML = ICONS[info[0]];
  const t = document.getElementById('weather-temp');
  if (t) t.textContent = Math.round(temp) + '°C';
  const desc = document.getElementById('weather-desc');
  if (desc) desc.textContent = info[1];
}

async function loadWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
      '&current=temperature_2m,weather_code,is_day' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset' +
      '&temperature_unit=celsius&timezone=America%2FDenver&forecast_days=5';
    const res = await fetch(url);
    if (!res.ok) throw new Error('weather ' + res.status);
    const data = await res.json();
    if (data.error) throw new Error(data.reason || 'weather error');
    pintarClima(data.current.temperature_2m, data.current.weather_code);
    renderForecast(data.daily);
    aplicarEscena(data.current.weather_code, data.current.is_day, data.daily.sunrise && data.daily.sunrise[0], data.daily.sunset && data.daily.sunset[0]);
    try { localStorage.setItem('clima-cache', JSON.stringify({ temp: data.current.temperature_2m, code: data.current.weather_code })); } catch (e) {}
  } catch (e) {
    // Respaldo: met.no (Open-Meteo a veces agota su limite diario)
    try {
      const r2 = await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + LAT + '&lon=' + LON);
      if (!r2.ok) throw new Error('metno ' + r2.status);
      const d2 = await r2.json();
      const ahora = d2.properties.timeseries[0].data;
      const temp = ahora.instant.details.air_temperature;
      const sym = (ahora.next_1_hours && ahora.next_1_hours.summary.symbol_code) || '';
      const code = sym.indexOf('snow') >= 0 ? 71 : sym.indexOf('rain') >= 0 ? 61 :
        sym.indexOf('thunder') >= 0 ? 95 : sym.indexOf('fog') >= 0 ? 45 :
        sym.indexOf('cloudy') >= 0 ? 3 : sym.indexOf('partly') >= 0 ? 2 : 0;
      pintarClima(temp, code);
      aplicarEscena(code, 0, null, null);
      try { localStorage.setItem('clima-cache', JSON.stringify({ temp, code })); } catch (e2) {}
    } catch (e3) {
      let cache = null;
      try { cache = JSON.parse(localStorage.getItem('clima-cache') || 'null'); } catch (e4) {}
      if (cache) { pintarClima(cache.temp, cache.code); aplicarEscena(cache.code, 0, null, null); }
      else {
        const desc = document.getElementById('weather-desc');
        if (desc) desc.textContent = 'Clima no disponible';
      }
    }
  }
}

// Estado en vivo desde la app Familia (snapshot público de solo lectura)
function fsVal(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fsVal);
  if ('mapValue' in v) {
    const out = {};
    const fields = v.mapValue.fields || {};
    Object.keys(fields).forEach(k => { out[k] = fsVal(fields[k]); });
    return out;
  }
  return null;
}

async function loadSnapshot() {
  try {
    const url = 'https://firestore.googleapis.com/v1/projects/finanzas-bugueno/databases/(default)/documents/panel_publico/estado';
    const res = await fetch(url);
    if (!res.ok) return;
    const doc = await res.json();
    if (!doc.fields) return;
    snapshot = fsVal({ mapValue: { fields: doc.fields } });
    renderMenu();
    renderNinos();
    renderEventos();
    if (snapshot.nota) {
      const n = document.getElementById('note-text');
      if (n) n.textContent = snapshot.nota;
    }
  } catch (e) { /* se mantiene el último estado */ }
}

async function checkVersion() {
  try {
    const res = await fetch('version.json?t=' + Date.now());
    if (!res.ok) return;
    const data = await res.json();
    if (data.v && data.v !== APP_VERSION) location.reload();
  } catch (e) { /* sin conexión, se reintenta luego */ }
}

async function requestWakeLock() {
  try {
    if (navigator.wakeLock && navigator.wakeLock.request) {
      await navigator.wakeLock.request('screen');
    }
  } catch (e) { /* no soportado en este navegador */ }
}

function init() {
  tickClock();
  setInterval(tickClock, 1000);
  loadPanel();
  loadWeather();
  loadSnapshot();
  setInterval(loadSnapshot, 60 * 1000);
  setInterval(loadPanel, 15 * 60 * 1000);
  setInterval(loadWeather, 30 * 60 * 1000);
  setInterval(() => { if (ultimoClima) aplicarEscena(ultimoClima.code, 0, ultimoClima.sunrise, ultimoClima.sunset); }, 60 * 1000);
  setInterval(checkVersion, 5 * 60 * 1000);
  requestWakeLock();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') requestWakeLock();
  });
}

if (typeof document !== 'undefined' && document.addEventListener) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { APP_VERSION, DAY_KEYS, greetingForHour, weatherInfo, menuForDate };
}
