'use strict';

const APP_VERSION = '1.0';
const LAT = 40.5622, LON = -111.9297; // South Jordan, Utah
const DAY_KEYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

const WEATHER_TEXT = {
  0: ['☀', 'Despejado'],
  1: ['🌤', 'Mayormente despejado'],
  2: ['⛅', 'Parcialmente nublado'],
  3: ['☁', 'Nublado'],
  45: ['🌫', 'Niebla'],
  48: ['🌫', 'Niebla'],
  51: ['🌦', 'Llovizna leve'],
  53: ['🌦', 'Llovizna'],
  55: ['🌦', 'Llovizna intensa'],
  56: ['🌦', 'Llovizna helada'],
  57: ['🌦', 'Llovizna helada'],
  61: ['🌧', 'Lluvia leve'],
  63: ['🌧', 'Lluvia'],
  65: ['🌧', 'Lluvia intensa'],
  66: ['🌧', 'Lluvia helada'],
  67: ['🌧', 'Lluvia helada'],
  71: ['🌨', 'Nieve leve'],
  73: ['🌨', 'Nieve'],
  75: ['🌨', 'Nieve intensa'],
  77: ['🌨', 'Nieve granulada'],
  80: ['🌦', 'Chubascos leves'],
  81: ['🌦', 'Chubascos'],
  82: ['🌦', 'Chubascos intensos'],
  85: ['🌨', 'Chubascos de nieve'],
  86: ['🌨', 'Chubascos de nieve'],
  95: ['⛈', 'Tormenta'],
  96: ['⛈', 'Tormenta con granizo'],
  99: ['⛈', 'Tormenta con granizo']
};

function greetingForHour(h) {
  if (h < 12) return 'Buenos días, familia';
  if (h < 20) return 'Buenas tardes, familia';
  return 'Buenas noches, familia';
}

function phaseForHour(h) {
  if (h >= 5 && h < 11) return 'morning';
  if (h >= 11 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'sunset';
  return 'night';
}

function weatherText(code) {
  return WEATHER_TEXT[code] || ['·', 'Sin datos'];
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
let photoIdx = 0;
let photoTimer = null;

function tickClock() {
  const now = new Date();
  const hh = now.getHours();
  const mm = String(now.getMinutes()).padStart(2, '0');
  const el = document.getElementById('clock');
  if (el) el.textContent = hh + ':' + mm;
  const g = document.getElementById('greeting');
  if (g) g.textContent = greetingForHour(hh);
  const d = document.getElementById('date');
  if (d) d.textContent = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  document.body.className = phaseForHour(hh);
  if (panelData) renderMenu();
}

function renderMenu() {
  const m = menuForDate(panelData, new Date());
  const t = document.getElementById('menu-today');
  if (t) t.textContent = m.today;
  const tm = document.getElementById('menu-tomorrow');
  if (tm) tm.textContent = 'Mañana: ' + m.tomorrow;
}

function renderNote() {
  const n = document.getElementById('note-text');
  if (n) n.textContent = (panelData && panelData.nota) || 'Sin nota para hoy';
}

function startPhotos() {
  const fotos = (panelData && panelData.fotos) || [];
  const layer = document.getElementById('photo');
  if (!layer || !fotos.length) return;
  const card = document.getElementById('photo-card');
  if (card) card.style.display = 'none';
  const show = () => {
    layer.style.backgroundImage = 'url("' + fotos[photoIdx % fotos.length] + '")';
    layer.classList.add('visible');
    photoIdx++;
  };
  show();
  if (photoTimer) clearInterval(photoTimer);
  if (fotos.length > 1) photoTimer = setInterval(show, 30000);
}

async function loadPanel() {
  try {
    const res = await fetch('panel.json?t=' + Date.now());
    if (!res.ok) throw new Error('panel ' + res.status);
    panelData = await res.json();
    renderMenu();
    renderNote();
    startPhotos();
  } catch (e) {
    const t = document.getElementById('menu-today');
    if (t && !panelData) t.textContent = 'Sin conexión al menú';
  }
}

async function loadWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
      '&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min' +
      '&temperature_unit=fahrenheit&timezone=America%2FDenver';
    const res = await fetch(url);
    if (!res.ok) throw new Error('weather ' + res.status);
    const data = await res.json();
    const code = data.current.weather_code;
    const pair = weatherText(code);
    const icon = document.getElementById('weather-icon');
    if (icon) icon.textContent = pair[0];
    const temp = document.getElementById('weather-temp');
    if (temp) temp.textContent = Math.round(data.current.temperature_2m) + '°F';
    const desc = document.getElementById('weather-desc');
    if (desc) desc.textContent = pair[1];
    const range = document.getElementById('weather-range');
    if (range && data.daily) {
      range.textContent = 'Hoy: máx ' + Math.round(data.daily.temperature_2m_max[0]) +
        '° · mín ' + Math.round(data.daily.temperature_2m_min[0]) + '°';
    }
  } catch (e) {
    const desc = document.getElementById('weather-desc');
    if (desc) desc.textContent = 'Clima no disponible';
  }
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
  setInterval(loadPanel, 15 * 60 * 1000);
  setInterval(loadWeather, 30 * 60 * 1000);
  setInterval(checkVersion, 30 * 60 * 1000);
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
  module.exports = { APP_VERSION, DAY_KEYS, greetingForHour, phaseForHour, weatherText, menuForDate };
}
