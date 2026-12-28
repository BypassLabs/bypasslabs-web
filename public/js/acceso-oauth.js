(function () {
    const MENSAJES = {
        estado: 'La solicitud de inicio de sesión caducó o no coincide. Vuelve a intentarlo desde esta página.',
        proveedor: 'GitHub o Google no respondió como esperábamos. Prueba de nuevo en unos minutos o usa el otro proveedor.',
        limite: 'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.',
        'no-disponible': 'Este método de acceso aún no está disponible. Usa tu correo y contraseña.',
        suspendido: 'Esta cuenta está suspendida. Si crees que es un error, escribe a contact@bypasslabs.org.',
    };
    const codigo = new URLSearchParams(location.search).get('error');
    const caja = document.getElementById('error-acceso');
    if (codigo && caja) {
        caja.textContent = MENSAJES[codigo] || 'No pudimos iniciar sesión. Vuelve a intentarlo.';
        caja.hidden = false;
    }

    const sesion = window.bypasslabsSesion || fetch('/api/yo', { credentials: 'same-origin' }).then(function (r) { return r.json(); });
    sesion.then(function (datos) {
        const u = datos && datos.usuario;
        if (u) location.replace(u.completo ? '/cuenta' : '/bienvenida');
    }).catch(function () {});
})();
