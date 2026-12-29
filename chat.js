/* El WhatsApp que contesta solo. Usa la misma agenda que la web: lo que se reserva acá se ocupa allá, y al revés.
   En la demo responde con reglas fijas y no sale nada de este dispositivo. En la versión real, este archivo se cambia por el asistente conectado al número de GOAT. */
(function () {
  'use strict';
  var G = window.G, el = G.el;
  var DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], NUM = { una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
  function plano(t) { return ' ' + String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d)\.(\d\d)\b/g, '$1:$2').replace(/[^a-z0-9:\/ ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }

  /* ---------- Entender ---------- */
  function entender(texto, e, sitio) {
    var t = plano(texto).replace(/ (dsp|dps|desp) /g, ' despues ').replace(/ (mñn|mna|manana) /g, ' manana ').replace(/ (fulbo|futbito|futbol 7|futbol7|f7|fut) /g, ' futbol '), r = { t: t }, m, hoy = G.hoy();
    r.dep = / (padel|paddle|paletas?) /.test(t) ? 'padel' : / futbol /.test(t) ? 'futbol' : / (basquet|basket|basquetbol|basque) /.test(t) ? 'basquet' : / (voley|volley|voleibol|volei) /.test(t) ? 'voley' : / (pileta|nadar|pile) /.test(t) ? 'pileta' : null;
    // "Mañana" es el día siguiente, salvo en "a la mañana", que es la franja.
    var sinFranja = t.replace(/ (a|por|de|en) la manana /g, ' _m_ ');
    if (/ _m_ | temprano /.test(sinFranja)) r.franja = [0, 720]; else if (/ (al )?mediodia /.test(t)) r.franja = [720, 840]; else if (/ (tarde|tardecita|siesta) /.test(t)) r.franja = [720, 1200]; else if (/ (noche|nochecita) /.test(t)) r.franja = [1140, 1440];
    if (/ pasado( manana)? /.test(sinFranja)) r.fecha = G.sumar(hoy, 2); else if (/ manana /.test(sinFranja)) r.fecha = G.sumar(hoy, 1); else if (/ (hoy|ahora|esta (tarde|noche)) /.test(t)) r.fecha = hoy;
    else if ((m = t.match(/ (domingo|lunes|martes|miercoles|jueves|viernes|sabado) /))) { var k = (DIAS.indexOf(m[1]) - G.dow(hoy) + 7) % 7; r.fecha = G.sumar(hoy, k || (/ (proximo|que viene) /.test(t) ? 7 : 0)); }
    else if ((m = t.match(/ (\d{1,2})\/(\d{1,2}) /) || t.match(/ (\d{1,2}) de ([a-z]+) /))) { var mes = +m[2] || G.MESES.indexOf(m[2]) + 1, a = +hoy.slice(0, 4), f = function (y) { return y + '-' + ('0' + mes).slice(-2) + '-' + ('0' + m[1]).slice(-2); }; if (mes > 0 && mes < 13 && +m[1] > 0 && +m[1] < 32) { r.fecha = f(a) < hoy ? f(a + 1) : f(a); if (G.sumar(r.fecha, 0) !== r.fecha) r.fecha = null; t = t.replace(m[0], ' '); } }
    else if ((m = t.match(/ el (\d{1,2}) /)) && +m[1] > 0 && +m[1] < 32) { for (var i = 0; i < 31; i++) if (+G.sumar(hoy, i).slice(8) === +m[1]) { r.fecha = G.sumar(hoy, i); break; } t = t.replace(m[0], ' '); }
    if ((m = t.match(/ (?:somos|vamos|para) (\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?= )(?! ?(?:hs|horas|de la))/) || t.match(/ (\d{1,2}) (?:personas?|chicos|lugares) /))) { r.personas = +m[1] || NUM[m[1]]; t = t.replace(m[0], ' '); }
    var N = '(\\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?::(\\d\\d))?( y media)?';
    var h = t.match(new RegExp(' (?:a |de |desde |tipo |sobre |antes de |despues de )?las? ' + N + ' ')) || t.match(new RegExp(' (?:a la|tipo|antes de|despues de|de|desde) ' + N + ' (?!personas)')) || t.match(new RegExp(' ' + N + ' ?(?:hs?|hrs?|horas?|pm|am) ')) || t.match(/ (\d{1,2}):(\d\d) /) || (e.espera === 'hora' && t.match(new RegExp('^ (?:dale |si |ok |la de )?' + N + '(?: dale| porfa| por favor)? $')));
    if (!h && !r.personas) h = t.match(/ (9|1\d|2[0-3]) /); // "padel hoy 21"
    if (h) {
      var n = NUM[h[1]] || +h[1], min = h[3] ? 30 : +h[2] || 0; if (n <= 24 && min < 60) {
        var am = / am /.test(t) || / _m_ /.test(sinFranja), pm = / pm /.test(t) || (r.franja && !am), l = /^ \d\d:\d\d $/.test(t) ? [n * 60] : n === 0 ? [1440] : n > 12 ? [n * 60] : n === 12 ? [720] : am ? [n * 60] : pm ? [n * 60 + 720] : n < 8 ? [n * 60 + 720] : [n * 60, n * 60 + 720];
        l = l.map(function (x) { return x + min; });
        if (/ (despues de|desde|a partir de) (las? )?/.test(t)) { r.desde = n === 10 || n === 11 ? l[0] : l[l.length - 1]; r.franja = null; } else if (/ antes de (las? )?/.test(t)) { r.hasta = l[0] > 540 ? l[0] : l[l.length - 1]; } else r.horas = l;
        if (r.franja && r.horas) r.franja = null;
      }
    }
    r.que = / (cancelar|cancela|cancelo|dar de baja|no voy a poder|no podemos ir|no puedo ir) /.test(t) ? 'cancelar' : / (cambiar|cambio|cambialo|pasar|pasalo|mover|reprogramar) /.test(t) ? 'cambiar'
      : / (cumple|cumples|cumpleanos|evento|eventos|colonia|campus|natacion|curso|cursos|clase|clases|profe|profesor|camp|campamento|inflables?|vacantes?|egresados) /.test(t) ? 'equipo' : / (hablar|persona|encargad[oa]|alguien|humano|telefono) /.test(t) && !r.personas ? 'equipo'
      : / (cuanto|precio|precios|sale|cuesta|valor|costo) /.test(t) ? 'precio' : / (donde|direccion|ubicacion|como llego) /.test(t) ? 'donde' : / (abren|cierran|horarios? de atencion|hasta que hora) /.test(t) ? 'abren'
      : / (gracias|genial|buenisimo|joya|perfecto|chau) /.test(t) ? 'gracias' : / (si|dale|ok|sip|listo|esa|ese|bueno) /.test(t) ? 'si' : / (no|nop) /.test(t) ? 'no' : / (hola|buenas|buen dia|buenos|que tal) /.test(t) ? 'hola' : / (turno|cancha|reservar|reserva|jugar|alquilar|lugar|libre|disponib\w*) /.test(t) ? 'turno' : null;
    if (r.dep && !sitio.espacios.some(function (x) { return x.activo && x.deportes.indexOf(r.dep) >= 0; })) { r.cerrado = r.dep; r.dep = null; }
    return r;
  }
  function pareceNombre(t) { t = String(t).replace(/^\s*(soy|me llamo|a nombre de|de|es|pone(le)?|con)\s+/i, '').replace(/[.!,]+$/, '').trim(); return t.length >= 2 && t.length <= 40 && t.split(/\s+/).length <= 4 && !/[<>@\/\d?¿]/.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : null; }

  /* ---------- Contestar ---------- */
  G.bot = function (sitio, tel, yo) {
    var e = nuevo(), ultimo = null, previa = null;
    function nuevo() { return { dep: null, fecha: null, ini: null, personas: null, filtro: null, espera: null, clave: G.clave(), franja: null, mueve: null }; }
    function ofrece() { return G.DEPORTES.filter(function (d) { return sitio.espacios.some(function (x) { return x.activo && x.deportes.indexOf(d.id) >= 0; }); }); }
    function cuando(f) { return G.fCorta(f) === 'Hoy' ? 'hoy' : G.fCorta(f) === 'Mañana' ? 'mañana, ' + G.fLarga(f) : 'el ' + G.fLarga(f); }
    function di(t, o) { return { dice: [].concat(t), opciones: o || [] }; }
    function deportesOpc() { return ofrece().map(function (d) { return d.nombre; }); }
    function cupo() { var s = sitio.espacios.filter(function (x) { return x.activo && x.deportes.indexOf(e.dep) >= 0; })[0]; return s ? s.cupo : 1; }

    function seguir(antes) {
      antes = antes || [];
      if (!e.dep) { e.espera = 'dep'; return Promise.resolve(di(antes.concat('¿Qué quieren jugar?'), deportesOpc())); }
      if (!e.fecha) { if (e.filtro) e.fecha = G.hoy(); else { e.espera = 'fecha'; return Promise.resolve(di(antes.concat(G.dep(e.dep).nombre + '. ¿Para qué día?'), ['Hoy', 'Mañana', G.may(G.fLarga(G.sumar(G.hoy(), 2)).split(' de ')[0])])); } }
      if (e.fecha > G.sumar(G.hoy(), 30)) { e.fecha = null; e.espera = 'fecha'; return Promise.resolve(di('Se puede reservar hasta 30 días antes. ¿Qué otro día te sirve?', ['Hoy', 'Mañana'])); }
      return G.db.franjas(e.dep, e.fecha).then(function (l) {
        var libres = l.filter(function (x) { return x.quedan >= (e.personas || 1); }), f = e.filtro || {}, d = G.dep(e.dep).nombre, dia = cuando(e.fecha);
        if (!libres.length) { var fue = e.fecha; e.fecha = null; e.espera = 'fecha'; return di(antes.concat(d + ' ' + dia + ' ya está completo. ¿Probamos otro día?'), [0, 1, 2].map(function (n) { return G.sumar(fue, n + 1); }).map(function (x) { return G.may(G.fCorta(x) === 'Mañana' ? 'mañana' : G.fLarga(x).split(' de ')[0]); })); }
        if (f.horas) {
          var justas = libres.filter(function (x) { return f.horas.indexOf(x.ini) >= 0; }); e.filtro = null;
          if (justas.length === 1) { e.franja = justas[0]; return datos(antes); }
          e.espera = 'hora'; if (justas.length > 1) return di(antes.concat('¿A la mañana o a la noche?'), justas.map(hora));
          var meta = f.horas[f.horas.length - 1], cerca = libres.slice().sort(function (a, b) { return Math.abs(a.ini - meta) - Math.abs(b.ini - meta); }).slice(0, 3).sort(orden), abre = l.some(function (x) { return x.ini === meta; });
          return di(antes.concat('A las ' + G.hhmm(meta % 1440) + (abre ? ' ya está ocupado' : ' no hay turno') + '. Lo más cerca ' + dia + ':'), cerca.map(hora).concat('Otro día'));
        }
        var v = libres.filter(function (x) { return (f.desde === undefined || x.ini >= f.desde) && (f.hasta === undefined || x.ini < f.hasta) && (!f.franja || (x.ini >= f.franja[0] && x.ini < f.franja[1])); });
        e.espera = 'hora'; e.filtro = null;
        if (!v.length) return di(antes.concat('En ese rato no queda nada ' + dia + '. Hay esto:'), libres.slice(0, 4).map(hora).concat('Otro día'));
        return di(antes.concat(d + ', ' + dia + '. Hay libre:'), v.slice(0, 5).map(hora).concat('Otro día'));
      });
    }
    function hora(x) { return G.hhmm(x.ini); }
    function orden(a, b) { return a.ini - b.ini; }
    function datos(antes) {
      var x = e.franja, frase = G.dep(e.dep).nombre + ', ' + cuando(e.fecha) + ' a las ' + G.hhmm(x.ini);
      if (e.mueve) return mover();
      if (cupo() > 1 && !e.personas) { e.espera = 'personas'; return di(antes.concat(frase + '. ¿Cuántos van?'), ['1', '2', '3', '4'].slice(0, x.quedan)); }
      e.espera = 'nombre'; return di(antes.concat(frase + '. ¿A nombre de quién?'), yo.nombre ? [yo.nombre] : []);
    }
    function reservar(nombre) {
      var x = e.franja, clave = e.clave;
      return G.db.pedirTurno({ clave: clave, espacio: x.espacio, deporte: e.dep, fecha: x.fecha, ini: x.ini, fin: x.fin, precio: x.precio, auto: x.auto, personas: e.personas || 1, nombre: nombre, tel: tel, origen: 'whatsapp' }).then(function (r) {
        var d = G.dep(e.dep).nombre, f = x.fecha; yo.nombre = nombre; G.mios.sumar(clave); ultimo = { clave: clave, dep: e.dep }; e = nuevo();
        return Object.assign(di(['¡Listo, ' + nombre.split(' ')[0] + '! ' + d + ', ' + G.fLarga(f) + ' a las ' + G.hhmm(x.ini) + '. ' + (r.estado === 'confirmado' ? 'Ya es tuyo.' : 'GOAT te lo confirma en un rato.'), 'Si no podés venir, escribime «cancelar» y se libera.'], ['Cambiar el horario', 'Cancelar', 'Reservar otro']), { reservo: true });
      }, falla);
    }
    function falla(er) {
      if (er.code === 'ocupado' || er.code === 'fecha' || er.code === 'condiciones') { e.franja = null; e.clave = G.clave(); return seguir(['Uy, justo lo tomaron. Miremos otro.']); }
      if (er.code === 'nombre') { e.espera = 'nombre'; return di('¿Me pasás el nombre solo con letras?'); }
      e = nuevo(); return di(G.msg(er), ['Reservar otro']);
    }
    function elMio() { return G.db.mios(G.mios.lista()).then(function (l) { l = l.filter(function (t) { return t.tipo === 'turno' && (t.estado === 'confirmado' || t.estado === 'pendiente'); }); return (ultimo && l.filter(function (t) { return t.llave === ultimo.clave; })[0]) || l[l.length - 1]; }); }
    function nombra(t) { return G.dep(t.deporte).nombre.toLowerCase() + ' del ' + G.fLarga(t.fecha) + ' a las ' + G.hhmm(t.ini); }
    function mover() {
      var m = e.mueve, x = e.franja; return G.db.miTurno(m.llave, 'mover', { fecha: x.fecha, ini: x.ini, espacio: x.espacio }).then(function () { e = nuevo(); return Object.assign(di('Listo, lo pasé: ' + G.dep(m.deporte).nombre.toLowerCase() + ' el ' + G.fLarga(x.fecha) + ' a las ' + G.hhmm(x.ini) + '. El horario anterior quedó libre.', ['Cancelar', 'Reservar otro']), { reservo: true }); }, falla);
    }

    function contestar(texto) {
      var r = entender(texto, e, sitio), antes = [];
      if (e.espera === 'baja') { var b = e.baja; e = nuevo(); if (!/^ no /.test(r.t) && (r.que === 'si' || r.que === 'cancelar')) return G.db.miTurno(b.llave, 'cancelar').then(function () { G.mios.sacar(b.llave); return Object.assign(di('Listo, quedó cancelado y el horario se liberó. ¡La próxima!', ['Reservar otro']), { reservo: true }); }, falla); return Promise.resolve(di('Bien, el turno sigue en pie.', ['Reservar otro'])); }
      if (r.que === 'cancelar') return elMio().then(function (t) { if (!t) return di('No veo ningún turno tuyo por venir.', ['Reservar un turno']); e = nuevo(); e.espera = 'baja'; e.baja = t; return di('¿Cancelo tu turno de ' + nombra(t) + '?', ['Sí, cancelar', 'No, lo dejo']); });
      if (r.que === 'cambiar' && !e.mueve) return elMio().then(function (t) { if (!t) return di('No veo ningún turno tuyo por venir.', ['Reservar un turno']); e = nuevo(); e.mueve = t; e.dep = t.deporte; e.personas = t.personas; e.fecha = r.fecha || null; if (r.horas || r.desde !== undefined || r.franja) { e.filtro = r; if (!e.fecha) e.fecha = t.fecha; } return seguir(['Cambiamos el de ' + nombra(t) + '.']); });
      if (r.que === 'equipo') { e.espera = null; return Promise.resolve(di('Eso lo ve una persona del equipo de GOAT. Te contesta por este mismo chat.', ['Reservar una cancha'])); }
      if (r.que === 'donde') return Promise.resolve(di(sitio.ajustes.direccion + '.', e.dep ? [] : ['Reservar una cancha']));
      if (r.cerrado) return Promise.resolve(di(G.dep(r.cerrado).nombre + ' hoy no se reserva por acá. Tenemos:', deportesOpc()));
      if (r.que === 'precio') { var dp = r.dep || e.dep, s = sitio.espacios.filter(function (x) { return x.activo && x.deportes.indexOf(dp) >= 0; })[0]; if (s && s.precio) antes.push(G.dep(dp).nombre + ': ' + G.pesos(s.precio) + ' los ' + s.dur + ' minutos.'); else antes.push('El precio te lo pasa una persona del equipo por este chat.'); if (!r.dep && !e.dep) return Promise.resolve(di(antes, ['Reservar una cancha'])); }
      if (r.que === 'abren') { var ab = sitio.espacios.filter(function (x) { return x.activo; }).map(function (x) { var h = x.horas[G.dow(G.hoy())]; return h ? x.nombre + ': de ' + G.hhmm(h[0]) + ' a ' + G.hhmm(h[1]) : null; }).filter(Boolean); return Promise.resolve(di('Hoy se juega así. ' + ab.join('. ') + '.', deportesOpc())); }
      var nombre = e.espera === 'nombre' && !r.dep && !r.fecha && !r.horas && !r.que ? pareceNombre(texto) : e.espera === 'nombre' && r.que === 'si' ? yo.nombre : null; if (nombre) return Promise.resolve(reservar(nombre));
      if (e.espera === 'personas') { var n = r.personas || NUM[r.t.trim()] || +r.t.trim(); if (n >= 1 && n <= e.franja.quedan && n === Math.floor(n)) { e.personas = n; return Promise.resolve(datos([])); } if (n) return Promise.resolve(di('Para esa hora quedan ' + e.franja.quedan + ' lugares. ¿Cuántos van?')); }
      if (/ otro dia /.test(r.t)) { e.fecha = null; e.franja = null; e.filtro = null; return seguir(antes); }
      var algo = r.dep || r.fecha || r.horas || r.franja || r.desde !== undefined || r.hasta !== undefined || r.personas;
      if (r.dep) { if (e.dep !== r.dep && !e.mueve) { e.dep = r.dep; e.franja = null; } } if (r.fecha) { e.fecha = r.fecha; e.franja = null; } if (r.personas && r.personas > 1 && (r.dep === 'pileta' || e.dep === 'pileta')) e.personas = r.personas;
      if (r.horas || r.franja || r.desde !== undefined || r.hasta !== undefined) { e.filtro = r; e.franja = null; }
      if (algo) return Promise.resolve(seguir(antes));
      if (r.que === 'hola' || r.que === 'turno') return seguir([r.que === 'hola' ? '¡Hola! Soy el WhatsApp de turnos de GOAT.' : 'Dale.']);
      if (r.que === 'gracias' && !e.espera) return Promise.resolve(di('¡De nada! Nos vemos en la cancha.', ['Reservar otro']));
      if (/ (reservar|otro) /.test(r.t)) return seguir([]);
      if (r.que === 'si' || !previa || !previa.opciones.length) return Promise.resolve(e.franja ? datos([]) : seguir(r.que === 'si' ? [] : ['No te entendí del todo.']));
      return Promise.resolve(di('No te entendí del todo. Podés tocar una de estas:', previa.opciones));
    }
    function guarda(x) { previa = x; return x; }
    return { contestar: function (t) { return Promise.resolve(contestar(t)).then(guarda); }, saludo: function () { return seguir(['¡Hola! Soy el WhatsApp de turnos de GOAT.']).then(guarda); } };
  };

  /* ---------- La pantalla del chat ---------- */
  G.abrirChat = function (sitio, yo, alReservar) {
    var hilo = el('div', { class: 'hilo', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversación' }), ops = el('div', { class: 'chat-ops' }), tel = G.tel(yo.tel) || '2966000100', bot = G.bot(sitio, tel, yo), ocupado = false;
    var inp = el('input', { type: 'text', id: 'chat-txt', 'aria-label': 'Tu mensaje', placeholder: 'Escribí como en WhatsApp', autocomplete: 'off', maxlength: 160, enterkeyhint: 'send' }), b = el('button', { type: 'button', class: 'chat-ya', 'aria-label': 'Mandar', onclick: function () { mandar(inp.value); } }, [G.icono('der')]);
    function globo(t, mio) { hilo.append(el('p', { class: 'globo' + (mio ? ' mio' : ''), text: t })); hilo.scrollTop = hilo.scrollHeight; }
    function mostrar(r) {
      if (!hilo.isConnected) return; var i = 0;
      function sale() {
        if (!hilo.isConnected) return; if (i < r.dice.length) { globo(r.dice[i++]); setTimeout(sale, G.quieto() ? 0 : 260); return; }
        G.vaciar(ops); r.opciones.forEach(function (o) { ops.append(el('button', { type: 'button', class: 'ficha', text: o, onclick: function () { mandar(o); } })); }); ocupado = false; hilo.classList.remove('escribe'); hilo.scrollTop = hilo.scrollHeight; if (r.reservo) alReservar();
      }
      sale();
    }
    function mandar(t) { t = t.trim(); if (!t || ocupado) return; ocupado = true; globo(t, true); inp.value = ''; G.$$('button', ops).forEach(function (x) { x.disabled = true; }); hilo.classList.add('escribe'); setTimeout(function () { bot.contestar(t).then(mostrar, function (e) { mostrar({ dice: [G.msg(e)], opciones: ['Reservar otro'] }); }); }, G.quieto() ? 0 : 380); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); mandar(inp.value); } });
    ocupado = true; bot.saludo().then(mostrar);
    return [el('p', { class: 'chat-nota', text: 'Prueba del WhatsApp que contesta solo. Usa la agenda de esta demostración y no le escribe a nadie. Probá con «tenés pádel mañana después de las 8?».' }), el('div', { class: 'chat' }, [hilo, ops, el('div', { class: 'chat-pie' }, [inp, b])])];
  };
})();
