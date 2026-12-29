/* Tiro libre: agarrás la pelota, la tirás para arriba y entra o no entra. Física real, con aro y tablero. */
(function () {
  'use strict';
  var G = window.G, PI = Math.PI, NEGRO = '#101014', CREMA = '#FFFBF6', FUC = '#F238AB', TUR = '#10CDDD', SOL = '#FFC52E', NAR = '#FF8F3F', VIO = '#6A35B5';
  G.aro = function (cv, avisar) {
    var c = cv.getContext('2d'), W = 0, H = 0, dpr = 1, C = null, conf = [], viva = false, vista = false, ult = 0, red = 0, papel = [], tiro = null, dedo = null, idea = 0, palabra = null;
    var Z = 4.6, Y = 3.05, RA = 0.42, RB = 0.25, g = 11, b, puntos = { racha: 0, record: 0, entro: 0, tiros: 0 };
    try { puntos.record = +localStorage.getItem('goat-record') || 0; } catch (e) { /* sin permiso */ }
    function nueva() { b = { x: 0, y: 0.8, z: 0, vx: 0, vy: 0, vz: 0, q: G.Q0, vuela: false, ant: 0.8, e: 0.6 }; tiro = null; }
    nueva();
    function medir() {
      var r = cv.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      // El aro arriba, la pelota abajo del tamaño justo para el dedo, y el piso donde da la perspectiva.
      var kh = Math.min(W * 0.6, 380, H * 0.5) / 2.5, rp = Math.max(46, Math.min(74, W * 0.13)), d0 = Z / (rp / (RB * kh) - 1), f = kh * (d0 + Z), k0 = f / d0, Hc = (0.51 * H - Y * kh + 0.8 * k0) / (k0 - kh), yh = 0.33 * H + (Y - Hc) * kh;
      C = function (x, y, z) { var k = f / (d0 + z); return [W / 2 + x * k, yh + (Hc - y) * k, k]; };
      var s = 11, n = Math.round(W * H / 5200); function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; } conf = []; for (var i = 0; i < n; i++) conf.push([rnd() * W, rnd() * H, 10 + rnd() * 16, rnd() * PI, [FUC, TUR, SOL, NAR][Math.floor(rnd() * 4)]]);
      if (window.Path2D && G.LOGO) palabra = new Path2D(G.LOGO.palabra); dibujar(); despertar();
    }
    function lin(a, z, w, col) { var p = C(a[0], a[1], a[2]), q = C(z[0], z[1], z[2]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = w * (p[2] + q[2]) / 2; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
    function pel() {
      var p = C(b.x, b.y, b.z), s = C(b.x, 0, b.z), r = RB * p[2]; if (b.y < 5) { c.fillStyle = 'rgba(16,16,20,' + 0.26 / (1 + b.y * 0.5) + ')'; c.beginPath(); c.ellipse(s[0], s[1], RB * s[2] * 1.1, RB * s[2] * 0.3, 0, 0, 2 * PI); c.fill(); }
      G.pelota(c, p[0], p[1], r * (dedo ? 1.06 : 1), 'basquet', b.q);
    }
    function dibujar() {
      if (!C) return; c.setTransform(dpr, 0, 0, dpr, 0, 0); var fondo = C(0, 0, 6.4), i, p;
      c.fillStyle = VIO; c.fillRect(0, 0, W, fondo[1]); c.lineCap = 'round';
      conf.forEach(function (f) { if (f[1] > fondo[1]) return; var dx = Math.cos(f[3]) * f[2] / 2, dy = Math.sin(f[3]) * f[2] / 2; c.beginPath(); c.moveTo(f[0] - dx, f[1] - dy); c.lineTo(f[0] + dx, f[1] + dy); c.lineWidth = 9; c.strokeStyle = f[4]; c.stroke(); });
      if (palabra) { var an = Math.min(W * 1.02, 860), k = an / 1000, al = G.LOGO.hp * k; c.save(); c.translate(W / 2 - an / 2, fondo[1] - al - H * 0.035); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = 58; c.strokeStyle = NEGRO; c.stroke(palabra); c.fillStyle = '#D3ECF2'; c.fill(palabra); c.restore(); }
      c.fillStyle = FUC; c.fillRect(0, fondo[1], W, H - fondo[1]); c.fillStyle = 'rgba(16,16,20,.18)'; c.fillRect(0, fondo[1] - 6, W, 6);
      c.beginPath(); [[-2.45, 0], [2.45, 0], [2.45, 5.9], [-2.45, 5.9]].forEach(function (q, i) { p = C(q[0], 0, q[1]); c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); c.fillStyle = '#9FE3EC'; c.fill();
      lin([-2.45, 0, 0], [2.45, 0, 0], 0.09, CREMA); lin([-2.45, 0, 0], [-2.45, 0, 5.9], 0.09, CREMA); lin([2.45, 0, 0], [2.45, 0, 5.9], 0.09, CREMA); lin([-9, 0, 5.9], [9, 0, 5.9], 0.09, CREMA);
      c.beginPath(); for (i = 0; i <= 30; i++) { p = C(Math.cos(PI + i / 30 * PI) * 1.8, 0, Math.sin(PI + i / 30 * PI) * 1.3); c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } c.lineWidth = 0.09 * C(0, 0, 0)[2]; c.strokeStyle = CREMA; c.stroke();
      var B = Z + RA + 0.14; lin([0, 0, B + 1], [0, 3.6, B + 1], 0.26, NEGRO); lin([0, 3.6, B + 1], [0, 3.5, B], 0.16, NEGRO);
      p = C(-1.15, 4.35, B); var q = C(1.15, 2.85, B), lw = 0.1 * p[2]; c.fillStyle = CREMA; c.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = NEGRO; c.strokeRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); var p2 = C(-0.38, 3.75, B), q2 = C(0.38, 3.15, B); c.strokeRect(p2[0], p2[1], q2[0] - p2[0], q2[1] - p2[1]);
      var detras = b.z > Z || (b.vuela && b.y > Y), ce = C(0, Y, Z), rx = RA * ce[2], ry = rx * 0.27;
      function aroB(a, z) { c.beginPath(); c.ellipse(ce[0], ce[1], rx, ry, 0, a, z); c.lineWidth = 0.075 * ce[2]; c.strokeStyle = '#E8431F'; c.stroke(); }
      function malla() { c.lineWidth = 0.028 * ce[2]; c.strokeStyle = CREMA; for (var j = 0; j <= 6; j++) { var a = PI * j / 6, x0 = -Math.cos(a), s = Math.sin(red * 9) * red * 0.1; c.beginPath(); c.moveTo(ce[0] + x0 * rx, ce[1] + Math.sin(a) * ry); c.quadraticCurveTo(ce[0] + (x0 * 0.7 + s) * rx, ce[1] + 0.3 * ce[2], ce[0] + (x0 * 0.5 + s * 2) * rx, ce[1] + (0.62 + red * 0.14) * ce[2]); c.stroke(); } [0.24, 0.45].forEach(function (y) { c.beginPath(); c.ellipse(ce[0], ce[1] + y * ce[2], rx * (0.86 - y * 0.55), ry * 0.7, 0, 0, PI); c.stroke(); }); }
      aroB(PI, 2 * PI); if (detras && b.z > Z + RA * 0.4 && b.y < Y) { pel(); malla(); aroB(0, PI); } else if (b.vuela && b.y <= Y + RB && Math.hypot(b.x, b.z - Z) < RA) { pel(); malla(); aroB(0, PI); } else { malla(); aroB(0, PI); pel(); }
      papel.forEach(function (h) { var dx = Math.cos(h.a) * h.l, dy = Math.sin(h.a) * h.l * Math.cos(h.g); c.beginPath(); c.moveTo(h.x - dx, h.y - dy); c.lineTo(h.x + dx, h.y + dy); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = h.c; c.stroke(); });
    }
    function paso(dt) {
      if (!b.vuela) return; b.ant = b.y; b.vy -= g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.q = G.girar(b.q, 1, 0, 0, -9 * dt);
      var dx = b.x, dz = b.z - Z, h = Math.hypot(dx, dz) || 0.001, px = dx / h * RA, pz = dz / h * RA, nx = dx - px, ny = b.y - Y, nz = dz - pz, d = Math.hypot(nx, ny, nz), R = RB + 0.035;
      if (d < R && d > 0) { nx /= d; ny /= d; nz /= d; var v = b.vx * nx + b.vy * ny + b.vz * nz; if (v < 0) { b.vx -= 1.58 * v * nx; b.vy -= 1.58 * v * ny; b.vz -= 1.58 * v * nz; tiro.toco = true; } b.x = px + nx * R; b.y = Y + ny * R; b.z = Z + pz + nz * R; }
      var B = Z + RA + 0.14; if (b.z + RB > B && b.z < B + 0.3 && Math.abs(b.x) < 1.28 && b.y > 2.7 && b.y < 4.5 && b.vz > 0) { b.z = B - RB; b.vz *= -0.55; tiro.toco = true; }
      if (b.vy < 0 && b.ant > Y && b.y <= Y && Math.hypot(b.x, b.z - Z) < RA - 0.06 && !tiro.gol) { tiro.gol = true; red = 1; b.vx *= 0.3; b.vz *= 0.3; puntos.entro++; puntos.racha++; if (puntos.racha > puntos.record) { puntos.record = puntos.racha; try { localStorage.setItem('goat-record', puntos.record); } catch (e) { /* sin permiso */ } } fiesta(); avisar(puntos, tiro.toco ? 'Adentro.' : 'Limpia. Ni tocó el aro.'); }
      if (b.y < RB) { b.y = RB; b.vy *= -0.62; b.vx *= 0.8; b.vz *= 0.8; if (!tiro.gol && !tiro.fin) { tiro.fin = true; puntos.racha = 0; avisar(puntos, tiro.p < 0.93 ? 'Corta. Con más fuerza.' : Math.abs(tiro.ang) > 0.13 ? 'Se fue de costado. Apuntá al medio.' : tiro.p > 1.08 ? 'Larga. Un poco más suave.' : 'Casi. Otra vez.'); } tiro.pique = (tiro.pique || 0) + 1; if (tiro.pique > 2) { nueva(); } }
    }
    function fiesta() { if (G.quieto()) return; var p = C(0, Y, Z); for (var i = 0; i < 54; i++) { var a = Math.random() * 2 * PI, v = 120 + Math.random() * 360; papel.push({ x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, a: a, g: 0, l: 5 + Math.random() * 7, c: [FUC, TUR, SOL, CREMA, VIO][i % 5] }); } }
    function cuadro(ms) {
      if (!viva) return; var dt = Math.min(0.03, (ms - ult) / 1000 || 0.016); ult = ms; for (var i = 0; i < 4; i++) paso(dt / 4); red *= Math.exp(-3.4 * dt); idea += dt;
      papel = papel.filter(function (h) { h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.a += dt * 5; h.g += dt * 9; return h.y < H + 20; }); dibujar();
      if (vista && (b.vuela || dedo || papel.length || red > 0.01)) requestAnimationFrame(cuadro); else viva = false;
    }
    function despertar() { if (!viva && vista) { viva = true; ult = performance.now(); requestAnimationFrame(cuadro); } }
    // La fuerza del dedo se suaviza: gana quien apunta bien, no quien acierta el milímetro.
    function lanzar(p, ang) { if (b.vuela) return; p = 1 + (Math.max(0.6, Math.min(1.5, p)) - 1) * 0.42; var alto = 1.35, vy = Math.sqrt(2 * g * (Y + alto - b.y)), T = vy / g + Math.sqrt(2 * alto / g), vz = Z / T; b.vy = vy * (0.5 + p * 0.5); b.vz = vz * p; b.vx = Math.tan(ang) * vz * 0.62; b.vuela = true; tiro = { p: p, ang: ang }; puntos.tiros++; despertar(); }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function sobre(p) { if (!C || b.vuela) return false; var q = C(b.x, b.y, b.z); return Math.hypot(p[0] - q[0], p[1] - q[1]) < RB * q[2] * 1.7; }
    cv.addEventListener('pointerdown', function (e) { var p = pos(e); if (!sobre(p)) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } dedo = { id: e.pointerId, h: [[performance.now(), p[0], p[1]]] }; despertar(); });
    cv.addEventListener('touchstart', function (e) { var a = e.touches[0]; if (a && sobre(pos(a))) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointermove', function (e) { var p = pos(e); if (!dedo) { if (e.pointerType === 'mouse') cv.style.cursor = sobre(p) ? 'grab' : ''; return; } dedo.h.push([performance.now(), p[0], p[1]]); if (dedo.h.length > 7) dedo.h.shift(); var q0 = C(0, 0.8, 0); b.x = Math.max(-0.9, Math.min(0.9, (p[0] - W / 2) / q0[2])); b.y = Math.max(RB, Math.min(1.6, 0.8 + (q0[1] - p[1]) / q0[2])); });
    function fin(e) {
      if (!dedo || e.pointerId !== dedo.id) return; var h = dedo.h.filter(function (q) { return performance.now() - q[0] < 130; }); dedo = null; if (h.length < 2 || e.type === 'pointercancel') { nueva(); despertar(); return; }
      var a = h[0], z = h[h.length - 1], dt = Math.max(16, z[0] - a[0]), dy = (a[2] - z[2]) / dt, dx = (z[1] - a[1]) / dt; if (dy < 0.25) { nueva(); despertar(); return; }
      var x0 = b.x; lanzar(dy / 1.25, Math.max(-0.5, Math.min(0.5, Math.atan2(dx, dy)))); b.vx -= x0 / (Z / b.vz) * 0.85;
    }
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { vista = l[l.length - 1].isIntersecting; if (vista) { if (!C) medir(); despertar(); } }, { rootMargin: '120px' }).observe(cv);
    if (window.ResizeObserver) new ResizeObserver(medir).observe(cv);
    avisar(puntos, ''); return { tirar: function () { lanzar(0.9 + Math.random() * 0.24, (Math.random() - 0.5) * 0.24); }, lanzar: lanzar, puntos: puntos, medir: medir };
  };
})();
