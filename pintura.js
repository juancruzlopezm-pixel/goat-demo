/* Al tocar un botón, salpica pintura con los colores del mural. Es un adorno: no tapa ni demora nada. */
(function () {
  'use strict';
  var G = window.G, COL = ['#F238AB', '#10CDDD', '#F7A02B', '#6A35B5', '#FFC52E'], n = 0;
  var MANCHA = 'M50 14c9-13 19-6 17 5 12-9 23 1 13 12 16 0 18 14 4 18 11 9 3 21-9 15 3 15-12 20-18 7-6 15-22 11-18-4-12 9-24-2-14-13C9 54 7 39 21 36 9 27 19 14 32 22c-2-13 12-18 18-8z';
  G.pintura = function () {
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.btn,.cab-nav a,.ficha,.dias button,.horas button,.tab-turnos button,.deporte,.afiche,.grupo,.tema,.flota-wa'); if (!b || b.disabled || G.quieto() || !b.closest('#mundo,#hoja,.flota-wa') || !b.animate) return;
      var casa = b.closest('dialog') || document.body, r = casa === document.body ? { left: 0, top: 0 } : casa.getBoundingClientRect(), k = COL[n++ % COL.length], t = 74 + (n * 37) % 40, giro = (n * 71) % 360;
      var s = G.svg('svg', { viewBox: '0 0 100 100', class: 'mancha', 'aria-hidden': 'true' }, [G.svg('path', { d: MANCHA, fill: k })].concat([[8, 30, 5], [92, 24, 4], [88, 78, 6], [16, 86, 4], [54, 3, 3]].map(function (g) { return G.svg('circle', { cx: g[0], cy: g[1], r: g[2], fill: k }); })));
      s.style.cssText = 'left:' + (e.clientX - r.left - t / 2) + 'px;top:' + (e.clientY - r.top - t / 2) + 'px;width:' + t + 'px;height:' + t + 'px'; casa.append(s);
      var a = s.animate([{ transform: 'rotate(' + giro + 'deg) scale(.25)', opacity: 0.95 }, { transform: 'rotate(' + giro + 'deg) scale(1.08)', opacity: 0.9, offset: 0.28 }, { transform: 'rotate(' + giro + 'deg) scale(1)', opacity: 0.8, offset: 0.5 }, { transform: 'rotate(' + giro + 'deg) scale(1)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }); a.onfinish = a.oncancel = function () { s.remove(); };
    }, { passive: true });
  };
})();
