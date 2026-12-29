/* La web pública: portada, reservas, inscripciones, eventos, novedades y contacto. */
(function () {
  'use strict';
  var G = window.G, $ = G.$, $$ = G.$$, el = G.el, sitio = null, dep = 'padel', quien = { nombre: '', tel: '' }, cancha, linea;
  function clave() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
  function btn(t, c, f, ico) { return el('button', { type: 'button', class: 'btn ' + c, onclick: f }, [ico ? G.icono(ico) : null, el('span', { text: t })]); }

  /* ---------- Logo ---------- */
  G.logo = function (cabra, palabra) {
    var L = G.LOGO, alto = L.hp - L.cy + 0;
    return G.svg('svg', { viewBox: '0 ' + L.cy + ' 1000 ' + alto, 'aria-hidden': 'true' }, [G.svg('path', { d: L.palabra, fill: palabra, 'fill-rule': 'evenodd' }), G.svg('path', { d: L.cabra, fill: cabra, 'fill-rule': 'evenodd', transform: 'translate(' + L.cx + ' ' + L.cy + ') scale(' + L.k + ')' })]);
  };

  /* ---------- Hoja que sube desde abajo: se baja con el dedo ---------- */
  var hoja, dentro, volverA, origenTurno;
  function abrir(titulo, nodos, mantener) {
    hoja.actualizar = null; dentro.onkeydown = null;
    var cab = el('div', { class: 'agarre' }, [el('h2', { id: 'hoja-tit', tabindex: '-1', text: titulo }), el('button', { type: 'button', class: 'x', 'aria-label': 'Cerrar', onclick: function () { hoja.close(); } }, [G.icono('cerrar')])]);
    G.vaciar(dentro).append(cab); nodos.forEach(function (n) { if (n) dentro.append(n); }); dentro.scrollTop = 0; arrastre(cab);
    if (!hoja.open) { volverA = document.activeElement; origenTurno = volverA && volverA.closest('#t-horas,#tab-turnos'); hoja.style.setProperty('--baja', '0px'); hoja.showModal(); } else if (!mantener) $('#hoja-tit').focus({ preventScroll: true });
  }
  G.abrirHoja = abrir; G.cerrarHoja = function () { hoja.close(); };
  function arrastre(cab) {
    var y0 = null, h = [];
    cab.addEventListener('pointerdown', function (e) { if (e.target.closest('.x') || innerWidth >= 700) return; y0 = e.clientY; h = [[performance.now(), y0]]; hoja.classList.add('arrastra'); try { cab.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } });
    cab.addEventListener('pointermove', function (e) { if (y0 === null) return; var d = e.clientY - y0; h.push([performance.now(), e.clientY]); if (h.length > 6) h.shift(); hoja.style.setProperty('--baja', (d > 0 ? d : d * 0.18) + 'px'); });
    function fin(e) { if (y0 === null) return; var d = e.clientY - y0, a = h[0], z = h[h.length - 1], v = (z[1] - a[1]) / Math.max(16, z[0] - a[0]); y0 = null; hoja.classList.remove('arrastra'); hoja.style.setProperty('--baja', '0px'); if (e.type !== 'pointercancel' && v > -0.2 && (d > hoja.offsetHeight * 0.35 || (v > 0.5 && d > 24))) hoja.close(); }
    cab.addEventListener('pointerup', fin); cab.addEventListener('pointercancel', fin);
  }

  /* ---------- Piezas de formulario ---------- */
  function campo(id, etq, at, ayuda) { var i = el(at.tag || 'input', Object.assign({ id: id, 'aria-describedby': id + '-mal' }, at, { tag: null })), n = el('div', { class: 'campo' }, [el('label', { for: id, text: etq }), i, ayuda ? el('span', { text: ayuda }) : null, el('span', { class: 'mal', id: id + '-mal' })]); i.addEventListener('input', function () { $('.mal', n).textContent = ''; }); return n; }
  function valor(id) { var i = document.getElementById(id); return i ? i.value : ''; }
  function mal(id, t) { var n = document.getElementById(id + '-mal'); if (n) n.textContent = t; var i = document.getElementById(id); if (i) i.focus(); }
  function personales() { return [campo('p-nombre', 'Tu nombre', { type: 'text', autocomplete: 'name', maxlength: 60, value: quien.nombre, enterkeyhint: 'next' }), campo('p-tel', 'Tu celular', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 20, value: quien.tel, placeholder: '2966 123456', enterkeyhint: 'send' })]; }
  /* ---------- Privacidad: se abre desde el pie y desde cada formulario, sin perder lo escrito ---------- */
  function cuidado(envio) {
    return el('button', { type: 'button', class: 'priv', text: 'Cómo cuidamos tus datos', onclick: function () {
      if (envio.disabled) return;
      var antes = Array.prototype.slice.call(dentro.childNodes), tecla = dentro.onkeydown, act = hoja.actualizar, y = dentro.scrollTop;
      privacidad(function () { dentro.replaceChildren.apply(dentro, antes); dentro.onkeydown = tecla; hoja.actualizar = act; dentro.scrollTop = y; $('.priv', dentro).focus({ preventScroll: true }); });
    } });
  }
  function privacidad(volver) {
    function parte(t, l) { return el('div', null, [el('h3', { text: t }), el('ul', null, l.map(function (x) { return el('li', { text: x }); }))]); }
    abrir('Cómo cuidamos tus datos', [el('div', { class: 'politica' }, [
      G.db.demo ? parte('En esta demostración', ['Lo que escribís queda solo en este dispositivo. No se le envía a GOAT ni a nadie.', 'Usá nombres y números inventados.', 'Para borrarlo: Ver el panel, Más, Volver a los datos de ejemplo.', 'La página no usa publicidad ni mide tus visitas.']) : null,
      G.db.demo ? el('p', { class: 'aviso', text: 'Lo que sigue es un borrador para la página real. Lo tiene que revisar y aprobar GOAT.' }) : null,
      parte('Qué se pide', ['Tu nombre y tu celular, para responderte.', 'De los chicos, solo la edad. Los datos los carga un adulto.', 'Para eventos: la fecha, cuántos van y, si es un curso, el colegio.']),
      parte('Para qué se usan', ['Para confirmar turnos, vacantes y eventos. No para venderlos ni para publicidad.', 'Los ve solo el personal de GOAT que atiende las reservas.', 'Si elegís escribir por WhatsApp, esa conversación sigue las reglas de WhatsApp.']),
      parte('Tus derechos', ['Podés pedirle a GOAT ver, corregir o borrar tus datos, por WhatsApp al ' + tel(sitio.ajustes.wa) + '.', 'En Argentina los protege la Ley 25.326. El organismo de control es la Agencia de Acceso a la Información Pública.'])
    ]), btn(volver ? 'Volver al formulario' : 'Listo', 'negro', function () { if (volver) volver(); else hoja.close(); })]);
  }
  function revisar() { var n = valor('p-nombre').trim(), t = valor('p-tel'); quien = { nombre: n, tel: t }; if (n.length < 2 || /[<>@\/\d]/.test(n)) { mal('p-nombre', G.MSG.nombre); return false; } if (!G.tel(t)) { mal('p-tel', G.MSG.tel); return false; } return true; }
  function pasito(v, min, max, nom, alCambiar) { var b = el('b', { 'aria-live': 'polite', text: v }), m = el('button', { type: 'button', 'aria-label': 'Restar ' + nom }, [G.icono('menos')]), p = el('button', { type: 'button', 'aria-label': 'Sumar ' + nom }, [G.icono('mas')]); function pon(x) { v = Math.max(min, Math.min(max, x)); b.textContent = v; m.disabled = v <= min; p.disabled = v >= max; } m.onclick = function () { pon(v - 1); alCambiar(v); }; p.onclick = function () { pon(v + 1); alCambiar(v); }; pon(v); return el('div', { class: 'pasito' }, [m, b, p]); }
  // El enlace es público: nadie tiene que creer que reservó de verdad.
  function aclara() { return G.db.demo ? el('p', { class: 'aclara', text: 'Esto es una demostración: a GOAT no le llegó nada. El pedido quedó solo en este dispositivo.' }) : null; }
  function error(caja, e) { G.vaciar(caja).append(el('p', { class: 'aviso error', role: 'alert', text: G.msg(e) })); }

  /* ---------- WhatsApp ---------- */
  function whatsapp(cual, txt) {
    var num = cual === 'padel' ? sitio.ajustes.waPadel : sitio.ajustes.wa;
    if (!G.db.demo) { window.open(G.wa(num, txt), '_blank', 'noopener'); return; }
    var m = el('p', { class: 'mensaje', text: txt }), b = btn('Copiar el mensaje', 'negro', function () { var o = $('span', b); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { o.textContent = 'Copiado'; }, function () { getSelection().selectAllChildren(m); o.textContent = 'Seleccionado'; }); });
    abrir('Así se abre WhatsApp', [el('p', { text: 'En la página publicada, este botón abre el chat del ' + tel(num) + ' con el mensaje escrito. En la demostración no se le escribe a GOAT.' }), m, b]);
  }
  function tel(n) { return n.replace(/^549(2966)/, '$1 '); }

  /* ---------- Reservar ---------- */
  var T = {};
  function reservar(f) { T = { dep: f.dep, fecha: f.fecha, franja: f, personas: 1, clave: clave() }; datosTurno(); }
  /* Días y horas: la misma pieza arma la sección de la página y la hoja de "Cambiar el horario". */
  function mostrarSeleccion(lista) {
    var b = $('[aria-pressed="true"]', lista); if (!b) return;
    var r = b.getBoundingClientRect(), c = lista.getBoundingClientRect();
    if (r.left < c.left || r.right > c.right) lista.scrollLeft += r.left - c.left - (c.width - r.width) / 2;
  }
  function agenda(st, alElegir) {
    var h = G.hoy(), dias = el('div', { class: 'dias', role: 'group', 'aria-label': 'Día' }), horas = el('div', { class: 'horas', 'aria-live': 'polite' }), i, firma = ''; if (!st.fecha || st.fecha < h) st.fecha = h;
    for (i = 0; i < 15; i++) (function (f) { dias.append(el('button', { type: 'button', 'aria-pressed': String(f === st.fecha), 'aria-label': G.fLarga(f), onclick: function () { seleccionar(f); } }, [f === h ? 'Hoy' : G.may(G.CORTOS[G.dow(f)]), el('b', { text: +f.slice(8) })])); })(G.sumar(h, i));
    function seleccionar(f) {
      st.fecha = f; limpiar(); $$('button', dias).forEach(function (b, j) { b.setAttribute('aria-pressed', String(G.sumar(h, j) === f)); }); mostrarSeleccion(dias); cargar();
    }
    function limpiar() { firma = ''; G.vaciar(horas); }
    function cargar() {
      var pedido = st.fecha + st.dep; return G.db.franjas(st.dep, st.fecha).then(function (l) {
        if (pedido !== st.fecha + st.dep) return; var nueva = pedido + JSON.stringify(l); if (nueva === firma) return; firma = nueva;
        G.vaciar(horas); if (!l.some(function (x) { return x.quedan > 0; })) { horas.append(el('p', { class: 'aviso', text: (l.length ? 'Ese día está completo. ' : 'Ese día ya no quedan horarios. ') + 'Probá con el siguiente.' })); if (!l.length) return; }
        [['Mañana', 0, 720], ['Tarde', 720, 1140], ['Noche', 1140, 1440]].forEach(function (p) {
          var g = l.filter(function (x) { return x.ini >= p[1] && x.ini < p[2]; }); if (!g.length) return;
          horas.append(el('div', null, [el('h3', { text: p[0] }), el('ul', null, g.map(function (x) { return el('li', null, [el('button', { type: 'button', disabled: x.quedan < 1, 'aria-label': G.hhmm(x.ini) + (x.quedan < 1 ? ', ocupado' : x.cupo > 1 ? ', quedan ' + x.quedan + ' lugares' : ', libre'), onclick: function () { x.dep = st.dep; alElegir(x); } }, [G.hhmm(x.ini), x.cupo > 1 && x.quedan > 0 ? el('small', { text: x.quedan === 1 ? '1 lugar' : x.quedan + ' lugares' }) : null])]); }))]));
        });
      });
    }
    return { dias: dias, horas: horas, cargar: cargar, limpiar: limpiar, hoy: h, seleccionar: seleccionar };
  }
  function ofrecido(id) { return sitio.espacios.find(function (e) { return e.activo && e.deportes.indexOf(id) >= 0; }); }
  function deportes() { return G.DEPORTES.filter(function (d) { return ofrecido(d.id); }); }
  function elegirHora(foco) {
    if (!ofrecido(T.dep)) T.dep = dep;
    var oferta = deportes(), fichas = el('div', { class: 'fichas', role: 'group', 'aria-label': 'Deporte' }, oferta.map(function (d) { return el('button', { type: 'button', class: 'ficha', 'aria-pressed': String(d.id === T.dep), text: d.nombre, onclick: function () { T.dep = d.id; T.franja = null; if (d.id !== dep) elegir(d.id); elegirHora(); } }); })), a = agenda(T, function (x) { T.franja = x; datosTurno(); });
    abrir('Elegí día y hora', [fichas, a.dias, a.horas], foco); a.cargar(); mostrarSeleccion(a.dias);
    hoja.actualizar = function () { if (a.hoy !== G.hoy() || oferta.length !== deportes().length || oferta.some(function (d) { return !ofrecido(d.id); })) elegirHora(); else a.cargar(); };
  }
  /* La sección de turnos: lo más importante de la página, a la vista y sin abrir nada. */
  var S = { dep: dep, fecha: null }, fija = null;
  function turnos() {
    if (!fija || fija.hoy !== G.hoy()) { fija = agenda(S, function (x) { reservar(x); }); G.vaciar($('#t-dias')).append(fija.dias); G.vaciar($('#t-horas')).append(fija.horas); mostrarSeleccion(fija.dias); }
    $$('.deporte').forEach(function (b) { var id = b.dataset.cancha, e = ofrecido(id); b.hidden = !e; b.setAttribute('aria-pressed', String(id === dep)); if (e) $('small', b).textContent = e.dur + ' minutos' + (e.precio ? ', ' + G.pesos(e.precio) : ''); });
    if (S.dep !== dep) { S.dep = dep; fija.limpiar(); mostrarSeleccion($('#deportes')); } $('#agenda-de').textContent = 'Horarios de ' + G.dep(dep).nombre.toLowerCase() + '. En turquesa, los libres.'; return fija.cargar();
  }
  function resumen(f) { return el('div', { class: 'marcadorcito' }, [el('p', { text: G.dep(f.dep).nombre + ', ' + G.fLarga(f.fecha) }), el('b', { text: G.hhmm(f.ini) }), el('small', { text: f.nombre + ', ' + (f.fin - f.ini) + ' minutos' + (f.precio ? ', ' + G.pesos(f.precio) : '. El precio te lo confirma GOAT') + '.' })]); }
  function datosTurno() {
    var f = T.franja, avisos = el('div'), b = btn('Pedir el turno', 'fucsia', enviar), r = sitio.ajustes.retencion;
    if (S.fecha !== f.fecha) fija.seleccionar(f.fecha);
    T.personas = f.cupo > 1 ? Math.min(T.personas, f.quedan) : 1;
    var pers = f.cupo > 1 ? el('div', { class: 'chico-cab' }, [el('span', { text: '¿Cuántos van?' }), pasito(T.personas, 1, f.quedan, 'personas', function (v) { T.personas = v; })]) : null;
    abrir('Tus datos', [resumen(f), el('button', { type: 'button', class: 'volver', text: 'Cambiar el horario', onclick: function () { if (b.disabled) return; revisarSuave(); T.fecha = f.fecha; elegirHora(); } }), pers].concat(personales(), [el('p', { text: (G.db.demo ? 'Demostración sin reservas reales. ' : '') + (f.auto ? 'Confirmación automática.' : 'Te guardamos el lugar ' + (Date.parse(f.fecha + 'T' + G.hhmm(f.ini) + ':00-03:00') - Date.now() < r * 6e4 ? 'hasta la hora del turno' : r % 60 ? r + ' minutos' : r === 60 ? '1 hora' : r / 60 + ' horas') + ' mientras GOAT lo confirma.') }), cuidado(b), avisos, b]));
    enter(enviar);
    function enviar() {
      if (b.disabled || !revisar()) return; b.disabled = true; $('span', b).textContent = 'Enviando…';
      G.db.pedirTurno({ clave: T.clave, espacio: f.espacio, deporte: f.dep, fecha: f.fecha, ini: f.ini, fin: f.fin, precio: f.precio, auto: f.auto, retencion: r, personas: T.personas, nombre: quien.nombre, tel: quien.tel }).then(function (x) { if (hoja.open && b.isConnected) listoTurno(f, x); }, function (e) {
        if (!hoja.open || !b.isConnected) return;
        b.disabled = false; $('span', b).textContent = 'Pedir el turno'; error(avisos, e); if (e.code !== 'ocupado') return; T.clave = clave();
        G.db.franjas(f.dep, f.fecha).then(function (l) { l = l.filter(function (y) { return y.quedan > 0; }).sort(function (a, c) { return Math.abs(a.ini - f.ini) - Math.abs(c.ini - f.ini); }).slice(0, 4); if (l.length) avisos.append(el('div', { class: 'fichas' }, l.map(function (y) { return el('button', { type: 'button', class: 'ficha', text: G.hhmm(y.ini), onclick: function () { if (b.disabled) return; revisarSuave(); y.dep = f.dep; T.franja = y; datosTurno(); } }); }))); });
      });
    }
  }
  function revisarSuave() { if (document.getElementById('p-nombre')) quien = { nombre: valor('p-nombre'), tel: valor('p-tel') }; }
  function enter(f) { dentro.onkeydown = function (e) { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); f(); } }; }
  function listoTurno(f, x) {
    var txt = '¡Hola, GOAT! Hice la solicitud ' + x.codigo + ' para ' + G.dep(f.dep).nombre.toLowerCase() + ' el ' + G.fLarga(f.fecha) + ' a las ' + G.hhmm(f.ini) + '. ¿Me confirman si quedó reservado?', si = x.estado === 'confirmado';
    if (si) txt = txt.replace('¿Me confirman si quedó reservado?', 'El turno figura confirmado.');
    abrir(si ? 'Turno confirmado' : 'Recibimos tu solicitud', [el('div', { class: 'marcadorcito codigo' }, [el('p', { text: G.dep(f.dep).nombre + ', ' + G.fLarga(f.fecha) + ', ' + G.hhmm(f.ini) }), el('b', { text: x.codigo }), el('small', { text: 'Guardá este código.' })]), aclara(),
      el('p', { class: 'aviso' + (si ? ' bien' : ''), text: si ? (G.db.demo ? (f.auto ? 'Confirmación automática de ejemplo.' : 'Turno confirmado en la demostración.') : 'Te esperamos en GOAT.') : 'GOAT tiene que confirmar el turno. El lugar queda guardado hasta las ' + new Date(x.vence).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Rio_Gallegos' }) + '.' }),
      el('div', { class: 'botones' }, [G.db.demo && G.verPedido ? btn('Ver cómo le llega a GOAT', 'fucsia', function () { hoja.close(); G.verPedido(x.codigo); }) : null, btn('Avisar por WhatsApp', 'negro', function () { whatsapp('general', txt); }, 'wa'), si ? calendario(f, x.codigo) : null, btn('Listo', 'tenue', function () { hoja.close(); })])]);
    var codigo = $('.codigo', hoja);
    hoja.actualizar = function () {
      G.db.estado(x.codigo).then(function (r) {
        if (!hoja.open || !codigo.isConnected) return;
        if (!r || (r.estado !== 'confirmado' && r.estado !== 'pendiente')) {
          abrir(r ? 'Turno ' + r.estado : 'Pedido no encontrado', [codigo, aclara(), btn('Listo', 'tenue', G.cerrarHoja)]); return;
        }
        if (r.estado !== x.estado || r.fecha !== f.fecha || r.ini !== f.ini) { r.dep = r.deporte; listoTurno(r, r); }
      });
    };
  }
  function calendario(f, cod) {
    function z(m) { return new Date(Date.parse(f.fecha + 'T00:00:00-03:00') + m * 6e4).toISOString().replace(/[-:]|\.\d+/g, ''); }
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GOAT//Turnos//ES', 'BEGIN:VEVENT', 'UID:' + cod + '@goat', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + z(f.ini), 'DTEND:' + z(f.fin), 'SUMMARY:' + (G.db.demo ? 'DEMO - sin reserva real - ' : '') + G.dep(f.dep).nombre + ' en GOAT', 'DESCRIPTION:Código ' + cod, 'LOCATION:' + sitio.ajustes.direccion.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return el('a', { class: 'btn negro', download: cod + '.ics', href: 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics) }, [G.icono('cal'), 'Agregar al calendario']);
  }

  /* ---------- Inscribir: uno o varios chicos, cada uno en su grupo ---------- */
  function lugar(g) { return g.quedan < 1 ? 'Lista de espera' : g.quedan <= 3 ? 'Últimos lugares' : 'Hay lugar'; }
  function inscribir(actId, grupoId, edad) {
    var a = sitio.actividades.filter(function (x) { return x.id === actId; })[0], g0 = a.grupos.filter(function (g) { return g.id === grupoId; })[0], ini = g0 ? g0.de : 4, fin = a.grupos.length ? Math.max.apply(null, a.grupos.map(function (g) { return g.a; })) : 15, min = a.grupos.length ? Math.min.apply(null, a.grupos.map(function (g) { return g.de; })) : 3;
    var chicos = [nuevo(edad && (!g0 || (edad >= g0.de && edad <= g0.a)) ? edad : ini)], filas = el('div', { class: 'filas' }), avisos = el('div'), b = btn('Pedir la vacante', 'fucsia', enviar);
    function nuevo(e) { return { edad: Math.max(min, Math.min(fin, e)), grupo: grupoId || null, espera: false, clave: clave() }; }
    function opciones(c) { return a.grupos.filter(function (g) { return c.edad >= g.de && c.edad <= g.a; }); }
    function pintar() {
      var pedidos = {}; G.vaciar(filas); chicos.forEach(function (c, i) {
        var o = opciones(c), g = o.filter(function (x) { return x.id === c.grupo; })[0]; if (!g && o.length) { var per = (a.grupos.filter(function (x) { return x.id === c.grupo; })[0] || {}).periodo; g = o.filter(function (x) { return x.periodo === per; })[0] || o[0]; c.grupo = g.id; }
        c.lleno = g && g.quedan <= (pedidos[g.id] || 0); if (!c.lleno) c.espera = false;
        var s = a.grupos.length ? el('select', { id: 'g' + i, onchange: function (e) { c.grupo = e.target.value; c.espera = false; pintar(); } }, o.map(function (x) { return el('option', { value: x.id, selected: x.id === c.grupo, text: (x.periodo ? x.periodo + ', ' + x.fechas : x.nombre + ', ' + x.hora) + (x.quedan <= (pedidos[x.id] || 0) ? ' (completo)' : '') }); })) : null;
        if (g) pedidos[g.id] = (pedidos[g.id] || 0) + 1;
        filas.append(el('div', { class: 'chico' }, [el('div', { class: 'chico-cab' }, [el('span', { text: chicos.length > 1 ? (i === 0 ? 'Edad del primero' : i === 1 ? 'Edad del segundo' : 'Edad del ' + (i + 1) + '.º') : 'Edad' }), pasito(c.edad, min, fin, 'un año', function (v) { var baja = v < c.edad; c.edad = v; c.espera = false; pintar(); var q = $$('.pasito', filas)[i]; if (q) (baja && v > min || v === fin ? q.firstChild : q.lastChild).focus(); })]),
          s ? el('div', { class: 'campo' }, [el('label', { for: 'g' + i, text: g && g.periodo ? 'Quincena' : 'Grupo' }), s, g && g.periodo ? el('span', { text: 'Le toca el grupo de ' + g.nombre + ', de ' + g.hora + '.' }) : null]) : null,
          c.lleno ? el('label', { class: 'acepto' }, [el('input', { type: 'checkbox', checked: c.espera, onchange: function (e) { c.espera = e.target.checked; } }), 'Ese grupo está completo. Anotar en la lista de espera.']) : null,
          chicos.length > 1 ? el('button', { type: 'button', class: 'volver', text: 'Sacar', onclick: function () { chicos.splice(i, 1); pintar(); } }) : null]));
      });
      if (chicos.length < 4) filas.append(btn('Sumar otro chico', 'tenue', function () { chicos.push(nuevo(chicos[chicos.length - 1].edad)); pintar(); }, 'mas')); $('span', b).textContent = chicos.length > 1 ? 'Pedir las ' + chicos.length + ' vacantes' : 'Pedir la vacante';
    }
    pintar(); abrir(a.nombre, [a.falta ? el('p', { text: a.falta }) : a.profe ? el('p', { text: 'Con ' + a.profe + '.' }) : null, filas].concat(personales(), [el('p', { text: (G.db.demo ? 'Demostración sin vacantes reales. ' : '') + 'De los chicos pedimos solo la edad.' }), cuidado(b), avisos, b])); enter(enviar);
    function enviar() {
      if (b.disabled) return; var falta = chicos.some(function (c) { return c.lleno && !c.espera; });
      if (falta) { G.vaciar(avisos).append(el('p', { class: 'aviso error', role: 'alert', text: 'Marcá la lista de espera o elegí otro grupo.' })); return; } if (!revisar()) return; b.disabled = true;
      var pedidos = chicos.map(function (c) { return { clave: c.clave, act: a.id, grupo: c.grupo, edad: c.edad, espera: c.espera, nombre: quien.nombre, tel: quien.tel }; });
      G.db.inscribir(pedidos).then(function (res) {
        if (!hoja.open || !b.isConnected) return;
        var bien = res.map(function (r, i) { return { c: pedidos[i], r: r }; });
        abrir('Recibimos el pedido', [aclara(), el('div', null, bien.map(function (x) { var g = a.grupos.filter(function (y) { return y.id === x.c.grupo; })[0]; return el('p', { class: 'resultado' }, [el('span', { text: x.c.edad + ' años' + (g ? ', ' + (g.periodo ? g.periodo + ', ' : '') + g.hora : '') + '. ' }, [el('span', { role: 'status', text: x.r.estado === 'espera' ? 'En lista de espera.' : 'Falta que GOAT confirme.' })]), el('b', { text: x.r.codigo })]); })),
          el('div', { class: 'botones' }, [btn('Avisar por WhatsApp', 'negro', function () { whatsapp('general', '¡Hola, GOAT! Pedí ' + (bien.length > 1 ? bien.length + ' vacantes' : 'una vacante') + ' para ' + a.nombre + ' (' + bien.map(function (x) { return x.r.codigo; }).join(', ') + '). ¿Me confirman si hay lugar?'); }, 'wa'), btn('Listo', 'tenue', function () { hoja.close(); })])]);
        var resultados = $$('.resultado [role=status]', hoja);
        hoja.actualizar = function () {
          res.forEach(function (x, i) { G.db.estado(x.codigo).then(function (nuevo) {
            if (nuevo && nuevo.estado === x.estado) return;
            x.estado = nuevo && nuevo.estado; resultados[i].textContent = textoEstado(nuevo);
          }); });
        };
      }, function (e) {
        error(avisos, e); refrescar().then(function () { a = sitio.actividades.filter(function (x) { return x.id === actId; })[0]; pintar(); b.disabled = false; });
      });
    }
  }

  /* ---------- Eventos: preguntar no ocupa la cancha ---------- */
  var MOD = { cancha: ['Cumple en la cancha', 'un cumple en la cancha'], acuatico: ['Cumple en la pileta', 'un cumple en la pileta'], camp: ['GOAT Camp', 'el GOAT Camp'] };
  function evento(mod) {
    var camp = mod === 'camp', k = clave(), avisos = el('div'), b = btn(camp ? 'Pedir la propuesta' : 'Consultar la fecha', 'fucsia', enviar);
    abrir(MOD[mod][0], [camp ? campo('e-col', 'Colegio y curso', { type: 'text', maxlength: 80, placeholder: 'Escuela y división' }) : campo('e-fecha', 'Fecha que te gustaría', { type: 'date', min: G.hoy(), max: G.sumar(G.hoy(), 365) }), campo('e-cant', camp ? '¿Cuántos chicos van, más o menos?' : '¿Cuántos invitados, más o menos?', { type: 'text', inputmode: 'numeric', maxlength: 3 })].concat(personales(), [el('p', { text: G.db.demo ? 'Demostración. Esta consulta no se envía a GOAT ni reserva la fecha.' : 'La fecha no queda reservada hasta que GOAT te confirme.' }), cuidado(b), avisos, b])); enter(enviar);
    function enviar() {
      if (b.disabled) return; var f = valor('e-fecha'), n = +valor('e-cant'), col = valor('e-col').trim(); if (!camp && (!f || f < G.hoy())) return mal('e-fecha', 'Elegí una fecha de hoy en adelante.'); if (camp && col.length < 3) return mal('e-col', 'Escribí el colegio.'); if (!(Number.isInteger(n) && n >= 1 && n <= 400)) return mal('e-cant', G.MSG.cantidad); if (!revisar()) return; b.disabled = true;
      G.db.consultar({ clave: k, mod: mod, fecha: f || null, cantidad: n, colegio: col, nombre: quien.nombre, tel: quien.tel }).then(function (r) {
        if (!hoja.open || !b.isConnected) return;
        abrir('Recibimos tu consulta', [el('div', { class: 'marcadorcito codigo' }, [el('p', { text: MOD[mod][0] + (f ? ', ' + G.fLarga(f) : '') }), el('b', { text: r.codigo }), el('small', { text: 'Guardá este código.' })]), aclara(), el('p', { class: 'aviso', text: 'La fecha todavía no está reservada.' }), el('div', { class: 'botones' }, [btn('Seguir por WhatsApp', 'negro', function () { whatsapp('general', '¡Hola, GOAT! Hice la consulta ' + r.codigo + ' por ' + MOD[mod][1] + (f ? ' para el ' + G.fLarga(f) : '') + ', para unas ' + n + ' personas' + (camp ? ', de ' + col : '') + '. ¿Me pasan disponibilidad?'); }, 'wa'), btn('Listo', 'tenue', function () { hoja.close(); })])]);
        var aviso = $('.aviso', hoja), detalle = $('.codigo p', hoja);
        aviso.setAttribute('role', 'status');
        hoja.actualizar = function () {
          G.db.estado(r.codigo).then(function (nuevo) {
            if (nuevo && nuevo.estado === 'nueva') return;
            aviso.textContent = textoEstado(nuevo);
            detalle.textContent = MOD[mod][0] + (nuevo && nuevo.fecha ? ', ' + G.fLarga(nuevo.fecha) + ', ' + G.hhmm(nuevo.ini) : '');
          });
        };
      }, function (e) { b.disabled = false; error(avisos, e); });
    }
  }

  /* ---------- Novedades ---------- */
  function arte(n) { var f = n.arte && $('[data-foto="' + n.arte + '"]'); if (n.foto || f) return el('img', { src: n.foto || f.getAttribute('src'), alt: '', loading: 'lazy' }); if (n.arte === 'camp') return G.svg('svg', { viewBox: '0 0 100 120', preserveAspectRatio: 'xMidYMid slice' }, [G.svg('rect', { width: 100, height: 120, fill: '#101014' }), G.svg('path', { d: 'M10 92L50 34L90 92Z', fill: '#FF8F3F' }), G.svg('path', { d: 'M41 92L50 58L59 92Z', fill: '#FFE27A' }), G.svg('path', { d: 'M0 92H10L54 28M46 28L90 92H100', fill: 'none', stroke: '#FFC52E', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), G.svg('path', { d: 'M18 26h.1M78 18h.1M86 48h.1M30 50h.1', stroke: '#FFFBF6', 'stroke-width': 4, 'stroke-linecap': 'round' })]); return G.planta(n.arte || 'futbol'); }
  function accion(n) {
    var a = sitio.actividades.filter(function (x) { return x.id === n.act; })[0]; if (!a) return null; if (a.evento) return btn('Consultar por mi curso', 'negro', function () { evento('camp'); }); if (a.wa) return btn('Coordinar una clase', 'negro', function () { clases(); });
    var lleno = a.grupos.length && a.grupos.every(function (g) { return g.quedan < 1; }); return btn(lleno ? 'Anotarme en la lista de espera' : 'Pedir una vacante', 'negro', function () { var g = a.grupos.filter(function (x) { return x.quedan > 0; })[0]; inscribir(a.id, g && g.id); });
  }
  function novedad(n) { abrir(n.titulo, [el('div', { class: 'nota-foto' }, [arte(n)]), el('p', { class: 'grande', text: n.texto }), G.db.demo ? el('p', { text: 'Los cambios de la demo se ven solo en este navegador. Podés compartir el texto.' }) : null, n.hasta ? el('p', { text: 'Hasta el ' + G.fLarga(n.hasta) + '.' }) : null, el('div', { class: 'botones' }, [accion(n), btn('Compartir', 'tenue', function (e) { var u = location.href.split('#')[0] + '#novedad/' + n.id, t = $('span', e.currentTarget); if (G.db.demo) u = n.titulo + '\n' + n.texto; if (navigator.share) navigator.share(G.db.demo ? { text: u } : { title: n.titulo, url: u }).catch(function () { /* cerró el menú */ }); else (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { t.textContent = G.db.demo ? 'Texto copiado' : 'Enlace copiado'; }, function () { t.textContent = u; }); })])]); }
  function clases() { whatsapp('padel', '¡Hola! Quiero coordinar una clase de pádel con Mauro. ¿Qué días y horarios hay?'); }

  /* ---------- Portada ---------- */
  function plano(r) {
    var ancho = r.width > 900, h = $('.hero').getBoundingClientRect(), d = $('#deps').getBoundingClientRect(), t = $('#tablero').getBoundingClientRect(), m = $('#t-inicio').getBoundingClientRect(), b = $('#bajada').getBoundingClientRect(), y = h.top;
    var tit = $('#t-inicio'), px = parseFloat(getComputedStyle(tit).fontSize), lineas = $$('span', tit).map(function (s) { var q = s.getBoundingClientRect(); return { t: s.textContent, x: q.left - r.left, y: q.top - y, h: q.height }; }), yw = ancho ? Math.max(b.bottom - y + 40, h.height * 0.5) : b.bottom - y + 60; tit.classList.add('pintado');
    var chicos = ancho ? [{ quien: 'teo', x: r.width * 0.945, y: h.height * 0.8, h: 250 }, { quien: 'luz', x: r.width * 0.845, y: h.height * 0.93, h: 285 }] : [{ quien: 'luz', x: 50, y: d.top - y + 12, h: 104, hondo: 0.1 }, { quien: 'teo', x: r.width - 48, y: d.top - y + 12, h: 110, hondo: 0.1 }];
    return { chicos: chicos, titulo: { px: px, lineas: lineas }, yw: yw, yf: yw + (ancho ? 26 : 9), alto: ancho ? yw + 26 - (m.bottom - y) - 26 : 60, yn: ancho ? h.height + 40 : d.bottom - y + 4, wn: ancho ? r.width * 0.84 : r.width * 1.08, s: ancho ? 0.5 : 0.52, cx: ancho ? r.width * 0.68 : r.width / 2, r: ancho ? 56 : 27, px: ancho ? -0.2 : 0.2, pz: ancho ? 0.34 : 0.5, zmin: ancho ? 0 : 0.3, evitar: [[b.left - r.left, b.top - y, b.right - r.left, b.bottom - y]] };
  }
  function elegir(id, e) {
    if (!sitio || !ofrecido(id)) return;
    if (id !== dep) { mostrados = ''; G.vaciar($('#tab-turnos')); }
    dep = id; var r = e && e.currentTarget.getBoundingClientRect();
    if (cancha) cancha.elegir(id, r ? [r.left + r.width / 2, r.top + r.height / 2] : null); if (linea) linea.repintar(); proximos(); turnos();
  }
  var mostrados = '';
  function proximos() {
    $$('#deps button').forEach(function (b) { b.hidden = !ofrecido(b.dataset.dep); b.setAttribute('aria-pressed', String(b.dataset.dep === dep)); });
    var d = dep, n = 3; $('#tab-tit').textContent = 'Próximos turnos de ' + G.dep(d).nombre.toLowerCase();
    return G.db.proximos(d, n).then(function (l) {
      if (d !== dep) return; var igual = d + G.hoy() + JSON.stringify(l); if (igual === mostrados) return; mostrados = igual; var c = G.vaciar($('#tab-turnos')); // si no cambió nada, no se redibuja ni se vuelve a leer en voz alta
      if (!l.length) { c.append(el('p', { text: 'No quedan turnos en las próximas dos semanas. Escribinos y vemos.' })); return; }
      l.forEach(function (f) { f.dep = d; c.append(el('button', { type: 'button', 'aria-label': 'Reservar ' + G.dep(d).nombre + ' ' + G.fLarga(f.fecha) + ' a las ' + G.hhmm(f.ini), onclick: function () { reservar(f); } }, [el('span', { text: G.fCorta(f.fecha) }), el('b', { text: G.hhmm(f.ini) })])); });
      if (window.gsap && !G.quieto()) gsap.fromTo($$('b', c), { rotationX: -80, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.42, stagger: 0.05, ease: 'back.out(1.6)', clearProps: 'transform,opacity', transformPerspective: 400 });
    });
  }

  /* ---------- Contenido que sale de los datos ---------- */
  function quincenas() {
    var c = G.vaciar($('#quincenas')), a = sitio.actividades.filter(function (x) { return x.id === 'campus'; })[0], P = []; a.grupos.forEach(function (g) { if (P.indexOf(g.periodo) < 0) P.push(g.periodo); });
    P.forEach(function (p) { var gs = a.grupos.filter(function (g) { return g.periodo === p; }); c.append(el('div', { class: 'quincena' }, [el('h3', { text: p }), el('p', { text: G.may(gs[0].fechas) }), el('div', { class: 'grupos' }, gs.map(function (g) { return botonGrupo('campus', g); }))])); });
  }
  function botonGrupo(act, g, edad) { return el('button', { type: 'button', class: 'grupo' + (g.quedan < 1 ? ' lleno' : ''), onclick: function () { inscribir(act, g.id, edad); } }, [el('span', null, [el('b', { text: g.nombre }), (g.dias ? g.dias + ', ' : '') + g.hora]), el('em', { text: lugar(g) })]); }
  function clasesConProfe() {
    var n = sitio.actividades.filter(function (x) { return x.id === 'natacion'; })[0], p = sitio.actividades.filter(function (x) { return x.wa; })[0], c = G.vaciar($('#g-natacion'));
    $('#nat-tit').textContent = n.nombre; $('#nat-txt').textContent = n.texto + ' Con ' + n.profe + '.'; n.grupos.forEach(function (g) { c.append(botonGrupo('natacion', g)); }); $('#pad-tit').textContent = p.nombre; $('#pad-txt').textContent = p.texto + ' Con ' + p.profe + '.';
  }
  var filtro = '';
  function novedades() {
    // El filtro aparece recién cuando hay varias: con dos o tres estorba.
    var c = G.vaciar($('#nove')), todas = sitio.novedades, f = G.vaciar($('#nove-filtro')), acts = sitio.actividades.filter(function (a) { return todas.some(function (n) { return n.act === a.id; }); }); f.hidden = todas.length < 4 || acts.length < 2; if (f.hidden || !acts.some(function (a) { return a.id === filtro; })) filtro = '';
    [{ id: '', nombre: 'Todas' }].concat(acts).forEach(function (a) { f.append(el('button', { type: 'button', class: 'ficha', 'aria-pressed': String(a.id === filtro), text: a.nombre, onclick: function () { filtro = a.id; novedades(); } })); });
    $('#novedades').hidden = !todas.length; todas.filter(function (n) { return !filtro || n.act === filtro; }).forEach(function (n) { c.append(el('button', { type: 'button', class: 'nota', onclick: function () { novedad(n); } }, [el('span', { class: 'foto' }, [arte(n)]), el('span', null, [el('h3', { text: n.titulo }), n.hasta ? el('p', { text: 'Hasta el ' + +n.hasta.slice(8) + ' de ' + G.MESES[+n.hasta.slice(5, 7) - 1] }) : null])])); });
  }
  // Los videos de las canchas andan solo mientras se ven. Sin movimiento, queda la foto.
  function videos() {
    if (!window.IntersectionObserver) return;
    var red = navigator.connection, movimiento = matchMedia('(prefers-reduced-motion: reduce)'), lista = $$('.deporte video');
    function pausa() { return document.hidden || movimiento.matches || (red && red.saveData); }
    var o = new IntersectionObserver(function (l) { l.forEach(function (x) {
      if (pausa() || x.intersectionRatio < 0.2 || x.target.error) { x.target.pause(); return; }
      var p = x.target.play(); if (p && p.catch) p.catch(function () { /* queda la foto */ });
    }); }, { threshold: 0.2 });
    function actualizar() { o.disconnect(); lista.forEach(function (v) { if (pausa()) v.pause(); else { v.muted = true; o.observe(v); } }); }
    document.addEventListener('visibilitychange', actualizar);
    if (movimiento.addEventListener) movimiento.addEventListener('change', actualizar);
    if (red && red.addEventListener) red.addEventListener('change', actualizar);
    actualizar();
  }
  function mural() {
    var b = $('#mural-todo'), s = $('span', b) || b; $('#lata').append(G.svg('svg', { viewBox: '0 0 60 110' }, [G.svg('path', { d: 'M12 38h36v62a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z', fill: '#10CDDD' }), G.svg('path', { d: 'M12 58h36v26H12z', fill: '#F238AB' }), G.svg('path', { d: 'M12 38c0-9 7-13 18-13s18 4 18 13z', fill: '#FFFBF6' }), G.svg('path', { d: 'M22 25V13h16v12', fill: '#101014' }), G.svg('path', { d: 'M12 38h36v62a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6zM12 38c0-9 7-13 18-13s18 4 18 13', fill: 'none', stroke: '#101014', 'stroke-width': 4, 'stroke-linejoin': 'round' })]));
    var dicho = -1; G.muralVivo = G.mural($('#pared'), $('#lata'), function (n, listo) { var p = Math.floor(n * 10) * 10; s.textContent = listo ? 'Borrar y pintar de nuevo' : 'Pintarlo entero'; if (listo ? dicho !== 'listo' : dicho !== p) { dicho = listo ? 'listo' : p; $('#mural-dice').textContent = listo ? 'Quedó. Ahora vení a verlo en persona.' : p ? 'Vas ' + p + ' %' : 'Todavía sin pintar.'; } });
    b.onclick = G.muralVivo.todo;
  }
  function datos() {
    var a = sitio.ajustes, t = $('#t-inicio'), w = a.titulo.split(' '); G.vaciar(t); w.forEach(function (p, i) { t.append(el('span', { text: p }), i < w.length - 1 ? ' ' : ''); }); $('#bajada').textContent = a.bajada; $('#direccion').textContent = a.direccion; $('#mapa').href = a.mapa || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.direccion + ', Argentina'); $('#ig').href = a.ig; $('#n-general').textContent = tel(a.wa); $('#n-padel').textContent = tel(a.waPadel);
  }
  function refrescar(conHoja) { return G.db.sitio().then(function (s) { sitio = s; var primero = deportes()[0]; if (!ofrecido(dep) && primero) { dep = primero.id; mostrados = ''; G.vaciar($('#tab-turnos')); if (cancha) cancha.elegir(dep); } datos(); quincenas(); clasesConProfe(); novedades(); turnos(); if (conHoja && !$('#mundo').hidden && hoja.open && hoja.actualizar) hoja.actualizar(); if (consultado) verEstado(); return proximos(); }); }
  function textoEstado(r) {
    if (!r) return 'Pedido no encontrado.';
    var E = { pendiente: 'GOAT todavía no lo confirmó.', confirmado: 'Está confirmado.', confirmada: r.tipo === 'consulta' ? 'El evento está confirmado.' : 'La vacante está confirmada.', rechazado: 'GOAT no pudo tomarlo. Elegí otro horario.', cancelado: 'Está cancelado.', cancelada: r.tipo === 'consulta' ? 'El evento está cancelado.' : 'La inscripción está dada de baja.', vencido: 'Pasó el tiempo sin confirmación y el lugar se liberó. Pedilo de nuevo.', espera: 'Está en lista de espera.', nueva: 'GOAT todavía no contestó la consulta.', cerrada: 'La consulta está cerrada.' };
    return E[r.estado];
  }
  var consultado = '', lectura = 0;
  function verEstado() {
    var id = ++lectura; consultado = valor('cod').trim();
    var c = valor('cod'), d = $('#dice-estado'); if (!c.trim()) { d.textContent = 'Escribí el código que te dimos, por ejemplo GOAT-7K2P.'; return; }
    G.db.estado(c).then(function (r) { if (id !== lectura) return; G.vaciar(d); if (!r) { d.textContent = 'No encontramos ese código. Revisá que esté completo.'; return; }  d.append((G.db.demo ? 'Demostración sin reservas reales. ' : '') + r.codigo + (r.fecha ? ', ' + (r.tipo === 'consulta' ? 'evento' : G.dep(r.deporte).nombre.toLowerCase()) + ' el ' + G.fLarga(r.fecha) + ' a las ' + G.hhmm(r.ini) : r.nombre ? ', ' + r.nombre : '') + '. ' + textoEstado(r)); if (r.estado === 'confirmado' && r.tipo === 'turno') { var x = { dep: r.deporte, fecha: r.fecha, ini: r.ini, fin: r.fin }; d.append(el('span', { style: null }, [' ']), calendario(x, r.codigo)); } });
  }
  function estrellas() { var c = $('.estrellas'), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), x = c.getContext('2d'), s = 5, i; c.width = r.width * d; c.height = r.height * d; x.scale(d, d); x.fillStyle = '#FFFBF6'; function n() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (i = 0; i < r.width / 9; i++) { x.globalAlpha = 0.35 + n() * 0.65; x.beginPath(); x.arc(n() * r.width, n() * r.height * 0.62, 0.8 + n() * 1.7, 0, 7); x.fill(); } }

  /* ---------- Navegación interna, sin depender de la dirección ---------- */
  G.ir = function (h) {
    if (h.indexOf('#panel') === 0 && G.verPanel) { try { if (location.hash !== '#panel') history.pushState(null, '', '#panel'); } catch (e) { /* vista previa cerrada */ } G.verPanel(true); return; } // con esto, "atrás" vuelve a la web
    if (h.indexOf('#novedad/') === 0) { var n = sitio.novedades.filter(function (x) { return x.id === h.slice(9); })[0]; if (n) novedad(n); else { var s = $('#novedades'); if (!s.hidden) s.scrollIntoView(); } return; }
    var d = document.getElementById(h.slice(1)); if (!d) return; d.scrollIntoView({ behavior: G.quieto() ? 'auto' : 'smooth', block: 'start' }); if (!d.hasAttribute('tabindex')) d.setAttribute('tabindex', '-1'); d.style.outline = 'none'; d.focus({ preventScroll: true });
  };
  G.iniciarWeb = function () {
    hoja = $('#hoja'); dentro = $('#hoja-in'); $('.logo').append(G.logo('#10CDDD', '#F238AB')); $('.pie-logo').append(G.logo('#10CDDD', '#F238AB')); $('.cerrar-menu').append(G.icono('cerrar'));
    G.DEPORTES.forEach(function (d) { var c = el('canvas', { width: 104, height: 104, 'aria-hidden': 'true' }); $('#deps').append(el('button', { type: 'button', 'data-dep': d.id, 'aria-pressed': String(d.id === dep), onclick: function (e) { elegir(d.id, e); } }, [c, d.nombre])); G.pelota(c.getContext('2d'), 52, 52, 47, d.id); });
    $$('[data-planta]').forEach(function (n) { n.append(G.planta(n.dataset.planta)); });
    $$('.deporte').forEach(function (b) { b.onclick = function () { elegir(b.dataset.cancha); }; }); videos();
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'), b = e.target.closest('[data-turno],[data-evento],[data-inscribir],[data-wa],[data-privacidad],[data-clase]'); if (a) { e.preventDefault(); if ($('#menu').open) $('#menu').close(); G.ir(a.getAttribute('href')); return; } if (!b) return;
      if (b.dataset.privacidad !== undefined) privacidad(); else if (b.dataset.turno !== undefined) G.ir('#turnos'); else if (b.dataset.clase !== undefined) clases(); else if (b.dataset.evento) evento(b.dataset.evento); else if (b.dataset.inscribir) inscribir(b.dataset.inscribir); else if (b.dataset.wa === 'padel') clases(); else whatsapp('general', '¡Hola, GOAT! Quiero hacer una consulta.');
    });
    hoja.addEventListener('click', function (e) { if (e.target === hoja) hoja.close(); }); hoja.addEventListener('close', function () { if (hoja.open) return; hoja.actualizar = null; dentro.onkeydown = null; if (origenTurno && !volverA.isConnected && !$('#mundo').hidden) {
      var destino = origenTurno.id === 't-horas' ? $('#t-dias [aria-pressed=true]') : $('#tablero [data-turno]'); destino.focus();
    } else if (volverA && volverA.isConnected) volverA.focus({ preventScroll: true }); });
    $('#abrir-menu').onclick = function () { $('#menu').showModal(); }; $('.cerrar-menu').onclick = function () { $('#menu').close(); };
    $('#cod').oninput = function () { lectura++; consultado = ''; G.vaciar($('#dice-estado')); };
    $('#ver-estado').onclick = verEstado; $('#f-estado').addEventListener('submit', function (e) { e.preventDefault(); verEstado(); }); $('#cod').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); verEstado(); } });
    var dia = G.hoy(), minuto = G.ahora();
    function actualizar() {
      if ($('#mundo').hidden || document.hidden) return;
      dia = G.hoy(); minuto = G.ahora(); refrescar(true);
    }
    window.addEventListener('goat:cambio', actualizar);
    window.addEventListener('pageshow', actualizar);
    document.addEventListener('visibilitychange', actualizar);
    setInterval(function () {
      if ($('#mundo').hidden || document.hidden) return;
      if (dia !== G.hoy()) actualizar();
      else if (minuto !== G.ahora()) { minuto = G.ahora(); proximos(); turnos(); if (hoja.open && hoja.actualizar) hoja.actualizar(); if (consultado) verEstado(); }
    }, 15000);
    return refrescar().then(function () {
      cancha = G.cancha($('#cancha'), plano); cancha.medir(); cancha.elegir(dep); cancha.entrar(); $('#cancha').addEventListener('gol', function () { /* papelitos y nada más */ });
      $$('[data-escena]').forEach(function (n) { G.escenita(n, n.dataset.escena); }); mural();
      linea = G.linea($('#mundo'), function () { return dep; }); estrellas();
      var j = G.aro($('#aro'), function (p, t) { $('#m-racha').textContent = p.racha; $('#m-record').textContent = p.record; $('#aro-dice').textContent = t; }); $('#tirar').onclick = j.tirar; G.juego = j; G.canchaViva = cancha;
      var an = innerWidth, esp; addEventListener('resize', function () { clearTimeout(esp); esp = setTimeout(function () { if (innerWidth === an) return; an = innerWidth; cancha.medir(); estrellas(); }, 120); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { cancha.medir(); });
      // La barra de abajo aparece al pasar la portada y se va si ya hay otra acción a la vista, o el teclado: una sola decisión por pantalla.
      var barra = $('#barra'); function ver() { var h = $('.hero').getBoundingClientRect().bottom, p = $('#inicio').parentNode.getBoundingClientRect().bottom; var ar = $('.s-aro').getBoundingClientRect(); var accion = $$('#mundo .sec .btn, #mundo .grupo, #mundo .nota, #mundo .deportes, #mundo .elige, #mundo .pared, #mundo .mitad').some(function (n) { var r = n.getBoundingClientRect(); return r.height && r.top < innerHeight - 40 && r.bottom > innerHeight * 0.12; }); barra.classList.toggle('fuera', accion || h > innerHeight * 0.55 || (ar.top < innerHeight * 0.6 && ar.bottom > innerHeight * 0.45) || p < innerHeight * 0.4 || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName) && document.activeElement.type !== 'range'); } addEventListener('scroll', ver, { passive: true }); document.addEventListener('focusin', ver); document.addEventListener('focusout', function () { setTimeout(ver, 60); }); ver();
      try { if (location.hash.length > 1) G.ir(location.hash); } catch (e) { /* vista previa cerrada */ }
      window.goatListo = true;
    });
  };
  G.reiniciarWeb = function () { quien = { nombre: '', tel: '' }; filtro = ''; $('#cod').value = ''; $('#cod').oninput(); };
  G.refrescarWeb = function () { return refrescar().then(function () { if (linea) linea.medir(); if (cancha) cancha.medir(); }); };
})();
