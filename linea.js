/* Una sola línea de cancha recorre la página. La pelota va en la punta y la dibuja a medida que bajás. */
(function () {
  'use strict';
  var G = window.G, PI = Math.PI;
  function curva(o, a, b, c, d, n) { for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } }
  function vuelta(o, w, h, L, y) { // desde la derecha vuelve por abajo a la orilla
    var a = o[o.length - 1], r = Math.min(54, (h - y) * 0.45), x = Math.min(w - 16, a[0] + 26);
    curva(o, a, [x + r * 0.7, a[1]], [x + r * 0.7, y + r], [x - 8, y + r], 14); o.push([L + r, y + r]); curva(o, [L + r, y + r], [L + r * 0.3, y + r], [L, y + r * 1.1], [L, y + r * 1.7], 10); o.push([L, h]);
  }
  var FORMAS = {
    recta: function (w, h, L) { return { p: [[L, 0], [L, h]] }; },
    ola: function (w, h, L) {
      var o = [[L, 0], [L, h * 0.12]], R = w - Math.max(26, w * 0.05), y1 = h * 0.36, y2 = h * 0.7, A = Math.min(26, h * 0.075), n = Math.max(3, Math.round(w / 170)), i;
      curva(o, [L, h * 0.12], [L, y1 * 0.8], [L, y1], [L + 34, y1], 12); var x0 = L + 34;
      for (i = 1; i <= 90; i++) { var x = x0 + (R - 40 - x0) * i / 90; o.push([x, y1 - Math.abs(Math.sin((x - x0) / (R - 40 - x0) * PI * n)) * A * 1.9]); }
      curva(o, [R - 40, y1], [R + 6, y1], [R + 6, y2], [R - 40, y2], 22);
      for (i = 1; i <= 90; i++) { x = R - 40 - (R - 40 - x0) * i / 90; o.push([x, y2 + Math.abs(Math.sin((R - 40 - x) / (R - 40 - x0) * PI * n)) * A * 1.9]); }
      curva(o, [x0, y2], [L, y2], [L, y2 + 20], [L, y2 + 60], 10); o.push([L, h]); return { p: o };
    },
    torta: function (w, h, L) {
      var cw = Math.min(w - L - 70, 440), x = Math.max(L + 34, (w - cw) / 2), b = h * 0.8, t1 = h * 0.53, t2 = h * 0.31, m = cw * 0.15, o = [[L, 0], [L, b - 26]], i;
      curva(o, [L, b - 26], [L, b - 8], [L + 8, b], [L + 26, b], 8); o.push([x, b], [x, t1], [x + m, t1], [x + m, t2]); var ws = cw - 2 * m, n = 4;
      for (i = 0; i < n; i++) { var cx = x + m + ws * (i + 0.5) / n, y = t2 - h * 0.1; o.push([cx, t2], [cx, y]); curva(o, [cx, y], [cx + 17, y - 10], [cx + 9, y - 30], [cx, y - 40], 8); curva(o, [cx, y - 40], [cx - 9, y - 30], [cx - 17, y - 10], [cx, y], 8); o.push([cx, t2]); }
      o.push([x + cw - m, t2], [x + cw - m, t1], [x + cw, t1], [x + cw, b]); vuelta(o, w, h, L, b);
      function gota(y, a, z, k) { var d = 'M' + a + ' ' + y + 'H' + z, j, s = (z - a) / k; for (j = 0; j < k; j++) d += 'q' + -s / 2 + ' ' + s * 1.05 + ' ' + -s + ' 0'; return d + 'Z'; }
      return { p: o, f: [['M' + x + ' ' + t1 + 'h' + cw + 'V' + b + 'H' + x + 'Z', '#10CDDD'], [gota(t1, x, x + cw, 6), '#F238AB'], ['M' + (x + m) + ' ' + t2 + 'h' + ws + 'V' + t1 + 'h' + -ws + 'Z', '#FFC52E'], [gota(t2, x + m, x + m + ws, 5), '#B79BFF']] };
    },
    carpas: function (w, h, L) {
      var a = L + 24, W = w - a - 22, k = w > 900 ? 5 : 3, s = W / k, b = h * 0.76, o = [[L, 0], [L, b - 26]], f = [], cs = ['#6BD162', '#FF8F3F', '#10CDDD', '#F238AB', '#FFC52E'], i; curva(o, [L, b - 26], [L, b - 8], [L + 8, b], [L + 26, b], 8);
      for (i = 0; i < k; i++) { var x = a + s * i + s * 0.06, tw = s * 0.88, hh = Math.min(h * (i % 2 ? 0.5 : 0.4), tw * 0.86), c = x + tw / 2; o.push([x, b], [c + 9, b - hh - 12], [c, b - hh], [c - 9, b - hh - 12], [x + tw, b], [c + tw * 0.13, b], [c, b - hh * 0.62], [c - tw * 0.13, b], [x + tw, b]); f.push(['M' + x + ' ' + b + 'L' + c + ' ' + (b - hh) + 'L' + (x + tw) + ' ' + b + 'Z', cs[i]], ['M' + (c - tw * 0.13) + ' ' + b + 'L' + c + ' ' + (b - hh * 0.62) + 'L' + (c + tw * 0.13) + ' ' + b + 'Z', '#FFE27A']); }
      vuelta(o, w, h, L, b); return { p: o, f: f };
    },
    caida: function (w, h, L) { var o = [[L, 0], [L, h * 0.1]]; o.push([L, h - 118]); curva(o, [L, h - 118], [L, h - 30], [w / 2, h - 110], [w / 2, h], 40); return { p: o }; }
  };
  G.linea = function (raiz, tipo) {
    var T = [], actual = 0, meta = 0, total = 0, corre = false, q = G.Q0, bola = G.el('canvas', { class: 'rodando', 'aria-hidden': 'true' }), c = bola.getContext('2d'), D = 0, ultimo = null, quieta = G.quieto();
    raiz.append(bola);
    function medir() {
      var dpr = Math.min(2, devicePixelRatio || 1), base = raiz.getBoundingClientRect(); total = 0; quieta = G.quieto(); D = raiz.clientWidth > 900 ? 60 : 44; bola.width = bola.height = D * dpr; bola.style.width = bola.style.height = D + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      T = G.$$('[data-tramo]', raiz).map(function (n) {
        var r = n.getBoundingClientRect(), L = parseFloat(getComputedStyle(raiz).getPropertyValue('--orilla')) || 14, F = FORMAS[n.dataset.tramo](r.width, r.height, L), s = G.$(':scope > svg.linea', n);
        if (!s) { s = G.svg('svg', { class: 'linea', 'aria-hidden': 'true' }); n.prepend(s); } G.vaciar(s); s.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
        var fs = (F.f || []).map(function (f) { var e = G.svg('path', { d: f[0], fill: f[1], class: 'pinta' }); s.append(e); return e; });
        var p = G.svg('path', { d: F.p.map(function (v, i) { return (i ? 'L' : 'M') + v[0].toFixed(1) + ' ' + v[1].toFixed(1); }).join('') }); s.append(p);
        var ac = [0]; for (var i = 1; i < F.p.length; i++) ac.push(ac[i - 1] + Math.hypot(F.p[i][0] - F.p[i - 1][0], F.p[i][1] - F.p[i - 1][1]));
        var l = ac[ac.length - 1], t = { n: n, y: r.top - base.top, h: r.height, p: p, l: l, a: total, pts: F.p, ac: ac, fs: fs, on: -1 }; total += l; p.style.strokeDasharray = l + 4 + ' ' + (l + 4); return t;
      });
      T.forEach(function (t) { t.on = -1; }); objetivo(); if (quieta || actual > total) actual = meta; pintar();
    }
    function objetivo() {
      var y = -raiz.getBoundingClientRect().top + innerHeight * 0.62; meta = 0;
      if (quieta) { meta = total; return; }
      for (var i = 0; i < T.length; i++) { var k = (y - T[i].y) / T[i].h; if (k <= 0) break; meta = T[i].a + T[i].l * Math.min(1, k); if (k < 1) break; }
    }
    function punto(t, d) { var a = 0, b = t.ac.length - 1; while (b - a > 1) { var m = (a + b) >> 1; if (t.ac[m] <= d) a = m; else b = m; } var s = t.ac[b] - t.ac[a] || 1, k = (d - t.ac[a]) / s; return [t.pts[a][0] + (t.pts[b][0] - t.pts[a][0]) * k, t.pts[a][1] + (t.pts[b][1] - t.pts[a][1]) * k]; }
    function pintar() {
      var en = null;
      T.forEach(function (t) {
        var d = Math.max(0, Math.min(t.l, actual - t.a)), r = Math.round(d); if (r !== t.on) { t.p.style.strokeDashoffset = (t.l + 4 - d) + ''; t.on = r; t.p.style.visibility = d > 0.5 ? 'visible' : 'hidden'; t.fs.forEach(function (f, i) { f.classList.toggle('si', d / t.l > 0.34 + 0.4 * i / t.fs.length); }); }
        if (actual > t.a && actual <= t.a + t.l) en = [t, d];
      });
      var ver = en && actual > 2 && actual < total - 2 && !quieta; bola.style.opacity = ver ? 1 : 0; if (!ver) { ultimo = null; return; }
      var p = punto(en[0], en[1]), x = p[0], y = p[1] + en[0].y; if (ultimo) { var dx = x - ultimo[0], dy = y - ultimo[1]; q = G.girar(q, dy, dx, 0, Math.min(0.9, Math.hypot(dx, dy) / (D * 0.42))); } ultimo = [x, y];
      bola.style.transform = 'translate3d(' + (x - D / 2) + 'px,' + (y - D / 2) + 'px,0)'; c.clearRect(0, 0, D, D); G.pelota(c, D / 2, D / 2, D * 0.42, tipo(), q);
    }
    function paso() { var d = meta - actual; actual = Math.abs(d) < 0.6 ? meta : actual + d * 0.13; pintar(); if (actual !== meta) requestAnimationFrame(paso); else corre = false; }
    function alBajar() { objetivo(); if (!corre && meta !== actual) { corre = true; requestAnimationFrame(paso); } }
    addEventListener('scroll', alBajar, { passive: true });
    if (window.ResizeObserver) { var esp; new ResizeObserver(function () { clearTimeout(esp); esp = setTimeout(medir, 80); }).observe(raiz); } else addEventListener('resize', medir);
    medir(); return { medir: medir, repintar: function () { ultimo = null; pintar(); } };
  };
})();
