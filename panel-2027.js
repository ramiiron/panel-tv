'use strict';
/* Previsualización 2027: animaciones y ascenso del año.
   Solo observa el DOM que ya renderiza app.js; no toca datos ni clima. */

(function () {
  var animados = new WeakMap();

  function contar(el, destino, sufijo) {
    if (animados.get(el) === destino) return;
    animados.set(el, destino);
    var inicio = null, dur = 1400;
    function paso(t) {
      if (!inicio) inicio = t;
      var p = Math.min(1, (t - inicio) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(destino * e) + sufijo;
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  function animarPanel() {
    // Estrellas de cada niño: el número corre al cargar
    document.querySelectorAll('.estrellas-grandes').forEach(function (el) {
      var m = el.textContent.match(/★\s*(\d+)/);
      if (!m || animados.get(el) === Number(m[1])) return;
      var destino = Number(m[1]);
      animados.set(el, destino);
      var inicio = null;
      function paso(t) {
        if (!inicio) inicio = t;
        var p = Math.min(1, (t - inicio) / 1400);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = '★ ' + Math.round(destino * e) + ' estrellas';
        if (p < 1) requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    });

    // Barras de meta: crecen desde cero (el ancho destino viene inline)
    document.querySelectorAll('.meta-barra div').forEach(function (el) {
      if (el.dataset.crecida) return;
      var destino = el.style.width;
      if (!destino) return;
      el.dataset.crecida = '1';
      el.style.width = '0%';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { el.style.width = destino; });
      });
    });

    // Meta cumplida: brillo en la tarjeta, etiqueta sin fracción
    document.querySelectorAll('.nino').forEach(function (card) {
      var cumplida = card.querySelector('.meta-diaria.cumplida') ||
        /Meta cumplida/.test(card.textContent);
      card.classList.toggle('meta-cumplida', !!cumplida);
    });
  }

  function animarTemp() {
    var el = document.getElementById('weather-temp');
    if (!el) return;
    var m = el.textContent.match(/(-?\d+)°C/);
    if (m) contar(el, Number(m[1]), '°C');
  }

  // 7. La cima: progreso del año como ascenso
  function ascensoDelAno() {
    var ahora = new Date();
    var ano = ahora.getFullYear();
    var inicio = new Date(ano, 0, 1);
    var fin = new Date(ano + 1, 0, 1);
    var fraccion = (ahora - inicio) / (fin - inicio);
    var dia = Math.floor((ahora - inicio) / 86400000) + 1;
    var diasAno = Math.round((fin - inicio) / 86400000);

    var titulo = document.getElementById('capsula-titulo');
    var detalle = document.getElementById('capsula-detalle');
    if (titulo) titulo.textContent = 'Subimos la montaña del ' + ano;
    if (detalle) detalle.textContent = 'Día ' + dia + ' de ' + diasAno;

    // Ruta en la cápsula: de la base (izquierda abajo) a la cima (derecha arriba)
    var ruta = document.getElementById('ruta-hecha');
    var marcador = document.getElementById('marcador-ano');
    if (ruta && marcador) {
      var largo = ruta.getTotalLength();
      ruta.style.strokeDasharray = largo;
      ruta.style.strokeDashoffset = largo;
      var punto = ruta.getPointAtLength(largo * fraccion);
      var vb = ruta.ownerSVGElement.viewBox.baseVal;
      requestAnimationFrame(function () {
        ruta.style.strokeDashoffset = largo * (1 - fraccion);
        marcador.style.left = (punto.x / vb.width * 100) + '%';
        marcador.style.top = (punto.y / vb.height * 100) + '%';
      });
      marcador.style.left = '2%';
      marcador.style.top = '88%';
    }

    // Banderita sobre la ladera de la montaña del fondo:
    // sube por la pendiente izquierda del pico central sin tapar tarjetas.
    var bandera = document.getElementById('bandera-ano');
    if (bandera) {
      var x = 6 + fraccion * 26;        // vw: de la base hacia el pico
      var y = 3 + fraccion * 17;        // vh desde abajo
      bandera.style.left = '6vw';
      bandera.style.bottom = '3vh';
      requestAnimationFrame(function () {
        bandera.style.left = x + 'vw';
        bandera.style.bottom = y + 'vh';
      });
    }
  }

  function init() {
    animarPanel();
    animarTemp();
    ascensoDelAno();
    var obs = new MutationObserver(function () { animarPanel(); animarTemp(); });
    obs.observe(document.getElementById('panel'), { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
