/* Ayudas comunes: fechas en hora de Río Gallegos, creación de elementos y WhatsApp. */
(function () {
  'use strict';
  var G = window.G = {}, TZ = 'America/Argentina/Rio_Gallegos';
  G.$ = function (s, r) { return (r || document).querySelector(s); };
  G.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function crear(n, attrs, hijos) {
    for (var k in attrs || {}) {
      var v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    [].concat(hijos == null ? [] : hijos).forEach(function (h) { if (h != null && h !== false) n.append(h); });
    return n;
  }
  G.el = function (t, a, h) { return crear(document.createElement(t), a, h); };
  G.svg = function (t, a, h) { return crear(document.createElementNS(NS, t), a, h); };
  G.vaciar = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  G.quieto = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };

  // ---- fechas: siempre AAAA-MM-DD y minutos del día ----
  var fIso = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  var fHora = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  G.DIAS = DIAS; G.CORTOS = CORTOS; G.MESES = MESES;
  G.hoy = function () { return fIso.format(new Date()); };
  G.ahora = function () { var p = fHora.format(new Date()).split(':'); return (+p[0] % 24) * 60 + +p[1]; };
  function d(iso) { return new Date(iso + 'T12:00:00Z'); }
  G.sumar = function (iso, n) { var x = d(iso); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  G.dow = function (iso) { return d(iso).getUTCDay(); };
  G.hhmm = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
  G.min = function (t) { var p = String(t).split(':'); return +p[0] * 60 + +p[1]; };
  G.fCorta = function (iso) { var h = G.hoy(); return iso === h ? 'Hoy' : iso === G.sumar(h, 1) ? 'Mañana' : CORTOS[G.dow(iso)] + ' ' + +iso.slice(8); };
  G.fLarga = function (iso) { return DIAS[G.dow(iso)] + ' ' + +iso.slice(8) + ' de ' + MESES[+iso.slice(5, 7) - 1]; };
  G.fNum = function (iso) { return iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); };
  G.pesos = function (n) { return '$ ' + Math.round(n).toLocaleString('es-AR'); };
  G.may = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  G.wa = function (num, txt) { return 'https://wa.me/' + num + (txt ? '?text=' + encodeURIComponent(txt) : ''); };
  // Celular argentino: se acepta como lo escribe la gente y se guarda solo con números.
  G.tel = function (t) { var s = String(t || '').replace(/\D/g, '').replace(/^54/, '').replace(/^9(?=\d{10}$)/, '').replace(/^0/, ''); return s.length === 10 ? s : null; };

  // ---- íconos: un solo trazo, mismo grosor ----
  var I = {
    wa: 'M4 20l1.300-4A8 8 0 1 1 8.300 18.900zM9 8.700c.3 3 3 5.700 6 6l.9-1.700-2.200-1.100-.9.900c-.9-.4-1.700-1.200-2.100-2.100l.9-.9L10.500 7.700z',
    der: 'M5 12h14M13 6l6 6-6 6', izq: 'M19 12H5M11 6l-6 6 6 6', cerrar: 'M6 6l12 12M18 6L6 18', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14',
    ok: 'M5 12.500l4.500 4.500L19 7.500', reloj: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', pin: 'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    menu: 'M4 8h16M4 16h16', buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.500 16.500L21 21', sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.400 1.400M17.600 17.600L19 19M19 5l-1.400 1.400M6.400 17.600L5 19',
    lista: 'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01', cancha: 'M4 5h16v14H4zM12 5v14M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', tarjeta: 'M3.500 6h17v12h-17zM3.500 10h17M7 14.500h3', estrella: 'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z',
    enlace: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.200 1.200M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.200-1.200',
    bandeja: 'M4 13l3-8h10l3 8v6H4zM4 13h5l1.500 3h3L15 13h5', gente: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 3-6 6.500-6s6.500 2.500 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.800 3.500 5.500', ajustes: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', candado: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', ig: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.200 6.800h.01'
  };
  G.icono = function (n) { return G.svg('svg', { viewBox: '0 0 24 24', class: 'ico', 'aria-hidden': 'true' }, [G.svg('path', { d: I[n] })]); };
})();
