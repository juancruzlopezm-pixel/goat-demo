/* La web pública: portada, reservas, inscripciones, eventos, novedades y contacto. */
(function () {
  'use strict';
  var G = window.G, $ = G.$, $$ = G.$$, el = G.el, sitio = null, dep = 'padel', quien = { nombre: '', tel: '' };
  // La llave de cada reserva: larga y al azar. Quien la tiene puede cambiarla o cancelarla.
  var clave = G.clave = function () { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); };
  function lee(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function anota(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin permiso: dura mientras la página está abierta */ } }
  /* Este celular recuerda sus reservas y su nombre: así no hay códigos ni que escribir todo de nuevo. */
  var llaves = null;
  G.mios = { lista: function () { return lee('goat-mios', llaves || []); }, sumar: function (k) { var l = G.mios.lista(); if (l.indexOf(k) < 0) l.push(k); llaves = l.slice(-20); anota('goat-mios', llaves); }, sacar: function (k) { llaves = G.mios.lista().filter(function (x) { return x !== k; }); anota('goat-mios', llaves); } };
  function recuerda() { anota('goat-yo', quien); }
  function btn(t, c, f, ico) { return el('button', { type: 'button', class: 'btn ' + c, onclick: f }, [ico === 'wa' ? el('i', { class: 'wa', 'aria-hidden': 'true' }) : ico ? G.icono(ico) : null, el('span', { text: t })]); }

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
  /* ---------- Privacidad: guardada, por ahora sin botón a la vista ---------- */
  function privacidad() {
    function parte(t, l) { return el('div', null, [el('h3', { text: t }), el('ul', null, l.map(function (x) { return el('li', { text: x }); }))]); }
    abrir('Cómo cuidamos tus datos', [el('div', { class: 'politica' }, [
      G.db.demo ? parte('En esta demostración', ['Lo que escribís queda solo en este dispositivo. No se le envía a GOAT ni a nadie.', 'Usá nombres y números inventados.', 'Para borrarlo: Ver el panel, Ajustes, Volver a los datos de ejemplo.', 'La página no usa publicidad ni mide tus visitas.']) : null,
      G.db.demo ? el('p', { class: 'aviso', text: 'Lo que sigue es un borrador para la página real. Lo tiene que revisar y aprobar GOAT.' }) : null,
      parte('Qué se pide', ['Tu nombre y tu celular, para responderte.', 'Tu nombre y tus reservas quedan guardados en tu celular, para que no los escribas de nuevo.', 'De los chicos, solo la edad. Los datos los carga un adulto.', 'Para eventos: la fecha, cuántos van y, si es un curso, el colegio.']),
      parte('Para qué se usan', ['Para confirmar turnos, vacantes y eventos. No para venderlos ni para publicidad.', 'Los ve solo el personal de GOAT que atiende las reservas.', 'Si elegís escribir por WhatsApp, esa conversación sigue las reglas de WhatsApp.']),
      parte('Tus derechos', ['Podés pedirle a GOAT ver, corregir o borrar tus datos, por WhatsApp al ' + tel(sitio.ajustes.wa) + '.', 'En Argentina los protege la Ley 25.326. El organismo de control es la Agencia de Acceso a la Información Pública.'])
    ]), btn('Listo', 'negro', G.cerrarHoja)]);
  }
  function revisar() { var n = valor('p-nombre').trim(), t = valor('p-tel'); quien.nombre = n; quien.tel = t; if (n.length < 2 || /[<>@\/\d]/.test(n)) { mal('p-nombre', G.MSG.nombre); return false; } if (!G.tel(t)) { mal('p-tel', G.MSG.tel); return false; } recuerda(); return true; }
  function pasito(v, min, max, nom, alCambiar) { var b = el('b', { 'aria-live': 'polite', text: v }), m = el('button', { type: 'button', 'aria-label': 'Restar ' + nom }, [G.icono('menos')]), p = el('button', { type: 'button', 'aria-label': 'Sumar ' + nom }, [G.icono('mas')]); function pon(x) { v = Math.max(min, Math.min(max, x)); b.textContent = v; m.disabled = v <= min; p.disabled = v >= max; } m.onclick = function () { pon(v - 1); alCambiar(v); }; p.onclick = function () { pon(v + 1); alCambiar(v); }; pon(v); return el('div', { class: 'pasito' }, [m, b, p]); }
  // El enlace es público: nadie tiene que creer que reservó de verdad.
  function aclara() { return G.db.demo ? el('p', { class: 'aclara', text: 'Esto es una demostración: a GOAT no le llegó nada. Quedó solo en este dispositivo.' }) : null; }
  function error(caja, e) { G.vaciar(caja).append(el('p', { class: 'aviso error', role: 'alert', text: G.msg(e) })); }

  /* ---------- WhatsApp ---------- */
  function burbuja(txt) { return el('div', { class: 'wa-caja' }, [el('p', { class: 'wa-tit' }, [el('i', { class: 'wa', 'aria-hidden': 'true' }), 'WhatsApp de GOAT']), el('p', { class: 'mensaje', text: txt })]); }
  function whatsapp(cual, txt) {
    var num = cual === 'padel' ? sitio.ajustes.waPadel : sitio.ajustes.wa;
    if (!G.db.demo) { location.href = G.wa(num, txt); return; }
    abrir('Así se abre WhatsApp', [el('p', { text: 'En la página publicada se abre el chat del ' + tel(num) + ' con este mensaje escrito y la persona toca Enviar. En la demostración no se le escribe a GOAT.' }), burbuja(txt), btn('Listo', 'negro', G.cerrarHoja)]);
  }
  /* Cada tema junta lo que GOAT necesita saber: así el mensaje llega ordenado. */
  function menuWa() {
    function op(t, s, f) { return el('button', { type: 'button', class: 'tema', onclick: f }, [el('b', { text: t }), el('span', { text: s })]); }
    abrir('¿Qué necesitás?', [el('div', { class: 'temas' }, [
      op('Un turno', 'Se reserva acá, en el momento', function () { hoja.close(); G.ir('#turnos'); }), op('Un cumple', 'En la cancha o en la pileta', function () { hoja.close(); G.ir('#cumples'); }), op('Una vacante', 'Colonia, campus o natación', function () { hoja.close(); G.ir('#actividades'); }),
      op('Clases de pádel', 'Con Mauro Ríos', clases), op('GOAT Camp', 'Para 7.º grado', function () { evento('camp'); }), op('Otra consulta', 'Escribís lo que quieras', function () { whatsapp('general', 'CONSULTA\n¡Hola, GOAT!' + (quien.nombre ? ' Soy ' + quien.nombre + '.' : '') + ' Quería preguntarles…'); })])]);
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
        // Las horas van en una tira que se desliza. Mañana, Tarde y Noche la hacen avanzar.
        var ul = el('ul', null, l.map(function (x) { return el('li', { 'data-ini': x.ini }, [el('button', { type: 'button', disabled: x.quedan < 1, 'aria-label': G.hhmm(x.ini) + (x.quedan < 1 ? ', ocupado' : x.cupo > 1 ? ', quedan ' + x.quedan + ' lugares' : ', libre'), onclick: function () { x.dep = st.dep; alElegir(x); } }, [G.hhmm(x.ini), x.cupo > 1 && x.quedan > 0 ? el('small', { text: x.quedan === 1 ? '1 lugar' : x.quedan + ' lugares' }) : null])]); }));
        var P = [['Mañana', 0, 720], ['Tarde', 720, 1140], ['Noche', 1140, 1441]].filter(function (p) { return l.some(function (x) { return x.ini >= p[1] && x.ini < p[2]; }); }), espera = false;
        var franjas = el('div', { class: 'franjas', role: 'group', 'aria-label': 'Parte del día' }, P.map(function (p) { return el('button', { type: 'button', class: 'franja', text: p[0], onclick: function () { var li = $$('li', ul).filter(function (n) { return +n.dataset.ini >= p[1]; })[0]; ul.scrollTo({ left: li.offsetLeft - ul.firstChild.offsetLeft, behavior: G.quieto() ? 'auto' : 'smooth' }); } }); }));
        function marca() { espera = false; var x = ul.scrollLeft, fin = x + ul.clientWidth >= ul.scrollWidth - 4, v = $$('li', ul).filter(function (n) { return n.offsetLeft - ul.firstChild.offsetLeft >= x - n.offsetWidth / 2; })[0], ini = fin && x > 4 ? +ul.lastChild.dataset.ini : v ? +v.dataset.ini : 0; $$('.franja', franjas).forEach(function (b, i) { b.setAttribute('aria-pressed', String(ini >= P[i][1] && ini < P[i][2])); }); }
        ul.addEventListener('scroll', function () { if (!espera) { espera = true; requestAnimationFrame(marca); } }, { passive: true });
        horas.append(franjas, ul); var primera = $$('li', ul).filter(function (n) { return !n.firstChild.disabled; })[0]; if (primera) ul.scrollLeft = primera.offsetLeft - ul.firstChild.offsetLeft; marca();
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
  /* La rueda: tres pasos, de a uno y siempre en el mismo lugar. Se va pintando a medida que avanzás. */
  var S = { dep: dep, fecha: null }, fija = null, paso = 1, DICE = ['', 'Elegí qué jugás', 'Elegí día y hora', 'Dejá tus datos'];
  function rueda(n) {
    var k = ['#F238AB', '#10CDDD', '#FFC52E'], R = 26, L = 2 * Math.PI * R, arco = L / 3 - 9;
    return el('span', { class: 'rueda', role: 'img', 'aria-label': n > 3 ? 'Turno listo' : 'Paso ' + n + ' de 3' }, [G.svg('svg', { viewBox: '0 0 64 64' }, k.map(function (c, i) { return G.svg('circle', { cx: 32, cy: 32, r: R, fill: 'none', stroke: i < n ? c : null, class: i < n ? null : 'falta', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': arco + ' ' + (L - arco), 'stroke-dashoffset': -(L / 3) * i - 4.5, transform: 'rotate(-90 32 32)' }); })), n > 3 ? G.icono('ok') : el('b', { text: n })]);
  }
  function irPaso(n, foco) {
    paso = n; G.vaciar($('#rueda')).append(rueda(n)); $('#paso-dice').textContent = 'Paso ' + n + ' de 3. ' + DICE[n] + '.'; $$('.paso').forEach(function (p) { p.hidden = +p.dataset.paso !== n; });
    if (n === 2) { mostrarSeleccion(fija.dias); if (foco) $('#elegido').focus({ preventScroll: true }); } else { mostrarSeleccion($('#deportes')); if (foco) $('.deporte[aria-pressed="true"]').focus({ preventScroll: true }); }
  }
  function turnos() {
    if (!fija || fija.hoy !== G.hoy()) { fija = agenda(S, function (x) { reservar(x); }); G.vaciar($('#t-dias')).append(fija.dias); G.vaciar($('#t-horas')).append(fija.horas); mostrarSeleccion(fija.dias); }
    $$('.deporte').forEach(function (b) { var id = b.dataset.cancha, e = ofrecido(id); b.hidden = !e; b.setAttribute('aria-pressed', String(id === dep)); if (e) $('small', b).textContent = e.dur + ' min' + (e.precio ? ', ' + G.pesos(e.precio) : ''); });
    if (S.dep !== dep) { S.dep = dep; fija.limpiar(); }
    var e = ofrecido(dep), f = dep + (e ? e.dur + '/' + e.precio : ''); if (e && $('#elegido').dataset.f !== f) { $('#elegido').dataset.f = f; G.vaciar($('#elegido')).append(el('img', { src: $('.deporte[data-cancha=' + dep + '] img').getAttribute('src'), width: 900, height: 1125, alt: '' }), el('span', null, [el('b', { text: G.dep(dep).nombre }), el('small', { text: e.dur + ' minutos' + (e.precio ? ', ' + G.pesos(e.precio) : '') })]), el('em', { text: 'Cambiar' })); }
    if (!$('#rueda').firstChild) irPaso(1); return fija.cargar();
  }
  /* Lo que reservó este celular, arriba de todo: se cambia o se cancela con un toque. */
  var firmaMios = '';
  function mios() {
    return G.db.mios(G.mios.lista()).then(function (l) {
      var c = $('#mios'), f = G.hoy() + JSON.stringify(l); if (f === firmaMios) return; firmaMios = f; G.vaciar(c); c.hidden = !l.length; if (!l.length) return;
      l.sort(function (a, b) { return (a.fecha || '9') + ('000' + (a.ini || 0)).slice(-4) < (b.fecha || '9') + ('000' + (b.ini || 0)).slice(-4) ? -1 : 1; });
      c.append(el('h2', { class: 'mios-tit', text: l.length > 1 ? 'Tus reservas' : l[0].tipo === 'turno' ? 'Tu turno' : 'Tu pedido' }), el('ul', { class: 'mios' }, l.map(function (x) {
        var turno = x.tipo === 'turno', vivo = x.estado === 'confirmado' || x.estado === 'pendiente';
        return el('li', { class: 'mio-es ' + x.estado }, [el('div', null, [el('b', { text: turno ? G.may(G.fCorta(x.fecha)) + ', ' + G.hhmm(x.ini) : x.tipo === 'consulta' ? MOD[x.mod][0] : x.nombre }), el('p', { text: turno ? G.dep(x.deporte).nombre + (x.personas > 1 ? ', ' + x.personas + ' personas' : '') + '. ' + textoEstado(x) : textoEstado(x) + (x.fecha ? ' ' + G.may(G.fLarga(x.fecha)) + '.' : '') })]),
          turno && vivo ? el('div', { class: 'mio-acc' }, [btn('Cambiar', 'tenue', function () { cambiarMio(x); }), btn('Cancelar', 'tenue', function () { cancelarMio(x); })]) : vivo || /nueva|confirmada|espera/.test(x.estado) ? null : el('div', { class: 'mio-acc' }, [btn('Sacar de la lista', 'tenue', function () { G.mios.sacar(x.llave); mios(); })])]);
      })));
    });
  }
  function cancelarMio(x) {
    var avisos = el('div'), b = btn('Sí, cancelar el turno', 'fucsia', function () { b.disabled = true; G.db.miTurno(x.llave, 'cancelar').then(function () { G.mios.sacar(x.llave); mios(); abrir('Turno cancelado', [el('p', { class: 'grande', text: 'El horario ya quedó libre para otra persona.' }), btn('Reservar otro', 'negro', function () { hoja.close(); G.ir('#turnos'); })]); }, function (e) { b.disabled = false; error(avisos, e); mios(); }); });
    abrir('¿Cancelamos?', [el('p', { class: 'grande', text: G.dep(x.deporte).nombre + ', ' + G.fLarga(x.fecha) + ' a las ' + G.hhmm(x.ini) + '.' }), avisos, el('div', { class: 'botones' }, [b, btn('No, lo dejo', 'tenue', G.cerrarHoja)])]);
  }
  function cambiarMio(x) {
    var st = { dep: x.deporte, fecha: x.fecha }, avisos = el('div'), va = false, a = agenda(st, function (f) {
      if (va) return; va = true; G.vaciar(avisos);
      if (f.quedan < x.personas) { va = false; error(avisos, { code: 'ocupado' }); return; }
      G.db.miTurno(x.llave, 'mover', { fecha: f.fecha, ini: f.ini, espacio: f.espacio }).then(function (r) { mios(); if (a.dias.isConnected) listoTurno({ dep: x.deporte, fecha: r.fecha, ini: r.ini, fin: r.fin }, { estado: r.estado, vence: r.vence, llave: x.llave, movido: true }); }, function (e) { va = false; if (a.dias.isConnected) { error(avisos, e); a.cargar(); } });
    });
    abrir('Elegí el nuevo horario', [el('p', { text: 'Ahora tenés ' + G.dep(x.deporte).nombre.toLowerCase() + ' el ' + G.fLarga(x.fecha) + ' a las ' + G.hhmm(x.ini) + '. Al tocar otro, se cambia.' }), avisos, a.dias, a.horas]); a.cargar(); mostrarSeleccion(a.dias); hoja.actualizar = function () { a.cargar(); };
  }
  function resumen(f) { return el('div', { class: 'marcadorcito' }, [rueda(3), el('p', null, [el('strong', { text: G.dep(f.dep).nombre }), el('span', { text: ', ' }), el('span', { text: G.fLarga(f.fecha) })]), el('b', { text: G.hhmm(f.ini) }), el('small', { text: f.nombre + ', ' + (f.fin - f.ini) + ' minutos' + (f.precio ? ', ' + G.pesos(f.precio) : '. El precio te lo confirma GOAT') + '.' })]); }
  function datosTurno() {
    var f = T.franja, avisos = el('div'), b = btn(f.auto ? 'Reservar' : 'Pedir el turno', 'fucsia', enviar), r = sitio.ajustes.retencion;
    if (S.fecha !== f.fecha) fija.seleccionar(f.fecha);
    T.personas = f.cupo > 1 ? Math.min(T.personas, f.quedan) : 1;
    var pers = f.cupo > 1 ? el('div', { class: 'chico-cab' }, [el('span', { text: '¿Cuántos van?' }), pasito(T.personas, 1, f.quedan, 'personas', function (v) { T.personas = v; })]) : null;
    abrir('¿A nombre de quién?', [resumen(f), el('button', { type: 'button', class: 'volver', text: 'Cambiar el horario', onclick: function () { if (b.disabled) return; revisarSuave(); T.fecha = f.fecha; elegirHora(); } }), pers].concat(personales(), [el('p', { text: (G.db.demo ? 'Demostración sin reservas reales. ' : '') + (f.auto ? 'Se confirma en el momento.' : 'Te guardamos el lugar ' + (Date.parse(f.fecha + 'T' + G.hhmm(f.ini) + ':00-03:00') - Date.now() < r * 6e4 ? 'hasta la hora del turno' : r % 60 ? r + ' minutos' : r === 60 ? '1 hora' : r / 60 + ' horas') + ' mientras GOAT lo confirma.') }), avisos, b]));
    enter(enviar);
    function enviar() {
      if (b.disabled || !revisar()) return; b.disabled = true; $('span', b).textContent = f.auto ? 'Reservando…' : 'Enviando…'; var llave = T.clave;
      G.db.pedirTurno({ clave: T.clave, espacio: f.espacio, deporte: f.dep, fecha: f.fecha, ini: f.ini, fin: f.fin, precio: f.precio, auto: f.auto, retencion: r, personas: T.personas, nombre: quien.nombre, tel: quien.tel }).then(function (x) { G.mios.sumar(llave); mios(); x.llave = llave; if (hoja.open && b.isConnected) listoTurno(f, x); }, function (e) {
        if (!hoja.open || !b.isConnected) return;
        b.disabled = false; $('span', b).textContent = f.auto ? 'Reservar' : 'Pedir el turno'; error(avisos, e); if (e.code !== 'ocupado') return; T.clave = clave();
        G.db.franjas(f.dep, f.fecha).then(function (l) { l = l.filter(function (y) { return y.quedan > 0; }).sort(function (a, c) { return Math.abs(a.ini - f.ini) - Math.abs(c.ini - f.ini); }).slice(0, 4); if (l.length) avisos.append(el('div', { class: 'fichas' }, l.map(function (y) { return el('button', { type: 'button', class: 'ficha', text: G.hhmm(y.ini), onclick: function () { if (b.disabled) return; revisarSuave(); y.dep = f.dep; T.franja = y; datosTurno(); } }); }))); });
      });
    }
  }
  function revisarSuave() { if (document.getElementById('p-nombre')) quien = { nombre: valor('p-nombre'), tel: valor('p-tel') }; }
  function enter(f) { dentro.onkeydown = function (e) { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); f(); } }; }
  function listoTurno(f, x) {
    var si = x.estado === 'confirmado', d = G.dep(f.dep).nombre, txt = (x.movido ? 'CAMBIO DE TURNO' : 'TURNO') + '\n¡Hola, GOAT! Soy ' + quien.nombre + '. ' + (x.movido ? 'Pasé mi turno a' : 'Reservé') + ' ' + d.toLowerCase() + ', ' + G.fLarga(f.fecha) + ' a las ' + G.hhmm(f.ini) + '.' + (x.mirado ? '' : ' ¿Me pasan cómo pagar?');
    if (!G.db.demo && !x.mirado) { location.href = G.wa(sitio.ajustes.wa, txt); }
    var caja = el('div', { class: 'festejo' }, [rueda(4), el('p', { text: d + ', ' + G.fLarga(f.fecha) }), el('b', { text: G.hhmm(f.ini) }), el('small', { text: si ? 'Ya figura en la agenda de GOAT.' : 'GOAT tiene que confirmarlo. El lugar queda guardado hasta las ' + new Date(x.vence).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Rio_Gallegos' }) + '.' })]);
    abrir(!si ? 'Pedido guardado' : x.movido ? '¡Listo, cambiado!' : '¡Es tuya!', [caja, el('p', { text: G.db.demo ? 'En la página publicada se abre solo el WhatsApp de GOAT con este mensaje y tocás Enviar:' : 'Se abre el WhatsApp de GOAT. Tocá Enviar.' }), burbuja(txt), aclara(),
      el('div', { class: 'botones' }, [G.db.demo && G.verHoy && x.codigo ? btn('Ver cómo le llega a GOAT', 'fucsia', function () { hoja.close(); G.verHoy(x.codigo); }) : null, si ? calendario(f) : null, btn('Listo', 'tenue', function () { hoja.close(); })]), el('p', { text: 'Para cambiarlo o cancelarlo, volvé a Turnos: te queda arriba de todo.' })]);
    if (si && window.gsap && !G.quieto()) papelitos(caja);
    hoja.actualizar = function () {
      G.db.mios([x.llave]).then(function (l) {
        var r = l[0]; if (!hoja.open || !caja.isConnected) return;
        if (!r || (r.estado !== 'confirmado' && r.estado !== 'pendiente')) { abrir('Este turno ya no está', [el('p', { class: 'grande', text: r ? textoEstado(r) : 'No lo encontramos.' }), aclara(), btn('Listo', 'negro', G.cerrarHoja)]); return; }
        if (r.estado !== x.estado || r.fecha !== f.fecha || r.ini !== f.ini) { r.dep = r.deporte; r.movido = r.fecha !== f.fecha || r.ini !== f.ini; r.codigo = x.codigo; r.llave = x.llave; r.mirado = true; listoTurno(r, r); }
      });
    };
  }
  // Un solo festejo, y recién cuando el turno ya es tuyo.
  function papelitos(caja) {
    var k = ['#F238AB', '#10CDDD', '#FFC52E', '#6A35B5', '#FFFBF6'], i, l = []; for (i = 0; i < 22; i++) { var p = el('i', { 'aria-hidden': 'true' }); p.style.background = k[i % 5]; l.push(p); caja.append(p); }
    gsap.set(l, { left: '50%', top: '55%', xPercent: -50, yPercent: -50 });
    gsap.to(l, { x: function (n) { return (n % 2 ? 1 : -1) * (40 + (n * 47) % 150); }, y: function (n) { return -70 + (n * 61) % 160; }, rotation: function (n) { return n * 77; }, duration: 0.9, ease: 'power3.out', stagger: 0.008 }); gsap.to(l, { opacity: 0, duration: 0.5, delay: 0.75, onComplete: function () { l.forEach(function (p) { p.remove(); }); } });
    gsap.from($('.festejo > b', caja.parentNode), { scale: 0.7, duration: 0.5, ease: 'back.out(2)' });
  }
  function calendario(f) {
    var cod = 'goat-' + f.fecha + '-' + G.hhmm(f.ini).replace(':', '');
    function z(m) { return new Date(Date.parse(f.fecha + 'T00:00:00-03:00') + m * 6e4).toISOString().replace(/[-:]|\.\d+/g, ''); }
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GOAT//Turnos//ES', 'BEGIN:VEVENT', 'UID:' + cod + '@goat', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + z(f.ini), 'DTEND:' + z(f.fin), 'SUMMARY:' + (G.db.demo ? 'DEMO - sin reserva real - ' : '') + G.dep(f.dep).nombre + ' en GOAT', 'LOCATION:' + sitio.ajustes.direccion.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
    pintar(); abrir(a.nombre, [a.falta ? el('p', { text: a.falta }) : a.profe ? el('p', { text: 'Con ' + a.profe + '.' }) : null, filas].concat(personales(), [el('p', { text: (G.db.demo ? 'Demostración sin vacantes reales. ' : '') + 'De los chicos pedimos solo la edad.' }), avisos, b])); enter(enviar);
    function enviar() {
      if (b.disabled) return; var falta = chicos.some(function (c) { return c.lleno && !c.espera; });
      if (falta) { G.vaciar(avisos).append(el('p', { class: 'aviso error', role: 'alert', text: 'Marcá la lista de espera o elegí otro grupo.' })); return; } if (!revisar()) return; b.disabled = true;
      var pedidos = chicos.map(function (c) { return { clave: c.clave, act: a.id, grupo: c.grupo, edad: c.edad, espera: c.espera, nombre: quien.nombre, tel: quien.tel }; });
      G.db.inscribir(pedidos).then(function (res) {
        if (!hoja.open || !b.isConnected) return;
        var bien = res.map(function (r, i) { G.mios.sumar(pedidos[i].clave); return { c: pedidos[i], r: r }; }); mios();
        abrir('Recibimos el pedido', [aclara(), el('div', null, bien.map(function (x) { var g = a.grupos.filter(function (y) { return y.id === x.c.grupo; })[0]; return el('p', { class: 'resultado' }, [el('span', { text: x.c.edad + ' años' + (g ? ', ' + (g.periodo ? g.periodo + ', ' : '') + g.hora : '') + '. ' }, [el('span', { role: 'status', text: x.r.estado === 'espera' ? 'En lista de espera.' : 'Falta que GOAT confirme.' })])]); })), el('p', { text: 'GOAT te escribe al celular que dejaste. Mientras, lo ves en Turnos, arriba de todo.' }),
          el('div', { class: 'botones' }, [btn('Avisar por WhatsApp', 'verde-wa', function () { whatsapp('general', 'VACANTE\n¡Hola, GOAT! Pedí ' + (bien.length > 1 ? bien.length + ' vacantes' : 'una vacante') + ' para ' + a.nombre + ' a nombre de ' + quien.nombre + '. ¿Me confirman si hay lugar?'); }, 'wa'), btn('Listo', 'tenue', function () { hoja.close(); })])]);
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
    abrir(MOD[mod][0], [camp ? campo('e-col', 'Colegio y curso', { type: 'text', maxlength: 80, placeholder: 'Escuela y división' }) : campo('e-fecha', 'Fecha que te gustaría', { type: 'date', min: G.hoy(), max: G.sumar(G.hoy(), 365) }), campo('e-cant', camp ? '¿Cuántos chicos van, más o menos?' : '¿Cuántos invitados, más o menos?', { type: 'text', inputmode: 'numeric', maxlength: 3 })].concat(personales(), [el('p', { text: G.db.demo ? 'Demostración. Esta consulta no se envía a GOAT ni reserva la fecha.' : 'La fecha no queda reservada hasta que GOAT te confirme.' }), avisos, b])); enter(enviar);
    function enviar() {
      if (b.disabled) return; var f = valor('e-fecha'), n = +valor('e-cant'), col = valor('e-col').trim(); if (!camp && (!f || f < G.hoy())) return mal('e-fecha', 'Elegí una fecha de hoy en adelante.'); if (camp && col.length < 3) return mal('e-col', 'Escribí el colegio.'); if (!(Number.isInteger(n) && n >= 1 && n <= 400)) return mal('e-cant', G.MSG.cantidad); if (!revisar()) return; b.disabled = true;
      G.db.consultar({ clave: k, mod: mod, fecha: f || null, cantidad: n, colegio: col, nombre: quien.nombre, tel: quien.tel }).then(function (r) { G.mios.sumar(k); mios();
        if (!hoja.open || !b.isConnected) return;
        abrir('Recibimos tu consulta', [el('div', { class: 'marcadorcito codigo' }, [el('p', { text: MOD[mod][0] + (f ? ', ' + G.fLarga(f) : '') }), el('small', { text: 'GOAT te escribe para pasarte la propuesta.' })]), aclara(), el('p', { class: 'aviso', text: 'La fecha todavía no está reservada.' }), el('div', { class: 'botones' }, [btn('Seguir por WhatsApp', 'verde-wa', function () { whatsapp('general', (camp ? 'CAMP' : 'CUMPLE') + '\n¡Hola, GOAT! Soy ' + quien.nombre + '. Consulté por la web por ' + MOD[mod][1] + (f ? ' para el ' + G.fLarga(f) : '') + ', para unas ' + n + ' personas' + (camp ? ', de ' + col : '') + '. ¿Me pasan disponibilidad?'); }, 'wa'), btn('Listo', 'tenue', function () { hoja.close(); })])]);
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

  /* ---------- Actividades y eventos: un afiche entero, y al tocarlo, todo lo demás ---------- */
  var ARTE = { otro: ['evento', 1125], colonia: ['colonia', 1125], acuatico: ['cumple-pileta', 1125], campus: ['campus', 1125], natacion: ['natacion', 1125], clases: ['clase-padel', 1125], camp: ['camp', 1125] }, DIBUJO = { cancha: 'cumple' }, ALT = { otro: '', colonia: 'Una profe juega con un grupo de chicos en el parque de GOAT', acuatico: 'Afiche de cumpleaños acuáticos: una nena se ríe en un flotador', campus: 'Afiche del campus de fútbol, con edades, horarios y quincenas', natacion: 'Afiche del curso de natación para niños, con días y horarios', clases: 'Un jugador de pádel a punto de pegarle a la pelota', camp: 'Afiche del GOAT Camp: carpas iluminadas de noche en el predio' };
  function arte(id, contar) {
    if (ARTE[id]) return el('img', { src: ruta(ARTE[id][0]), width: 900, height: ARTE[id][1], loading: 'lazy', decoding: 'async', alt: contar ? ALT[id] : '' });
    var c = el('canvas', { 'aria-hidden': 'true' }), n = el('span', { class: 'dibujo' }, [el('img', { src: ruta('fondo-' + DIBUJO[id]), width: 900, height: 1125, loading: 'lazy', decoding: 'async', alt: '' }), c]); G.escenita(c, DIBUJO[id]); return n;
  }
  function ruta(n) { return (G.FOTOS && G.FOTOS[n]) || 'fotos/' + n + '.webp'; }
  function afiche(id, titulo, linea, pide, f) { return el('button', { type: 'button', class: 'afiche', 'data-act': id, onclick: f }, [arte(id), el('span', null, [el('b', { text: titulo }), el('small', { text: linea }), el('em', { text: pide })])]); }
  function botonGrupo(act, g) { return el('button', { type: 'button', class: 'grupo' + (g.quedan < 1 ? ' lleno' : ''), onclick: function () { inscribir(act, g.id); } }, [el('span', null, [el('b', { text: g.nombre }), (g.dias ? g.dias + ', ' : '') + g.hora]), el('em', { text: lugar(g) })]); }
  function actividad(id) { return sitio.actividades.filter(function (x) { return x.id === id; })[0]; }
  function verAct(id) {
    var a = actividad(id), P = []; a.grupos.forEach(function (g) { if (P.indexOf(g.periodo) < 0) P.push(g.periodo); });
    var grupos = P.map(function (p) { var gs = a.grupos.filter(function (g) { return g.periodo === p; }); return el('div', { class: 'quincena' }, [p ? el('h3', { text: p }) : null, p ? el('p', { text: G.may(gs[0].fechas) }) : null, el('div', { class: 'grupos' }, gs.map(function (g) { return botonGrupo(id, g); }))]); });
    abrir(a.nombre, [el('p', { class: 'grande', text: a.texto + (a.profe ? ' Con ' + a.profe + '.' : '') }), a.falta ? el('p', { text: a.falta }) : null, a.wa ? btn('Coordinar una clase', 'fucsia', clases) : a.evento ? btn('Consultar por mi curso', 'fucsia', function () { evento('camp'); }) : grupos.length ? el('p', { text: 'Tocá el grupo para pedir la vacante.' }) : btn('Pedir una vacante', 'fucsia', function () { inscribir(id); })].concat(grupos, [el('div', { class: 'afiche-entero' }, [arte(id, true)])]));
  }
  function afiches() {
    var c = $('#acts'); if (c.firstChild) return;
    c.append(afiche('colonia', 'Colonia de verano', 'Juegos, deporte y agua', 'Pedir vacante', function () { verAct('colonia'); }), afiche('campus', 'Campus de fútbol', 'De 4 a 12 años, por quincena', 'Pedir vacante', function () { verAct('campus'); }), afiche('natacion', 'Natación infantil', 'De 5 a 9 años, martes y jueves', 'Pedir vacante', function () { verAct('natacion'); }), afiche('clases', 'Clases de pádel', 'Con Mauro Ríos', 'Coordinar', function () { verAct('clases'); }));
    $('#eventos').append(afiche('cancha', 'Cumple en la cancha', 'Fútbol, juegos e inflables', 'Consultar fecha', function () { evento('cancha'); }), afiche('acuatico', 'Cumple en la pileta', 'Pileta climatizada e inflables', 'Consultar fecha', function () { evento('acuatico'); }), afiche('camp', 'GOAT Camp', 'Una noche para despedir 7.º grado', 'Consultar por mi curso', function () { verAct('camp'); }), afiche('otro', '¿Otro evento?', 'Contanos qué querés festejar', 'Escribir por WhatsApp', function () { whatsapp('general', 'EVENTO\n¡Hola, GOAT!' + (quien.nombre ? ' Soy ' + quien.nombre + '.' : '') + ' Quiero hacer un evento. Les cuento…'); }));
  }
  function novedad(n) {
    var a = actividad(n.act), u = location.href.split('#')[0] + '#novedad/' + n.id;
    abrir(n.titulo, [el('p', { class: 'grande', text: n.texto }), n.hasta ? el('p', { text: 'Hasta el ' + G.fLarga(n.hasta) + '.' }) : null, G.db.demo ? el('p', { text: 'Los cambios de la demo se ven solo en este navegador. Podés compartir el texto.' }) : null,
      el('div', { class: 'botones' }, [a ? btn('Ver ' + a.nombre, 'fucsia', function () { verAct(a.id); }) : null, btn('Compartir', 'tenue', function (e) { var t = $('span', e.currentTarget); if (G.db.demo) u = n.titulo + '\n' + n.texto; if (navigator.share) navigator.share(G.db.demo ? { text: u } : { title: n.titulo, url: u }).catch(function () { /* cerró el menú */ }); else (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { t.textContent = G.db.demo ? 'Texto copiado' : 'Enlace copiado'; }, function () { t.textContent = u; }); })]), n.foto || a ? el('div', { class: 'afiche-entero' }, [n.foto ? el('img', { src: n.foto, alt: '' }) : arte(a.id, true)]) : null]);
  }
  function novedades() { var c = G.vaciar($('#nove')); $('#novedades').hidden = !sitio.novedades.length; sitio.novedades.forEach(function (n) { c.append(el('li', null, [el('button', { type: 'button', class: 'nota', onclick: function () { novedad(n); } }, [el('b', { text: n.titulo }), n.hasta ? el('span', { text: 'Hasta el ' + +n.hasta.slice(8) + ' de ' + G.MESES[+n.hasta.slice(5, 7) - 1] }) : null])])); }); }
  function clases() { whatsapp('padel', 'CLASES DE PÁDEL\n¡Hola!' + (quien.nombre ? ' Soy ' + quien.nombre + '.' : '') + ' Quiero coordinar una clase de pádel con Mauro. ¿Qué días y horarios hay?'); }

  /* ---------- Portada: qué se puede jugar. Al tocar un símbolo se baja a sus días y horarios ---------- */
  function elegir(id) { if (!sitio || !ofrecido(id)) return; dep = id; turnos(); }
  function bajar(id) { elegir(id); irPaso(2, true); $('#turnos').scrollIntoView({ behavior: G.quieto() ? 'auto' : 'smooth', block: 'start' }); }
  var mostrados = '';
  function simbolo(id) {
    var cv = el('canvas', { width: 156, height: 156, 'aria-hidden': 'true' }), c = cv.getContext('2d'), i; G.pelota(c, 78, id === 'pileta' ? 66 : 78, id === 'pileta' ? 58 : 70, id);
    if (id === 'pileta') { c.beginPath(); c.moveTo(0, 156); for (i = 0; i <= 156; i += 6) c.lineTo(i, 112 + Math.sin(i / 12.4) * 7); c.lineTo(156, 156); c.closePath(); c.fillStyle = '#10CDDD'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#101014'; c.beginPath(); for (i = 0; i <= 156; i += 6) c[i ? 'lineTo' : 'moveTo'](i, 112 + Math.sin(i / 12.4) * 7); c.stroke(); }
    return cv;
  }
  function proximos() {
    var l = deportes(); return Promise.all(l.map(function (d) { return G.db.proximos(d.id, 1); })).then(function (p) {
      var igual = l.map(function (d, i) { return d.id + p[i].length; }).join(); if (igual === mostrados) return; mostrados = igual; var c = G.vaciar($('#tab-turnos'));
      l.forEach(function (d, i) { c.append(el('button', { type: 'button', 'data-dep': d.id, class: p[i].length ? null : 'lleno', 'aria-label': d.nombre + (p[i].length ? ', ver horarios' : ', completo por ahora'), onclick: function () { bajar(d.id); } }, [simbolo(d.id)])); });
    });
  }

  /* ---------- Contenido que sale de los datos ---------- */
  // Los videos andan solo mientras se ven. Sin movimiento, queda la foto.
  function videos() {
    if (!window.IntersectionObserver) return;
    var red = navigator.connection, movimiento = matchMedia('(prefers-reduced-motion: reduce)'), lista = $$('.galeria video');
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
  function datos() {
    var a = sitio.ajustes; $('#t-inicio').textContent = a.titulo; $('#bajada').textContent = a.bajada; $('#direccion').textContent = a.direccion; $('#mapa').href = a.mapa || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.direccion + ', Argentina'); $('#ig').href = a.ig; $('#n-general').textContent = tel(a.wa); $('#n-padel').textContent = tel(a.waPadel);
  }
  function refrescar(conHoja) { return G.db.sitio().then(function (s) { sitio = s; var primero = deportes()[0]; if (!ofrecido(dep) && primero) dep = primero.id; datos(); afiches(); novedades(); mios(); turnos(); if (conHoja && !$('#mundo').hidden && hoja.open && hoja.actualizar) hoja.actualizar(); return proximos(); }); }
  function textoEstado(r) {
    if (!r) return 'Pedido no encontrado.';
    var E = { pendiente: r.tipo === 'inscripcion' ? 'GOAT todavía no confirmó la vacante.' : 'GOAT todavía no lo confirmó.', confirmado: 'Confirmado.', confirmada: r.tipo === 'consulta' ? 'El evento está confirmado.' : 'La vacante está confirmada.', rechazado: 'GOAT no pudo tomarlo. Elegí otro horario.', cancelado: 'Quedó cancelado y el horario se liberó.', cancelada: r.tipo === 'consulta' ? 'El evento está cancelado.' : 'La inscripción está dada de baja.', vencido: 'Pasó el tiempo sin confirmación y el lugar se liberó. Pedilo de nuevo.', espera: 'Está en lista de espera.', nueva: 'GOAT te escribe para pasarte la propuesta.', cerrada: 'La consulta está cerrada.' };
    return E[r.estado];
  }
  /* ---------- Navegación interna, sin depender de la dirección ---------- */
  G.ir = function (h, ya) { // ya: quien llega por un enlace cae directo en su parte, sin ver pasar la página
    if (h.indexOf('#panel') === 0 && G.verPanel) { try { if (location.hash !== '#panel') history.pushState(null, '', '#panel'); } catch (e) { /* vista previa cerrada */ } G.verPanel(true); return; } // con esto, "atrás" vuelve a la web
    if (h.indexOf('#turnos/') === 0) { elegir(h.slice(8)); irPaso(2); h = '#turnos'; }
    if (h.indexOf('#novedad/') === 0) { var n = sitio.novedades.filter(function (x) { return x.id === h.slice(9); })[0]; if (n) novedad(n); else $('#actividades').scrollIntoView(); return; }
    var d = document.getElementById(h.slice(1)); if (!d) return; if (h !== '#inicio') try { history.replaceState(null, '', h); } catch (e) { /* vista previa cerrada */ } d.scrollIntoView({ behavior: ya ? 'instant' : G.quieto() ? 'auto' : 'smooth', block: 'start' }); if (!d.hasAttribute('tabindex')) d.setAttribute('tabindex', '-1'); d.style.outline = 'none'; d.focus({ preventScroll: true });
  };
  G.iniciarWeb = function () {
    hoja = $('#hoja'); dentro = $('#hoja-in'); $('.logo').append(G.logo('#10CDDD', '#F238AB')); Object.assign(quien, lee('goat-yo', {}));
    $$('.deporte').forEach(function (b) { b.onclick = function () { elegir(b.dataset.cancha); irPaso(2, true); }; }); $('#elegido').onclick = function () { irPaso(1, true); }; videos();
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'), b = e.target.closest('[data-turno],[data-wa],[data-privacidad]'); if (a) { e.preventDefault(); G.ir(a.getAttribute('href')); return; } if (!b) return;
      if (b.dataset.privacidad !== undefined) privacidad(); else if (b.dataset.turno !== undefined) G.ir('#turnos'); else if (b.dataset.wa === 'menu') menuWa(); else if (b.dataset.wa === 'padel') clases(); else whatsapp('general', '¡Hola, GOAT! Quiero hacer una consulta.');
    });
    hoja.addEventListener('click', function (e) { if (e.target === hoja) hoja.close(); }); hoja.addEventListener('close', function () { if (hoja.open) return; hoja.actualizar = null; dentro.onkeydown = null; if (origenTurno && !volverA.isConnected && !$('#mundo').hidden) {
      var destino = origenTurno.id === 't-horas' ? $(paso === 2 ? '#t-dias [aria-pressed=true]' : '.deporte[aria-pressed=true]') : $('#tablero [data-turno]'); destino.focus();
    } else if (volverA && volverA.isConnected) volverA.focus({ preventScroll: true }); });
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
      else if (minuto !== G.ahora()) { minuto = G.ahora(); proximos(); turnos(); mios(); if (hoja.open && hoja.actualizar) hoja.actualizar(); }
    }, 15000);
    return refrescar().then(function () {
      // La barra de arriba marca por dónde vas. Se mira una vez por cuadro, y mientras la página baja sola queda fija en lo que tocaste.
      var L = $$('.cab-nav a').map(function (a) { return [a, document.getElementById(a.getAttribute('href').slice(1))]; }), flota = $('#flota'), ahora = null, espera = false, fijo = 0;
      function marcar(id) { if (id === ahora) return; ahora = id; L.forEach(function (x) { if (x[1].id === id) { x[0].setAttribute('aria-current', 'true'); var n = x[0].parentNode; if (n.scrollWidth > n.clientWidth) n.scrollLeft = x[0].offsetLeft - (n.clientWidth - x[0].offsetWidth) / 2; } else x[0].removeAttribute('aria-current'); }); }
      function ver() {
        espera = false; var alto = innerHeight, id = '', fin = $('#contacto').getBoundingClientRect().top, turno = $('#turnos').getBoundingClientRect().bottom;
        flota.classList.toggle('fuera', turno > alto * 0.5 || fin < alto * 0.75); if (performance.now() < fijo) return;
        L.forEach(function (x) { var r = x[1].getBoundingClientRect(); if (r.top < alto * 0.4 && r.bottom > 80) id = x[1].id; }); marcar(fin < alto * 0.5 ? 'goat' : id);
      }
      function pedir() { if (!espera) { espera = true; requestAnimationFrame(ver); } }
      $('.cab-nav').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; fijo = 0; marcar(a.getAttribute('href').slice(1)); fijo = performance.now() + 900; setTimeout(pedir, 920); });
      addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); ver(); G.pintura();
      // Quien llega por un enlace cae en su parte. Se acomoda otra vez cuando terminan de cargar letras y fotos, salvo que ya haya tocado algo.
      var enlace = ''; try { enlace = location.hash; } catch (e) { /* vista previa cerrada */ }
      if (enlace.length > 1) {
        var toco = false; ['pointerdown', 'wheel', 'keydown'].forEach(function (n) { addEventListener(n, function () { toco = true; }, { once: true, passive: true }); });
        G.ir(enlace, true); var otra = function () { if (!toco && enlace !== '#panel' && enlace.indexOf('#novedad/') < 0) G.ir(enlace, true); };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { requestAnimationFrame(otra); }); if (document.readyState !== 'complete') addEventListener('load', function () { requestAnimationFrame(otra); }); setTimeout(otra, 450);
      }
      window.goatListo = true;
    });
  };
  G.reiniciarWeb = function () { quien.nombre = quien.tel = ''; llaves = null; };
  G.refrescarWeb = refrescar;
})();
