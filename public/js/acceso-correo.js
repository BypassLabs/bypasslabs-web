(function () {
    var F = window.bypasslabsForm;
    var CLAVE = 'bypasslabs:email';
    var RE_APODO = /^[a-z][a-z0-9_-]{1,18}[a-z0-9]$/;
    var general = document.getElementById('error-acceso');
    function $(id) { return document.getElementById(id); }

    function leer() { try { return sessionStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } }
    function guardar(v) { try { sessionStorage.setItem(CLAVE, v); } catch (e) {} }
    function olvidar() { try { sessionStorage.removeItem(CLAVE); } catch (e) {} }

    function enmascarar(v) {
        var i = v.lastIndexOf('@');
        return i < 1 ? v : v.charAt(0) + '***' + v.slice(i);
    }

    function soloDigitos(input, alCompletar) {
        input.addEventListener('input', function () {
            var v = input.value.replace(/\D/g, '').slice(0, 6);
            if (v !== input.value) input.value = v;
            if (v.length === 6 && alCompletar) alCompletar();
        });
    }

    function validarCodigo(input) {
        return /^\d{6}$/.test(input.value) ? '' : 'Escribe los 6 dígitos del código.';
    }

    function reenviar(boton, correo, estado) {
        F.aviso(general, '');
        F.aviso(estado, '');
        F.cuentaAtras(boton, 60);
        F.post(boton.dataset.ruta, { email: correo }).then(function (res) {
            if (res.r.status === 429) F.aviso(general, F.MUCHOS);
            else if (!res.r.ok) F.aviso(general, res.d.error || 'No se pudo reenviar el código.');
            else F.aviso(estado, 'Si el correo corresponde a una cuenta, te enviamos un código nuevo.');
        }, function () { F.aviso(general, F.SIN_RED); });
    }

    function revisar(form, lista) {
        F.limpiar(form, general);
        return F.errores(form, lista.filter(function (e) { return e[1]; }));
    }

    function motivoApodo(v) {
        if (!v) return 'Elige un apodo.';
        if (v.length < 3) return 'Debe tener al menos 3 caracteres.';
        if (v.length > 20) return 'No puede pasar de 20 caracteres.';
        if (!/^[a-z]/.test(v)) return 'Debe empezar con una letra.';
        if (!/[a-z0-9]$/.test(v)) return 'Debe terminar en letra o número.';
        if (!RE_APODO.test(v)) return 'Solo minúsculas, números, guion y guion bajo.';
        return '';
    }

    var entrar = $('form-entrar');
    if (entrar) {
        entrar.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = entrar.elements.email;
            var clave = entrar.elements.clave;
            if (revisar(entrar, [
                ['email', F.validarEmail(email)],
                ['clave', clave.value ? '' : 'Escribe tu contraseña.'],
            ])) return;
            var correo = email.value.trim();
            F.enviar(entrar, '/api/login', { email: correo, clave: clave.value }, general).then(function (d) {
                if (!d) return;
                if (d.verificar) {
                    guardar(correo);
                    location.href = '/verificar';
                } else if (d.destino) {
                    location.href = d.destino;
                }
            });
        });
    }

    var registro = $('form-registro');
    if (registro) {
        var apodo = registro.elements.apodo;
        var clave = registro.elements.clave;
        var medidor = $('clave-medidor');
        var barra = medidor.querySelector('.ac-barra span');
        var etiqueta = $('clave-nivel');
        var NIVELES = ['', 'Corta', 'Aceptable', 'Buena', 'Sólida'];
        var tocado = false;

        function revisarApodo() {
            var v = apodo.value;
            F.marcar(registro, 'apodo', v && (tocado || v.length >= 3) ? motivoApodo(v) : '');
        }
        apodo.addEventListener('input', function () {
            var minus = apodo.value.toLowerCase();
            if (minus !== apodo.value) apodo.value = minus;
            revisarApodo();
        });
        apodo.addEventListener('blur', function () {
            tocado = true;
            revisarApodo();
        });

        clave.addEventListener('input', function () {
            var n = clave.value.length;
            var nivel = !n ? 0 : n < 10 ? 1 : n < 14 ? 2 : n < 20 ? 3 : 4;
            medidor.dataset.nivel = String(nivel);
            barra.style.width = Math.min(n / 20, 1) * 100 + '%';
            if (etiqueta.textContent !== NIVELES[nivel]) etiqueta.textContent = NIVELES[nivel];
            if (clave.getAttribute('aria-invalid') && !F.validarClave(clave.value)) F.marcar(registro, 'clave', '');
        });

        registro.elements.acepto.addEventListener('change', function () {
            if (this.checked) F.marcar(registro, 'acepto', '');
        });

        registro.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = registro.elements.email;
            var acepto = registro.elements.acepto;
            var valorApodo = apodo.value.trim().toLowerCase();
            if (revisar(registro, [
                ['email', F.validarEmail(email)],
                ['apodo', motivoApodo(valorApodo)],
                ['clave', F.validarClave(clave.value)],
                ['acepto', acepto.checked ? '' : 'Acepta las reglas y la política de privacidad para continuar.'],
            ])) return;
            var correo = email.value.trim();
            F.enviar(registro, '/api/registro', { email: correo, clave: clave.value, apodo: valorApodo, acepto: true }, general).then(function (d) {
                if (!d) return;
                guardar(correo);
                location.href = '/verificar';
            });
        });
    }

    var verificar = $('form-verificar');
    if (verificar) {
        var guardado = leer();
        var codigo = verificar.elements.codigo;
        var botonReenviar = $('reenviar');
        var estado = $('ver-estado');
        function correoVerificar() { return guardado || verificar.elements.email.value.trim(); }

        if (guardado) {
            $('ver-campo-email').hidden = true;
            $('ver-destino').textContent = enmascarar(guardado);
            $('ver-con-email').hidden = false;
            $('ver-sin-email').hidden = true;
            F.cuentaAtras(botonReenviar, 60);
            codigo.focus();
        }

        soloDigitos(codigo, function () {
            if (!verificar.hasAttribute('aria-busy')) verificar.requestSubmit();
        });

        verificar.addEventListener('submit', function (e) {
            e.preventDefault();
            if (revisar(verificar, [
                ['email', guardado ? '' : F.validarEmail(verificar.elements.email)],
                ['codigo', validarCodigo(codigo)],
            ])) return;
            F.enviar(verificar, '/api/verificar', { email: correoVerificar(), codigo: codigo.value }, general).then(function (d) {
                if (d && d.destino) {
                    olvidar();
                    location.href = d.destino;
                } else if (codigo.getAttribute('aria-invalid')) {
                    codigo.select();
                }
            });
        });

        botonReenviar.addEventListener('click', function () {
            if (!guardado && revisar(verificar, [['email', F.validarEmail(verificar.elements.email)]])) return;
            reenviar(botonReenviar, correoVerificar(), estado);
        });
    }

    var olvide = $('form-olvide');
    if (olvide) {
        var restablecer = $('form-restablecer');
        var estadoRec = $('rec-estado');
        var botonRec = $('reenviar');
        var codigoRec = restablecer.elements.codigo;
        var correoRec = '';
        olvide.elements.email.value = leer();

        function paso(n) {
            olvide.hidden = n !== 1;
            $('rec-bajada-1').hidden = n !== 1;
            restablecer.hidden = n !== 2;
            $('rec-bajada-2').hidden = n !== 2;
            F.aviso(estadoRec, '');
            F.aviso(general, '');
        }

        olvide.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = olvide.elements.email;
            if (revisar(olvide, [['email', F.validarEmail(email)]])) return;
            var correo = email.value.trim();
            F.enviar(olvide, '/api/olvide', { email: correo }, general).then(function (d) {
                if (!d) return;
                correoRec = correo;
                guardar(correo);
                $('rec-destino').textContent = enmascarar(correo);
                restablecer.reset();
                $('rec-usuario').value = correo;
                paso(2);
                F.cuentaAtras(botonRec, 60);
                codigoRec.focus();
            });
        });

        soloDigitos(codigoRec);

        restablecer.addEventListener('submit', function (e) {
            e.preventDefault();
            var clave = restablecer.elements.clave;
            if (revisar(restablecer, [
                ['codigo', validarCodigo(codigoRec)],
                ['clave', F.validarClave(clave.value)],
            ])) return;
            F.enviar(restablecer, '/api/restablecer', { email: correoRec, codigo: codigoRec.value, clave: clave.value }, general).then(function (d) {
                if (d && d.destino) {
                    olvidar();
                    location.href = d.destino;
                }
            });
        });

        $('rec-otro').addEventListener('click', function () {
            paso(1);
            olvide.elements.email.focus();
        });
        botonRec.addEventListener('click', function () { reenviar(botonRec, correoRec, estadoRec); });
    }
})();
