/* Panel de recepción: pensado para usarlo con una mano, desde el celular. */
(function () {
  'use strict';
  var G = window.G, $ = G.$, el = G.el, s = null, vista = 'turnos', dia = G.hoy(), ultimoDia = dia, modo = 'dia', espSem = 'padel', busca = '', recien = '', eventoAgenda = '', tm, lista = 'nuevas', pedido = 'cumples', ajuste = '', cancha = 'padel', cuantas = 20;
  // Cada persona ve solo lo suyo.
  var TABS = [['turnos', 'Turnos', 'reloj'], ['agenda', 'Agenda', 'cal'], ['pedidos', 'Pedidos', 'bandeja'], ['enlaces', 'Enlaces', 'enlace'], ['ajustes', 'Ajustes', 'ajustes']];
  function puede(v) { return G.rol === 'Administración' || (G.rol === 'Recepción' ? v !== 'ajustes' : v === 'enlaces' || v === 'ajustes'); }
  function btn(t, c, f, dis) { return el('button', { type: 'button', class: 'btn ' + c, onclick: f, disabled: dis, text: t }); }
  // El aviso se muda adentro de la hoja si está abierta: si no, quedaría tapado.
  function avisar(t) { var a = $('#p-aviso'), h = $('#hoja'), d = h.open ? h : $('#panel'); if (a.parentNode !== d) d.append(a); a.classList.remove('se-va'); a.textContent = t; clearTimeout(tm); tm = setTimeout(function () { a.classList.add('se-va'); setTimeout(function () { if (a.classList.contains('se-va')) a.textContent = ''; }, 260); }, 3200); }
  function hacer(p, ok, cerrar, formulario) {
    var titulo = $('#hoja').open && $('#hoja-tit');
    function otraHoja() { return $('#hoja').open && titulo !== $('#hoja-tit'); }
    return p.then(function (r) {
    if (formulario) G.$$('input,select,textarea', formulario).forEach(function (n) { delete borrador[n.id]; }); if (cerrar !== false && !otraHoja()) G.cerrarHoja(); if (ok && !otraHoja()) avisar(ok); return cargar().then(function () { return r; }); }, function (e) { if (!otraHoja()) avisar(G.msg(e)); throw e; }); }
  function calla() { /* el aviso ya se mostró */ }
  function E(id) { return s.espacios.filter(function (e) { return e.id === id; })[0]; }
  function vivo(t) { return t.estado === 'pendiente' || t.estado === 'confirmado'; }
  function color(t) { return 'c-' + (t.tipo === 'turno' ? t.deporte : t.tipo); }
  function falta(t) { var m = Math.max(0, Math.round((t.vence - Date.now()) / 6e4)); return m < 60 ? 'Vence en ' + m + ' min' : 'Vence en ' + Math.floor(m / 60) + ' h ' + m % 60 + ' min'; }
  function quees(t) { return t.tipo === 'turno' ? G.dep(t.deporte).nombre + (E(t.espacio).cupo > 1 ? ', ' + t.personas + (t.personas === 1 ? ' persona' : ' personas') : '') : t.tipo === 'evento' ? 'Evento en ' + E(t.espacio).nombre.toLowerCase() : E(t.espacio).nombre; }
  function tel(t) { return t ? t.slice(0, 4) + ' ' + t.slice(4) : ''; }
  // Lo que manda un mensaje lleva siempre el logo de WhatsApp. Lo que no lo lleva, solo anota.
  function bwa(t, c, f) { return el('button', { type: 'button', class: 'btn ' + c, onclick: f }, [el('i', { class: 'wa', 'aria-hidden': 'true' }), el('span', { text: t })]); }
  function wa(t, txt) { if ($('#panel').hidden) return; if (!G.db.demo) { location.href = G.wa('549' + t.tel, txt); return; } G.abrirHoja('Mensaje para ' + t.nombre.split(' ')[0], [el('p', { text: 'En el panel real se abre WhatsApp con el ' + tel(t.tel) + ' y este mensaje escrito. En la demostración no se manda nada.' }), el('p', { class: 'mensaje', text: txt }), btn('Listo', 'negro', G.cerrarHoja)]); }
  /* Turno confirmado, recordar y pago aprobado: se tocan, se revisan y salen por WhatsApp. Sin pagar no manda nada. */
  function cobro(t) { return t.pago ? '' : ' Para pagarlo: ' + (s.ajustes.pago || '[acá va el enlace de pago de GOAT]') + '.'; }
  function hola(t) { return '¡Hola, ' + t.nombre.split(' ')[0] + '! '; }
  function avisarle(t, que) {
    var d = G.dep(t.deporte).nombre.toLowerCase(), dia = t.fecha === G.hoy() ? 'hoy' : t.fecha === G.sumar(G.hoy(), 1) ? 'mañana' : 'el ' + G.fLarga(t.fecha), hs = ' a las ' + G.hhmm(t.ini);
    var txt = que === 'avisado' ? hola(t) + 'Turno confirmado: ' + d + ', ' + G.fLarga(t.fecha) + hs + '.' + cobro(t) + ' ¡Te esperamos en GOAT!'
      : que === 'pago' ? hola(t) + 'Recibimos tu pago del turno de ' + d + ', ' + G.fLarga(t.fecha) + hs + '. ¡Nos vemos en GOAT!'
        : hola(t) + 'Te recordamos tu turno de ' + d + ': ' + dia + hs + '.' + cobro(t) + ' Si no podés venir, avisanos así se libera.';
    hacer(G.db.turno(t.id, que, true), '').then(function (n) { if (!$('#hoja').open) wa(n, txt); }, calla);
  }
  function fijos(e, f) { return s.fijos.filter(function (x) { return x.espacio === e && x.dias.indexOf(G.dow(f)) >= 0 && (!x.desde || f >= x.desde) && (!x.hasta || f <= x.hasta); }); }
  function campo(id, etq, at, hijos) { var t = at.tag || 'input'; delete at.tag; return el('div', { class: 'campo' }, [el('label', { for: id, text: etq }), el(t, Object.assign({ id: id }, at), hijos)]); }
  function v(id) { var n = document.getElementById(id); return n ? (n.type === 'checkbox' ? n.checked : n.value) : ''; }
  function opc(l, sel) { return l.map(function (o) { return el('option', { value: o[0], selected: String(o[0]) === String(sel), text: o[1] }); }); }
  function horasOpc(a, b, sel) { var o = []; for (var m = a; m <= b; m += 30) o.push([m, G.hhmm(m)]); return opc(o, sel); }

  /* ---------- Turnos: una tarjeta por reserva, con lo justo ---------- */
  function chips(l, act, f) { return el('div', { class: 'p-seg', role: 'group' }, l.map(function (o) { return el('button', { type: 'button', class: 'ficha', 'aria-pressed': String(act === o[0]), onclick: function () { f(o[0]); } }, [o[1], o[2] ? el('i', { text: o[2] }) : null]); })); }
  function futuro(t) { return t.fecha > G.hoy() || (t.fecha === G.hoy() && t.fin > G.ahora()); }
  function tarjeta(t) {
    var pend = t.estado === 'pendiente', c = [el('b', { class: 'quien', text: t.nombre }), el('span', { text: G.may(G.fLarga(t.fecha)) }), el('span', { text: G.hhmm(t.ini) + ' a ' + G.hhmm(t.fin) + ', ' + quees(t).toLowerCase() }), t.tel ? el('span', { text: tel(t.tel) }) : null];
    if (!vivo(t)) c.push(el('span', { class: 'marca', text: G.may(t.estado) }));
    else if (pend) c.push(el('span', { class: 'vence', text: falta(t) }), el('div', { class: 'p-par' }, [bwa('Confirmar', 'turquesa', function (e) { var b = e.currentTarget; b.disabled = true; hacer(G.db.turno(t.id, 'confirmar'), '').then(function (t) { avisarle(t, 'avisado'); }, function () { b.disabled = false; }); }), btn('Rechazar', 'tenue', function () { hacer(G.db.turno(t.id, 'rechazar'), 'Rechazado. El lugar quedó libre.').catch(calla); })]));
    else if (t.tipo === 'turno' && t.tel) c.push(
      el('div', { class: 'p-par' }, [bwa(t.avisado ? 'Confirmado' : 'Turno confirmado', t.avisado ? 'hecho' : 'turquesa', function () { avisarle(t, 'avisado'); }), bwa(t.recordado ? 'Recordado' : 'Recordar', t.recordado ? 'hecho' : 'negro', function () { avisarle(t, 'recordado'); })]),
      el('div', { class: 'p-pago', role: 'group', 'aria-label': 'Pago de ' + t.nombre }, [el('button', { type: 'button', 'aria-pressed': String(!t.pago), text: 'Sin pagar', onclick: function () { if (t.pago) hacer(G.db.turno(t.id, 'pago', false), 'Quedó sin pagar. No se mandó ningún mensaje.').catch(calla); } }), el('button', { type: 'button', 'aria-pressed': String(!!t.pago), onclick: function () { if (!t.pago) avisarle(t, 'pago'); } }, [el('i', { class: 'wa', 'aria-hidden': 'true' }), 'Pago aprobado'])]));
    c.push(el('button', { type: 'button', class: 'volver', text: vivo(t) && t.tipo === 'turno' ? 'Cambiar o cancelar' : 'Ver', 'aria-label': (vivo(t) && t.tipo === 'turno' ? 'Cambiar o cancelar el turno de ' : 'Ver ') + t.nombre, onclick: function () { ficha(t); } }));
    return el('article', { class: 'p-tarj ' + color(t) + (recien && t.codigo === recien ? ' recien' : '') }, c);
  }
  function nada(t) { return el('p', { class: 'p-nada', text: t }); }
  function verTurnos() {
    var h = G.hoy(), pend = s.turnos.filter(function (t) { return t.estado === 'pendiente'; }).sort(function (a, b) { return a.vence - b.vence; });
    // Una reserva deja de ser nueva cuando ya se confirmó y está paga.
    var nuevas = pend.concat(s.turnos.filter(function (t) { return t.tipo === 'turno' && t.origen !== 'mostrador' && t.estado === 'confirmado' && futuro(t) && !(t.avisado && t.pago); }).sort(function (a, b) { return (b.movido || b.creado) - (a.movido || a.creado); }));
    var hoyes = s.turnos.filter(function (t) { return t.fecha === h && vivo(t) && t.fin > G.ahora(); }).sort(function (a, b) { return a.ini - b.ini; }), r = [el('div', { class: 'p-lin' }, [el('h1', { text: 'Turnos' }), btn('Cargar turno', 'negro', function () { cargarTurno(); })]), chips([['nuevas', 'Nuevas', nuevas.length], ['hoy', 'Hoy', hoyes.length], ['buscar', 'Buscar']], lista, function (x) { lista = x; cuantas = 20; pintar(); })];
    function filas(l, vacio) { r.push(l.length ? el('div', { class: 'p-tarjs' }, l.slice(0, cuantas).map(tarjeta)) : nada(vacio)); if (l.length > cuantas) r.push(btn('Ver más', 'tenue', function () { cuantas += 20; pintar(); })); }
    if (lista === 'nuevas') filas(nuevas, 'Está todo al día: confirmadas y pagas.');
    else if (lista === 'hoy') filas(hoyes, 'No queda nada para hoy.');
    else {
      var q = busca.toLowerCase().trim(), entra = function (x) { return (x.nombre + ' ' + x.tel).toLowerCase().indexOf(q.replace(/^(\d{4})\s/, '$1')) >= 0; };
      r.push(el('div', { class: 'campo' }, [el('label', { for: 'p-busca', text: 'Nombre o celular' }), el('input', { type: 'search', id: 'p-busca', value: busca, autocomplete: 'off', oninput: function (e) { busca = e.target.value; pintar(); } })]));
      var t = s.turnos.filter(function (x) { return q ? entra(x) : vivo(x) && futuro(x); }).sort(function (a, b) { return a.fecha + ('000' + a.ini).slice(-4) < b.fecha + ('000' + b.ini).slice(-4) ? -1 : 1; }), otros = q ? s.inscripciones.filter(entra).map(vacante).concat(s.consultas.filter(entra).map(consulta)) : [];
      if (otros.length) r.push(el('div', { class: 'p-tarjs' }, otros)); if (t.length || !otros.length) filas(t, q ? 'Nada con “' + busca + '”.' : 'No hay turnos por venir.');
    }
    return r;
  }
  function fila(t) { return tarjeta(t); }

  /* ---------- Ficha de un turno ---------- */
  function ficha(t) {
    var d = [['Cuándo', G.fLarga(t.fecha) + ', de ' + G.hhmm(t.ini) + ' a ' + G.hhmm(t.fin)], ['Dónde', E(t.espacio).nombre], t.tel ? ['Celular', tel(t.tel)] : null, ['Estado', t.estado === 'pendiente' ? 'Sin confirmar. ' + falta(t) : G.may(t.estado)], t.tipo === 'turno' ? ['Pago', t.pago ? 'Aprobado' : 'Sin pagar'] : null, ['Entró por', { web: 'La web', whatsapp: 'WhatsApp' }[t.origen] || 'Mostrador']].filter(Boolean), h = s.historial.filter(function (x) { return x.codigo === t.codigo; });
    G.abrirHoja(t.nombre, [el('p', { class: 'grande', text: quees(t) }), el('div', null, d.map(function (x) { return el('p', { class: 'resultado' }, [el('span', { text: x[0] }), el('b', { class: x[0] === 'Estado' ? 'p-estado' : null, text: x[1] })]); })), !vivo(t) ? null : el('div', { class: 'botones' }, [t.estado === 'pendiente' ? btn('Confirmar', 'turquesa', function () { hacer(G.db.turno(t.id, 'confirmar'), 'Turno confirmado.').catch(calla); }) : null, t.tipo === 'turno' ? btn('Pasar a otro horario', 'negro', function () { mover(t); }) : null, t.tel ? bwa('Escribirle', 'tenue', function () { wa(t, '¡Hola, ' + t.nombre.split(' ')[0] + '! Te escribimos de GOAT por tu reserva' + (t.tipo === 'turno' ? ' de ' + G.dep(t.deporte).nombre.toLowerCase() : '') + ' del ' + G.fLarga(t.fecha) + ' a las ' + G.hhmm(t.ini) + '.'); }) : null, btn(t.tipo === 'bloqueo' ? 'Sacar el bloqueo' : t.tipo === 'evento' ? 'Cancelar el evento y liberar todo' : 'Cancelar el turno', 'tenue', function (e) { var b = e.target; if (!b.dataset.va) { b.dataset.va = 1; b.textContent = 'Tocá de nuevo para cancelar'; b.classList.replace('tenue', 'fucsia'); return; } hacer(G.db.turno(t.id, 'cancelar'), 'Listo, el lugar quedó libre.').catch(calla); })]), h.length ? el('p', { text: h.map(function (x) { return x.quien + ': ' + x.que.toLowerCase(); }).join('. ') + '.' }) : null]);
    $('#hoja').actualizar = function () {
      var nuevo = s.turnos.filter(function (x) { return x.id === t.id; })[0];
      if (!nuevo) { G.cerrarHoja(); avisar('El pedido ya no existe.'); }
      else if (nuevo.estado !== t.estado || nuevo.fecha !== t.fecha || nuevo.ini !== t.ini) ficha(nuevo);
      else if (t.estado === 'pendiente') $('#hoja .p-estado').textContent = 'Sin confirmar. ' + falta(t);
    };
  }
  function huecos(cont, esp, f, salvo, elige, min) {
    var pedido = {}; G.vaciar(cont).pedido = pedido;
    G.db.franjasPanel(esp, f, salvo).then(function (l) { if (cont.pedido !== pedido) return; var ya = f === G.hoy() ? G.ahora() - 30 : -1, x = l.filter(function (y) { return y.quedan >= (min || 1) && y.ini > ya; }); if (!x.length) cont.append(el('p', { class: 'aviso', text: 'No quedan horarios ese día.' })); else cont.append(el('div', { class: 'horas' }, [el('ul', null, x.map(function (y) { return el('li', null, [el('button', { type: 'button', text: G.hhmm(y.ini), onclick: function () { elige(y); } })]); }))])); }); }
  function mover(t) {
    var enviando = false, e = E(t.espacio), otros = s.espacios.filter(function (x) { return x.deportes.indexOf(t.deporte) >= 0; }), c = el('div'), f = campo('m-fecha', 'Día', { type: 'date', value: t.fecha, min: G.hoy(), onchange: pone }); if (!e || !otros.length) return;
    function pone() { huecos(c, t.espacio, v('m-fecha') || t.fecha, t.id, function (y) { if (enviando) return; enviando = true; hacer(G.db.turno(t.id, 'mover', { fecha: v('m-fecha'), ini: y.ini }), 'Pasó al ' + G.fLarga(v('m-fecha')) + ', ' + G.hhmm(y.ini) + '.').catch(function () { enviando = false; }); }, t.personas); }
    G.abrirHoja('Pasar a otro horario', [el('p', { text: t.nombre + ', ' + quees(t).toLowerCase() + '. Ahora está el ' + G.fLarga(t.fecha) + ' a las ' + G.hhmm(t.ini) + '.' }), f, c]); pone();
  }
  function cargarTurno(esp, f, ini) {
    var c = el('div'), el0 = ini === undefined ? null : ini, paso = el('div', { class: 'filas' }); esp = esp || 'padel'; f = f || G.hoy();
    var datos = {};
    function armar() {
      G.$$('input,select', paso).forEach(function (x) { datos[x.id] = x.value; });
      var e = E(esp); G.vaciar(paso).append(campo('n-esp', 'Espacio', { tag: 'select', onchange: function (x) { esp = x.target.value; el0 = null; armar(); } }, opc(s.espacios.map(function (x) { return [x.id, x.nombre]; }), esp)), campo('n-fecha', 'Día', { type: 'date', min: G.hoy(), value: f, onchange: function (x) { f = x.target.value; el0 = null; armar(); } }));
      if (el0 === null) { paso.append(c); huecos(c, esp, f, null, function (y) { el0 = y.ini; armar(); }); return; }
      paso.append(el('div', { class: 'marcadorcito' }, [el('p', { text: e.nombre + ', ' + G.fLarga(f) }), el('b', { text: G.hhmm(el0) }), el('small', { text: e.dur + ' minutos' })]), el('button', { type: 'button', class: 'volver', text: 'Cambiar el horario', onclick: function () { el0 = null; armar(); } })); if (e.deportes.length > 1) paso.append(campo('n-dep', 'Deporte', { tag: 'select' }, opc(e.deportes.map(function (d) { return [d, G.dep(d).nombre]; }), datos['n-dep']))); if (e.cupo > 1) paso.append(campo('n-per', 'Personas', { type: 'text', inputmode: 'numeric', value: datos['n-per'] || 1, maxlength: 3 }));
      paso.append(campo('n-nom', 'Nombre', { value: datos['n-nom'], type: 'text', autocomplete: 'off', maxlength: 60 }), campo('n-tel', 'Celular', { value: datos['n-tel'], type: 'tel', autocomplete: 'off', maxlength: 20, placeholder: '2966 123456' }), btn('Guardar confirmado', 'fucsia', function (b) { b.target.disabled = true; hacer(G.db.cargar({ espacio: esp, deporte: v('n-dep') || e.deportes[0], fecha: f, ini: el0, dur: e.dur, personas: v('n-per'), nombre: v('n-nom'), tel: v('n-tel') }), 'Turno cargado.').catch(function () { b.target.disabled = false; }); }));
    }
    armar(); G.abrirHoja('Cargar un turno', [paso]);
  }
  /* Bloquear un horario o asignar los espacios de un evento */
  function ocupar(tipo, c) {
    var ev = tipo === 'evento', pre = c ? (c.mod === 'acuatico' ? ['pileta'] : c.mod === 'cancha' ? ['futbol', 'cubierta'] : s.espacios.map(function (e) { return e.id; })) : [];
    function reservar() {
      var fecha = v('o-fecha');
      hacer(G.db.ocupar({ tipo: tipo, fecha: fecha, ini: +v('o-ini'), fin: +v('o-fin'), espacios: s.espacios.filter(function (e) { return v('o-' + e.id); }).map(function (e) { return e.id; }), nombre: ev ? c.nombre : v('o-mot') || 'Bloqueado', tel: ev ? c.tel : '', consulta: c && c.id }), ev ? 'Evento confirmado.' : 'Horario bloqueado.').then(function (codigo) {
        if (ev) { dia = fecha; modo = 'dia'; eventoAgenda = codigo; }
      }, calla);
    }
    G.abrirHoja(ev ? 'Confirmar el evento' : 'Bloquear horario', [ev ? el('p', { text: c.nombre + ', unas ' + c.cantidad + ' personas. Marcá todo lo que se ocupa: se reserva junto o no se reserva nada.' }) : el('p', { text: 'Ese horario deja de ofrecerse en la web.' }), campo('o-fecha', 'Día', { type: 'date', min: G.hoy(), value: c && c.fecha || (vista === 'agenda' ? dia : G.hoy()) }), el('div', { class: 'p-dos' }, [campo('o-ini', 'Desde', { tag: 'select' }, horasOpc(360, 1410, 960)), campo('o-fin', 'Hasta', { tag: 'select' }, horasOpc(390, 1440, 1140))]), el('div', null, s.espacios.map(function (e) { return el('label', { class: 'p-check' }, [el('input', { type: 'checkbox', id: 'o-' + e.id, checked: pre.indexOf(e.id) >= 0 }), e.nombre]); })), ev ? null : campo('o-mot', 'Motivo', { type: 'text', maxlength: 60, placeholder: 'Mantenimiento' }),
      btn(ev ? 'Confirmar y reservar los espacios' : 'Bloquear', 'fucsia', reservar)]);
  }

  /* ---------- Agenda ---------- */
  function agenda() {
    var sem = modo === 'semana', cols = sem ? [0, 1, 2, 3, 4, 5, 6].map(function (i) { return { e: E(espSem), f: G.sumar(dia, i) }; }) : s.espacios.map(function (e) { return { e: e, f: dia }; }), a = 1440, z = 0, H = 62; cols.forEach(function (c) { fijos(c.e.id, c.f).forEach(function (x) { a = Math.min(a, x.ini); z = Math.max(z, x.fin); }); var h = c.e.horas[G.dow(c.f)]; if (h) { a = Math.min(a, h[0]); z = Math.max(z, h[1]); } }); if (a > z) { a = 540; z = 1380; }
    s.turnos.forEach(function (t) { if (vivo(t) && cols.some(function (c) { return c.f === t.fecha && c.e.id === t.espacio; })) { a = Math.min(a, t.ini); z = Math.max(z, t.fin); } }); function y(m) { return (m - a) / 60 * H; }
    var g = el('div', { class: 'p-grilla' }); g.style.setProperty('--cols', cols.length); g.append(el('span')); cols.forEach(function (c) { g.append(el('span', { class: 'tit', text: sem ? G.fCorta(c.f) : c.e.nombre.replace('Cancha de ', '').replace('Cancha ', '').replace(' climatizada', '') })); }); g.querySelectorAll('.tit').forEach(function (t) { t.textContent = G.may(t.textContent); });
    var hs = el('div', { class: 'p-horas' }), m; hs.style.height = y(z) + 'px'; for (m = Math.ceil(a / 60) * 60; m <= z; m += 60) { var sp = el('span', { text: G.hhmm(m).slice(0, 2) }); sp.style.top = y(m) + 'px'; hs.append(sp); } g.append(hs);
    cols.forEach(function (c) {
      var col = el('div', { class: 'p-col' }), l = s.turnos.filter(function (t) { return t.espacio === c.e.id && t.fecha === c.f && vivo(t); }), fx = fijos(c.e.id, c.f), h = c.e.horas[G.dow(c.f)] || [0, 0], pasado = c.f < G.hoy(); col.style.height = y(z) + 'px';
      var cortes = [], disponibles = {};
      if (c.e.cupo > 1) l.forEach(function (t) { if (t.tipo === 'turno') cortes.push(t.ini, t.fin); });
      for (var q = h[0]; q + c.e.dur <= h[1]; q += c.e.dur) (function (q) { if (pasado || (c.f === G.hoy() && q <= G.ahora() - 30)) return; var quedan = G.lugares(s, c.e.id, c.f, q, q + c.e.dur); if (!quedan || c.f > G.sumar(G.hoy(), 365)) return;
        if (quedan < c.e.cupo) {
          var inicio = Math.min.apply(null, l.filter(function (x) { return x.ini < q + c.e.dur && x.fin > q; }).map(function (x) { return Math.max(q, x.ini); }));
          cortes.push(inicio); disponibles[inicio] = q; return;
        }
        var b = el('button', { type: 'button', class: 'p-hueco', 'aria-label': 'Cargar turno en ' + c.e.nombre + ', ' + G.fCorta(c.f) + ' ' + G.hhmm(q), onclick: function () { cargarTurno(c.e.id, c.f, q); } }, [G.icono('mas')]); b.style.top = y(q) + 'px'; b.style.height = c.e.dur / 60 * H + 'px'; col.append(b); })(q);
      fx.forEach(function (f) { var b = el('div', { class: 'p-bloque c-clase' }, [el('b', { text: f.nombre }), G.hhmm(f.ini)]); b.style.top = y(f.ini) + 1 + 'px'; b.style.height = (f.fin - f.ini) / 60 * H - 2 + 'px'; col.append(b); });
      function bloque(ini, fin, junto) {
        var t = junto[0], agua = c.e.cupo > 1 && t.tipo === 'turno', n = junto.reduce(function (k, x) { return k + x.personas; }, 0);
        function ver() {
          if (junto.length === 1 && disponibles[ini] == null) return ficha(t);
          var filas = junto.map(function (x) { return fila(x); });
          if (disponibles[ini] != null) filas.push(btn('Cargar a las ' + G.hhmm(disponibles[ini]), 'negro', function () { cargarTurno(c.e.id, c.f, disponibles[ini]); }));
          G.abrirHoja(c.e.nombre + ', ' + G.hhmm(ini), filas);
          $('#hoja').actualizar = function () {
            var actual = G.$$('.p-grilla .c-pileta').find(function (x) { return x.tramo === b.tramo; });
            if (!actual) G.cerrarHoja();
            else if (actual.lista !== b.lista) actual.ver();
          };
        }
        var b = el('button', { type: 'button', class: 'p-bloque ' + color(t) + (junto.some(function (x) { return x.estado === 'pendiente'; }) ? ' pend' : ''), onclick: ver }, [el('b', { text: agua ? n + ' de ' + c.e.cupo : t.nombre }), G.hhmm(ini)]);
        if (agua) { b.tramo = c.f + '/' + ini; b.lista = JSON.stringify([junto, disponibles[ini], G.ahora()]); b.ver = ver; }
        if (t.codigo === eventoAgenda) b.dataset.codigo = eventoAgenda;
        b.style.top = y(ini) + 1 + 'px'; b.style.height = y(fin) - y(ini) - 2 + 'px'; col.append(b);
      }
      l.forEach(function (t) { if (c.e.cupo === 1 || t.tipo !== 'turno') bloque(t.ini, t.fin, [t]); });
      cortes.sort(function (a, b) { return a - b; }).forEach(function (ini, i) {
        var fin = cortes[i + 1]; if (!(fin > ini)) return;
        var juntos = l.filter(function (x) { return x.tipo === 'turno' && x.ini <= ini && x.fin > ini; });
        if (juntos.length) bloque(ini, fin, juntos);
      });
      g.append(col);
    });
    function pasa(n) { return function () { dia = G.sumar(dia, n * (sem ? 7 : 1)); pintar(); }; }
    return [el('div', { class: 'p-dia' }, [el('button', { type: 'button', 'aria-label': 'Anterior', onclick: pasa(-1) }, [G.icono('izq')]), el('div', null, [el('h1', { text: sem ? 'Semana del ' + +dia.slice(8) : G.may(G.fLarga(dia)) }), el('input', { type: 'date', value: dia, 'aria-label': 'Ir a un día', onchange: function (e) { if (e.target.value) { dia = e.target.value; pintar(); } } })]), el('button', { type: 'button', 'aria-label': 'Siguiente', onclick: pasa(1) }, [G.icono('der')])]),
      el('div', { class: 'p-seg' }, [['dia', 'Día'], ['semana', 'Semana']].map(function (o) { return el('button', { type: 'button', class: 'ficha', 'aria-pressed': String(modo === o[0]), text: o[1], onclick: function () { modo = o[0]; pintar(); } }); }).concat(sem ? s.espacios.map(function (e) { return el('button', { type: 'button', class: 'ficha', 'aria-pressed': String(espSem === e.id), text: e.nombre.replace('Cancha de ', '').replace(' climatizada', ''), onclick: function () { espSem = e.id; pintar(); } }); }) : [btn('Bloquear horario', 'tenue', function () { ocupar('bloqueo'); })])), g];
  }

  /* ---------- Pedidos: cumples, vacantes y cupos, de a uno por vez ---------- */
  function abierto(x) { return x.estado === 'pendiente' || x.estado === 'espera' || x.estado === 'nueva'; }
  function vacante(x) {
    var a = s.actividades.filter(function (y) { return y.id === x.act; })[0], g = a.grupos.filter(function (y) { return y.id === x.grupo; })[0], esp = x.estado === 'espera', lleno = g && g.quedan < 1;
    return el('article', { class: 'p-tarj' }, [el('b', { class: 'quien', text: x.nombre }), el('span', { text: a.nombre + ', ' + x.edad + ' años' }), g ? el('span', { text: (g.periodo ? g.periodo + ', ' : '') + g.nombre }) : null, el('span', { text: tel(x.tel) }), abierto(x) && !esp ? null : el('span', { class: 'marca', text: esp ? 'En lista de espera' : G.may(x.estado === 'cancelada' ? 'dada de baja' : x.estado) }),
      abierto(x) ? el('div', { class: 'p-par' }, [el('button', { type: 'button', class: 'btn turquesa', disabled: esp && lleno, onclick: function () { hacer(G.db.inscripcion(x.id, 'confirmada'), '').then(function () { if (!$('#hoja').open) wa(x, '¡Hola, ' + x.nombre.split(' ')[0] + '! Tu vacante en ' + a.nombre + ' está confirmada.'); }, calla); } }, [el('i', { class: 'wa', 'aria-hidden': 'true' }), el('span', { text: esp ? (lleno ? 'Grupo completo' : 'Darle la vacante') : 'Confirmar' })]), btn('Dar de baja', 'tenue', function () { hacer(G.db.inscripcion(x.id, 'cancelada'), 'Dada de baja. No se mandó ningún mensaje.').catch(calla); })]) : null]);
  }
  function consulta(x) {
    return el('article', { class: 'p-tarj c-evento' }, [el('b', { class: 'quien', text: x.nombre }), el('span', { text: { cancha: 'Cumple en la cancha', acuatico: 'Cumple en la pileta', camp: 'GOAT Camp' }[x.mod] + ', unas ' + x.cantidad + ' personas' }), x.colegio ? el('span', { text: x.colegio }) : null, el('span', { text: x.fecha ? G.may(G.fLarga(x.fecha)) : 'Fecha a definir' }), el('span', { text: tel(x.tel) }), abierto(x) ? null : el('span', { class: 'marca', text: G.may(x.estado) }),
      abierto(x) ? el('div', { class: 'p-par' }, [btn('Confirmar', 'turquesa', function () { ocupar('evento', x); }), bwa('Escribirle', 'negro', function () { wa(x, '¡Hola, ' + x.nombre.split(' ')[0] + '! Vimos tu consulta en la web. Te pasamos la disponibilidad.'); })]) : null, abierto(x) ? el('button', { type: 'button', class: 'volver', text: 'Cerrar la consulta', onclick: function () { hacer(G.db.consulta(x.id, 'cerrada'), 'Consulta cerrada.').catch(calla); } }) : null]);
  }
  function pedidos() {
    var c = s.consultas.filter(abierto), i = s.inscripciones.filter(abierto), r = [el('h1', { text: 'Pedidos' }), chips([['cumples', 'Cumples', c.length], ['vacantes', 'Vacantes', i.length], ['cupos', 'Cupos']], pedido, function (x) { pedido = x; pintar(); })];
    if (pedido === 'cupos') return r.concat(cupos()); var l = pedido === 'cumples' ? c.map(consulta) : i.map(vacante);
    return r.concat([l.length ? el('div', { class: 'p-tarjs' }, l) : nada(pedido === 'cumples' ? 'No hay consultas por contestar.' : 'No hay vacantes por contestar.')]);
  }

  /* ---------- Cupos ---------- */
  function cupos() {
    var admin = G.rol === 'Administración', r = [];
    s.actividades.forEach(function (a) { if (!a.grupos.length) return; r.push(el('section', null, [el('h2', { text: a.nombre }), el('div', { class: 'p-filas dos-col' }, a.grupos.map(function (g) { var n = g.cupo - g.quedan, i = el('i'), menos = el('button', { type: 'button', id: 'bajar-' + g.id, 'aria-label': 'Bajar el cupo', 'aria-describedby': 'grupo-' + g.id, disabled: g.cupo <= n, onclick: function () { hacer(G.db.grupo(a.id, g.id, null, -1), '', false).catch(calla); } }, [G.icono('menos')]); i.style.width = Math.min(100, n / Math.max(1, g.cupo) * 100) + '%'; return el('div', { class: 'p-grupo' }, [el('div', { id: 'grupo-' + g.id }, [el('b', { text: (g.periodo ? g.periodo + ', ' : '') + g.nombre }), el('span', { text: n + ' de ' + g.cupo + (g.espera ? ', ' + g.espera + ' en espera' : '') })]), el('div', { class: 'barra-cupo' }, [i]), el('div', { class: 'p-lin' }, [el('span', { text: 'Cupo del grupo' }), el('div', { class: 'pasito' }, [menos, el('b', { text: g.cupo }), el('button', { type: 'button', id: 'subir-' + g.id, 'aria-label': 'Subir el cupo', 'aria-describedby': 'grupo-' + g.id, disabled: g.cupo >= 200, onclick: function () { hacer(G.db.grupo(a.id, g.id, null, 1), '', false).catch(calla); } }, [G.icono('mas')])])])]); }))])); });
    r.push(el('section', null, [el('h2', { text: 'Lista de inscriptos' }), admin ? null : el('p', { class: 'p-sub', text: 'La baja solo Administración.' }), admin ? el('div', { class: 'p-filas' }, [btn('Bajar la planilla', 'negro', planilla)]) : null])); return r;
  }
  function planilla() { function c(x) { x = String(x == null ? '' : x); if (/^[=+\-@\t]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; } var f = [['Actividad', 'Grupo', 'Edad', 'Adulto', 'Celular', 'Estado']]; s.inscripciones.forEach(function (i) { var a = s.actividades.filter(function (x) { return x.id === i.act; })[0], g = a.grupos.filter(function (x) { return x.id === i.grupo; })[0]; f.push([a.nombre, g ? (g.periodo ? g.periodo + ', ' : '') + g.nombre : '', i.edad, i.nombre, i.tel, i.estado]); }); var l = el('a', { download: 'inscriptos-goat.csv', href: 'data:text/csv;charset=utf-8,' + encodeURIComponent('\ufeff' + f.map(function (r) { return r.map(c).join(';'); }).join('\r\n')) }); document.body.append(l); l.click(); l.remove(); avisar('Planilla lista.'); }

  /* ---------- Enlaces: solo eso ---------- */
  function enlaces() {
    var base = /^https?:/.test(location.href) ? location.href.split('#')[0].replace(/[^\/]*$/, '') : 'https://tu-dominio/';
    return [el('h1', { text: 'Enlaces' }), el('p', { class: 'p-sub', text: base.replace(/^https?:\/\/|\/$/g, '') }), el('div', { class: 'p-tarjs' }, [['Turnos', 'turnos'], ['Actividades', 'actividades'], ['Cumples y eventos', 'cumples'], ['GOAT', 'goat']].map(function (x) {
      return el('article', { class: 'p-tarj p-link' }, [el('b', { class: 'quien', text: x[0] }), el('span', { text: '/' + x[1] }), el('button', { type: 'button', class: 'btn negro', 'aria-label': 'Copiar el enlace de ' + x[0], text: 'Copiar', onclick: function () { (navigator.clipboard ? navigator.clipboard.writeText(base + x[1]) : Promise.reject()).then(function () { avisar('Enlace copiado.'); }, function () { avisar(base + x[1]); }); } })]);
    }))];
  }
  /* ---------- Ajustes: una lista; cada renglón abre lo suyo ---------- */
  function ajustes() {
    var A = G.rol === 'Administración', a = s.ajustes, L = [A ? ['canchas', 'Canchas y horarios', 'Duración, precio y si se ofrece'] : null, A ? ['datos', 'Pago y contacto', a.pago ? 'Enlace de pago cargado' : 'Falta el enlace de pago'] : null, ['novedades', 'Novedades', s.novedades.filter(function (n) { return n.estado === 'publicada'; }).length + ' en la web'], ['portada', 'Portada', a.titulo], ['ayuda', 'Cómo se usa', 'En seis pasos'], A ? ['historial', 'Quién cambió qué', 'Los últimos cambios'] : null].filter(Boolean);
    if (ajuste) { var x = L.filter(function (y) { return y[0] === ajuste; })[0]; if (x) return [el('div', null, [el('button', { type: 'button', class: 'p-atras', onclick: function () { ajuste = ''; pintar(); scrollTo(0, 0); } }, [G.icono('izq'), 'Ajustes']), el('h1', { text: x[1] })])].concat(AJ[ajuste]()); ajuste = ''; }
    return [el('h1', { text: 'Ajustes' }), el('div', { class: 'p-lista' }, L.map(function (y) { return el('button', { type: 'button', onclick: function () { ajuste = y[0]; pintar(); scrollTo(0, 0); } }, [el('span', null, [el('b', { text: y[1] }), y[2]]), G.icono('der')]); })), A ? btn('Volver a los datos de ejemplo', 'tenue', reiniciar) : null];
  }
  var AJ = { canchas: ajCanchas, datos: ajDatos, novedades: ajNovedades, portada: ajPortada, ayuda: ayuda, historial: historial };
  function ayuda() { return [el('ol', { class: 'p-ayuda' }, ['La persona reserva en la web. El horario se ocupa solo y a ustedes les llega su WhatsApp.', 'En Turnos, tocá Turno confirmado: sale el mensaje con el enlace de pago.', 'Cuando paga, tocá Pago aprobado y le avisa que lo recibieron.', 'Unas horas antes, tocá Recordar.', 'Los turnos por teléfono o en persona, cargalos con Cargar turno. Si no, se pisan.', 'Cumples y vacantes esperan respuesta en Pedidos.'].map(function (t) { return el('li', { text: t }); })), el('p', { class: 'p-nada', text: 'Los botones con el logo de WhatsApp mandan un mensaje. Los demás solo anotan.' })]; }
  function ajNovedades() { return [el('section', null, [btn('Escribir una', 'negro', function () { nota({}); }), el('div', { class: 'p-filas dos-col' }, s.novedades.map(function (n) { var vieja = n.hasta && n.hasta < G.hoy(), futura = n.desde > G.hoy(); return el('button', { type: 'button', class: 'p-item', onclick: function () { nota(n); } }, [el('span', { class: 'marca' + (n.estado === 'borrador' || vieja || futura ? '' : ' viva'), text: n.estado === 'borrador' ? 'Borrador' : vieja ? 'Venció' : futura ? 'Programada' : 'En la web' }), el('span', null, [el('b', { text: n.titulo }), n.hasta ? 'Hasta el ' + G.fNum(n.hasta) : 'Sin vencimiento'])]); }))])]; }
  function ajPortada() { var a = s.ajustes; return [el('div', { class: 'p-form' }, [campo('a-tit', 'Título', { type: 'text', maxlength: 34, value: a.titulo }), campo('a-baj', 'Frase', { tag: 'textarea', maxlength: 120 }, [a.bajada]), btn('Guardar la portada', 'fucsia', function (ev) { var t = v('a-tit').trim(); if (t.length < 3) { avisar('El título quedó vacío.'); return; } hacer(G.db.ajustes({ titulo: t, bajada: v('a-baj').trim() }), 'Portada actualizada.', true, ev.currentTarget.closest('.p-form')).catch(calla); })])]; }
  function ajCanchas() {
    var e = E(cancha) || s.espacios[0]; var h = e.horas[1] || [540, 1380], k = 'e-' + e.id + '-'; return [chips(s.espacios.map(function (x) { return [x.id, x.nombre.replace('Cancha de ', '').replace('Cancha ', '').replace(' climatizada', '').replace(/^./, function (c) { return c.toUpperCase(); })]; }), cancha, function (x) { cancha = x; pintar(); }), el('div', { class: 'p-form' }, [el('div', { class: 'p-dos' }, [campo(k + 'a', 'Abre', { tag: 'select' }, horasOpc(360, 1380, h[0])), campo(k + 'z', 'Cierra', { tag: 'select' }, horasOpc(420, 1440, h[1])), campo(k + 'd', 'Duración', { tag: 'select' }, opc([[30, '30 min'], [60, '60 min'], [90, '90 min'], [120, '2 horas']], e.dur)), campo(k + 'p', 'Precio', { type: 'text', inputmode: 'numeric', value: e.precio || '', placeholder: 'Sin mostrar' })]), e.cupo > 1 ? campo(k + 'c', 'Personas por franja', { type: 'text', inputmode: 'numeric', maxlength: 3, value: e.cupo }) : null, el('label', { class: 'p-check' }, [el('input', { type: 'checkbox', id: k + 'auto', checked: e.auto }), 'Confirmar los turnos solos']), el('label', { class: 'p-check' }, [el('input', { type: 'checkbox', id: k + 'act', checked: e.activo }), 'Se ofrece en la web']),
        btn('Guardar', 'negro', function (ev) { var x = +v(k + 'a'), z = +v(k + 'z'), hs = {}; if (z <= x) { avisar(G.MSG.horas); return; } for (var d = 0; d < 7; d++) hs[d] = [x, z]; var tp = String(v(k + 'p')).replace(/[$\s]/g, ''); if (tp && (!/^(\d{1,7}|\d{1,3}(\.\d{3})+)$/.test(tp) || tp.replace(/\./g, '').length > 7)) { avisar('Escribí el precio sin centavos, por ejemplo 15000 o 15.000.'); return; } var p = +tp.replace(/\./g, ''), c = { horas: hs, dur: +v(k + 'd'), precio: p || null, auto: v(k + 'auto'), activo: v(k + 'act') }; if (e.cupo > 1) c.cupo = +v(k + 'c'); hacer(G.db.espacio(e.id, c), e.nombre + ': guardado.', true, ev.currentTarget.closest('.p-form')).catch(calla); })])];
  }
  function ajDatos() { var a = s.ajustes; return [el('div', { class: 'p-form' }, [campo('a-pago', 'Enlace de pago (Mercado Pago)', { type: 'url', maxlength: 300, value: a.pago, placeholder: 'https://…' }), campo('a-wa', 'WhatsApp general, con 549', { type: 'tel', maxlength: 15, value: a.wa }), campo('a-wap', 'WhatsApp de clases de pádel, con 549', { type: 'tel', maxlength: 15, value: a.waPadel }), campo('a-dir', 'Dirección', { type: 'text', maxlength: 120, value: a.direccion }), campo('a-map', 'Enlace exacto de Google Maps', { type: 'url', maxlength: 300, value: a.mapa, placeholder: 'https://maps.app.goo.gl/…' }), campo('a-ret', 'Si confirman a mano: cuánto se guarda el lugar', { tag: 'select' }, opc([[30, '30 minutos'], [60, '1 hora'], [120, '2 horas'], [240, '4 horas'], [720, '12 horas']], a.retencion)), btn('Guardar los datos', 'negro', function (ev) { var w = v('a-wa').replace(/\D/g, ''), p = v('a-wap').replace(/\D/g, ''), m = v('a-map').trim(), pg = v('a-pago').trim(); if (pg && !/^https:\/\/[^\s]+$/.test(pg)) { avisar('El enlace de pago tiene que empezar con https://'); return; } if (!/^549\d{10}$/.test(w) || !/^549\d{10}$/.test(p)) { avisar('Revisá los WhatsApp: van con 549 y 10 números.'); return; } if (m && !/^https:\/\/(www\.google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps)/.test(m)) { avisar('Ese enlace no es de Google Maps.'); return; } hacer(G.db.ajustes({ retencion: +v('a-ret'), wa: w, waPadel: p, direccion: v('a-dir').trim(), mapa: m, pago: pg }), 'Datos guardados.', true, ev.currentTarget.closest('.p-form')).catch(calla); })])]; }
  function historial() { return [el('ul', { class: 'p-hist p-filas' }, s.historial.slice(0, 20).map(function (h) { return el('li', null, [el('b', { text: h.que }), el('span', { text: h.quien + ', ' + new Date(h.cuando).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Rio_Gallegos' }) })]); })), s.historial.length ? null : el('p', { class: 'p-nada', text: 'Todavía no hubo cambios.' })]; }
  function reiniciar(e) {
    var b = e.target; if (!b.dataset.va) { b.dataset.va = 1; b.textContent = 'Tocá de nuevo: se borra lo que cargaste'; return; } borrador = {}; busca = eventoAgenda = ajuste = ''; lista = 'nuevas'; pedido = 'cumples'; dia = G.hoy(); modo = 'dia'; vista = 'turnos'; G.reiniciarWeb();
    G.db.reiniciar().then(function () { avisar('Demo reiniciada.'); cargar(); scrollTo(0, 0); });
  }
  function nota(n) {
    var envio = false, lectura = 0, leyendo = false, foto = n.foto || null, ver = el('div', { class: 'nota-foto', hidden: !foto }, foto ? [el('img', { src: foto, alt: '' })] : []);
    function guardar(est) {
      if (envio) return; if (leyendo) { avisar('Esperá a que cargue la foto.'); return; }
      var desde = v('v-des') || G.hoy(), hasta = v('v-has');
      if (foto && !v('v-per')) { avisar('Marcá que hay autorización para usar la foto.'); return; } if (hasta && hasta < desde) { avisar('La fecha de fin es anterior a la de inicio.'); return; } envio = true; hacer(G.db.novedad({ id: n.id, titulo: v('v-tit'), texto: v('v-txt').trim(), act: v('v-act'), desde: desde, hasta: hasta || null, estado: est, foto: foto, permiso: !!foto }), est !== 'publicada' ? 'Borrador guardado.' : desde > G.hoy() ? 'Publicación programada.' : hasta && hasta < G.hoy() ? 'Guardada. Ya venció.' : 'Publicada en la web.').catch(function () { envio = false; });
    }
    G.abrirHoja(n.id ? 'Editar novedad' : 'Nueva novedad', [campo('v-tit', 'Título', { type: 'text', maxlength: 70, value: n.titulo || '' }), campo('v-txt', 'Texto', { tag: 'textarea', maxlength: 600 }, [n.texto || '']), campo('v-act', 'El botón lleva a', { tag: 'select' }, opc(s.actividades.map(function (a) { return [a.id, a.nombre]; }), n.act)), el('div', { class: 'p-dos' }, [campo('v-des', 'Desde', { type: 'date', value: n.desde || G.hoy() }), campo('v-has', 'Hasta', { type: 'date', value: n.hasta || '' })]),
      campo('v-foto', 'Foto (opcional)', { type: 'file', accept: 'image/*', onchange: function (e) { var f = e.target.files[0]; if (!f) return; var u = URL.createObjectURL(f), i = new Image(), id = ++lectura;
        leyendo = true; $('#v-per').checked = false;
        i.onload = function () { URL.revokeObjectURL(u); if (id !== lectura) return; leyendo = false; var k = Math.min(1, 1000 / Math.max(i.width, i.height)), c = el('canvas', { width: Math.round(i.width * k), height: Math.round(i.height * k) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); foto = c.toDataURL('image/jpeg', 0.78); ver.hidden = false; G.vaciar(ver).append(el('img', { src: foto, alt: '' })); }; i.onerror = function () { URL.revokeObjectURL(u); if (id !== lectura) return; leyendo = false; e.target.value = ''; if (ver.isConnected) avisar('No se pudo leer esa foto.'); }; i.src = u; } }), ver, el('label', { class: 'p-check' }, [el('input', { type: 'checkbox', id: 'v-per', checked: !!n.permiso }), 'Si aparecen chicos, tenemos la autorización de sus familias.']),
      el('div', { class: 'botones' }, [btn('Publicar', 'fucsia', function () { guardar('publicada'); }), btn('Guardar como borrador', 'tenue', function () { guardar('borrador'); }), n.id ? btn('Borrar', 'tenue', function (e) { var b = e.target; if (!b.dataset.va) { b.dataset.va = 1; b.textContent = 'Tocá de nuevo para borrar'; return; } hacer(G.db.borrarNovedad(n.id), 'Borrada.').catch(calla); }) : null])]);
  }

  /* ---------- Marco: la barra de la izquierda y lo que se ve ---------- */
  var borrador = {};
  var V = { turnos: verTurnos, agenda: agenda, pedidos: pedidos, enlaces: enlaces, ajustes: ajustes };
  function pintar() {
    if (!s || !G.rol) return; if (!puede(vista)) vista = TABS.filter(function (x) { return puede(x[0]); })[0][0]; var m = $('#p-main'), foco = document.activeElement, n = V[vista](); G.vaciar(m); n.forEach(function (x) { if (x) m.append(x); });
    if (vista === 'ajustes') G.$$('input,select,textarea', m).forEach(function (x) {
      if (x.id in borrador) { if (x.type === 'checkbox') x.checked = borrador[x.id]; else x.value = borrador[x.id]; }
      x.oninput = function () { borrador[x.id] = v(x.id); };
    });
    if (foco && foco.id && !foco.isConnected) {
      var nuevo = document.getElementById(foco.id); if (nuevo) { nuevo.focus({ preventScroll: true }); if (foco.selectionStart != null && nuevo.setSelectionRange) nuevo.setSelectionRange(foco.selectionStart, foco.selectionEnd); }
    }
    var p = s.inscripciones.filter(function (i) { return i.estado === 'pendiente'; }).length + s.consultas.filter(function (c) { return c.estado === 'nueva'; }).length, t = G.vaciar($('#p-tabs'));
    TABS.forEach(function (x) { if (puede(x[0])) t.append(el('button', { type: 'button', 'aria-current': vista === x[0] ? 'page' : null, 'aria-label': x[0] === 'pedidos' && p ? 'Pedidos, ' + p + ' sin contestar' : null, onclick: function () { ir(x[0]); } }, [G.icono(x[2]), x[1], x[0] === 'pedidos' && p ? el('i', { text: p }) : null])); });
  }
  function ir(v2) { recien = ''; if (v2 === 'ajustes') ajuste = ''; vista = v2; pintar(); scrollTo({ top: 0, behavior: 'instant' }); if (v2 === 'agenda' && eventoAgenda) {
      var evento = $('.p-grilla [data-codigo]'); eventoAgenda = '';
      if (evento) evento.scrollIntoView({ block: 'center', behavior: 'instant' });
    } else if (v2 === 'agenda' && dia === G.hoy() && modo === 'dia') { var h = $('.p-hueco, .p-bloque'), g = $('.p-grilla'), t = G.$$('.p-horas span').filter(function (x) { return +x.textContent * 60 <= G.ahora(); }).pop(); if (h && t) { var y = t.getBoundingClientRect().top - 150; if (y > 320 && g.getBoundingClientRect().bottom > innerHeight) scrollTo({ top: y, behavior: 'instant' }); } } $('#p-main').focus({ preventScroll: true }); }
  function cargar() {
    var hoy = G.hoy(); if (dia === ultimoDia) dia = hoy; ultimoDia = hoy;
    return G.db.todo().then(function (x) {
      if ($('#panel').hidden || !sesion) return; s = x;
      pintar(); var h = $('#hoja'); if (h.open && h.actualizar) h.actualizar();
    });
  }
  /* ---------- Ingreso: correo y contraseña, y después un código ----------
     En la demostración es una muestra: los usuarios son de ejemplo y están a la vista. En la página real lo controla el servidor. */
  var USUARIOS = [['administracion@goat.ejemplo', 'Administración'], ['recepcion@goat.ejemplo', 'Recepción'], ['contenidos@goat.ejemplo', 'Contenidos']], CLAVE = 'goat-2027', DURA = 15 * 6e4, INTENTOS = 5;
  var sesion = null, fallas = 0, hasta = 0;
  function leerSesion() { try { sesion = JSON.parse(sessionStorage.getItem('goat-sesion')) || sesion; } catch (e) { /* sin permiso: dura mientras la página está abierta */ } if (sesion && !(sesion.vence > Date.now())) sesion = null; return sesion; }
  function guardarSesion(x) { sesion = x; try { if (x) sessionStorage.setItem('goat-sesion', JSON.stringify(x)); else sessionStorage.removeItem('goat-sesion'); } catch (e) { /* sin permiso */ } }
  function seguir() { if (sesion && !$('#panel').hidden) { if (sesion.vence < Date.now()) cerrarSesion('Se cerró sola por estar 15 minutos sin uso.'); else if (sesion.vence - Date.now() < DURA - 2e4) guardarSesion({ rol: sesion.rol, vence: Date.now() + DURA }); } }
  function cerrarSesion(por) { guardarSesion(null); s = null; if ($('#hoja').open) G.cerrarHoja(); mostrarIngreso(por); }
  function mostrarIngreso(por) {
    var p = $('#p-ingreso'), mail = USUARIOS[0][0], cod = ''; $('#p-dentro').hidden = true; p.hidden = false; G.vaciar($('#p-main')); G.vaciar($('#p-tabs')); G.rol = null;
    function caja(t, l) { var h = el('h1', { tabindex: '-1', text: t }); G.vaciar(p).append(el('div', { class: 'ingreso' }, [el('span', { class: 'p-logo' }, [G.logo('#10CDDD', '#F238AB')]), h].concat(l, [el('button', { type: 'button', class: 'volver', text: 'Volver a la web', onclick: salir })]))); h.focus({ preventScroll: true }); }
    function frenado(a) { if (Date.now() < hasta) { a.textContent = 'Demasiados intentos. Esperá ' + Math.ceil((hasta - Date.now()) / 1000) + ' segundos.'; return true; } }
    function fallo(a, t) { if (++fallas >= INTENTOS) { fallas = 0; hasta = Date.now() + 3e4; frenado(a); } else a.textContent = t; }
    function enter(n, f) { n.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); f(); } }); return n; }
    function uno(aviso) {
      var a = el('p', { class: 'mal', role: 'alert', text: aviso || '' }), otro = el('details', null, [el('summary', { text: 'Probar con otro usuario' }), el('div', { class: 'fichas' }, USUARIOS.map(function (u) { return el('button', { type: 'button', class: 'ficha', text: u[1], onclick: function () { $('#i-mail').value = u[0]; } }); }))]);
      function entrar() { if (frenado(a)) return; var m = v('i-mail').trim().toLowerCase(), u = USUARIOS.filter(function (x) { return x[0] === m; })[0]; if (!u || v('i-clave') !== CLAVE) { fallo(a, 'El correo o la contraseña no coinciden.'); return; } fallas = 0; mail = m; dos(u[1]); }
      var clave = campo('i-clave', 'Contraseña', { type: 'password', value: CLAVE, autocomplete: 'off', maxlength: 60 }), ojo = el('button', { type: 'button', class: 'volver', text: 'Ver la contraseña', onclick: function () { var i = $('#i-clave'), ve = i.type === 'password'; i.type = ve ? 'text' : 'password'; ojo.textContent = ve ? 'Ocultar la contraseña' : 'Ver la contraseña'; } });
      caja('Ingreso del equipo', [G.db.demo ? el('p', { class: 'p-nada', text: 'Es una demostración: ya está completo con un usuario de ejemplo. No escribas tu correo ni tu contraseña.' }) : null, enter(campo('i-mail', 'Correo electrónico', { type: 'email', value: mail, autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', maxlength: 80 }), entrar), enter(clave, entrar), ojo, a, btn('Entrar', 'turquesa', entrar), otro]);
    }
    function dos(rol) {
      var a = el('p', { class: 'mal', role: 'alert' }), n = new Uint32Array(1); crypto.getRandomValues(n); cod = ('00000' + n[0] % 1e6).slice(-6);
      function verificar() { if (frenado(a)) return; if (v('i-cod').replace(/\s/g, '') !== cod) { fallo(a, 'Ese código no es. Revisalo.'); return; } fallas = 0; cod = ''; guardarSesion({ rol: rol, vence: Date.now() + DURA }); adentro(); }
      caja('Código de seguridad', [el('p', { text: 'Aunque alguien tenga la contraseña, sin este código no entra. En la página real aparece en el celular de cada persona y cambia siempre.' }), el('p', { class: 'p-nada', text: 'Código de esta demostración: ' + cod.replace(/(...)/, '$1 ') }), enter(campo('i-cod', 'Los 6 números', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: 7 }), verificar), a, btn('Verificar y entrar', 'turquesa', verificar), el('button', { type: 'button', class: 'volver', text: 'Usar otro usuario', onclick: function () { uno(); } })]); $('#i-cod').focus();
    }
    uno(por);
  }
  function adentro() { G.rol = sesion.rol; $('#p-ingreso').hidden = true; G.vaciar($('#p-ingreso')); $('#p-dentro').hidden = false; $('#p-rol').textContent = G.rol; return cargar().then(function () { scrollTo({ top: 0, behavior: 'instant' }); var r = $('.recien'); if (r) r.scrollIntoView({ block: 'center', behavior: 'instant' }); $('#p-main').focus({ preventScroll: true }); }); }
  function salir() { busca = ''; G.verPanel(false); try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) { /* vista previa cerrada */ } }
  G.verPanel = function (si) {
    var p = $('#panel'); $('#mundo').hidden = si; $('.pie').hidden = si; $('#flota').hidden = si; $('.demo').hidden = si; p.hidden = !si;
    if (!si) { G.rol = 'Web'; recien = ''; G.vaciar($('#p-ingreso')); G.refrescarWeb(); scrollTo(0, 0); return; }
    scrollTo({ top: 0, behavior: 'instant' }); if (leerSesion()) { G.vaciar($('#p-main')); G.vaciar($('#p-tabs')); adentro(); } else mostrarIngreso();
  };
  // Desde el comprobante de la demo: abre el panel en Turnos, con esa reserva señalada.
  G.verHoy = function (cod) { vista = 'turnos'; lista = 'nuevas'; recien = cod; try { if (location.hash !== '#panel') history.pushState(null, '', '#panel'); } catch (e) { /* vista previa cerrada */ } G.verPanel(true); };
  G.iniciarPanel = function () {
    $('#p-dentro .p-logo').append(G.logo('#10CDDD', '#F238AB')); $('#p-salir').onclick = salir; $('#p-cerrar').onclick = function () { cerrarSesion(); };
    window.addEventListener('popstate', function () { var si = location.hash === '#panel'; if (si === $('#panel').hidden) { if ($('#hoja').open) G.cerrarHoja(); G.verPanel(si); } });
    ['pointerdown', 'keydown'].forEach(function (n) { document.addEventListener(n, seguir, { passive: true }); }); setInterval(function () { if (sesion && !$('#panel').hidden && sesion.vence < Date.now()) seguir(); }, 15000);
    G.rol = 'Web';
    function actualizar() { if (!$('#panel').hidden && !document.hidden && sesion) cargar(); }
    window.addEventListener('goat:cambio', actualizar); window.addEventListener('pageshow', actualizar);
    document.addEventListener('visibilitychange', actualizar);
    setInterval(function () { if (vista !== 'ajustes' || ultimoDia !== G.hoy()) actualizar(); }, 30000);
  };
})();
