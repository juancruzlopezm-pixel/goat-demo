/* El ingreso del equipo: contraseña, segundo paso y espera por errores.
   Acá todo corre en el navegador porque es una demostración: el recorrido es el real, pero no protege datos.
   En la página real la contraseña, el vínculo del celular y los errores se guardan y se controlan en el servidor. */
(function () {
  'use strict';
  var G = window.G, C = window.crypto, AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', memoria = {};
  function lee(k) { try { return JSON.parse(localStorage.getItem(k)) || memoria[k] || {}; } catch (e) { return memoria[k] || {}; } }
  function pon(k, x) { memoria[k] = x; try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) { /* sin permiso: dura mientras la página está abierta */ } }
  function azar(n) { var a = new Uint8Array(n); C.getRandomValues(a); return a; }
  function b64(b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function de64(t) { return Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }); }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function base32(b) { var v = 0, n = 0, o = ''; b.forEach(function (x) { v = v << 8 | x; n += 8; while (n >= 5) { o += AB[v >>> n - 5 & 31]; n -= 5; } v &= (1 << n) - 1; }); return n ? o + AB[v << 5 - n & 31] : o; }
  function de32(t) { var v = 0, n = 0, o = []; t.split('').forEach(function (c) { v = v << 5 | AB.indexOf(c); n += 5; if (n >= 8) { o.push(v >>> n - 8 & 255); n -= 8; } v &= (1 << n) - 1; }); return new Uint8Array(o); }

  // Los usuarios de ejemplo. La contraseña no está escrita: solo su huella.
  var USUARIOS = [['administracion@goat.ejemplo', 'Administración'], ['recepcion@goat.ejemplo', 'Recepción'], ['contenidos@goat.ejemplo', 'Contenidos']], HUELLA = 'b284d41136f0bf801b8f27ad2e9faacc1c0c6436f528f2a79c4e102a2dd09fb9';
  var MIN = 6e4, TOPE = 4, ESPERA = 20 * MIN, MAXIMO = 24 * 60 * MIN;

  /* Código de 6 números que cambia cada 30 segundos (el estándar de Google Authenticator y de Contraseñas del iPhone). */
  function codigo(clave, paso) {
    var m = new DataView(new ArrayBuffer(8)); m.setUint32(0, Math.floor(paso / 4294967296)); m.setUint32(4, paso >>> 0);
    return C.subtle.importKey('raw', de32(clave), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']).then(function (k) { return C.subtle.sign('HMAC', k, m.buffer); }).then(function (f) { var h = new Uint8Array(f), i = h[19] & 15, n = ((h[i] & 127) << 24 | h[i + 1] << 16 | h[i + 2] << 8 | h[i + 3]) % 1e6; return ('00000' + n).slice(-6); });
  }
  function firma(der) { // la firma del celular viene en otro formato: se pasa a 64 bytes
    var b = new Uint8Array(der), o = new Uint8Array(64), i = 2; [0, 32].forEach(function (d) { var n = b[i + 1], x = b.slice(i + 2, i + 2 + n); while (x.length > 32) x = x.slice(1); o.set(x, d + 32 - x.length); i += 2 + n; }); return o;
  }

  G.seg = {
    TOPE: TOPE, USUARIOS: USUARIOS,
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
    },
    /* El segundo paso vive en el celular de cada persona. La página nunca muestra el código. */
    vinculo: function (mail) { return lee('goat-vinculo')[mail]; },
    olvidar: function (mail) { var x = lee('goat-vinculo'); delete x[mail]; pon('goat-vinculo', x); },
    nuevaClave: function () { return base32(azar(20)); },
    enlaceApp: function (mail, clave) { return 'otpauth://totp/' + encodeURIComponent('GOAT (demostración):' + mail) + '?secret=' + clave + '&issuer=' + encodeURIComponent('GOAT (demostración)'); },
    // Vale el de este momento y el anterior o el siguiente, por si el reloj está corrido. Cada código sirve una sola vez.
    codigo: function (mail, escrito, nueva) {
      var x = lee('goat-vinculo'), f = nueva ? { tipo: 'app', clave: nueva, usado: 0 } : x[mail], t = Math.floor(Date.now() / 3e4); if (!f || f.tipo !== 'app' || !/^\d{6}$/.test(escrito)) return Promise.resolve(false);
      return Promise.all([t - 1, t, t + 1].map(function (p) { return codigo(f.clave, p); })).then(function (l) { var i = l.lastIndexOf(escrito); if (i < 0 || t - 1 + i <= f.usado) return false; f.usado = t - 1 + i; x[mail] = f; pon('goat-vinculo', x); return true; });
    },
    hayLlave: function () { return window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; }) : Promise.resolve(false); },
    crearLlave: function (mail, rol) {
      return navigator.credentials.create({ publicKey: { challenge: azar(32), rp: { name: 'GOAT, demostración' }, user: { id: azar(16), name: mail, displayName: rol }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' }, attestation: 'none', timeout: 6e4 } }).then(function (c) {
        var x = lee('goat-vinculo'); x[mail] = { tipo: 'llave', id: b64(c.rawId), alg: c.response.getPublicKeyAlgorithm(), publica: b64(c.response.getPublicKey()) }; pon('goat-vinculo', x); return true;
      });
    },
    usarLlave: function (mail) {
      var f = lee('goat-vinculo')[mail], reto = azar(32); if (!f || f.tipo !== 'llave') return Promise.resolve(false);
      return navigator.credentials.get({ publicKey: { challenge: reto, allowCredentials: [{ type: 'public-key', id: de64(f.id), transports: ['internal'] }], userVerification: 'required', timeout: 6e4 } }).then(function (c) {
        var r = c.response, d = JSON.parse(new TextDecoder().decode(r.clientDataJSON)), a = new Uint8Array(r.authenticatorData), es = f.alg === -7;
        if (d.type !== 'webauthn.get' || d.challenge !== b64(reto) || d.origin !== location.origin || !(a[32] & 4)) return false; // otro pedido, otro sitio, o no pidió la cara ni la huella
        var alg = es ? { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' } : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
        return Promise.all([C.subtle.importKey('spki', de64(f.publica), alg, false, ['verify']), C.subtle.digest('SHA-256', r.clientDataJSON)]).then(function (z) { var m = new Uint8Array(a.length + 32); m.set(a); m.set(new Uint8Array(z[1]), a.length); return C.subtle.verify(alg, z[0], es ? firma(r.signature) : r.signature, m); });
      });
    }
  };
})();
