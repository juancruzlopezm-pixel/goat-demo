/* La cancha viva: perspectiva propia, líneas que se pintan, y una pelota con rebote.
   Todo es dibujo plano en canvas, en los colores del mural y del piso de GOAT. */
(function () {
  'use strict';
  var G = window.G, PI = Math.PI, NEGRO = '#101014', CREMA = '#FFFBF6', FUC = '#F238AB', TUR = '#10CDDD', SOL = '#FFC52E', NAR = '#FF8F3F', LILA = '#B79BFF', VIO = '#6A35B5';
  G.COL = {
    padel: { pared: SOL, piso: FUC, cancha: TUR, conf: [FUC, TUR, VIO, NAR] },
    futbol: { pared: TUR, piso: '#A6E45C', cancha: '#6BD162', conf: [FUC, SOL, VIO, CREMA] },
    basquet: { pared: NAR, piso: TUR, cancha: FUC, llave: TUR, conf: [FUC, TUR, VIO, SOL] },
    voley: { pared: LILA, piso: SOL, cancha: NAR, conf: [FUC, TUR, NAR, SOL] },
    pileta: { pared: FUC, piso: '#FFE3A1', cancha: TUR, conf: [SOL, TUR, VIO, CREMA] }
  };

  /* ---------- Pelotas ---------- */
  function qm(a, b) { return [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]]; }
  G.girar = function (q, x, y, z, ang) {
    var l = Math.hypot(x, y, z); if (!l || !ang) return q;
    var s = Math.sin(ang / 2) / l, r = qm([Math.cos(ang / 2), x * s, y * s, z * s], q), n = Math.hypot(r[0], r[1], r[2], r[3]);
    return [r[0] / n, r[1] / n, r[2] / n, r[3] / n];
  };
  function mat(q) { var w = q[0], x = q[1], y = q[2], z = q[3]; return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]; }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function u(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function curva(n, f) { var o = []; for (var i = 0; i <= n; i++) o.push(u(f(i / n * 2 * PI))); return o; }
  var T = {};
  T.padel = { base: '#D9F24B', costura: CREMA, grosor: 0.15, lineas: [curva(56, function (t) { return [0.75 * Math.cos(t) + 0.25 * Math.cos(3 * t), 0.75 * Math.sin(t) - 0.25 * Math.sin(3 * t), 0.866 * Math.sin(2 * t)]; })], caras: [] };
  T.basquet = { base: '#FF7A2B', costura: NEGRO, grosor: 0.075, caras: [], lineas: [curva(40, function (t) { return [Math.cos(t), Math.sin(t), 0]; }), curva(40, function (t) { return [0, Math.cos(t), Math.sin(t)]; }),
    curva(40, function (t) { return [0.62 + 0.13 * Math.cos(2 * t), 0.78 * Math.cos(t), 0.78 * Math.sin(t)]; }), curva(40, function (t) { return [-0.62 - 0.13 * Math.cos(2 * t), 0.78 * Math.cos(t), 0.78 * Math.sin(t)]; })] };
  T.voley = (function () {
    var L = [], E = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    E.forEach(function (e) { [-1, 1].forEach(function (s) { [-1, -0.33, 0.33, 1].forEach(function (o) { var p = []; for (var i = 0; i <= 12; i++) { var v = [0, 0, 0]; v[e[0]] = s; v[e[1]] = o; v[e[2]] = -1 + i / 6; p.push(u(v)); } L.push(p); }); }); });
    var caras = []; E.forEach(function (e, k) { [-1, 1].forEach(function (s) { var p = [], b = [[-0.33, -1], [-0.33, 1], [0.33, 1], [0.33, -1]]; for (var i = 0; i < 4; i++) for (var j = 0; j < 6; j++) { var a = b[i], c = b[(i + 1) % 4], v = [0, 0, 0]; v[e[0]] = s; v[e[1]] = a[0] + (c[0] - a[0]) * j / 6; v[e[2]] = a[1] + (c[1] - a[1]) * j / 6; p.push(u(v)); } caras.push({ c: k === 0 ? TUR : k === 1 ? FUC : SOL, p: p }); }); });
    return { base: CREMA, costura: NEGRO, grosor: 0.05, lineas: L, caras: caras };
  })();
  T.futbol = (function () {
    var f = (1 + Math.sqrt(5)) / 2, V = [], L = [], C = [];
    [-1, 1].forEach(function (a) { [-f, f].forEach(function (b) { V.push(u([0, a, b]), u([a, b, 0]), u([b, 0, a])); }); });
    function d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
    V.forEach(function (v, i) {
      var n = V.filter(function (w, j) { return j !== i && d(v, w) < 1.1; }), e1 = u([n[0][0] - v[0], n[0][1] - v[1], n[0][2] - v[2]]), e2 = [v[1] * e1[2] - v[2] * e1[1], v[2] * e1[0] - v[0] * e1[2], v[0] * e1[1] - v[1] * e1[0]];
      n.sort(function (a, b) { function g(w) { return Math.atan2(w[0] * e2[0] + w[1] * e2[1] + w[2] * e2[2], w[0] * e1[0] + w[1] * e1[1] + w[2] * e1[2]); } return g(a) - g(b); });
      C.push({ c: NEGRO, p: n.map(function (w) { return u([v[0] + (w[0] - v[0]) * 0.36, v[1] + (w[1] - v[1]) * 0.36, v[2] + (w[2] - v[2]) * 0.36]); }) });
      n.forEach(function (w) { if (V.indexOf(w) > i) { var p = []; for (var k = 0; k <= 4; k++) { var t = 0.36 + 0.28 * k / 4; p.push(u([v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t, v[2] + (w[2] - v[2]) * t])); } L.push(p); } });
    });
    return { base: CREMA, costura: NEGRO, grosor: 0.06, lineas: L, caras: C };
  })();
  T.pileta = (function () {
    var C = [], cs = [FUC, CREMA, SOL, CREMA, TUR, CREMA];
    cs.forEach(function (c, i) { var p = [], a = i * PI / 3, b = a + PI / 3, k; for (k = 0; k <= 10; k++) { var t = k / 10 * PI; p.push([Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]); } for (k = 10; k >= 0; k--) { t = k / 10 * PI; p.push([Math.sin(t) * Math.cos(b), Math.cos(t), Math.sin(t) * Math.sin(b)]); } C.push({ c: c, p: p }); });
    return { base: CREMA, costura: CREMA, grosor: 0.0, lineas: [], caras: C };
  })();
  G.Q0 = G.girar(G.girar([1, 0, 0, 0], 1, 0.3, 0, 0.6), 0, 1, 0.4, 0.5);
  G.QT = { pileta: G.girar(G.girar([1, 0, 0, 0], 0, 1, 0, 0.35), 1, 0, 0.25, 0.95) };
  G.pelota = function (c, x, y, r, tipo, q, sx, sy) {
    var b = T[tipo] || T.basquet, m = mat(q || G.QT[tipo] || G.Q0), i, k, v, p;
    c.save(); c.translate(x, y); c.scale(sx || 1, sy || 1);
    c.beginPath(); c.arc(0, 0, r, 0, 2 * PI); c.fillStyle = b.base; c.fill(); c.save(); c.clip();
    for (i = 0; i < b.caras.length; i++) {
      // Se recorta lo que queda del lado de atrás y se cierra siguiendo el borde de la pelota.
      var P = b.caras[i].p, R = P.map(function (w) { return ap(m, w); }), n = R.length; p = [];
      for (k = 0; k < n; k++) { var a0 = R[k], b0 = R[(k + 1) % n]; if (a0[2] >= 0) p.push(a0); if ((a0[2] >= 0) !== (b0[2] >= 0)) { var h = a0[2] / (a0[2] - b0[2]), lx = a0[0] + (b0[0] - a0[0]) * h, ly = a0[1] + (b0[1] - a0[1]) * h, ll = Math.hypot(lx, ly) || 1; p.push([lx / ll, ly / ll, -1]); } }
      if (p.length < 3) continue;
      c.beginPath(); for (k = 0; k < p.length; k++) { v = p[k]; c[k ? 'lineTo' : 'moveTo'](v[0] * r, -v[1] * r); var s = p[(k + 1) % p.length]; if (v[2] === -1 && s[2] === -1) { var t0 = Math.atan2(v[1], v[0]), dt = Math.atan2(s[1], s[0]) - t0, j; if (dt > PI) dt -= 2 * PI; if (dt < -PI) dt += 2 * PI; for (j = 1; j < 8; j++) c.lineTo(Math.cos(t0 + dt * j / 8) * r, -Math.sin(t0 + dt * j / 8) * r); } } c.closePath(); c.fillStyle = b.caras[i].c; c.fill();
    }
    if (b.grosor) {
      c.strokeStyle = b.costura; c.lineWidth = Math.max(1, r * b.grosor); c.lineCap = c.lineJoin = 'round'; c.beginPath();
      for (i = 0; i < b.lineas.length; i++) { var antes = false; for (k = 0; k < b.lineas[i].length; k++) { v = ap(m, b.lineas[i][k]); var ve = v[2] > -0.05; if (ve) c[antes ? 'lineTo' : 'moveTo'](v[0] * r, -v[1] * r); antes = ve; } }
      c.stroke();
    }
    c.fillStyle = 'rgba(16,16,20,.17)'; c.beginPath(); c.arc(0, 0, r * 1.02, 0, 2 * PI); c.arc(-r * 0.24, -r * 0.26, r * 1.02, 0, 2 * PI, true); c.fill('evenodd');
    c.restore(); c.beginPath(); c.arc(0, 0, r, 0, 2 * PI); c.strokeStyle = NEGRO; c.lineWidth = Math.max(1.4, r * 0.075); c.stroke(); c.restore();
  };

  /* ---------- Cámara: se pide el trapecio en pantalla y se despeja la perspectiva ---------- */
  G.camara = function (q) {
    var dn = q.s * q.L / (1 - q.s), df = dn + q.L, f = q.wn * dn / q.W, H = (q.yn - q.yf) / (f * (1 / dn - 1 / df)), yh = q.yn - f * H / dn;
    return {
      p: function (x, y, z) { var d = Math.max(0.02 * dn, dn + z), k = f / d; return [q.cx + x * k, yh + (H - y) * k, k]; },
      piso: function (sx, sy, y) { var d = f * (H - y) / Math.max(1, sy - yh); return [(sx - q.cx) * d / f, d - dn]; }
    };
  };
  function arco(x, z, r, a, b, n) { var o = []; for (var i = 0; i <= n; i++) { var t = a + (b - a) * i / n; o.push([x + Math.cos(t) * r, z + Math.sin(t) * r]); } return o; }
  function rec(x0, z0, x1, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]]; }
  /* Medidas reales de cada cancha, en metros: x a lo ancho, z hacia el fondo. */
  G.CANCHAS = {
    padel: { W: 10, L: 20, lineas: [rec(-5, 0, 5, 20), [[-5, 3.05], [5, 3.05]], [[-5, 16.95], [5, 16.95]], [[0, 3.05], [0, 16.95]]] },
    futbol: { W: 40, L: 60, lineas: [rec(-20, 0, 20, 60), [[-20, 30], [20, 30]], arco(0, 30, 6, 0, 2 * PI, 40), rec(-11, 0, 11, 11), rec(-11, 49, 11, 60), rec(-6, 0, 6, 4.5), rec(-6, 55.5, 6, 60), arco(0, 9, 5, 0.42, PI - 0.42, 14), arco(0, 51, 5, -0.42, -PI + 0.42, 14)] },
    basquet: { W: 15, L: 28, llaves: [rec(-2.45, 0, 2.45, 5.8), rec(-2.45, 22.2, 2.45, 28)], lineas: [rec(-7.5, 0, 7.5, 28), [[-7.5, 14], [7.5, 14]], arco(0, 14, 1.8, 0, 2 * PI, 30), rec(-2.45, 0, 2.45, 5.8), rec(-2.45, 22.2, 2.45, 28), arco(0, 5.8, 1.8, 0, PI, 18), arco(0, 22.2, 1.8, 0, -PI, 18),
      [[-6.6, 0]].concat(arco(0, 1.58, 6.75, PI - 0.21, 0.21, 34), [[6.6, 0]]), [[-6.6, 28]].concat(arco(0, 26.42, 6.75, -PI + 0.21, -0.21, 34), [[6.6, 28]])] },
    voley: { W: 9, L: 18, lineas: [rec(-4.5, 0, 4.5, 18), [[-4.5, 6], [4.5, 6]], [[-4.5, 12], [4.5, 12]], [[-4.5, 9], [4.5, 9]]] },
    pileta: { W: 9, L: 18, lineas: [rec(-4.5, 0, 4.5, 18)] }
  };
  function cinta(c, cam, pts, w, avance) {
    var n = pts.length, L = [0], i; for (i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var fin = L[n - 1] * avance; if (fin <= 0) return;
    for (i = 1; i < n && L[i - 1] < fin; i++) {
      var a = pts[i - 1], b = pts[i], t = Math.min(1, (fin - L[i - 1]) / (L[i] - L[i - 1])), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, ex = dx / l * w / 2.2, ez = dz / l * w / 2.2, bx = a[0] + dx * t, bz = a[1] + dz * t;
      var p = [cam.p(a[0] - ex + nx, 0, a[1] - ez + nz), cam.p(bx + ex + nx, 0, bz + ez + nz), cam.p(bx + ex - nx, 0, bz + ez - nz), cam.p(a[0] - ex - nx, 0, a[1] - ez - nz)];
      c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); c.lineTo(p[3][0], p[3][1]); c.closePath();
    }
  }
  function poli(c, cam, P, col) { c.beginPath(); P.forEach(function (v, i) { var q = cam.p(v[0], v[1], v[2]); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fillStyle = col; c.fill(); }
  function palo(c, cam, a, b, w, col) { var p = cam.p(a[0], a[1], a[2]), q = cam.p(b[0], b[1], b[2]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = Math.max(1, w * (p[2] + q[2]) / 2); c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
  function red(c, cam, x, z, y0, y1, paso, col) { var i; for (i = -x; i <= x + 0.01; i += paso) palo(c, cam, [i, y0, z], [i, y1, z], 0.05, col); for (i = y0; i <= y1; i += paso) palo(c, cam, [-x, i, z], [x, i, z], 0.05, col); }

  /* Lo que está parado en cada cancha. a: cuánto subió (0 a 1). */
  function objetos(dep, a, t, alto) {
    var K = G.CANCHAS[dep], L = K.L, o = [];
    if (dep === 'padel') {
      o.push({ z: L, f: function (c, cam) { var h = Math.min(4, alto) * a; [[[-5, L], [5, L]], [[-5, L - 5], [-5, L]], [[5, L - 5], [5, L]]].forEach(function (s) { var p = s[0], q = s[1]; poli(c, cam, [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], 'rgba(255,251,246,.42)'); [0.2, 0.4, 0.6, 0.8].forEach(function (k) { palo(c, cam, [p[0] + (q[0] - p[0]) * k, 0, p[1] + (q[1] - p[1]) * k], [p[0] + (q[0] - p[0]) * k, h, p[1] + (q[1] - p[1]) * k], 0.05, 'rgba(16,16,20,.35)'); }); palo(c, cam, [p[0], h, p[1]], [q[0], h, q[1]], 0.16, NEGRO); palo(c, cam, [p[0], 0, p[1]], [p[0], h, p[1]], 0.16, NEGRO); palo(c, cam, [q[0], 0, q[1]], [q[0], h, q[1]], 0.16, NEGRO); }); } });
      o.push({ z: 10, f: function (c, cam) { var h = 1.25 * a; red(c, cam, 5.1, 10, 0, h, 0.42, 'rgba(16,16,20,.55)'); palo(c, cam, [-5.1, h, 10], [5.1, h, 10], 0.24, CREMA); palo(c, cam, [-5.3, 0, 10], [-5.3, h * 1.12, 10], 0.24, NEGRO); palo(c, cam, [5.3, 0, 10], [5.3, h * 1.12, 10], 0.24, NEGRO); } });
    } else if (dep === 'voley') {
      o.push({ z: 9, f: function (c, cam) { var h = 3 * a, b = 1.5 * a; red(c, cam, 4.7, 9, b, h, 0.42, 'rgba(16,16,20,.5)'); palo(c, cam, [-4.7, h, 9], [4.7, h, 9], 0.24, CREMA); palo(c, cam, [-4.7, b, 9], [4.7, b, 9], 0.1, CREMA); palo(c, cam, [-4.9, 0, 9], [-4.9, h * 1.06, 9], 0.24, NEGRO); palo(c, cam, [4.9, 0, 9], [4.9, h * 1.06, 9], 0.24, NEGRO); } });
    } else if (dep === 'futbol') {
      o.push({ z: L, f: function (c, cam) { var h = Math.min(6.5, alto) * a, x = Math.min(6.5, alto) * 1.12, i; for (i = -x; i <= x; i += 1.25) { palo(c, cam, [i, h, L], [i, 0, L + 4], 0.12, 'rgba(255,251,246,.75)'); } for (i = 0; i <= 4; i++) { var k = i / 4; palo(c, cam, [-x, h * (1 - k), L + 4 * k], [x, h * (1 - k), L + 4 * k], 0.12, 'rgba(255,251,246,.75)'); } palo(c, cam, [-x, 0, L], [-x, h, L], 0.8, CREMA); palo(c, cam, [x, 0, L], [x, h, L], 0.8, CREMA); palo(c, cam, [-x, h, L], [x, h, L], 0.8, CREMA); } });
    } else if (dep === 'basquet') {
      o.push({ z: L - 0.4, f: function (c, cam) {
        var e = Math.min(1.25, alto / 6.5), y = 4.3 * a * e, h = 6.4 * a * e; palo(c, cam, [0, 0, L + 1.4], [0, y + 0.6, L + 1.4], 0.55, NEGRO); palo(c, cam, [0, y + 0.6, L + 1.4], [0, y + 0.6, L], 0.3, NEGRO);
        function X(v) { return v * e; } function A(v) { return y + v * a * e; }
        poli(c, cam, [[X(-1.9), A(-0.1), L], [X(1.9), A(-0.1), L], [X(1.9), h, L], [X(-1.9), h, L]], CREMA); [[-1.9, A(-0.1), 1.9, A(-0.1)], [1.9, A(-0.1), 1.9, h], [1.9, h, -1.9, h], [-1.9, h, -1.9, A(-0.1)], [-0.6, A(0.2), 0.6, A(0.2)], [0.6, A(0.2), 0.6, A(1.1)], [0.6, A(1.1), -0.6, A(1.1)], [-0.6, A(1.1), -0.6, A(0.2)]].forEach(function (q) { palo(c, cam, [X(q[0]), q[1], L], [X(q[2]), q[3], L], 0.16, NEGRO); });
        var p = cam.p(0, A(0.1), L - 0.9), r = 0.8 * e * p[2], i; for (i = -3; i <= 3; i++) palo(c, cam, [X(i * 0.26), A(0.1), L - 0.9], [X(i * 0.15), A(-1), L - 0.9], 0.06, CREMA); palo(c, cam, [X(-0.62), A(-0.45), L - 0.9], [X(0.62), A(-0.45), L - 0.9], 0.06, CREMA); c.beginPath(); c.ellipse(p[0], p[1], r, r * 0.3, 0, 0, 2 * PI); c.lineWidth = Math.max(1.5, 0.17 * p[2]); c.strokeStyle = '#E8431F'; c.stroke();
      } });
    } else {
      o.push({ z: 13.5, f: function (c, cam) { var x = -2 + Math.sin(t * 0.5) * 0.7, y = 0.18 + Math.sin(t * 1.6) * 0.06, p = cam.p(x, y, 13.5), r = 1.25 * p[2] * a, i; c.lineWidth = r * 0.52; for (i = 0; i < 8; i++) { c.beginPath(); c.ellipse(p[0], p[1], r * 0.8, r * 0.4, 0, i * PI / 4 + t * 0.15, (i + 1) * PI / 4 + t * 0.15 + 0.02); c.strokeStyle = i % 2 ? CREMA : FUC; c.lineCap = 'butt'; c.stroke(); } } });
    }
    return o;
  }
  function agua(c, cam, t, a) {
    var i, j; c.lineCap = 'round';
    for (i = 0; i < 9; i++) { c.beginPath(); for (j = 0; j <= 26; j++) { var x = -4.3 + 8.6 * j / 26, z = 1.2 + i * 1.95 + Math.sin(x * 1.5 + t * 1.3 + i * 1.7) * 0.34, p = cam.p(x, 0, Math.min(17.6, z)); c[j ? 'lineTo' : 'moveTo'](p[0], p[1]); } p = cam.p(0, 0, 1.2 + i * 1.95); c.lineWidth = Math.max(1.2, 0.13 * p[2]); c.strokeStyle = 'rgba(255,251,246,' + 0.62 * a + ')'; c.stroke(); }
    [-1.5, 1.5].forEach(function (x) { for (var z = 0.4; z < 17.8; z += 0.62) { var q = cam.p(x, 0.05, z); c.beginPath(); c.arc(q[0], q[1], Math.max(1, 0.17 * q[2] * a), 0, 2 * PI); c.fillStyle = Math.round(z / 0.62) % 4 < 2 ? FUC : CREMA; c.fill(); } });
  }

  /* ---------- Portada ---------- */
  G.cancha = function (cv, plano) {
    var c = cv.getContext('2d'), W = 0, H = 0, dpr = 1, M = null, conf = [], dep = 'padel', ant = null, st = { lin: 1, alza: 1, giro: 0, salto: 1 }, letras = [], viva = false, vista = true, t = 0, ult = 0, tl = null, foco = [0, 0], papel = [];
    var b = { x: 1, y: 1, z: 5, vx: 0, vy: 0, vz: 0, q: G.Q0, R: 1, quieta: true, sq: 0 }, tomada = null, mov = { x: 0, m: 0 };
    function semillas() {
      conf = []; var n = Math.round(W * M.yw / 2300), i, r = 7; function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
      for (i = 0; i < n * 3 && conf.length < n; i++) { var x = rnd() * W, y = rnd() * (M.yw - 6), l = 9 + rnd() * 15; if (M.evitar.some(function (e) { return x > e[0] - 16 && x < e[2] + 16 && y > e[1] - 14 && y < e[3] + 14; })) continue; conf.push([x, y, l, rnd() * PI, Math.floor(rnd() * 4), (rnd() - 0.5) * 2]); }
    }
    // El título se pinta en la pared, letra por letra, con borde redondo como el mural.
    function letrar() {
      letras = []; if (!M.titulo) return; var px = M.titulo.px, i = 0; c.font = px + 'px "Archivo Black"'; var f = c.measureText('H'), as = f.fontBoundingBoxAscent || px * 0.88, de = f.fontBoundingBoxDescent || px * 0.21;
      M.titulo.lineas.forEach(function (l) { var y = l.y + l.h / 2 + (as - de) / 2; Array.prototype.forEach.call(l.t, function (ch, k) { letras.push({ ch: ch, x: l.x + c.measureText(l.t.slice(0, k + 1)).width - c.measureText(ch).width - k * px * 0.03, y: y, i: i++ }); }); });
    }
    function mural() {
      if (!letras.length) return; var px = M.titulo.px, n = letras.length; c.font = px + 'px "Archivo Black"'; c.lineJoin = 'round'; c.textBaseline = 'alphabetic';
      function y(l) { var k = Math.max(0, Math.min(1, st.salto * 2.1 - l.i / n * 1.1)); return l.y - Math.sin(k * PI) * px * 0.24; }
      c.lineWidth = px * 0.2; c.strokeStyle = NEGRO; letras.forEach(function (l) { c.strokeText(l.ch, l.x, y(l)); }); c.fillStyle = CREMA; letras.forEach(function (l) { c.fillText(l.ch, l.x, y(l)); });
    }
    function cam(d) { var K = G.CANCHAS[d]; return G.camara({ W: K.W, L: K.L, wn: M.wn, s: M.s, yn: M.yn, yf: M.yf, cx: M.cx + mov.m * 10 }); }
    function medida() { var K = G.CANCHAS[dep], k = cam(dep).p(0, 0, K.L * 0.35)[2]; b.R = M.r / k; }
    function medir() {
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); M = plano(r); letrar(); semillas(); medida(); reposo(); despertar();
    }
    function reposo() { var K = G.CANCHAS[dep]; b.x = K.W * M.px; b.z = K.L * M.pz; b.y = b.R; b.vx = b.vy = b.vz = 0; b.quieta = true; }
    function mundo(d, giro) {
      var col = G.COL[d], K = G.CANCHAS[d], k = cam(d), i;
      c.fillStyle = col.pared; c.fillRect(0, 0, W, M.yw + 1); c.lineCap = 'round';
      for (i = 0; i < conf.length; i++) { var f = conf[i], a = f[3] + giro * f[5] * 2.4, dx = Math.cos(a) * f[2] / 2, dy = Math.sin(a) * f[2] / 2; c.beginPath(); c.moveTo(f[0] - dx, f[1] - dy); c.lineTo(f[0] + dx, f[1] + dy); c.lineWidth = 8; c.strokeStyle = col.conf[f[4]]; c.stroke(); }
      c.fillStyle = col.piso; c.fillRect(0, M.yw, W, H - M.yw); c.fillStyle = 'rgba(16,16,20,.16)'; c.fillRect(0, M.yw - 5, W, 5);
      poli(c, k, [[-K.W / 2, 0, 0], [K.W / 2, 0, 0], [K.W / 2, 0, K.L], [-K.W / 2, 0, K.L]], col.cancha);
      (K.llaves || []).forEach(function (l) { poli(c, k, l.slice(0, 4).map(function (p) { return [p[0], 0, p[1]]; }), col.llave); });
      return k;
    }
    function lineas(k, d) { var K = G.CANCHAS[d]; c.beginPath(); K.lineas.forEach(function (l, i) { cinta(c, k, l, K.W * 0.017, Math.max(0, Math.min(1, st.lin * 1.5 - i * 0.5 / K.lineas.length))); }); c.fillStyle = CREMA; c.fill(); }
    function dibujar() {
      if (!M) return; c.setTransform(dpr, 0, 0, dpr, 0, 0); var k, r = st.radio;
      if (ant && r !== undefined) { mundo(ant, 0); c.save(); c.beginPath(); c.arc(foco[0], foco[1], Math.max(0, r), 0, 2 * PI); c.clip(); k = mundo(dep, st.giro); lineas(k, dep); c.restore(); } else { k = mundo(dep, st.giro); lineas(k, dep); }
      if (dep === 'pileta') agua(c, k, t, st.lin);
      mural(); var o = objetos(dep, st.alza, t, M.alto / k.p(0, 0, G.CANCHAS[dep].L)[2]), p = k.p(b.x, b.y, b.z), s = k.p(b.x, 0, b.z), alto = Math.max(0, (b.y - b.R) / b.R), rr = b.R * p[2];
      o.filter(function (x) { return x.z >= b.z; }).forEach(function (x) { x.f(c, k); });
      if (M.chicos && G.hinchada) G.hinchada(c, M.chicos, t, dep, Math.min(1, alto / 2), st.salto < 1 ? 1 : 0);
      if (st.pel !== 0) {
        c.fillStyle = 'rgba(16,16,20,' + 0.3 / (1 + alto * 0.35) + ')'; c.beginPath(); c.ellipse(s[0] + rr * 0.12, s[1], rr * (1.02 + alto * 0.1), rr * 0.3 * (1 + alto * 0.1), 0, 0, 2 * PI); c.fill();
        G.pelota(c, p[0], p[1] + rr * b.sq * 0.35, rr, dep, b.q, 1 + b.sq * 0.3, 1 - b.sq * 0.35);
      }
      o.filter(function (x) { return x.z < b.z; }).forEach(function (x) { x.f(c, k); });
      for (var i = 0; i < papel.length; i++) { var h = papel[i], dx = Math.cos(h.a) * h.l, dy = Math.sin(h.a) * h.l * Math.cos(h.g); c.beginPath(); c.moveTo(h.x - dx, h.y - dy); c.lineTo(h.x + dx, h.y + dy); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = h.c; c.stroke(); }
    }
    function fisica(dt) {
      var K = G.CANCHAS[dep], U = K.W / 10, g = 26 * U, piso = b.R, x0 = b.x, z0 = b.z;
      if (dep === 'pileta' && b.quieta) { b.y = b.R * 0.62 + Math.sin(t * 1.8) * b.R * 0.09; b.x += Math.cos(t * 0.6) * 0.0016; b.q = G.girar(b.q, 1, 0, 0.4, Math.sin(t * 1.1) * 0.004); return; }
      if (b.quieta || tomada) return;
      b.vy -= g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < piso) { b.y = piso; if (b.vy < -2.2 * U) { b.sq = Math.min(1, -b.vy / (14 * U)); b.vy *= dep === 'pileta' ? -0.25 : -0.62; b.vx *= 0.9; b.vz *= 0.9; } else b.vy = 0; }
      if (b.casa) { var tx = K.W * M.px, tz = K.L * M.pz; b.vx += ((tx - b.x) * 9 - b.vx * 4.4) * dt; b.vz += ((tz - b.z) * 9 - b.vz * 4.4) * dt; if (b.vy === 0 && Math.hypot(tx - b.x, tz - b.z) < b.R * 0.12) { b.casa = false; b.vx *= 0.3; b.vz *= 0.3; } }
      if (b.vy === 0) { var fr = Math.exp(-(dep === 'pileta' ? 2.6 : 0.95) * dt); b.vx *= fr; b.vz *= fr; }
      var mx = K.W / 2 - b.R; if (Math.abs(b.x) > mx) { b.x = Math.sign(b.x) * mx; b.vx *= -0.7; }
      var zm = K.L * (M.zmin || 0) + b.R; if (b.z < zm) { b.z = zm; b.vz = Math.abs(b.vz) * 0.7; }
      var redz = dep === 'padel' ? [10, 1.3] : dep === 'voley' ? [9, 3.1] : null;
      if (redz && (z0 < redz[0] - b.R) !== (b.z < redz[0] - b.R) && b.vz > 0 && b.y - b.R < redz[1] && (dep === 'padel' || b.y + b.R > 1.5)) { b.z = redz[0] - b.R - 0.01; b.vz *= -0.4; }
      if (b.z > K.L - b.R) {
        if (dep === 'futbol' && Math.abs(b.x) < 4.6 && b.y < 4.8) { if (!b.gol) { b.gol = true; fiesta(cam(dep).p(b.x, 3, K.L)); cv.dispatchEvent(new CustomEvent('gol')); } if (b.z > K.L + 2.5) { b.z = K.L + 2.5; b.vz = 0; b.vx *= 0.5; } } else { b.z = K.L - b.R; b.vz *= -0.72; }
      }
      b.q = G.girar(b.q, -(b.z - z0), 0, -(b.x - x0), Math.hypot(b.x - x0, b.z - z0) / b.R);
      if (b.vy === 0 && !b.casa && Math.hypot(b.vx, b.vz) < 0.25 * U) { b.quieta = true; if (b.gol) { b.gol = false; setTimeout(function () { soltar(0); }, 500); } }
    }
    function fiesta(p) { if (G.quieto()) return; for (var i = 0; i < 70; i++) { var a = Math.random() * 2 * PI, v = 160 + Math.random() * 420; papel.push({ x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, a: Math.random() * PI, g: 0, l: 5 + Math.random() * 7, c: G.COL[dep].conf[i % 4] }); } }
    function cuadro(ms) {
      if (!viva) return; var dt = Math.min(0.033, (ms - ult) / 1000 || 0.016); ult = ms; t += dt;
      mov.m += (mov.x - mov.m) * 0.08; b.sq *= Math.exp(-11 * dt); fisica(dt / 2); fisica(dt / 2);
      papel = papel.filter(function (h) { h.vy += 900 * dt; h.vx *= 0.985; h.x += h.vx * dt; h.y += h.vy * dt; h.a += dt * 5; h.g += dt * 9; return h.y < H + 20; });
      dibujar();
      if (vista && ((dep === 'pileta' || M.chicos) && !G.quieto() || !b.quieta || tomada || papel.length || (tl && tl.isActive()) || b.sq > 0.01 || Math.abs(mov.x - mov.m) > 0.004)) requestAnimationFrame(cuadro); else viva = false;
    }
    function despertar() { if (!M) return; if (!viva && vista) { viva = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
    // La pelota entra desde el fondo, picando, y se queda donde se la puede agarrar.
    function soltar(sx) { var K = G.CANCHAS[dep], U = K.W / 10; b.gol = false; b.x = Math.max(-K.W * 0.38, Math.min(K.W * 0.38, sx)); b.z = K.L * 0.8; b.y = 7 * U; b.vy = 2 * U; b.vx = 0; b.vz = -K.L * 0.3; b.casa = true; b.quieta = false; if (G.quieto()) reposo(); despertar(); }
    function elegir(d, desde) {
      if (d === dep && !desde) return; ant = dep; dep = d; if (!M) return; medida(); var r = cv.getBoundingClientRect(); foco = desde ? [desde[0] - r.left, desde[1] - r.top] : [W / 2, M.yw];
      if (tl) tl.kill();
      if (G.quieto() || !window.gsap) { ant = null; st = { lin: 1, alza: 1, giro: 0, salto: 1 }; reposo(); dibujar(); despertar(); return; }
      st.lin = 0; st.alza = 0; st.radio = 0; st.giro = 1; st.salto = 0; var lejos = Math.hypot(Math.max(foco[0], W - foco[0]), Math.max(foco[1], H - foco[1]));
      tl = gsap.timeline({ onComplete: function () { ant = null; delete st.radio; } });
      tl.to(st, { radio: lejos, duration: 0.7, ease: 'power3.inOut' }, 0).to(st, { salto: 1, duration: 0.85, ease: 'none' }, 0.08).to(st, { giro: 0, duration: 1.1, ease: 'power3.out' }, 0.1).to(st, { lin: 1, duration: 0.95, ease: 'power2.out' }, 0.22).to(st, { alza: 1, duration: 0.7, ease: 'back.out(1.6)' }, 0.42);
      soltar((foco[0] / W - 0.5) * G.CANCHAS[dep].W * 0.9);
    }
    // ---- Agarrar y tirar: mientras el dedo apoya, la pelota es el dedo ----
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function sobre(p) { var k = cam(dep), q = k.p(b.x, b.y, b.z), rr = Math.max(30, b.R * q[2] * 1.35); return Math.hypot(p[0] - q[0], p[1] - q[1]) < rr; }
    cv.addEventListener('pointerdown', function (e) { if (!M) return; var p = pos(e); if (!sobre(p)) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } tomada = { id: e.pointerId, h: [[performance.now(), b.x, b.z]], p: p, d: 0 }; b.vx = b.vy = b.vz = 0; b.casa = false; b.quieta = false; despertar(); });
    cv.addEventListener('touchstart', function (e) { var a = e.touches[0]; if (M && a && sobre(pos(a))) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointermove', function (e) {
      var p = pos(e); if (!tomada) { if (e.pointerType === 'mouse' && M) { cv.style.cursor = sobre(p) ? 'grab' : ''; mov.x = (p[0] / W - 0.5) * 2; despertar(); } return; } if (e.pointerId !== tomada.id) return;
      var K = G.CANCHAS[dep], y = b.R * 1.15, f = cam(dep).piso(p[0], Math.max(M.yf + 6, p[1]), y), x0 = b.x, z0 = b.z;
      b.x = Math.max(-K.W / 2 + b.R, Math.min(K.W / 2 - b.R, f[0])); b.z = Math.max(K.L * (M.zmin || 0) + b.R, Math.min(K.L - b.R, f[1])); b.y = y; b.q = G.girar(b.q, -(b.z - z0), 0, -(b.x - x0), Math.hypot(b.x - x0, b.z - z0) / b.R);
      tomada.d += Math.hypot(p[0] - tomada.p[0], p[1] - tomada.p[1]); tomada.p = p; tomada.h.push([performance.now(), b.x, b.z]); if (tomada.h.length > 6) tomada.h.shift();
    });
    function fin(e) {
      if (!tomada || e.pointerId !== tomada.id) return; var K = G.CANCHAS[dep], U = K.W / 10, h = tomada.h.filter(function (q) { return performance.now() - q[0] < 110; }), toque = tomada.d < 8; tomada = null;
      if (e.type === 'pointercancel') { b.vy = 0; despertar(); return; }
      if (toque) { b.vy = 13 * U; b.vx = (Math.random() - 0.5) * 3 * U; }
      else if (h.length > 1) { var a = h[0], z = h[h.length - 1], dt = Math.max(0.016, (z[0] - a[0]) / 1000), v = [(z[1] - a[1]) / dt, (z[2] - a[2]) / dt], n = Math.hypot(v[0], v[1]), tope = 44 * U; if (n > tope) { v[0] *= tope / n; v[1] *= tope / n; n = tope; } b.vx = v[0]; b.vz = v[1]; b.vy = Math.min(9 * U, n * 0.3); }
      despertar();
    }
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !tomada) { mov.x = 0; despertar(); } });
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { vista = l[l.length - 1].isIntersecting; if (vista) despertar(); }).observe(cv);
    return { medir: medir, elegir: elegir, entrar: function () { ant = null; if (!M) medir(); if (G.quieto() || !window.gsap) return; st.lin = 0; st.alza = 0; st.giro = 0; tl = gsap.timeline(); tl.to(st, { lin: 1, duration: 1.2, ease: 'power2.out' }, 0.1).to(st, { alza: 1, duration: 0.8, ease: 'back.out(1.6)' }, 0.5); soltar(-G.CANCHAS[dep].W * 0.3); }, dep: function () { return dep; }, bola: b };
  };

  /* Una cancha vista de arriba, para las fichas: las mismas líneas, en SVG. */
  G.planta = function (dep) {
    var K = G.CANCHAS[dep], col = G.COL[dep], m = K.W * 0.09, w = K.W * 0.02, s = G.svg('svg', { viewBox: [-K.W / 2 - m, -m, K.W + 2 * m, K.L + 2 * m].join(' '), class: 'planta', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice' });
    s.append(G.svg('rect', { x: -K.W * 3, y: -K.L, width: K.W * 6, height: K.L * 3, fill: col.piso }), G.svg('rect', { x: -K.W / 2, y: 0, width: K.W, height: K.L, fill: col.cancha }));
    function cam(p) { return p.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join(''); }
    (K.llaves || []).forEach(function (l) { s.append(G.svg('path', { d: cam(l), fill: col.llave })); });
    if (dep === 'pileta') for (var i = 0; i < 9; i++) { var p = []; for (var j = 0; j <= 24; j++) { var x = -4.2 + 8.4 * j / 24; p.push([x, 1.2 + i * 1.95 + Math.sin(x * 1.5 + i * 1.7) * 0.34]); } s.append(G.svg('path', { d: cam(p), fill: 'none', stroke: CREMA, 'stroke-opacity': '.6', 'stroke-width': w, 'stroke-linecap': 'round' })); }
    K.lineas.forEach(function (l) { s.append(G.svg('path', { d: cam(l), fill: 'none', stroke: CREMA, 'stroke-width': w * 1.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })); });
    if (dep === 'padel' || dep === 'voley') s.append(G.svg('path', { d: 'M' + (-K.W / 2 - m * 0.6) + ' ' + K.L / 2 + 'H' + (K.W / 2 + m * 0.6), stroke: NEGRO, 'stroke-width': w * 1.4, 'stroke-linecap': 'round' }));
    return s;
  };
})();
