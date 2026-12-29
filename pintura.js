/* Pintar por dentro: lo que tocás se colorea desde el dedo, cada vez con otro color del mural.
   Es un solo círculo que crece adentro del botón (transform), sin sumar nada a la página: por eso no traba. */
(function () {
  'use strict';
  var G = window.G, COL = ['#F238AB', '#FFC52E', '#10CDDD', '#F7A02B', '#A6E45C'], n = 0;
  var QUE = '.btn,.ficha,.elegido,.dias button,.horas li button,.tab-turnos button,.deporte,.afiche,.grupo,.tema,.nota';
  G.pintura = function () {
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest(QUE); if (!b || b.disabled || !b.closest('#mundo,#hoja') || !panelCerrado()) return;
      var p = b.classList.contains('deporte') ? b.lastElementChild : b, r = p.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top)), k = COL[n++ % COL.length];
      if ((k === COL[0] && b.classList.contains('fucsia')) || (k === COL[2] && b.matches('.horas li button,.grupo'))) k = COL[n++ % COL.length];
      p.style.cssText += ';--k:' + k + ';--x:' + x + 'px;--y:' + y + 'px;--d:' + Math.ceil(2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4) + 'px';
      p.classList.add('pinta');
      function suelta() { p.classList.remove('pinta'); } b.addEventListener('pointercancel', suelta, { once: true }); setTimeout(suelta, 420);
    }, { passive: true });
  };
  function panelCerrado() { return document.getElementById('panel').hidden; }
})();
