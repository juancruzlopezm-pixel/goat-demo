/* Datos y reglas. En la demo todo vive en este navegador; con la base real se cambia solo este archivo.
   Cada función devuelve una promesa, igual que lo haría un servidor. */
(function () {
  'use strict';
  var G = window.G, CLAVE = 'goat-demo-4', memoria = null;
  G.DEPORTES = [
    { id: 'padel', nombre: 'Pádel' }, { id: 'basquet', nombre: 'Básquet' }, { id: 'voley', nombre: 'Vóley' }, { id: 'futbol', nombre: 'Fútbol 7' }, { id: 'pileta', nombre: 'Pileta' }
  ];
  G.dep = function (id) { return G.DEPORTES.filter(function (d) { return d.id === id; })[0]; };
  var TODOS = [0, 1, 2, 3, 4, 5, 6];
  function horas(a, b) { var h = {}; TODOS.forEach(function (d) { h[d] = [a * 60, b * 60]; }); return h; }
  function uid() { return 'x' + Math.random().toString(36).slice(2, 10); }
  function err(c) { var e = new Error(c); e.code = c; return e; }
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function codigo(s) {
    var L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c;
    do { c = 'GOAT-'; for (var i = 0; i < 4; i++) c += L.charAt(Math.floor(Math.random() * L.length)); } while (s.turnos.concat(s.inscripciones, s.consultas).some(function (t) { return t.codigo === c; }));
    return c;
  }

  // ---------- Ejemplo inicial: horarios y personas inventados, relativos al día de hoy ----------
  function inicio(t) { return Date.parse(t.fecha + 'T' + G.hhmm(t.ini) + ':00-03:00'); }
  function semilla() {
    var h = G.hoy(), s = {
      v: 1, sembrado: Date.now(),
      ajustes: { retencion: 120, wa: '5492966840479', waPadel: '5492966754795', ig: 'https://www.instagram.com/goateventosrg/', direccion: 'Comisario General Juan Ángel Pirker 2845, Río Gallegos, Santa Cruz', mapa: '', pago: '', titulo: '¿Qué jugamos hoy?', bajada: 'Canchas, pileta y planes para toda la familia en Río Gallegos.' },
      espacios: [
        { id: 'padel', nombre: 'Cancha de pádel', deportes: ['padel'], dur: 90, precio: null, cupo: 1, auto: true, activo: true, horas: horas(9, 24) },
        { id: 'futbol', nombre: 'Cancha de fútbol 7', deportes: ['futbol'], dur: 60, precio: null, cupo: 1, auto: true, activo: true, horas: horas(9, 23) },
        { id: 'cubierta', nombre: 'Cancha cubierta', deportes: ['basquet', 'voley'], dur: 60, precio: null, cupo: 1, auto: true, activo: true, horas: horas(9, 23) },
        { id: 'pileta', nombre: 'Pileta climatizada', deportes: ['pileta'], dur: 60, precio: null, cupo: 12, auto: true, activo: true, horas: horas(10, 21) }
      ],
      // Clases y grupos que ocupan un espacio todas las semanas.
      fijos: [
        { id: 'f1', espacio: 'pileta', nombre: 'Curso de natación', dias: [2, 4], ini: 1050, fin: 1170 },
        { id: 'f2', espacio: 'futbol', nombre: 'Campus de fútbol', dias: [1, 2, 3, 4, 5], ini: 600, fin: 720, desde: '2027-01-04', hasta: '2027-02-12' },
        { id: 'f3', espacio: 'futbol', nombre: 'Campus de fútbol', dias: [1, 2, 3, 4, 5], ini: 840, fin: 990, desde: '2027-01-04', hasta: '2027-02-12' }
      ],
      actividades: [
        { id: 'colonia', nombre: 'Colonia de verano 2027', texto: 'Juegos, deporte, agua y aire libre en el predio.', falta: 'Los grupos y las fechas los confirma GOAT.', grupos: [] },
        { id: 'campus', nombre: 'Campus de fútbol', profe: 'Nicolás Gómez', texto: 'Dos semanas de fútbol, con grupos por edad.', grupos: [] },
        { id: 'natacion', nombre: 'Natación infantil', profe: 'Florencia Freitas', texto: 'Aprender jugando en la pileta climatizada. Martes y jueves.', grupos: [
          { id: 'n1', nombre: '5 a 7 años', de: 5, a: 7, hora: '17:30', dias: 'Martes y jueves', cupo: 10, base: 7 }, { id: 'n2', nombre: '7 a 9 años', de: 7, a: 9, hora: '18:30', dias: 'Martes y jueves', cupo: 10, base: 4 }] },
        { id: 'clases', nombre: 'Clases de pádel', profe: 'Mauro Ríos', texto: 'Individuales o en grupo, de lunes a viernes de 8 a 15 h.', grupos: [], wa: true },
        { id: 'camp', nombre: 'GOAT Camp', texto: 'Campamento de egreso de 7.º grado.', grupos: [], evento: true }
      ],
      turnos: [], inscripciones: [], consultas: [], novedades: [], historial: [], hechos: {}
    };
    var q = [['1.ª quincena', '4 al 15 de enero'], ['2.ª quincena', '18 al 29 de enero'], ['3.ª quincena', '1 al 12 de febrero']];
    q.forEach(function (p, i) {
      s.actividades[1].grupos.push({ id: 'c' + (i + 1) + 'a', periodo: p[0], fechas: p[1], nombre: '4 a 6 años', de: 4, a: 6, hora: '10:00 a 12:00', cupo: 16, base: [16, 9, 3][i] });
      s.actividades[1].grupos.push({ id: 'c' + (i + 1) + 'b', periodo: p[0], fechas: p[1], nombre: '7 a 12 años', de: 7, a: 12, hora: '14:00 a 16:30', cupo: 20, base: [18, 11, 5][i] });
    });
    var N = ['Lucía', 'Martín', 'Sofía', 'Diego', 'Carla', 'Joaquín', 'Paula', 'Nahuel'], k = 0;
    function t(esp, dep, dia, ini, est, x) {
      var o = { id: uid(), codigo: codigo(s), espacio: esp, deporte: dep, fecha: G.sumar(h, dia), ini: ini, fin: ini + s.espacios.filter(function (e) { return e.id === esp; })[0].dur, nombre: N[k++ % N.length] + ' (ejemplo)', tel: '2966000' + (100 + k), personas: 1, estado: est, tipo: 'turno', origen: 'web', creado: Date.now() - k * 6e5 };
      if (est === 'pendiente') o.vence = Math.min(inicio(o), Date.now() + (35 + k * 9) * 6e4);
      for (var z in x) o[z] = x[z]; s.turnos.push(o); return o;
    }
    // Las primeras horas libres de hoy y mañana quedan salpicadas de turnos tomados.
    var p = Math.max(540, Math.min(Math.ceil((G.ahora() + 40) / 60) * 60, 21 * 60));
    var futbol = p, mant = 540, padel = Math.min(540 + Math.ceil((p - 540) / 90) * 90 + 90, 1350); // el pádel va de a 90 minutos
    while (!lugares(s, 'futbol', h, futbol, futbol + 60)) futbol += 60;
    if (!lugares(s, 'futbol', G.sumar(h, 3), mant, mant + 180)) mant = 1020;
    t('padel', 'padel', 0, padel, 'confirmado'); t('padel', 'padel', 1, 1170, 'confirmado'); t('padel', 'padel', 1, 1260, 'confirmado', { origen: 'mostrador' });
    t('futbol', 'futbol', 0, futbol, 'confirmado'); t('futbol', 'futbol', 1, 1260, 'confirmado'); t('cubierta', 'basquet', G.ahora() + 20 >= p + 60 ? 1 : 0, p + 60, 'confirmado'); t('cubierta', 'voley', 1, 1140, 'confirmado'); t('pileta', 'pileta', 1, 960, 'confirmado', { personas: 5 });
    t('cubierta', null, 2, 960, 'confirmado', { fin: 1140, tipo: 'evento', evento: 'ev1', nombre: 'Cumple de Bauti (ejemplo)', origen: 'mostrador' });
    t('futbol', null, 3, mant, 'confirmado', { fin: mant + 180, tipo: 'bloqueo', nombre: 'Mantenimiento', tel: '', origen: 'mostrador' });
    s.inscripciones.push({ id: uid(), codigo: codigo(s), act: 'campus', grupo: 'c2b', edad: 9, nombre: 'Romina (ejemplo)', tel: '2966000201', estado: 'pendiente', creado: Date.now() - 4e6 });
    s.consultas.push({ id: uid(), codigo: codigo(s), mod: 'cancha', fecha: G.sumar(h, 13 - G.dow(h)), cantidad: 18, nombre: 'Andrea (ejemplo)', tel: '2966000301', estado: 'nueva', creado: Date.now() - 7e6 });
    s.novedades = [
      { id: 'campus-verano', titulo: 'Campus de fútbol: inscripción por quincena', texto: 'Dos grupos por edad, con el profe Nicolás Gómez. De 4 a 6 años a la mañana y de 7 a 12 a la tarde. Elegí la quincena que te quede bien.', act: 'campus', desde: h, hasta: G.sumar(h, 40), estado: 'publicada', arte: 'futbol' },
      { id: 'camp-egresados', titulo: 'GOAT Camp para 7.º grado', texto: 'Una noche de campamento para cerrar la primaria: fogón, juegos, cena, dormir en carpa y desayuno. Cada egresado se lleva su remera.', act: 'camp', desde: h, hasta: G.sumar(h, 60), estado: 'borrador', arte: 'camp' },
      { id: 'borrador-padel', titulo: 'Clases de pádel con Mauro Ríos', texto: 'Individuales o en grupo, de lunes a viernes de 8 a 15 h.', act: 'clases', desde: h, hasta: G.sumar(h, 30), estado: 'borrador', arte: 'padel' }
    ];
    return s;
  }

  // ---------- Guardado ----------
  try { localStorage.removeItem('goat-demo-1'); localStorage.removeItem('goat-demo-2'); localStorage.removeItem('goat-demo-3'); } catch (e) { /* sin permiso */ }
  function leer() {
    var s = memoria;
    if (!s) { try { s = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { s = null; } }
    // Mientras nadie toque nada, el ejemplo se renueva: así siempre hay turnos de hoy y pedidos sin contestar.
    if (!s || s.v !== 1 || (!s.tocado && Date.now() - (s.sembrado || 0) > 18e5)) { s = semilla(); guardar(s, true); }
    // Un pedido que nadie confirmó a tiempo suelta el lugar.
    var ya = Date.now(), cambio = false;
    s.turnos.forEach(function (t) { if (t.estado === 'pendiente' && t.vence && t.vence <= ya) { t.estado = 'vencido'; cambio = true; } });
    if (cambio) guardar(s, true);
    return s;
  }
  function guardar(s, callado) {
    try { localStorage.setItem(CLAVE, JSON.stringify(s)); memoria = null; } catch (e) {
      if (!callado && !memoria) throw err('guardado');
      memoria = copia(s);
    }
    if (!callado) setTimeout(function () { window.dispatchEvent(new Event('goat:cambio')); }, 0);
  }
  window.addEventListener('storage', function (e) { if (e.key === CLAVE) window.dispatchEvent(new Event('goat:cambio')); });
  function pronto(v) { return new Promise(function (r) { setTimeout(function () { r(copia(v)); }, 40); }); }
  function op(f) {
    function aplicar() {
      var s = memoria ? copia(leer()) : leer(), r = f(s); s.tocado = true; guardar(s);
      return copia(r === undefined ? true : r);
    }
    return new Promise(function (ok) { setTimeout(ok, 60); }).then(function () {
      // La lectura y el guardado van juntos, también entre pestañas del mismo sitio.
      return !memoria && navigator.locks ? navigator.locks.request(CLAVE, aplicar) : aplicar();
    });
  }
  function anotar(s, que, cod, quien) { s.historial.unshift({ cuando: Date.now(), quien: quien || G.rol || 'Web', que: que, codigo: cod || '' }); s.historial.length = Math.min(s.historial.length, 200); }

  // ---------- Reglas de la agenda ----------
  function esp(s, id) { return s.espacios.filter(function (e) { return e.id === id; })[0]; }
  function vivo(t) { return t.estado === 'pendiente' || t.estado === 'confirmado'; }
  function cruza(a, ini, fin) { return a.ini < fin && a.fin > ini; }
  function fijosDe(s, e, f) { return s.fijos.filter(function (x) { return x.espacio === e && x.dias.indexOf(G.dow(f)) >= 0 && (!x.desde || f >= x.desde) && (!x.hasta || f <= x.hasta); }); }
  /* Cuántos lugares quedan. Una cancha tiene uno; la pileta, su cupo por franja. Un evento, una clase o un bloqueo la ocupan entera. */
  function pico(turnos) {
    return turnos.reduce(function (max, t) {
      return Math.max(max, turnos.reduce(function (n, x) { return n + (x.ini <= t.ini && t.ini < x.fin ? x.personas : 0); }, 0));
    }, 0);
  }
  function lugares(s, eid, f, ini, fin, salvo) {
    var e = esp(s, eid); if (!e) return 0;
    if (fijosDe(s, eid, f).some(function (x) { return cruza(x, ini, fin); })) return 0;
    var usados = [], lleno = false;
    s.turnos.forEach(function (t) {
      if (t.id === salvo || !vivo(t) || t.espacio !== eid || t.fecha !== f || !cruza(t, ini, fin)) return;
      if (t.tipo !== 'turno' || e.cupo === 1) lleno = true; else usados.push(t);
    });
    return lleno ? 0 : Math.max(0, e.cupo - pico(usados));
  }
  G.lugares = lugares;
  function franjas(s, dep, f) {
    var out = [], hoy = G.hoy(), ya = G.ahora();
    s.espacios.forEach(function (e) {
      if (!e.activo || e.deportes.indexOf(dep) < 0) return;
      var h = e.horas[G.dow(f)]; if (!h) return;
      for (var m = h[0]; m + e.dur <= h[1]; m += e.dur) {
        if (f < hoy || (f === hoy && m < ya + 20)) continue;
        var q = lugares(s, e.id, f, m, m + e.dur);
        out.push({ espacio: e.id, nombre: e.nombre, fecha: f, ini: m, fin: m + e.dur, quedan: q, cupo: e.cupo, precio: e.precio, auto: e.auto });
      }
    });
    return out;
  }
  function ocupados(s, g, act) { return (g.base || 0) + s.inscripciones.filter(function (i) { return i.act === act && i.grupo === g.id && (i.estado === 'pendiente' || i.estado === 'confirmada'); }).length; }
  function conCupos(s) {
    return s.actividades.map(function (a) { a = copia(a); a.grupos.forEach(function (g) { g.quedan = Math.max(0, g.cupo - ocupados(s, g, a.id)); g.espera = s.inscripciones.filter(function (i) { return i.grupo === g.id && i.act === a.id && i.estado === 'espera'; }).length; }); return a; });
  }
  function persona(p) {
    var n = String(p.nombre || '').replace(/\s+/g, ' ').trim(), t = G.tel(p.tel);
    if (n.length < 2 || n.length > 60 || /[<>@\/\d]/.test(n)) throw err('nombre');
    if (!t) throw err('tel');
    return { nombre: n, tel: t };
  }
  function fechaOk(f, dias) { return /^\d{4}-\d\d-\d\d$/.test(f || '') && f >= G.hoy() && f <= G.sumar(G.hoy(), dias) && !isNaN(Date.parse(f)) && G.sumar(f, 0) === f; }

  function opcionesPanel(s, e, f, t) {
    if (!fechaOk(f, 365) || !e) return [];
    var h = e.horas[G.dow(f)], d = t ? t.fin - t.ini : e.dur, out = [];
    var limite = f !== G.hoy() ? -1 : G.ahora() - (t && t.estado === 'pendiente' ? 0 : 30);
    if (h) for (var m = h[0]; m + d <= h[1]; m += e.dur) if (m > limite) out.push({ ini: m, fin: m + d, quedan: lugares(s, e.id, f, m, m + d, t && t.id) });
    return out;
  }
  function validarPanel(s, e, f, ini, n, t) {
    var x = opcionesPanel(s, e, f, t).filter(function (y) { return y.ini === ini; })[0];
    if (!x) throw err('fecha'); if (x.quedan < n) throw err('ocupado');
  }

  G.db = {
    demo: true,
    // ---------- Lo que ve cualquiera: nunca nombres ni teléfonos ----------
    sitio: function () {
      var s = leer(), h = G.hoy();
      return pronto({ ajustes: s.ajustes, espacios: s.espacios, actividades: conCupos(s), novedades: s.novedades.filter(function (n) { return n.estado === 'publicada' && n.desde <= h && (!n.hasta || n.hasta >= h); }) });
    },
    franjas: function (dep, f) { return pronto(franjas(leer(), dep, f)); },
    proximos: function (dep, n) {
      var s = leer(), out = [], f = G.hoy();
      for (var i = 0; i < 15 && out.length < n; i++, f = G.sumar(f, 1)) franjas(s, dep, f).forEach(function (x) { if (x.quedan > 0 && out.length < n) out.push(x); });
      return pronto(out);
    },
    pedirTurno: function (p) {
      return op(function (s) {
        if (p.clave && s.hechos[p.clave]) return s.hechos[p.clave];   // el mismo envío dos veces no crea dos pedidos
        var q = persona(p), e = esp(s, p.espacio), n = p.personas == null ? 1 : +p.personas;
        if (!(Number.isInteger(n) && n >= 1)) throw err('personas');
        if (!e || e.deportes.indexOf(p.deporte) < 0) throw err('espacio');
        if (p.fin !== undefined && (p.fin !== p.ini + e.dur || p.precio !== e.precio || p.auto !== e.auto || (!e.auto && p.retencion !== undefined && p.retencion !== s.ajustes.retencion))) throw err('condiciones');
        if (!fechaOk(p.fecha, 30)) throw err('fecha');
        if (!franjas(s, p.deporte, p.fecha).some(function (x) { return x.espacio === e.id && x.ini === p.ini; })) throw err('fecha');
        if (lugares(s, e.id, p.fecha, p.ini, p.ini + e.dur) < (e.cupo > 1 ? n : 1)) throw err('ocupado');
        // Como se confirma solo, nadie puede llenar la agenda: hasta 3 turnos por venir por celular.
        if (s.turnos.filter(function (t) { return t.tel === q.tel && t.origen !== 'mostrador' && t.tipo === 'turno' && vivo(t) && inicio(t) > Date.now(); }).length >= 3) throw err('muchos');
        var t = { id: uid(), codigo: codigo(s), espacio: e.id, deporte: p.deporte, fecha: p.fecha, ini: p.ini, fin: p.ini + e.dur, nombre: q.nombre, tel: q.tel, personas: e.cupo > 1 ? n : 1, estado: e.auto ? 'confirmado' : 'pendiente', tipo: 'turno', origen: p.origen === 'whatsapp' ? 'whatsapp' : 'web', creado: Date.now() };
        // El lugar se guarda un rato, pero nunca más allá de la hora en que empieza.
        if (!e.auto) t.vence = Math.min(Date.now() + s.ajustes.retencion * 6e4, inicio(t));
        s.turnos.push(t); anotar(s, (e.auto ? 'Reservó' : 'Pidió un turno') + (t.origen === 'whatsapp' ? ' por WhatsApp' : ' por la web'), t.codigo, t.origen === 'whatsapp' ? 'WhatsApp' : 'Web');
        var r = { codigo: t.codigo, estado: t.estado, vence: t.vence || null, retencion: s.ajustes.retencion };
        if (p.clave) s.hechos[p.clave] = r;
        return r;
      });
    },
    inscribir: function (pedido) {
      return op(function (s) {
        function uno(p) {
        if (p.clave && s.hechos[p.clave]) return s.hechos[p.clave];
        var q = persona(p), a = s.actividades.filter(function (x) { return x.id === p.act; })[0]; if (!a) throw err('actividad');
        var edad = Math.round(+p.edad); if (!(edad >= 2 && edad <= 17)) throw err('edad');
        var g = a.grupos.filter(function (x) { return x.id === p.grupo; })[0], est = 'pendiente';
        if (a.grupos.length && !g) throw err('grupo');
        if (g && (edad < g.de || edad > g.a)) throw err('edad');
        if (g && ocupados(s, g, a.id) >= g.cupo) { if (!p.espera) throw err('completo'); est = 'espera'; }
        var i = { id: uid(), codigo: codigo(s), act: a.id, grupo: g ? g.id : null, edad: edad, nombre: q.nombre, tel: q.tel, estado: est, creado: Date.now() };
        s.inscripciones.push(i); anotar(s, est === 'espera' ? 'Se anotó en lista de espera' : 'Pidió una vacante', i.codigo);
        var r = { codigo: i.codigo, estado: est }; if (p.clave) s.hechos[p.clave] = r; return r;
        }
        return Array.isArray(pedido) ? pedido.map(uno) : uno(pedido);
      });
    },
    consultar: function (p) {
      return op(function (s) {
        if (p.clave && s.hechos[p.clave]) return s.hechos[p.clave];
        var q = persona(p), n = +p.cantidad; if (!(Number.isInteger(n) && n >= 1 && n <= 400)) throw err('cantidad');
        if (p.fecha && !fechaOk(p.fecha, 365)) throw err('fecha');
        var c = { id: uid(), codigo: codigo(s), mod: p.mod, fecha: p.fecha || null, cantidad: n, colegio: String(p.colegio || '').slice(0, 80), nombre: q.nombre, tel: q.tel, estado: 'nueva', creado: Date.now() };
        s.consultas.push(c); anotar(s, 'Mandó una consulta de evento', c.codigo);
        var r = { codigo: c.codigo, estado: 'nueva' }; if (p.clave) s.hechos[p.clave] = r; return r;
      });
    },
    // Lo que reservó este celular. Cada reserva se abre con su llave larga, que solo tiene quien la hizo: no hace falta ningún código.
    mios: function (llaves) {
      var s = leer(), h = G.hoy();
      return pronto((llaves || []).map(function (k) {
        var r = s.hechos[k]; if (!r) return null; var c = r.codigo;
        var t = s.turnos.filter(function (x) { return x.codigo === c && x.tipo === 'turno'; })[0];
        if (t) return t.fecha < h || (t.fecha === h && t.fin <= G.ahora()) ? null : { llave: k, tipo: 'turno', estado: t.estado, vence: t.vence, deporte: t.deporte, espacio: t.espacio, fecha: t.fecha, ini: t.ini, fin: t.fin, personas: t.personas };
        var i = s.inscripciones.filter(function (x) { return x.codigo === c; })[0]; if (i) return { llave: k, tipo: 'inscripcion', estado: i.estado, nombre: s.actividades.filter(function (a) { return a.id === i.act; })[0].nombre };
        var q = s.consultas.filter(function (x) { return x.codigo === c; })[0]; if (!q) return null;
        var ev = q.evento && s.turnos.filter(function (x) { return x.evento === q.evento; })[0]; return { llave: k, tipo: 'consulta', mod: q.mod, estado: q.estado, fecha: ev ? ev.fecha : q.fecha, ini: ev && ev.ini };
      }).filter(Boolean));
    },
    // La persona cambia o cancela lo suyo sin escribirle a nadie. El lugar se libera en el momento.
    miTurno: function (llave, que, x) {
      return op(function (s) {
        var r = s.hechos[llave], t = r && s.turnos.filter(function (y) { return y.codigo === r.codigo && y.tipo === 'turno'; })[0]; if (!t) throw err('no-existe');
        if (!vivo(t) || inicio(t) <= Date.now()) throw err('cambio');
        var quien = t.origen === 'whatsapp' ? 'WhatsApp' : 'Web';
        if (que === 'cancelar') { t.estado = 'cancelado'; t.porCliente = Date.now(); anotar(s, 'Canceló su turno', t.codigo, quien); }
        else if (que === 'mover') {
          var e = esp(s, x.espacio || t.espacio); if (!e || !e.activo || e.deportes.indexOf(t.deporte) < 0) throw err('espacio');
          if (!fechaOk(x.fecha, 30) || !franjas(s, t.deporte, x.fecha).some(function (y) { return y.espacio === e.id && y.ini === x.ini; })) throw err('fecha');
          if (lugares(s, e.id, x.fecha, x.ini, x.ini + e.dur, t.id) < t.personas) throw err('ocupado');
          t.espacio = e.id; t.fecha = x.fecha; t.ini = x.ini; t.fin = x.ini + e.dur; t.movido = Date.now(); t.estado = e.auto ? 'confirmado' : 'pendiente'; if (e.auto) delete t.vence; else t.vence = Math.min(Date.now() + s.ajustes.retencion * 6e4, inicio(t));
          anotar(s, 'Pasó su turno al ' + G.fNum(t.fecha) + ' ' + G.hhmm(t.ini), t.codigo, quien);
        } else throw err('cambio');
        return { estado: t.estado, vence: t.vence || null, fecha: t.fecha, ini: t.ini, fin: t.fin };
      });
    },
    estado: function (cod) {
      var s = leer(), c = String(cod || '').toUpperCase().trim(); if (!/^GOAT-/.test(c)) c = 'GOAT-' + c;
      var t = s.turnos.filter(function (x) { return x.codigo === c && x.tipo === 'turno'; })[0]; if (t) return pronto({ tipo: 'turno', codigo: c, estado: t.estado, vence: t.vence, deporte: t.deporte, espacio: esp(s, t.espacio).nombre, fecha: t.fecha, ini: t.ini, fin: t.fin });
      var i = s.inscripciones.filter(function (x) { return x.codigo === c; })[0]; if (i) return pronto({ tipo: 'inscripcion', codigo: c, estado: i.estado, nombre: s.actividades.filter(function (a) { return a.id === i.act; })[0].nombre });
      var k = s.consultas.filter(function (x) { return x.codigo === c; })[0]; if (k) {
        var ev = k.evento && s.turnos.filter(function (x) { return x.evento === k.evento; })[0];
        return pronto({ tipo: 'consulta', codigo: c, estado: k.estado, fecha: ev && ev.fecha, ini: ev && ev.ini, fin: ev && ev.fin });
      }
      return pronto(null);
    },

    // ---------- Panel ----------
    todo: function () { var s = leer(); s = copia(s); s.actividades = conCupos(s); delete s.hechos; return pronto(s); },
    franjasPanel: function (e, f, salvo) {
      var s = leer(), t = salvo && s.turnos.filter(function (x) { return x.id === salvo; })[0];
      return pronto(opcionesPanel(s, esp(s, e), f, t));
    },
    turno: function (id, que, x) {
      return op(function (s) {
        var t = s.turnos.filter(function (y) { return y.id === id; })[0]; if (!t) throw err('no-existe');
        if (!vivo(t) || ((que === 'confirmar' || que === 'rechazar') && t.estado !== 'pendiente')) throw err('cambio');
        if (que === 'confirmar') { t.estado = 'confirmado'; delete t.vence; anotar(s, 'Confirmó el turno', t.codigo); }
        else if (que === 'rechazar') { t.estado = 'rechazado'; anotar(s, 'Rechazó el turno', t.codigo); }
        // Lo que el equipo ya hizo con cada reserva: avisar, recordar y cobrar.
        else if (que === 'avisado' || que === 'recordado') { t[que] = Date.now(); anotar(s, que === 'avisado' ? 'Mandó la confirmación' : 'Mandó el recordatorio', t.codigo); }
        else if (que === 'pago') { t.pago = !!x; anotar(s, t.pago ? 'Aprobó el pago' : 'Lo dejó sin pagar', t.codigo); }
        else if (que === 'cancelar') { s.turnos.forEach(function (y) { if (y === t || (t.evento && y.evento === t.evento)) y.estado = 'cancelado'; }); if (t.evento) s.consultas.forEach(function (c) { if (c.evento === t.evento) c.estado = 'cancelada'; }); anotar(s, t.tipo === 'bloqueo' ? 'Sacó un bloqueo' : t.tipo === 'evento' ? 'Canceló el evento y liberó los espacios' : 'Canceló el turno', t.codigo); }
        else if (que === 'mover') {
          if (!fechaOk(x.fecha, 365)) throw err('fecha'); var d = t.fin - t.ini, e = x.espacio || t.espacio; if (t.tipo !== 'turno' || !esp(s, e) || esp(s, e).deportes.indexOf(t.deporte) < 0) throw err('espacio');
          validarPanel(s, esp(s, e), x.fecha, x.ini, t.personas, t);
          t.espacio = e; t.fecha = x.fecha; t.ini = x.ini; t.fin = x.ini + d; if (t.estado === 'pendiente') t.vence = Math.min(t.vence, inicio(t)); anotar(s, 'Pasó el turno al ' + G.fNum(t.fecha) + ' ' + G.hhmm(t.ini), t.codigo);
        }
        return t;
      });
    },
    cargar: function (p) {
      return op(function (s) {
        var q = persona(p), e = esp(s, p.espacio), n = e.cupo > 1 ? +p.personas : 1;
        if (p.dur !== undefined && p.dur !== e.dur) throw err('condiciones');
        if (!(Number.isInteger(n) && n >= 1)) throw err('personas'); if (!fechaOk(p.fecha, 365)) throw err('fecha'); validarPanel(s, e, p.fecha, p.ini, n);
        var t = { id: uid(), codigo: codigo(s), espacio: e.id, deporte: p.deporte || e.deportes[0], fecha: p.fecha, ini: p.ini, fin: p.ini + e.dur, nombre: q.nombre, tel: q.tel, personas: n, estado: 'confirmado', tipo: 'turno', origen: 'mostrador', creado: Date.now() };
        s.turnos.push(t); anotar(s, 'Cargó un turno de mostrador', t.codigo); return t;
      });
    },
    // Bloqueo o evento: toma todos los espacios juntos o ninguno.
    ocupar: function (p) {
      return op(function (s) {
        if (!p.espacios.length) throw err('espacio'); if (!(p.fin > p.ini)) throw err('horas'); if (!fechaOk(p.fecha, 365)) throw err('fecha');
        if (p.ini < 0 || p.fin > 1440 || (p.fecha === G.hoy() && p.fin <= G.ahora())) throw err('fecha');
        var consulta = p.consulta && s.consultas.filter(function (c) { return c.id === p.consulta; })[0];
        if (p.consulta && (!consulta || consulta.estado !== 'nueva')) throw err('cambio');
        p.espacios.forEach(function (e) { var x = esp(s, e), c = s.turnos.filter(function (t) { return vivo(t) && t.espacio === e && t.fecha === p.fecha; }).concat(fijosDe(s, e, p.fecha)).filter(function (t) { return cruza(t, p.ini, p.fin); })[0]; if (c) { var er = err('ocupado'); er.texto = x.nombre + ': ya está ' + c.nombre + ', de ' + G.hhmm(c.ini) + ' a ' + G.hhmm(c.fin) + '. Cambiá la hora o sacá ese espacio.'; throw er; } });
        var ev = uid(), cod = consulta ? consulta.codigo : codigo(s);
        p.espacios.forEach(function (e) { s.turnos.push({ id: uid(), codigo: cod, espacio: e, deporte: null, fecha: p.fecha, ini: p.ini, fin: p.fin, nombre: String(p.nombre || 'Bloqueado').slice(0, 60), tel: p.tel || '', personas: 1, estado: 'confirmado', tipo: p.tipo, evento: ev, origen: 'mostrador', creado: Date.now() }); });
        if (consulta) { consulta.estado = 'confirmada'; consulta.fecha = p.fecha; consulta.evento = ev; }
        anotar(s, p.tipo === 'evento' ? 'Confirmó un evento en ' + p.espacios.length + (p.espacios.length === 1 ? ' espacio' : ' espacios') : 'Bloqueó horarios', cod); return cod;
      });
    },
    consulta: function (id, est) { return op(function (s) { s.consultas.forEach(function (c) { if (c.id === id) { if (c.estado !== 'nueva') throw err('cambio'); c.estado = est; anotar(s, 'Cerró la consulta', c.codigo); } }); }); },
    inscripcion: function (id, est) {
      return op(function (s) {
        var i = s.inscripciones.filter(function (x) { return x.id === id; })[0]; if (!i) throw err('no-existe');
        var g = i.grupo && s.actividades.filter(function (a) { return a.id === i.act; })[0].grupos.filter(function (x) { return x.id === i.grupo; })[0];
        if (i.estado === 'cancelada' || (i.estado === 'confirmada' && est === 'confirmada')) throw err('cambio');
        if (est === 'confirmada' && i.estado !== 'pendiente' && g && ocupados(s, g, i.act) >= g.cupo) throw err('completo');
        i.estado = est; anotar(s, est === 'confirmada' ? 'Confirmó la vacante' : 'Dio de baja la inscripción', i.codigo);
      });
    },
    grupo: function (act, id, cupo, cambio) { return op(function (s) { s.actividades.forEach(function (a) { if (a.id === act) a.grupos.forEach(function (g) { if (g.id === id) { if (cambio) cupo = g.cupo + cambio; if (!Number.isInteger(cupo) || cupo > 200 || cupo < ocupados(s, g, act)) throw err('cupo'); g.cupo = cupo; anotar(s, 'Cambió el cupo de ' + a.nombre + ', ' + g.nombre); } }); }); }); },
    novedad: function (n) {
      return op(function (s) {
        var t = String(n.titulo || '').trim(); if (t.length < 4) throw err('titulo');
        var v = s.novedades.filter(function (x) { return x.id === n.id; })[0];
        if (!v) { v = { id: t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '-' + uid().slice(1, 4), arte: 'futbol' }; s.novedades.unshift(v); }
        ['titulo', 'texto', 'act', 'desde', 'hasta', 'estado', 'arte', 'foto', 'permiso'].forEach(function (k) { if (n[k] !== undefined) v[k] = n[k]; });
        anotar(s, v.estado === 'publicada' ? 'Publicó una novedad' : 'Guardó un borrador'); return v;
      });
    },
    borrarNovedad: function (id) { return op(function (s) { s.novedades = s.novedades.filter(function (n) { return n.id !== id; }); anotar(s, 'Borró una novedad'); }); },
    espacio: function (id, c) { return op(function (s) { var e = esp(s, id), h = c.horas || e.horas, d = c.dur === undefined ? e.dur : c.dur;
      if (!(d > 0) || TODOS.some(function (i) { return h[i] && h[i][1] - h[i][0] < d; })) throw err('duracion');
      if (c.cupo !== undefined) {
        if (!Number.isInteger(c.cupo) || c.cupo < 2 || c.cupo > 200) throw err('personas');
        var dias = {}, hoy = G.hoy(), ya = G.ahora();
        s.turnos.forEach(function (t) { if (vivo(t) && t.tipo === 'turno' && t.espacio === id && (t.fecha > hoy || t.fecha === hoy && t.fin > ya)) (dias[t.fecha] || (dias[t.fecha] = [])).push(t); });
        if (Object.keys(dias).some(function (f) { return pico(dias[f]) > c.cupo; })) throw err('cupo');
      }
      for (var k in c) e[k] = c[k]; anotar(s, 'Cambió ' + e.nombre); }); },
    ajustes: function (c) { return op(function (s) { for (var k in c) s.ajustes[k] = c[k]; anotar(s, 'Cambió los datos del sitio'); }); },
    suceso: function (que) { return op(function (s) { anotar(s, que, '', 'Ingreso'); }); },
    reiniciar: function () { memoria = null; try { localStorage.removeItem(CLAVE); localStorage.removeItem('goat-mios'); localStorage.removeItem('goat-yo'); } catch (e) { /* sin permiso */ } leer(); window.dispatchEvent(new Event('goat:cambio')); return pronto(true); }
  };
  G.MSG = {
    nombre: 'Escribí tu nombre, sin números.', tel: 'Escribí el celular con característica: 2966 y el número.', ocupado: 'Ese horario se acaba de ocupar. Elegí otro de los que siguen libres.', fecha: 'Esa fecha u horario ya no se puede reservar. Elegí otro.',
    guardado: 'No se pudo guardar en el navegador. Revisá el espacio disponible o probá sin foto.', condiciones: 'Cambiaron los datos del turno. Tocá Cambiar el horario para revisarlo antes de reservar.', cambio: 'Ese turno ya cambió o empezó. Volvé a abrirlo para ver cómo está.', duracion: 'La duración del turno supera el horario de apertura.', cupo: 'Revisá el cupo. No puede ser menor que los lugares ya tomados.',
    muchos: 'Ese celular ya tiene 3 turnos por venir. Para sumar otro, escribile a GOAT.', completo: 'Ese grupo se completó.', edad: 'Esa edad no entra en el grupo.', grupo: 'Elegí un grupo.', cantidad: 'Escribí una cantidad entre 1 y 400.', titulo: 'Escribí un título.', horas: 'La hora de fin tiene que ser después de la de inicio.', espacio: 'Elegí al menos un espacio.', personas: 'Escribí cuántas personas van, en números.'
  };
  G.msg = function (e) { if (e && e.texto) return e.texto; return (e && G.MSG[e.code] ? G.MSG[e.code] : 'No se pudo guardar. Tus datos siguen acá: probá de nuevo.'); };
})();
