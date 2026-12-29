/* El mural de la cancha de básquet, para pintarlo con el dedo. Está dibujado por código a partir del real. */
(function () {
  'use strict';
  var G = window.G, PI = Math.PI, NEGRO = '#101014', MAG = '#D944B2', TEAL = '#1E9DB4', NAR = '#F7A02B', VIO = '#6A35B5', HIELO = '#D3ECF2', PARED = '#DCD6DE', LAPIZ = '#4A4452';
  function azar(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* Dibuja la pared entera. color = false: solo el boceto a lápiz sobre la chapa. */
  function pared(c, W, H, color) {
    var ancho = W > 700, r = azar(23), i, j, gx = ancho ? W * 0.29 : W / 2, alto = ancho ? H * 0.78 : Math.min(H * 0.56, W * 0.78), gy = ancho ? H * 0.9 : H * 0.045 + alto, L = G.LOGO, largo = Math.hypot(W, H);
    function linea(x0, y0, x1, y1, w, col) { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); if (color) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); return; } c.lineWidth = w * 0.92; c.strokeStyle = '#CBC4CF'; c.stroke(); }
    c.fillStyle = color ? MAG : PARED; c.fillRect(0, 0, W, H);
    // Rayos: manojos de trazos parejos con puntas desparejas, como brochazos que salen de atrás de la cabra.
    [[-2.72, VIO, 5], [-2.42, TEAL, 6], [-2.1, NAR, 4], [-1.02, NAR, 5], [-0.72, TEAL, 7], [-0.42, VIO, 6], [-0.14, NAR, 4], [2.86, NAR, 4], [0.24, TEAL, 5], [2.55, TEAL, 5]].forEach(function (b) {
      var g = Math.max(13, alto * 0.052), cy = gy - alto * 0.5;
      for (j = 0; j < b[2]; j++) { var d = (j - (b[2] - 1) / 2) * g * 0.9, z = largo * (0.42 + r() * 0.42), nx = -Math.sin(b[0]) * d, ny = Math.cos(b[0]) * d; linea(gx + nx, cy + ny, gx + nx + Math.cos(b[0]) * z, cy + ny + Math.sin(b[0]) * z, g, b[1]); }
    });
    for (i = 0; i < W * H / 3400; i++) { var x = r() * W, y = r() * H, a = Math.atan2(y - gy + alto * 0.5, x - gx), m = 5 + r() * 11; c.beginPath(); c.ellipse(x, y, m * 1.7, m * 0.8, a, 0, 2 * PI); c.fillStyle = color ? [NAR, VIO, TEAL, NAR][i % 4] : '#D2CBD5'; c.fill(); }
    // La cabra
    var k = alto / L.hc, cab = new Path2D(L.cabra); c.save(); c.translate(gx - 400 * k, gy - alto); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = color ? 58 : 20; c.strokeStyle = color ? NEGRO : LAPIZ; c.stroke(cab); c.fillStyle = color ? NEGRO : '#ABA4B2'; (L.cabra.match(/M[^M]*/g) || []).forEach(function (d) { c.fill(new Path2D(d)); }); c.fillStyle = color ? TEAL : PARED; c.fill(cab, 'evenodd'); c.restore();
    // GREATEST OF ALL TIME
    var T = ancho ? ['GREATEST', 'OF', 'ALL', 'TIME'] : ['GREATEST', 'OF ALL TIME'], max = ancho ? W * 0.34 : W * 0.88, px, tx = ancho ? W * 0.75 : W / 2; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    if (ancho) { px = 100; c.font = px + 'px "Archivo Black", sans-serif'; px = Math.min(H * 0.235, 100 * max / c.measureText('GREATEST').width); } else px = 0;
    var ty = ancho ? H / 2 - px * 0.98 * 2 + px * 0.86 : gy + H * 0.045;
    T.forEach(function (t) { var p = px; if (!p) { c.font = '100px "Archivo Black", sans-serif'; p = Math.min(100 * max / c.measureText(t).width, H * 0.15); ty += p * 0.84; } c.font = p + 'px "Archivo Black", sans-serif'; c.lineWidth = color ? p * 0.24 : Math.max(4, p * 0.09); c.strokeStyle = color ? NEGRO : LAPIZ; c.strokeText(t, tx, ty); c.fillStyle = color ? HIELO : PARED; c.fillText(t, tx, ty); ty += px ? px * 0.98 : p * 0.2; });
    // Las juntas de la chapa
    c.strokeStyle = color ? 'rgba(16,16,20,.2)' : 'rgba(16,16,20,.13)'; c.lineWidth = 1.5; var paso = ancho ? W / 6 : W / 3; for (i = 1; i * paso < W - 5; i++) { c.beginPath(); c.moveTo(i * paso, 0); c.lineTo(i * paso, H); c.stroke(); } c.beginPath(); c.moveTo(0, H * 0.52); c.lineTo(W, H * 0.52); c.stroke();
    return { gx: gx, gy: gy, alto: alto };
  }
  G.pared = pared;

  G.mural = function (cv, lata, avisar) {
    var c = cv.getContext('2d'), pint = document.createElement('canvas'), pin = pint.getContext('2d'), mancha = document.createElement('canvas'), man = mancha.getContext('2d'), W = 0, H = 0, d = 1, info, celdas = {}, total = 1, listo = false, vista = false, mostro = false, ult = null, chorros = [], viva = false, corre = 0, brillo = -1, papel = [], NX = 14, NY = 12, sucio = false;
    // Guardamos sólo la cobertura, en proporción a la pared. No se acumulan puntos por cada pasada.
    var mascara = document.createElement('canvas'), capa = mascara.getContext('2d');
    mascara.width = NX * 20; mascara.height = NY * 20;
    function medir(forzar) {
      var r = cv.getBoundingClientRect(); if (!r.width || (!forzar && Math.round(r.width) === Math.round(W) && Math.round(r.height) === Math.round(H))) return;
      if (!W && G.quieto()) listo = true;
      d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; [cv, pint].forEach(function (x) { x.width = Math.round(W * d); x.height = Math.round(H * d); }); pin.setTransform(d, 0, 0, d, 0, 0); info = pared(pin, W, H, true); total = NX * NY;
      ult = null; chorros = [];
      if (listo) { entero(); decir(); return; }
      c.setTransform(d, 0, 0, d, 0, 0); pared(c, W, H, false);
      if (sucio) {
        pin.globalCompositeOperation = 'destination-in'; pin.drawImage(mascara, 0, 0, W, H); entero();
        pin.globalCompositeOperation = 'source-over'; pared(pin, W, H, true);
      }
    }
    function decir() { var n = Object.keys(celdas).length; avisar(listo ? 1 : Math.min(0.99, n / (total * 0.86)), listo); }
    function borrar() { listo = sucio = false; capa.clearRect(0, 0, mascara.width, mascara.height); celdas = {}; chorros = []; papel = []; brillo = -1; ult = null; c.setTransform(d, 0, 0, d, 0, 0); pared(c, W, H, false); decir(); }
    function entero() { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(pint, 0, 0); }
    /* Una nube de aerosol: un pedazo del mural pintado, con el borde esfumado y salpicaduras. */
    function nube(x, y, R) {
      var n = Math.ceil(R * 2 * d), g; if (mancha.width !== n) { mancha.width = n; mancha.height = n; } man.setTransform(1, 0, 0, 1, 0, 0); man.globalCompositeOperation = 'source-over'; man.clearRect(0, 0, n, n); man.drawImage(pint, -(x - R) * d, -(y - R) * d); man.globalCompositeOperation = 'destination-in'; g = man.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.58, 'rgba(0,0,0,.92)'); g.addColorStop(1, 'rgba(0,0,0,0)'); man.fillStyle = g; man.fillRect(0, 0, n, n);
      capa.drawImage(mancha, (x - R) * mascara.width / W, (y - R) * mascara.height / H, 2 * R * mascara.width / W, 2 * R * mascara.height / H);
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mancha, (x - R) * d, (y - R) * d); c.setTransform(d, 0, 0, d, 0, 0);
      c.save(); c.beginPath(); for (var i = 0; i < 9; i++) { var a = Math.random() * 2 * PI, l = R * (0.8 + Math.random() * 0.75), q = 0.8 + Math.random() * 2.2, px = x + Math.cos(a) * l, py = y + Math.sin(a) * l; c.moveTo(px + q, py); c.arc(px, py, q, 0, 2 * PI); } c.clip(); c.drawImage(pint, 0, 0, W, H); c.restore();
      var gx = W / NX, gy = H / NY, u, v; for (u = Math.max(0, Math.floor((x - R * 0.8) / gx)); u < NX && u * gx < x + R * 0.8; u++) for (v = Math.max(0, Math.floor((y - R * 0.8) / gy)); v < NY && v * gy < y + R * 0.8; v++) if (Math.hypot((u + 0.5) * gx - x, (v + 0.5) * gy - y) < R * 0.95) celdas[u + '/' + v] = 1;
    }
    function radio() { return Math.max(38, Math.min(84, W * 0.115)); }
    function pintar(x, y) {
      if (listo || !W) return; var R = radio(), a = ult || [x, y], l = Math.hypot(x - a[0], y - a[1]), n = Math.max(1, Math.min(24, Math.ceil(l / (R * 0.38)))), i; for (i = 1; i <= n; i++) nube(a[0] + (x - a[0]) * i / n, a[1] + (y - a[1]) * i / n, R); ult = [x, y]; sucio = true;
      if (chorros.length < 14 && Math.random() < 0.07 && y < H * 0.8) { var p; try { p = pin.getImageData(Math.round(x * d), Math.round(y * d), 1, 1).data; } catch (e) { p = null; } if (p) chorros.push({ x: x + (Math.random() - 0.5) * R, y: y + R * 0.3, f: y + R * 0.3 + 26 + Math.random() * 70, w: 3 + Math.random() * 3.5, c: 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')' }); }
      poner(x, y); decir(); if (Object.keys(celdas).length > total * 0.86) terminar(); despertar();
    }
    function poner(x, y) { lata.style.transform = 'translate(' + (x + 8) + 'px,' + (y - 14) + 'px)'; lata.classList.add('si'); clearTimeout(poner.t); poner.t = setTimeout(function () { lata.classList.remove('si'); }, 700); }
    function terminar() { if (listo) return; if (!W) medir(); if (!W || listo) return; listo = true; mostro = true; lata.classList.remove('si'); corre = 0; chorros = []; if (G.quieto() || !window.IntersectionObserver) { entero(); decir(); return; } brillo = 0; for (var i = 0; i < 90; i++) { var a = Math.random() * 2 * PI, v = 160 + Math.random() * 520; papel.push({ x: info.gx, y: info.gy - info.alto * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 240, a: a, l: 5 + Math.random() * 8, c: ['#F238AB', '#10CDDD', '#FFC52E', '#FFFBF6', VIO][i % 5] }); } decir(); cv.dispatchEvent(new CustomEvent('pintado')); despertar(); }
    // Para que se entienda sin leer: al llegar, una lata pinta sola media cara.
    function muestra(t) { var u = t / 2.5, a = info.alto; return [info.gx + Math.sin(u * PI * 5) * a * 0.42, info.gy - a * 0.92 + u * a * 0.62]; }
    var antes = 0, tm = 0;
    function cuadro(ms) {
      if (!vista) { viva = false; return; } var dt = Math.min(0.04, (ms - antes) / 1000 || 0.016); antes = ms;
      if (corre) { tm += dt; if (tm >= 2.5) { corre = 0; ult = null; } else { var p = muestra(tm); pintar(p[0], p[1]); } }
      c.setTransform(d, 0, 0, d, 0, 0); chorros = chorros.filter(function (q) { var y = Math.min(q.f, q.y + dt * 62); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x, y); c.lineWidth = q.w; c.lineCap = 'round'; c.strokeStyle = q.c; c.stroke(); q.y = y; return y < q.f; });
      if (brillo >= 0) {
        brillo += dt; if (brillo < 0.55) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.16; c.drawImage(pint, 0, 0); c.globalAlpha = 1; } else { entero(); c.setTransform(d, 0, 0, d, 0, 0); destello((brillo - 0.6) / 0.8); papel = papel.filter(function (h) { h.vy += 880 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.a += dt * 6; var dx = Math.cos(h.a) * h.l, dy = Math.sin(h.a) * h.l; c.beginPath(); c.moveTo(h.x - dx, h.y - dy); c.lineTo(h.x + dx, h.y + dy); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = h.c; c.stroke(); return h.y < H + 20; }); if (brillo > 1.6 && !papel.length) { brillo = -1; entero(); } }
      }
      if (corre || chorros.length || brillo >= 0) requestAnimationFrame(cuadro); else viva = false;
    }
    function destello(k) { if (k <= 0 || k >= 1) return; var e = info.alto / G.LOGO.hc, x = info.gx + (-170 + 355 * k) * e, y = info.gy - info.alto + 352 * e, r = 96 * Math.sin(k * PI) * e; c.save(); c.translate(x, y); c.rotate(k * 1.5); c.beginPath(); for (var i = 0; i < 8; i++) { var q = i % 2 ? r * 0.2 : r, b = i * PI / 4; c[i ? 'lineTo' : 'moveTo'](Math.cos(b) * q, Math.sin(b) * q); } c.closePath(); c.fillStyle = '#FFFBF6'; c.fill(); c.restore(); }
    function despertar() { if (!viva && vista) { viva = true; antes = performance.now(); requestAnimationFrame(cuadro); } }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) { if (!e.isPrimary || listo) return; mostro = true; corre = 0; ult = null; var p = pos(e); pintar(p[0], p[1]); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } });
    // De lado a lado pinta; de arriba abajo la página se mueve siempre (touch-action: pan-y). El mural ocupa casi toda la pantalla: nadie puede quedar trabado acá.
    cv.addEventListener('pointermove', function (e) { if (!e.isPrimary) return; if (corre && e.pointerType === 'mouse' && !e.buttons) return; var p = pos(e); if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) pintar(p[0], p[1]); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function (e) { if (!e.isPrimary) return; if (!corre) ult = null; }); });
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { var x = l[l.length - 1]; vista = x.isIntersecting; if (!vista) return; if (!W) medir(); if (x.intersectionRatio > 0.45 && !sucio && !mostro && !G.quieto() && !listo) { mostro = true; tm = 0; ult = null; corre = 1; } despertar(); }, { threshold: [0, 0.5] }).observe(cv);
    // Se prepara recién cuando falta poco para llegar: así no demora la portada.
    if (window.IntersectionObserver && !G.quieto()) { var cerca = new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting) { cerca.disconnect(); medir(); } }, { rootMargin: '900px' }); cerca.observe(cv); } else medir();
    if (window.ResizeObserver) new ResizeObserver(function () { if (W) medir(); }).observe(cv);
    if (document.fonts && document.fonts.load) document.fonts.load('100px "Archivo Black"', 'GREATEST').then(function () { if (W && !sucio) medir(true); });
    return { todo: function () { if (listo) borrar(); else terminar(); }, pintar: pintar, soltar: function () { ult = null; }, estado: function () { return { listo: listo, celdas: Object.keys(celdas).length }; } };
  };
})();
