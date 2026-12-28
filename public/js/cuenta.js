(function () {
    function $(id) { return document.getElementById(id); }
    var opciones = { credentials: 'same-origin' };
    var apodo = '';

    function enviar(metodo, ruta) {
        return fetch(ruta, { method: metodo, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } });
    }

    function pintarProgreso(maximos, conteos) {
        var resueltosTotal = 0;
        var nivelesTotal = 0;
        document.querySelectorAll('.cu-modulos li').forEach(function (li) {
            var m = li.dataset.modulo;
            var total = parseInt(li.dataset.total, 10);
            var maximo = maximos[m];
            if (conteos[m] && conteos[m].total) total = conteos[m].total;
            var resueltos = Math.min(conteos[m] ? conteos[m].resueltos : (maximo === undefined ? 0 : maximo + 1), total);
            resueltosTotal += resueltos;
            nivelesTotal += total;

            li.querySelector('.cu-mod-cifra').textContent = resueltos + '/' + total;
            var barra = li.querySelector('.cu-barra');
            barra.setAttribute('aria-valuenow', String(resueltos));
            barra.setAttribute('aria-valuemax', String(total));
            barra.firstElementChild.style.width = (resueltos / total * 100) + '%';

            var enlace = li.querySelector('.cu-mod-seguir');
            var completo = resueltos >= total;
            var siguiente = maximo === undefined ? 0 : maximo + 1;
            li.classList.toggle('cu-completo', completo);
            if (completo) {
                enlace.href = '/juegos/' + m + '/nivel-0';
                enlace.textContent = 'Completado. Repasar desde el inicio';
            } else if (siguiente >= total) {
                enlace.href = '/juegos/' + m + '/nivel-0';
                enlace.textContent = 'Revisar niveles pendientes';
            } else {
                enlace.href = '/juegos/' + m + '/nivel-' + siguiente;
                enlace.textContent = resueltos ? 'Seguir en el nivel ' + siguiente : 'Empezar';
            }
        });
        return { resueltos: resueltosTotal, total: nivelesTotal };
    }

    function pintar(yo, perfil) {
        var u = yo.usuario;
        apodo = u.apodo;
        $('cu-nombre').textContent = u.nombre;
        $('cu-apodo').textContent = '@' + u.apodo;
        $('cu-d-apodo').textContent = u.apodo;
        $('cu-ver').href = '/u/' + encodeURIComponent(u.apodo);
        if (u.email) {
            $('cu-email').textContent = u.email;
            $('cu-usuario').value = u.email;
            $('cu-seguridad').hidden = false;
        }

        var avatar = $('cu-avatar');
        var url = (perfil && perfil.avatar) || u.avatar;
        if (url) {
            var img = document.createElement('img');
            img.alt = '';
            img.src = url;
            avatar.appendChild(img);
        } else {
            avatar.textContent = (u.nombre || u.apodo).trim().charAt(0).toUpperCase();
        }

        var suma = pintarProgreso(yo.progreso || {}, (perfil && perfil.progreso) || {});
        var resumen = suma.resueltos + '/' + suma.total + ' niveles';
        if (perfil) {
            resumen = perfil.rango + ' · ' + perfil.resueltos + '/' + perfil.total + ' niveles';
            if (perfil.posicion) resumen += ' · #' + perfil.posicion + ' de ' + perfil.jugadores;
        }
        $('cu-resumen').textContent = resumen;

        $('cu-carga').hidden = true;
        $('cu-panel').hidden = false;
    }

    function fallo() {
        $('cu-carga').hidden = true;
        var e = $('cu-error');
        e.textContent = 'No pudimos cargar tu cuenta. Revisa tu conexión y recarga la página.';
        e.hidden = false;
    }

    fetch('/api/yo', opciones)
        .then(function (r) {
            if (!r.ok) throw new Error();
            return r.json();
        })
        .then(function (yo) {
            if (!yo.usuario) return location.replace('/entrar');
            if (!yo.usuario.completo) return location.replace('/bienvenida');
            return fetch('/api/perfiles/' + encodeURIComponent(yo.usuario.apodo), opciones)
                .then(function (r) { return r.ok ? r.json() : null; })
                .catch(function () { return null; })
                .then(function (perfil) { pintar(yo, perfil); });
        })
        .catch(fallo);

    fetch('/api/perfil', opciones)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (p) { if (p && p.publico === false) $('cu-privado').hidden = false; })
        .catch(function () {});

    $('cu-salir').addEventListener('click', function () {
        this.disabled = true;
        enviar('POST', '/api/logout').then(function () { location.href = '/'; }, function () { location.href = '/'; });
    });

    var F = window.bypasslabsForm;
    var formClave = $('cu-form-clave');
    var generalClave = $('cu-clave-general');
    var okClave = $('cu-clave-ok');
    formClave.addEventListener('submit', function (e) {
        e.preventDefault();
        var el = formClave.elements;
        F.limpiar(formClave, generalClave);
        F.aviso(okClave, '');
        var lista = [
            ['actual', el.actual.value ? '' : 'Escribe tu contraseña actual.'],
            ['nueva', F.validarClave(el.nueva.value)],
            ['repetir', el.repetir.value === el.nueva.value ? '' : 'Las contraseñas no coinciden.'],
        ].filter(function (x) { return x[1]; });
        if (F.errores(formClave, lista)) return;
        F.enviar(formClave, '/api/clave', { actual: el.actual.value, nueva: el.nueva.value }, generalClave).then(function (d) {
            if (!d) return;
            formClave.reset();
            $('cu-usuario').value = $('cu-email').textContent;
            F.aviso(okClave, 'Contraseña actualizada. Cerramos las demás sesiones abiertas.');
        });
    });

    var dialogo = $('cu-dialogo');
    var confirmar = $('cu-confirmar');
    var botonBorrar = $('cu-d-borrar');
    var error = $('cu-d-error');

    $('cu-borrar').addEventListener('click', function () {
        confirmar.value = '';
        error.textContent = '';
        botonBorrar.disabled = true;
        dialogo.showModal();
        confirmar.focus();
    });
    $('cu-d-cancelar').addEventListener('click', function () { dialogo.close(); });
    dialogo.addEventListener('close', function () { $('cu-borrar').focus(); });
    confirmar.addEventListener('input', function () {
        botonBorrar.disabled = confirmar.value.trim().toLowerCase() !== apodo;
    });

    $('cu-form-borrar').addEventListener('submit', function (e) {
        e.preventDefault();
        if (confirmar.value.trim().toLowerCase() !== apodo) return;
        botonBorrar.disabled = true;
        error.textContent = 'Borrando…';
        enviar('DELETE', '/api/cuenta').then(function (r) {
            if (r.ok) return location.replace('/');
            return r.json().catch(function () { return {}; }).then(function (d) {
                error.textContent = d.error || 'No se pudo borrar la cuenta. Inténtalo de nuevo.';
                botonBorrar.disabled = false;
            });
        }).catch(function () {
            error.textContent = 'Sin conexión. Tu cuenta no se borró.';
            botonBorrar.disabled = false;
        });
    });
})();
