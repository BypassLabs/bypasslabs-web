(function () {
    var MUCHOS = 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.';
    var SIN_RED = 'Sin conexión. Revisa tu red y vuelve a intentarlo.';
    function errorDe(input) { return document.getElementById(input.id + '-error'); }

    function marcar(form, campo, texto) {
        var input = form.elements[campo];
        if (!input || !input.id) return null;
        if (texto) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
        var p = errorDe(input);
        if (p) p.textContent = texto || '';
        return input;
    }

    function aviso(general, texto) {
        general.textContent = texto || '';
        general.hidden = !texto;
    }

    function limpiar(form, general) {
        Array.prototype.forEach.call(form.elements, function (el) {
            if (el.name && el.getAttribute('aria-invalid') === 'true') marcar(form, el.name, '');
        });
        if (general) aviso(general, '');
    }

    function errores(form, lista) {
        var primero = null;
        lista.forEach(function (e) {
            var input = marcar(form, e[0], e[1]);
            if (!primero) primero = input;
        });
        if (primero) primero.focus();
        return lista.length > 0;
    }

    function post(ruta, cuerpo) {
        return fetch(ruta, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cuerpo),
        }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) { return { r: r, d: d }; });
        });
    }

    function enviar(form, ruta, cuerpo, general) {
        var boton = form.querySelector('[type="submit"]');
        var texto = boton.textContent;
        limpiar(form, general);
        boton.disabled = true;
        if (boton.dataset.enviando) boton.textContent = boton.dataset.enviando;
        form.setAttribute('aria-busy', 'true');

        function fin() {
            boton.disabled = false;
            boton.textContent = texto;
            form.removeAttribute('aria-busy');
        }

        return post(ruta, cuerpo).then(function (res) {
            var r = res.r, d = res.d;
            if (r.ok && d.destino) return d;
            fin();
            if (r.ok) return d;
            if (r.status === 429) aviso(general, MUCHOS);
            else if (d.suspendido) aviso(general, 'Esta cuenta está suspendida. Si crees que es un error, escribe a contact@bypasslabs.org.');
            else {
                var input = d.campo && marcar(form, d.campo, d.error || 'Revisa este campo.');
                if (input) input.focus();
                else aviso(general, d.error || 'No se pudo completar. Vuelve a intentarlo.');
            }
            return null;
        }, function () {
            fin();
            aviso(general, SIN_RED);
            return null;
        });
    }

    function cuentaAtras(boton, segundos) {
        var base = boton.dataset.texto || (boton.dataset.texto = boton.textContent);
        var n = segundos;
        clearInterval(boton.cuenta);
        boton.disabled = true;
        boton.textContent = base + ' (' + n + ' s)';
        boton.cuenta = setInterval(function () {
            n -= 1;
            if (n > 0) return void (boton.textContent = base + ' (' + n + ' s)');
            clearInterval(boton.cuenta);
            boton.textContent = base;
            boton.disabled = false;
        }, 1000);
    }

    function validarClave(valor) {
        if (!valor) return 'Escribe una contraseña.';
        if (valor.length < 10) return 'Usa al menos 10 caracteres.';
        if (valor.length > 128) return 'Usa como máximo 128 caracteres.';
        return '';
    }

    function validarEmail(input) {
        var v = input.value.trim();
        if (!v) return 'Escribe tu correo.';
        if (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Revisa el formato del correo.';
        return '';
    }

    document.querySelectorAll('[data-ver]').forEach(function (b) {
        var input = document.getElementById(b.dataset.ver);
        b.addEventListener('click', function () {
            var ver = input.type === 'password';
            input.type = ver ? 'text' : 'password';
            b.textContent = ver ? 'Ocultar' : 'Mostrar';
            b.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
        });
        b.setAttribute('aria-label', 'Mostrar contraseña');
    });

    window.bypasslabsForm = {
        MUCHOS: MUCHOS,
        SIN_RED: SIN_RED,
        post: post,
        marcar: marcar,
        aviso: aviso,
        limpiar: limpiar,
        errores: errores,
        enviar: enviar,
        cuentaAtras: cuentaAtras,
        validarClave: validarClave,
        validarEmail: validarEmail,
    };
})();
