/* Los chicos de GOAT: muñecos articulados con el trazo negro del mural. Son dibujos, no son personas reales.
   Medidas en unidades: un chico mide unas 92 de alto y pisa en y = 0. */
(function () {
  'use strict';
  var G = window.G, PI = Math.PI, sen = Math.sin, cos = Math.cos, NEGRO = '#101014', CREMA = '#FFFBF6', FUC = '#F238AB', TUR = '#10CDDD', SOL = '#FFC52E', NAR = '#FF8F3F', LILA = '#B79BFF', VERDE = '#A6E45C', B = 1.75;
  function ab(x) { return Math.abs(x); }
  G.ELENCO = {
    luz: { piel: '#F3BE93', pelo: '#4A2A18', tipo: 'colitas', rem: FUC, sho: TUR, zap: CREMA },
    teo: { piel: '#B87345', pelo: '#1E1512', tipo: 'rulos', rem: SOL, sho: '#6A35B5', zap: FUC },
    mia: { piel: '#FFD3B0', pelo: '#D9772B', tipo: 'largo', rem: LILA, sho: NAR, zap: TUR },
    bru: { piel: '#E0A06C', pelo: '#2A1A12', tipo: 'corto', rem: TUR, sho: FUC, zap: SOL },
    noe: { piel: '#8A5433', pelo: '#17100D', tipo: 'cola', rem: NAR, sho: CREMA, zap: LILA },
    leo: { piel: '#F6C9A0', pelo: '#E2B04A', tipo: 'gorra', rem: VERDE, sho: '#2B5BD7', zap: CREMA }
  };
  function trazo(c, p, w, col) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w + 2 * B; c.strokeStyle = NEGRO; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  function pinta(c, col, b) { c.fillStyle = col; c.fill(); c.lineWidth = (b || B) * 1; c.lineJoin = 'round'; c.strokeStyle = NEGRO; c.stroke(); }
  function brazo(c, o, lado, a) { // a: [hombro, codo] en radianes; 0 cuelga, positivo se abre hacia afuera
    var x = lado * 10.5, y = -46.5, a1 = a[0] * lado, a2 = (a[0] + (a[1] || 0)) * lado, x1 = x + sen(a1) * 12, y1 = y + cos(a1) * 12, x2 = x1 + sen(a2) * 11.5, y2 = y1 + cos(a2) * 11.5;
    trazo(c, [x, y, x1, y1, x2, y2], 6.4, o.piel); trazo(c, [x, y, x + sen(a1) * 7, y + cos(a1) * 7], 9.4, o.rem); c.beginPath(); c.arc(x2, y2, 4.7, 0, 2 * PI); pinta(c, o.piel, 1.6); return [x2, y2];
  }
  function pierna(c, o, lado, a) {
    var x = lado * 5.8, y = -25, a1 = a[0] * lado, a2 = (a[0] + (a[1] || 0)) * lado, x1 = x + sen(a1) * 11, y1 = y + cos(a1) * 11, x2 = x1 + sen(a2) * 11, y2 = y1 + cos(a2) * 11; trazo(c, [x, y, x1, y1, x2, y2], 7, o.piel); trazo(c, [x, y, x + sen(a1) * 8, y + cos(a1) * 8], 10.6, o.sho);
    c.save(); c.translate(x2, y2); c.rotate(-a2 * 0.7); c.beginPath(); c.ellipse(lado * 2.6, 0.6, 7.4, 4.5, 0, 0, 2 * PI); pinta(c, o.zap); c.restore();
  }
  function flequillo(c, o) { c.beginPath(); c.arc(0, -66, 18.4, PI * 1.02, PI * 1.98); c.quadraticCurveTo(13, -73, 9, -75); c.quadraticCurveTo(4, -70, -2, -74.5); c.quadraticCurveTo(-8, -69, -13, -72.5); c.quadraticCurveTo(-16, -70, -18.3, -66); c.closePath(); pinta(c, o.pelo); }
  function cara(c, o) {
    var s, i; c.fillStyle = 'rgba(242,70,110,.42)'; [-1, 1].forEach(function (l) { c.beginPath(); c.ellipse(l * 11.6, -61.5, 3.7, 2.7, 0, 0, 2 * PI); c.fill(); });
    c.lineCap = 'round'; [-1, 1].forEach(function (l) { if (o.feliz) { c.beginPath(); c.arc(l * 6.8, -66.2, 3, PI * 1.08, PI * 1.92); c.lineWidth = 1.9; c.strokeStyle = NEGRO; c.stroke(); } else { c.beginPath(); c.ellipse(l * 6.8 + (o.mira || 0), -67.4, 2.2, 3.1, 0, 0, 2 * PI); c.fillStyle = NEGRO; c.fill(); c.beginPath(); c.arc(l * 6.8 + 0.8 + (o.mira || 0), -68.6, 0.95, 0, 2 * PI); c.fillStyle = CREMA; c.fill(); } });
    c.beginPath(); c.arc(0, -64.4, 1.5, PI * 0.1, PI * 0.9); c.lineWidth = 1.2; c.strokeStyle = 'rgba(16,16,20,.55)'; c.stroke();
    i = o.boca === undefined ? 1 : o.boca; s = 1.5 + 6 * i; c.beginPath(); c.moveTo(-6.6, -61.4); c.quadraticCurveTo(0, -59.6, 6.6, -61.4); c.bezierCurveTo(6, -61.4 + s * 1.15, 3, -60.6 + s, 0, -60.6 + s); c.bezierCurveTo(-3, -60.6 + s, -6, -61.4 + s * 1.15, -6.6, -61.4); c.closePath(); c.save(); c.fillStyle = '#5A1230'; c.fill(); c.clip(); c.fillStyle = '#FF7A9C'; c.beginPath(); c.ellipse(0, -59.4 + s, 4, 2.6, 0, 0, 2 * PI); c.fill(); c.fillStyle = '#fff'; c.fillRect(-7, -62, 14, 3.5); c.restore(); c.lineWidth = 1.25; c.strokeStyle = NEGRO; c.stroke();
  }
  function cabeza(c, o, t) {
    var k = o.kc || 1, i, a, v = sen(t * 6 + (o.f || 0)) * (o.vuelo === undefined ? 1 : o.vuelo); c.save(); c.translate(0, -51); c.rotate(o.cab || 0); c.scale(k, k); c.translate(0, 51);
    if (o.tipo === 'largo') { c.beginPath(); c.roundRect(-21, -80, 42, 39, [18, 18, 9, 9]); pinta(c, o.pelo); }
    if (o.tipo === 'colitas') [-1, 1].forEach(function (l) { c.save(); c.translate(l * 16, -74); c.rotate(l * (-0.75 - v * 0.16)); c.beginPath(); c.ellipse(0, 11, 5.6, 11, 0, 0, 2 * PI); pinta(c, o.pelo); c.beginPath(); c.arc(0, 1, 3, 0, 2 * PI); pinta(c, SOL, 1.4); c.restore(); });
    if (o.tipo === 'cola') { c.save(); c.translate(9, -83); c.rotate(-0.9 - v * 0.2); c.beginPath(); c.ellipse(0, 12, 6.4, 13, 0, 0, 2 * PI); pinta(c, o.pelo); c.restore(); }
    [-1, 1].forEach(function (l) { c.beginPath(); c.arc(l * 17.6, -64.5, 4, 0, 2 * PI); pinta(c, o.piel); });
    if (o.tipo === 'rulos') for (i = 0; i <= 8; i++) { a = PI * (1.04 + 0.92 * i / 8); c.beginPath(); c.arc(cos(a) * 16.2, -67.5 + sin2(a) * 15.6, 6.6, 0, 2 * PI); c.lineWidth = 2 * B; c.strokeStyle = NEGRO; c.stroke(); }
    c.beginPath(); c.ellipse(0, -66, 17.8, 16.8, 0, 0, 2 * PI); pinta(c, o.piel);
    if (o.tipo === 'rulos') { c.fillStyle = o.pelo; for (i = 0; i <= 8; i++) { a = PI * (1.04 + 0.92 * i / 8); c.beginPath(); c.arc(cos(a) * 16.2, -67.5 + sin2(a) * 15.6, 6.6, 0, 2 * PI); c.fill(); } c.beginPath(); c.ellipse(0, -80, 12, 6, 0, 0, 2 * PI); c.fill(); }
    else if (o.tipo === 'gorra') { c.beginPath(); c.arc(0, -67.5, 18.7, PI * 1.07, PI * 1.93); c.quadraticCurveTo(0, -77, -18.2, -71.5); c.closePath(); pinta(c, FUC); c.save(); c.translate(9, -75.5); c.rotate(-0.16); c.beginPath(); c.roundRect(0, -3, 21, 5.6, 2.8); pinta(c, SOL); c.restore(); c.beginPath(); c.arc(0, -86.2, 2.3, 0, 2 * PI); pinta(c, CREMA, 1.3); } else flequillo(c, o);
    cara(c, o);
    if (o.gorro) { c.save(); c.translate(0, -81); c.rotate(-0.1); c.beginPath(); c.moveTo(-9.5, 0); c.lineTo(0, -23); c.lineTo(9.5, 0); c.quadraticCurveTo(0, 4, -9.5, 0); c.closePath(); pinta(c, o.gorro); c.save(); c.clip(); c.lineWidth = 3; c.strokeStyle = CREMA; [-4, -12].forEach(function (y) { c.beginPath(); c.moveTo(-12, y + 3); c.lineTo(12, y - 4); c.stroke(); }); c.restore(); c.beginPath(); c.arc(0, -23.5, 3.6, 0, 2 * PI); pinta(c, SOL, 1.5); c.restore(); }
    c.restore();
  }
  function sin2(a) { return Math.sin(a); }
  /* o: personaje + pose. Devuelve dónde quedaron las manos, en pantalla. */
  G.chico = function (c, quien, x, y, alto, p, t) {
    var o = Object.assign({}, G.ELENCO[quien], p), s = alto / 92, e = o.apl || 0, m; if (!o.sinSombra) { var h = (o.sube || 0) / 30; c.fillStyle = 'rgba(16,16,20,' + 0.24 / (1 + h) + ')'; c.beginPath(); c.ellipse(x, y + s * 1.5, 19 * s / (1 + h * 0.4), 4.2 * s / (1 + h * 0.4), 0, 0, 2 * PI); c.fill(); }
    c.save(); c.translate(x, y - (o.sube || 0) * s); c.scale(s * (o.espejo ? -1 : 1) * (1 + e * 0.12), s * (1 - e * 0.16)); c.rotate(o.incl || 0);
    pierna(c, o, -1, o.pi || [0.06, 0]); pierna(c, o, 1, o.pd || [0.06, 0]); var atras = o.brazosAtras; if (atras) m = [brazo(c, o, -1, o.bi || [0.3, 0.2]), brazo(c, o, 1, o.bd || [0.3, 0.2])];
    c.beginPath(); c.roundRect(-10.8, -32, 21.6, 10.5, 4); pinta(c, o.sho); c.beginPath(); c.moveTo(-10, -51.5); c.lineTo(10, -51.5); c.quadraticCurveTo(13, -50, 13, -46); c.lineTo(12, -28.5); c.quadraticCurveTo(0, -26, -12, -28.5); c.lineTo(-13, -46); c.quadraticCurveTo(-13, -50, -10, -51.5); c.closePath(); pinta(c, o.rem);
    if (!atras) m = [brazo(c, o, -1, o.bi || [0.3, 0.2])]; cabeza(c, o, t); if (!atras) m.push(brazo(c, o, 1, o.bd || [0.3, 0.2])); c.restore();
    return m.map(function (q) { var k = o.incl || 0, X = q[0] * cos(k) - q[1] * sen(k), Y = q[0] * sen(k) + q[1] * cos(k); return [x + X * s * (o.espejo ? -1 : 1), y - (o.sube || 0) * s + Y * s]; });
  };
  function parpadeo(t, f) { return (t + f) % 3.1 < 0.13; }
  // Salto con impulso: se agacha, sube, cae y se aplasta. Un ciclo de d segundos.
  function salto(t, d, alt) { var u = ((t % d) + d) % d / d, v = u < 0.2 ? 0 : (u - 0.2) / 0.62; return v <= 0 || v >= 1 ? { sube: 0, apl: v <= 0 ? sen(u / 0.2 * PI) * 0.8 : sen((u - 0.82) / 0.18 * PI) * 0.7, v: 0 } : { sube: alt * 4 * v * (1 - v), apl: 0, v: sen(v * PI) }; }
  G.saltito = salto;
  function globo(c, x, y, r, col, t) { c.beginPath(); c.moveTo(x, y + r * 1.15); c.quadraticCurveTo(x + sen(t * 2) * 6, y + r * 2, x, y + r * 3.2); c.lineWidth = 1.6; c.strokeStyle = NEGRO; c.stroke(); c.beginPath(); c.ellipse(x, y, r, r * 1.16, 0, 0, 2 * PI); pinta(c, col, 2.4); c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.17, r * 0.28, 0.6, 0, 2 * PI); c.fillStyle = CREMA; c.fill(); }
  function banderines(c, w, y, comba) { var n = Math.max(6, Math.round(w / 46)), i, k = [FUC, TUR, SOL, LILA, CREMA]; c.beginPath(); c.moveTo(-5, y); c.quadraticCurveTo(w / 2, y + comba * 2, w + 5, y); c.lineWidth = 2.6; c.strokeStyle = NEGRO; c.stroke(); for (i = 0; i < n; i++) { var u = (i + 0.5) / n, x = u * w, yy = y + comba * 4 * u * (1 - u); c.beginPath(); c.moveTo(x - 11, yy); c.lineTo(x + 11, yy); c.lineTo(x, yy + 21); c.closePath(); pinta(c, k[i % 5], 2); } }
  function agua(c, w, h, y, t, col) { var i; function o(x) { return y + sen(x / 27 + t * 1.9) * 4.2; } c.beginPath(); c.moveTo(-10, h + 10); for (i = -10; i <= w + 10; i += 6) c.lineTo(i, o(i)); c.lineTo(w + 10, h + 10); c.closePath(); c.fillStyle = col; c.fill(); c.beginPath(); for (i = -10; i <= w + 10; i += 6) c[i === -10 ? 'moveTo' : 'lineTo'](i, o(i)); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = CREMA; c.stroke(); }
  function gotas(c, x0, y0, vx, vy, u, n, s) { for (var i = 0; i < n; i++) { var a = sen(i * 12.9 + s) * 43758.5, r1 = a - Math.floor(a), b = sen(i * 78.2 + s) * 1375.3, r2 = b - Math.floor(b), v = u - r1 * 0.12; if (v < 0) continue; var x = x0 + vx * (0.55 + r1 * 0.7) * v, y = y0 + vy * (0.6 + r2 * 0.7) * v + 330 * v * v; c.beginPath(); c.arc(x, y, 2.6 + r2 * 4, 0, 2 * PI); c.fillStyle = i % 3 ? CREMA : '#9BEBF2'; c.fill(); } }
  function flota(c, x, y, r, frente) { var i; for (i = 0; i < 8; i++) { if ((i < 4) !== frente) continue; c.beginPath(); c.ellipse(x, y, r, r * 0.34, 0, i * PI / 4, (i + 1) * PI / 4 + 0.03); c.lineWidth = r * 0.44 + 4; c.lineCap = 'butt'; c.strokeStyle = NEGRO; c.stroke(); } for (i = 0; i < 8; i++) { if ((i < 4) !== frente) continue; c.beginPath(); c.ellipse(x, y, r, r * 0.34, 0, i * PI / 4, (i + 1) * PI / 4 + 0.03); c.lineWidth = r * 0.44; c.strokeStyle = i % 2 ? CREMA : FUC; c.stroke(); } }
  function parabola(a, b, h, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - h * 4 * u * (1 - u)]; }

  /* ---------- Escenas. w y h en píxeles de pantalla ---------- */
  var ESC = {
    // Colonia: guerra de agua entre dos y otra en el flotador; la pelota va y viene por arriba.
    colonia: function (c, w, h, t) {
      var k = Math.min(h * 0.55, 185), ag = h * 0.76, cx = w / 2, d = Math.min(w * 0.33, 260), u = (t % 2.6) / 2.6, tira = u < 0.32 ? sen(u / 0.32 * PI) : 0, moja = u > 0.16 && u < 0.62, b1 = sen(t * 2.1) * 3, b2 = sen(t * 1.8 + 2) * 4, b3 = sen(t * 1.6 + 4) * 4;
      var pel = (t % 2.6) / 1.3, pp = pel < 1 ? parabola([cx - d - k * 0.1, ag - k * 0.9], [cx + d, ag - k * 0.9], k * 0.28, pel) : parabola([cx + d, ag - k * 0.9], [cx - d - k * 0.1, ag - k * 0.9], k * 0.28, pel - 1);
      G.chico(c, 'teo', cx - d, ag + k * 0.32 + b1, k, { sinSombra: 1, bi: [2.7 - (pel > 0.25 && pel < 1.75 ? 0.5 : 0), 0.2], bd: [2.7 - (pel > 0.25 && pel < 1.75 ? 0.5 : 0), 0.2], feliz: parpadeo(t, 0) || pel < 0.4, incl: sen(t * 2.4) * 0.06, cab: 0.08 }, t);
      G.chico(c, 'mia', cx - d * 0.02, ag + k * 0.36 + b2, k * 0.94, { sinSombra: 1, bi: [1.2 + tira * 0.7, 0.5], bd: [1.5 + tira * 0.9, -0.2], feliz: u < 0.5, cab: 0.1, incl: tira * 0.12 }, t);
      flota(c, cx + d, ag + b3 + 4, k * 0.33, false); G.chico(c, 'bru', cx + d, ag + k * 0.3 + b3, k * 0.92, { sinSombra: 1, bi: [2.5 + sen(t * 7) * (moja ? 0.3 : 0.05), 0.3], bd: [2.6 + sen(t * 7 + 1) * (moja ? 0.3 : 0.05), 0.2], feliz: moja || parpadeo(t, 1), boca: moja ? 1.25 : 1, cab: moja ? -0.16 : -0.05, incl: b3 * 0.012 }, t);
      G.pelota(c, pp[0], pp[1], k * 0.15, 'pileta', G.girar(G.QT.pileta, 0.3, 0, 1, -t * 3)); agua(c, w, h, ag, t, TUR); flota(c, cx + d, ag + b3 + 4, k * 0.33, true); if (u > 0.12) gotas(c, cx + k * 0.24, ag - 6, d * 1.5, -k * 1.5, (u - 0.12) * 2.6, 20, 3);
    },
    // Campus: pase, control y devolución, con uno que festeja en el medio.
    campus: function (c, w, h, t) {
      var k = Math.min(h * 0.66, 190), p = h - k * 0.14, cx = w / 2, d = Math.min(w * 0.33, 300), T = 2.8, u = (t % T) / T, r = k * 0.13, A = [cx - d + k * 0.3, p - r], Z = [cx + d - k * 0.3, p - r], q, pa = pat(u), pb = pat((u + 0.5) % 1);
      function pat(v) { v = v > 0.86 ? v - 1 : v; if (v < -0.14 || v > 0.14) return 0; return v < 0 ? -sen((v + 0.14) / 0.14 * PI / 2) * 0.75 : cos(v / 0.14 * PI / 2) * 1.35; }
      var s = salto(t + 0.126, 1.4, 34); G.chico(c, 'luz', cx, p - k * 0.03, k * 0.84, { sube: s.sube, apl: s.apl, bi: [2.2 + s.v * 0.6, 0.25], bd: [2.2 + s.v * 0.6, 0.25], pi: [0.1 + s.v * 0.5, -s.v * 0.9], pd: [0.1 + s.v * 0.5, -s.v * 0.9], feliz: s.v > 0.2, boca: 1.1 }, t);
      function jug(quien, x, y, a, esp, f) { G.chico(c, quien, x, y, k, { espejo: esp, pd: [a, a < 0 ? -0.7 : 0.1], pi: [0.12, 0], bi: [0.7 + ab(a) * 0.7, 0.4], bd: [0.6 + ab(a) * 0.3, 0.5], incl: -a * 0.13, cab: 0.05, mira: 0.7, feliz: parpadeo(t, f) || a > 0.6, sube: a ? 0 : ab(sen(t * 6 + f)) * 2.4 }, t); }
      jug('leo', cx - d, p, pa, false, 0); jug('noe', cx + d, p, pb, true, 1.4); q = u < 0.5 ? parabola(A, Z, k * 0.03, Math.min(1, u / 0.42)) : parabola(Z, A, k * 0.03, Math.min(1, (u - 0.5) / 0.42)); c.fillStyle = 'rgba(16,16,20,.22)'; c.beginPath(); c.ellipse(q[0], p + 2, r, r * 0.28, 0, 0, 2 * PI); c.fill(); G.pelota(c, q[0], q[1], r, 'futbol', G.girar(G.Q0, 0, 0, 1, (u < 0.5 ? -1 : 1) * t * 7));
    },
    // Cumple en la cancha: inflable, gorritos y banderines.
    cumple: function (c, w, h, t) {
      var k = Math.min(h * 0.56, 165), p = h * 0.84, cx = w / 2, d = Math.min(w * 0.29, 170), i; banderines(c, w, h * 0.05, h * 0.07); globo(c, w * 0.08, h * 0.42 + sen(t * 1.4) * 5, h * 0.075, LILA, t); globo(c, w * 0.93, h * 0.38 + sen(t * 1.2 + 2) * 6, h * 0.08, FUC, t + 1);
      var S3 = [0, 0.42, 0.84].map(function (f) { return salto(t + f * 1.25, 1.25, 26); }), hu = function (x) { var z = 0; [cx - d, cx, cx + d].forEach(function (q, j) { var e = Math.exp(-Math.pow((x - q) / (k * 0.24), 2)); z += e * S3[j].apl * 11; }); return z; };
      c.beginPath(); c.moveTo(-10, h + 10); for (i = -10; i <= w + 10; i += 8) c.lineTo(i, p + hu(i) + 5 * ab(sen(i / 34))); c.lineTo(w + 10, h + 10); c.closePath(); c.fillStyle = FUC; c.fill(); c.lineWidth = 4; c.strokeStyle = NEGRO; c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(16,16,20,.28)'; for (i = 0; i < w; i += 107) { c.beginPath(); c.moveTo(i, p + 8); c.lineTo(i, h); c.stroke(); }
      [['luz', cx - d, SOL, 1], ['teo', cx, TUR, 1.06], ['mia', cx + d, FUC, 0.96]].forEach(function (q, j) { var s = S3[j]; G.chico(c, q[0], q[1], p + 4 + s.apl * 9, k * q[3], { gorro: q[2], sinSombra: 1, sube: s.sube, apl: s.apl, bi: [1.5 + s.v * 1.3, 0.2], bd: [1.5 + s.v * 1.3, 0.2], pi: [0.1 + s.v * 0.75, -s.v * 1.2], pd: [0.1 + s.v * 0.75, -s.v * 1.2], feliz: s.v > 0.25 || parpadeo(t, j), boca: 0.9 + s.v * 0.35, cab: sen(t * 2 + j) * 0.09 }, t); });
      for (i = 0; i < 16; i++) { var f = (t * (0.16 + (i % 5) * 0.025) + i * 0.137) % 1, x = (i * 97.3) % w + sen(t * 2 + i) * 9, y = f * p * 0.9, a = t * 3 + i; c.beginPath(); c.moveTo(x - cos(a) * 5, y - sen(a) * 5); c.lineTo(x + cos(a) * 5, y + sen(a) * 5); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = [FUC, TUR, SOL, CREMA][i % 4]; c.stroke(); }
    },
    // Cumple en la pileta: dos con flotador y uno que se tira de bomba.
    cumpleagua: function (c, w, h, t) {
      var k = Math.min(h * 0.58, 165), ag = h * 0.68, cx = w / 2, d = Math.min(w * 0.31, 180), T = 2.9, u = (t % T) / T, b = sen(t * 1.7) * 4, b2 = sen(t * 1.5 + 2) * 4, fest = u > 0.4 && u < 0.72; banderines(c, w, h * 0.05, h * 0.07);
      flota(c, cx - d, ag + b, k * 0.32, false); G.chico(c, 'noe', cx - d, ag + k * 0.3 + b, k * 0.94, { sinSombra: 1, gorro: SOL, bi: [2.5 + sen(t * 6) * (fest ? 0.35 : 0.08), 0.2], bd: [2.4 + sen(t * 6 + 2) * (fest ? 0.35 : 0.08), 0.2], feliz: fest || parpadeo(t, 0), cab: 0.1 }, t);
      flota(c, cx + d, ag + b2, k * 0.32, false); G.chico(c, 'bru', cx + d, ag + k * 0.3 + b2, k * 0.92, { sinSombra: 1, gorro: FUC, bi: [1.9 + sen(t * 6 + 1) * (fest ? 0.35 : 0.08), 0.5], bd: [2.6 + sen(t * 6) * (fest ? 0.35 : 0.08), 0.1], feliz: fest || parpadeo(t, 1.2), cab: -0.1 }, t);
      if (u < 0.42) { var v = u / 0.42, y = ag - k * 0.2 - k * 1.15 * 4 * v * (1 - v) * 0.62 + (v - 0.5) * k * 0.7; G.chico(c, 'leo', cx, y + k * 0.62, k * 0.94, { sinSombra: 1, incl: (v - 0.5) * 0.5, pi: [1.1, -1.9], pd: [1.1, -1.9], bi: [1.9 - v, -0.4], bd: [1.9 - v, -0.4], feliz: 1, boca: 1.25 }, t); }
      else { var z = Math.min(1, (u - 0.42) / 0.16); G.chico(c, 'leo', cx, ag + k * (1 - z * 0.7) + sen(t * 2) * 3, k * 0.94, { sinSombra: 1, bi: [2.6, 0.15], bd: [2.6, 0.15], feliz: u < 0.7 || parpadeo(t, 2), boca: 1.15 }, t); }
      agua(c, w, h, ag, t, TUR); flota(c, cx - d, ag + b, k * 0.32, true); flota(c, cx + d, ag + b2, k * 0.32, true); var g = (u - 0.4) * T; if (g > 0) { gotas(c, cx - 12, ag, -k * 0.9, -k * 1.8, g, 18, 5); gotas(c, cx + 12, ag, k * 0.9, -k * 1.8, g, 18, 9); }
    },
    // Campamento: fogón, malvaviscos y una canción.
    fogon: function (c, w, h, t) {
      var k = Math.min(h * 0.68, 190, w * 0.37), p = h - k * 0.24, cx = w / 2, d = Math.min(w * 0.165, 150), i, m = sen(t * 2.2), luz = c.createRadialGradient(cx, p - 20, 10, cx, p - 20, p - 22); luz.addColorStop(0, 'rgba(255,150,50,' + (0.42 + sen(t * 9) * 0.03) + ')'); luz.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = luz; c.fillRect(0, 0, w, h);
      [['mia', -2.25, 1, 0], ['teo', -1.15, 1.04, 0.7], ['luz', 1.15, 1, 1.9], ['bru', 2.25, 1.05, 2.6]].forEach(function (q) { var iz = q[1] < 0, x = cx + q[1] * d, mano = G.chico(c, q[0], x, p + k * 0.12, k * 0.92 * q[2], { sinSombra: 1, incl: m * 0.075, cab: m * 0.09, espejo: !iz, bd: ab(q[1]) < 2 ? [1.25 + sen(t * 1.6 + q[3]) * 0.08, -0.1] : [2.5 + m * 0.2, 0.2], bi: ab(q[1]) < 2 ? [0.35, 0.3] : [2.4 + m * 0.2, 0.2], feliz: (t + q[3]) % 4 < 1.8, boca: 0.75 + ab(sen(t * 4.4 + q[3])) * 0.45 }, t);
        if (ab(q[1]) < 2) { var e = [cx + (iz ? -1 : 1) * d * 0.2, p - k * 0.42 + sen(t * 1.6 + q[3]) * 4]; c.beginPath(); c.moveTo(mano[1][0], mano[1][1]); c.lineTo(e[0], e[1]); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = '#8A5433'; c.stroke(); c.beginPath(); c.roundRect(e[0] - 7, e[1] - 8, 14, 16, 5); pinta(c, CREMA, 2); } });
      trazoTronco(cx - 2.95 * d, cx - 0.62 * d); trazoTronco(cx + 0.62 * d, cx + 2.95 * d);
      function trazoTronco(a, b) { c.lineCap = 'round'; c.beginPath(); c.moveTo(a, p - 4); c.lineTo(b, p - 4); c.lineWidth = 27; c.strokeStyle = NEGRO; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#A5673B'; c.stroke(); c.beginPath(); c.arc(b, p - 4, 7, 0, 2 * PI); c.lineWidth = 2.4; c.strokeStyle = '#6E4022'; c.stroke(); }
      [[1, 50, '#FF5A2B'], [0.7, 47, NAR], [0.4, 40, '#FFE27A']].forEach(function (f, j) { var a = k * 0.42 * f[0] * (1 + sen(t * 11 + j * 2) * 0.07), l = k * 0.17 * f[0], z = sen(t * 7 + j) * 5; c.beginPath(); c.moveTo(cx - l, p - 8); c.bezierCurveTo(cx - l * 1.5, p - a * 0.55, cx - l * 0.2 + z, p - a * 0.6, cx + z, p - a - 8); c.bezierCurveTo(cx + l * 0.4 + z, p - a * 0.6, cx + l * 1.5, p - a * 0.5, cx + l, p - 8); c.closePath(); c.fillStyle = f[2]; c.fill(); });
      [[-1, 1], [1, -1]].forEach(function (q) { c.beginPath(); c.moveTo(cx - k * 0.2 * q[0], p + 3); c.lineTo(cx + k * 0.2 * q[0], p - 11); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = '#6E4022'; c.stroke(); }); for (i = 0; i < 9; i++) { var u = (t * 0.45 + i * 0.111) % 1; c.beginPath(); c.arc(cx + sen(i * 5 + t * 2) * 16 * (0.4 + u), p - k * 0.3 - u * h * 0.62, 2.4 * (1 - u), 0, 2 * PI); c.fillStyle = SOL; c.fill(); }
    },
    // Fútbol: jueguito, de pie a cabeza.
    jueguito: function (c, w, h, t) {
      var k = Math.min(h * 0.38, w * 0.6), p = h * 0.68, x = w * 0.5, T = 1.15, u = (t % T) / T, v = Math.floor(t / T) % 3, r = k * 0.13, pega = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.12, 2)), lado = v === 1 ? -1 : 1, bx = x + lado * k * 0.24 * (1 - 0.4 * sen(u * PI)), by = p - r - k * 0.2 - k * 0.95 * 4 * u * (1 - u);
      G.chico(c, 'noe', x, p, k, { pd: lado > 0 ? [0.12 + pega * 0.6, -pega * 0.5] : [0.08, 0], pi: lado < 0 ? [0.12 + pega * 0.6, -pega * 0.5] : [0.08, 0], bi: [1 + sen(t * 5) * 0.2, 0.3], bd: [1 + sen(t * 5 + 1) * 0.2, 0.3], cab: lado * 0.06, mira: lado * 1.2, feliz: parpadeo(t, 0), boca: 0.9 }, t);
      c.fillStyle = 'rgba(16,16,20,.25)'; c.beginPath(); c.ellipse(bx, p + 3, r * 0.9, r * 0.25, 0, 0, 2 * PI); c.fill(); G.pelota(c, bx, by, r, 'futbol', G.girar(G.Q0, 0.3, 0, 1, t * 5));
    },
    // Pileta: uno en flotador si es angosto; tres nadando si hay lugar.
    nado: function (c, w, h, t) {
      var solo = w < 260, k = solo ? w * 0.6 : Math.min(h * 0.56, w * 0.32, 180), ag = h * (solo ? 0.58 : 0.66), cx = w / 2, dd = Math.min(w * 0.3, 210), b = sen(t * 1.7) * 4, b2 = sen(t * 1.5 + 2) * 4;
      if (!solo) { G.chico(c, 'mia', cx - dd, ag + k * 0.4 + b2, k * 0.9, { sinSombra: 1, bi: [1.6 + sen(t * 4) * 0.9, 0.2], bd: [1.6 + sen(t * 4 + PI) * 0.9, 0.2], cab: 0.1, feliz: parpadeo(t, 1) }, t); G.chico(c, 'teo', cx + dd, ag + k * 0.36 + b, k * 0.92, { sinSombra: 1, bi: [2.5 + sen(t * 6) * 0.2, 0.2], bd: [2.4 + sen(t * 6 + 1) * 0.2, 0.2], cab: -0.1, feliz: 1, boca: 1.1 }, t); }
      flota(c, cx, ag + b + 3, k * 0.36, false); G.chico(c, 'bru', cx, ag + k * 0.3 + b, k * 0.94, { sinSombra: 1, bi: [2.3 + sen(t * 3) * 0.25, 0.25], bd: [1.2 + sen(t * 3 + 1) * 0.15, 0.4], incl: sen(t * 1.3) * 0.05, cab: 0.06, feliz: parpadeo(t, 0) || t % 5 < 1.6 }, t);
      agua(c, w, h, ag, t, TUR); c.globalAlpha = 0.35; for (var i = 0; i < 4; i++) { var y = ag + 26 + i * 26, x = ((i * 137 + t * 14) % (w + 120)) - 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 8, x + 28, y); c.quadraticCurveTo(x + 42, y + 8, x + 56, y); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = CREMA; c.stroke(); } c.globalAlpha = 1; flota(c, cx, ag + b + 3, k * 0.36, true);
    },
    // Los que pintan el mural: una con aerosol y otro que alienta.
    pintores: function (c, w, h, t) {
      var k = Math.min(h * 0.92, 190), p = h - 8, s = salto(t, 1.5, 12), m = G.chico(c, 'luz', w > 700 ? w * 0.52 : k * 0.4, p, k, { bd: [2.35 + sen(t * 3.4) * 0.35, 0.15], bi: [0.5, 0.4], cab: 0.1, mira: 1, feliz: parpadeo(t, 0) }, t), a = m[1], e = k / 190;
      c.save(); c.translate(a[0], a[1] - 6 * e); c.rotate(0.2); c.beginPath(); c.roundRect(-10 * e, -24 * e, 20 * e, 38 * e, 5 * e); pinta(c, SOL, 2.4); c.beginPath(); c.roundRect(-5 * e, -33 * e, 10 * e, 9 * e, 2 * e); pinta(c, NEGRO, 2); c.restore();
      G.chico(c, 'leo', w > 700 ? w * 0.95 : w - k * 0.42, p, k * 0.95, { espejo: 1, sube: s.sube, apl: s.apl, bi: [2.3 + s.v * 0.4, 0.2], bd: [2.3 + s.v * 0.4, 0.2], pi: [0.1 + s.v * 0.4, -s.v * 0.7], pd: [0.1 + s.v * 0.4, -s.v * 0.7], feliz: s.v > 0.2 || parpadeo(t, 1), boca: 1 }, t);
    }
  };
  G.ESC = ESC;
  /* Cada escena se mueve solo mientras se ve. */
  G.escenita = function (cv, nombre, extra) {
    var c = cv.getContext('2d'), W = 0, H = 0, d = 1, vista = false, viva = false, t = 1.1, ult = 0, tope = 2, lentos = 0; extra = extra || {};
    function medir() { var r = cv.getBoundingClientRect(); if (!r.width) return; d = Math.min(tope, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); dibujar(); }
    function dibujar() { if (!W) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); ESC[nombre](c, W, H, t, extra); }
    function cuadro(ms) { if (!vista) { viva = false; return; } requestAnimationFrame(cuadro); if (ms - ult < 21) return; lentos = ms - ult > 40 && ms - ult < 200 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 12 && tope > 1) { tope = tope > 1.5 ? 1.4 : 1; lentos = 0; medir(); } t += Math.min(0.05, (ms - ult) / 1000); ult = ms; dibujar(); } // unos 30 por segundo: alcanza para un dibujo y cuida la batería
    function andar() { if (vista && !viva && !G.quieto()) { viva = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { vista = l[l.length - 1].isIntersecting; if (vista) { if (!W) medir(); andar(); } }, { rootMargin: '10px' }).observe(cv); else { vista = true; andar(); }
    if (window.ResizeObserver) new ResizeObserver(medir).observe(cv); medir(); return { cambia: function (o) { Object.assign(extra, o, { desde: G.quieto() ? undefined : t }); dibujar(); } };
  };
  /* Los dos de la portada: saludan, y festejan cuando la pelota pica o cambia el deporte. */
  G.hinchada = function (c, L, t, dep, aire, salta) {
    var agua = dep === 'pileta'; L.forEach(function (q, i) {
      var f = i * 1.7, a = Math.max(aire, salta), hop = a > 0.05 ? ab(sen(t * 7 + f)) * 13 * Math.min(1, a) : 0, y = q.y; if (agua) y += q.h * (q.hondo === undefined ? 0.3 : q.hondo) + sen(t * 1.7 + f) * 3;
      if (agua) { c.save(); c.beginPath(); c.rect(q.x - q.h, y - q.h * 1.6, q.h * 2, q.h * 1.6 - q.h * 0.3); c.clip(); flota(c, q.x, y - q.h * 0.32, q.h * 0.3, false); }
      G.chico(c, q.quien, q.x, y, q.h, { espejo: i === 1, sinSombra: agua, sube: agua ? 0 : hop, bd: [2.45 + sen(t * 5.5 + f) * 0.3, 0.12], bi: [0.6 + a * 1.9, 0.35], pi: [0.08 + hop * 0.02, -hop * 0.04], pd: [0.08 + hop * 0.02, -hop * 0.04], feliz: hop > 4 || parpadeo(t, f), cab: sen(t * 1.9 + f) * 0.07, mira: 0.8 }, t);
      if (agua) { c.restore(); flota(c, q.x, y - q.h * 0.32, q.h * 0.3, true); }
    });
  };
})();
