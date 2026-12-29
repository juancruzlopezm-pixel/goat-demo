/* El ingreso del equipo: correo, contraseña y espera por errores.
   Acá todo corre en el navegador porque es una demostración: el recorrido es el real, pero no protege datos.
   En la página real la contraseña y los errores se guardan y se controlan en el servidor. */
(function () {
  'use strict';
  var G = window.G, C = window.crypto, memoria = {};
  function lee(k) { try { return JSON.parse(localStorage.getItem(k)) || memoria[k] || {}; } catch (e) { return memoria[k] || {}; } }
  function pon(k, x) { memoria[k] = x; try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) { /* sin permiso: dura mientras la página está abierta */ } }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  try { localStorage.removeItem('goat-vinculo'); } catch (e) { /* de una versión anterior: ya no se usa */ }

  // Los usuarios de ejemplo. La contraseña no está escrita: solo su huella.
  var USUARIOS = [['administracion@goat.ejemplo', 'Administración'], ['recepcion@goat.ejemplo', 'Recepción'], ['contenidos@goat.ejemplo', 'Contenidos']], HUELLA = 'b284d41136f0bf801b8f27ad2e9faacc1c0c6436f528f2a79c4e102a2dd09fb9';
  var MIN = 6e4, TOPE = 4, ESPERA = 20 * MIN, MAXIMO = 24 * 60 * MIN;

  G.seg = {
    puede: function () { return !!(C && C.subtle); },
    /* Los errores se guardan aparte de la sesión: recargar, salir o cerrar el navegador no los borra.
       A los 4 se espera 20 minutos; si vuelve a pasar, 40, después 80, y así hasta un día. */
    espera: function () { var x = lee('goat-intentos'); return Math.max(0, (x.hasta || 0) - Date.now()); },
    fallo: function () {
      var x = lee('goat-intentos'); x.fallas = (x.fallas || 0) + 1; var quedan = TOPE - x.fallas;
      if (quedan <= 0) { x.fallas = 0; x.veces = (x.veces || 0) + 1; x.hasta = Date.now() + Math.min(ESPERA * Math.pow(2, x.veces - 1), MAXIMO); } pon('goat-intentos', x); return Math.max(0, quedan);
    },
    acierto: function () { pon('goat-intentos', {}); },
    /* Siempre hace la misma cuenta, exista o no el correo: así no se puede averiguar qué correos hay. */
    clave: function (mail, clave) {
      var u = USUARIOS.filter(function (x) { return x[0] === mail; })[0];
      return C.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveBits']).then(function (k) { return C.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('goat-demostracion'), iterations: 210000 }, k, 256); }).then(function (h) { return hex(h) === HUELLA && u ? u[1] : null; });
    }
  };
})();
