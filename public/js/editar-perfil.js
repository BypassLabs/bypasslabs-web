(function () {
    var ETIQUETAS = {
        pentesting: 'Pentesting', 'red-team': 'Red team', 'blue-team': 'Blue team', forense: 'Forense',
        reversing: 'Reversing', exploiting: 'Exploiting', web: 'Web', redes: 'Redes', linux: 'Linux',
        windows: 'Windows', criptografia: 'Criptografía', osint: 'OSINT', ctf: 'CTF', malware: 'Malware',
        estudiante: 'Estudiante', docente: 'Docente',
    };
    var MAX_ETIQUETAS = 5;
    var MAX_ENLACES = 5;
    var MAX_AVATAR = 64 * 1024;
    var PATRON_APODO = /^[a-z][a-z0-9_-]{1,18}[a-z0-9]$/;

    function $(id) { return document.getElementById(id); }
    var form = $('ed-form');
    var campos = {
        nombre: $('ed-nombre'),
        apodo: $('ed-apodo'),
        descripcion: $('ed-descripcion'),
        etiquetas: $('ed-etiquetas'),
        enlaces: $('ed-enlaces'),
    };
    var resultado = $('ed-resultado');
    var boton = $('ed-boton');
    var estado = { apodo: '', avatar: null, nombre: '' };

    if (new URLSearchParams(location.search).get('nuevo') === '1') $('ed-bienvenida').hidden = false;

    function salirSiHaceFalta(r) {
        if (r.status === 401) { location.replace('/entrar'); return true; }
        if (r.status === 403) {
            return r.clone().json().then(function (d) {
                if (d && d.registro) { location.replace('/bienvenida'); return true; }
                return false;
            }, function () { return false; });
        }
        return false;
    }

    function leer(r) {
        return r.json().catch(function () { return {}; });
    }

    function enviarJSON(metodo, ruta, datos) {
        return fetch(ruta, {
            method: metodo,
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: datos === undefined ? undefined : JSON.stringify(datos),
        });
    }

    function pintarAvatar(url) {
        var caja = $('ed-avatar');
        caja.textContent = '';
        if (url) {
            var img = document.createElement('img');
            img.alt = 'Tu foto actual';
            img.src = url;
            caja.appendChild(img);
        } else {
            caja.textContent = (campos.nombre.value || estado.nombre || estado.apodo || '?').trim().charAt(0).toUpperCase();
        }
        $('ed-quitar').hidden = !url;
    }

    function errorCampo(nombre, texto) {
        var p = $('ed-e-' + nombre);
        if (!p) return false;
        p.className = 'ed-error';
        p.textContent = texto || '';
        var objetivo = campos[nombre];
        if (objetivo && (objetivo.tagName === 'INPUT' || objetivo.tagName === 'TEXTAREA')) {
            if (texto) objetivo.setAttribute('aria-invalid', 'true');
            else objetivo.removeAttribute('aria-invalid');
        }
        return true;
    }

    function limpiarErrores() {
        ['nombre', 'apodo', 'descripcion', 'etiquetas', 'enlaces'].forEach(function (n) { errorCampo(n, ''); });
        form.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
        resultado.className = 'ed-resultado';
        resultado.textContent = '';
    }

    function contar() {
        var n = campos.descripcion.value.length;
        var c = $('ed-contador');
        c.textContent = n + '/280';
        c.classList.toggle('ed-limite', n >= 260);
    }
    campos.descripcion.addEventListener('input', contar);

    function actualizarEtiquetas() {
        var casillas = campos.etiquetas.querySelectorAll('input');
        var marcadas = campos.etiquetas.querySelectorAll('input:checked').length;
        casillas.forEach(function (c) { c.disabled = !c.checked && marcadas >= MAX_ETIQUETAS; });
        $('ed-etiquetas-cuenta').textContent = marcadas + ' de ' + MAX_ETIQUETAS;
    }

    function pintarEtiquetas(disponibles, elegidas) {
        disponibles.forEach(function (id) {
            var label = document.createElement('label');
            var input = document.createElement('input');
            input.type = 'checkbox';
            input.value = id;
            input.checked = elegidas.indexOf(id) >= 0;
            input.addEventListener('change', actualizarEtiquetas);
            var texto = document.createElement('span');
            texto.textContent = ETIQUETAS[id] || id;
            label.appendChild(input);
            label.appendChild(texto);
            campos.etiquetas.appendChild(label);
        });
        actualizarEtiquetas();
    }

    function renumerarEnlaces() {
        var filas = campos.enlaces.children;
        for (var i = 0; i < filas.length; i++) {
            filas[i].querySelector('input').setAttribute('aria-label', 'Enlace ' + (i + 1));
            filas[i].querySelector('button').setAttribute('aria-label', 'Quitar enlace ' + (i + 1));
        }
        $('ed-anadir').disabled = filas.length >= MAX_ENLACES;
    }

    function anadirEnlace(valor, enfocar) {
        if (campos.enlaces.children.length >= MAX_ENLACES) return;
        var li = document.createElement('li');
        var input = document.createElement('input');
        input.type = 'url';
        input.inputMode = 'url';
        input.placeholder = 'https://';
        input.maxLength = 200;
        input.autocomplete = 'url';
        input.value = valor || '';
        var quitar = document.createElement('button');
        quitar.type = 'button';
        quitar.className = 'ed-btn ed-btn-texto';
        quitar.textContent = 'Quitar';
        quitar.addEventListener('click', function () {
            var siguiente = li.nextElementSibling || li.previousElementSibling;
            li.remove();
            renumerarEnlaces();
            (siguiente ? siguiente.querySelector('input') : $('ed-anadir')).focus();
        });
        li.appendChild(input);
        li.appendChild(quitar);
        campos.enlaces.appendChild(li);
        renumerarEnlaces();
        if (enfocar) input.focus();
    }
    $('ed-anadir').addEventListener('click', function () { anadirEnlace('', true); });

    function rellenar(p) {
        estado.apodo = p.apodo;
        estado.nombre = p.nombre;
        estado.avatar = p.avatar;
        campos.nombre.value = p.nombre || '';
        campos.apodo.value = p.apodo || '';
        campos.descripcion.value = p.descripcion || '';
        $('ed-publico').checked = !!p.publico;
        contar();
        pintarAvatar(p.avatar);

        var ayuda = $('ed-apodo-ayuda');
        var desde = p.apodo_cambiable_desde ? new Date(p.apodo_cambiable_desde) : null;
        if (desde && desde > new Date()) {
            campos.apodo.disabled = true;
            ayuda.textContent = 'Cambiaste tu apodo hace poco. Podrás volver a cambiarlo a partir del ' +
                desde.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) + '.';
        }
    }

    fetch('/api/perfil', { credentials: 'same-origin' }).then(function (r) {
        return Promise.resolve(salirSiHaceFalta(r)).then(function (salio) {
            if (salio) return;
            if (!r.ok) throw new Error();
            return r.json().then(function (p) {
                rellenar(p);
                pintarEtiquetas(p.etiquetas_disponibles || Object.keys(ETIQUETAS), p.etiquetas || []);
                (p.enlaces || []).forEach(function (u) { anadirEnlace(u); });
                renumerarEnlaces();
                $('ed-carga').hidden = true;
                form.hidden = false;
            });
        });
    }).catch(function () {
        $('ed-carga').hidden = true;
        var e = $('ed-carga-error');
        e.textContent = 'No pudimos cargar tu perfil. Recarga la página en un momento.';
        e.hidden = false;
    });

    var temporizadorApodo;
    var consultaApodo;
    campos.apodo.addEventListener('input', function () {
        var v = campos.apodo.value.toLowerCase().trim();
        if (v !== campos.apodo.value) campos.apodo.value = v;
        clearTimeout(temporizadorApodo);
        if (consultaApodo) consultaApodo.abort();
        errorCampo('apodo', '');
        if (v === estado.apodo || !v) return;
        temporizadorApodo = setTimeout(function () {
            if (!PATRON_APODO.test(v)) {
                errorCampo('apodo', 'Empieza con una letra, termina con letra o número y usa de 3 a 20 caracteres.');
                return;
            }
            consultaApodo = new AbortController();
            fetch('/api/apodo?a=' + encodeURIComponent(v), { credentials: 'same-origin', signal: consultaApodo.signal })
                .then(leer)
                .then(function (d) {
                    if (campos.apodo.value !== v) return;
                    if (d.disponible) {
                        var p = $('ed-e-apodo');
                        p.className = 'ed-error ed-ok';
                        p.textContent = 'Disponible';
                        campos.apodo.removeAttribute('aria-invalid');
                    } else {
                        errorCampo('apodo', d.motivo || 'Ese apodo no está disponible.');
                    }
                })
                .catch(function () {});
        }, 400);
    });

    var estadoFoto = $('ed-foto-estado');
    function mensajeFoto(texto, mal) {
        estadoFoto.className = 'ed-ayuda' + (mal ? ' ed-error' : '');
        estadoFoto.textContent = texto;
    }

    function cargarImagen(archivo) {
        return new Promise(function (ok, mal) {
            var url = URL.createObjectURL(archivo);
            var img = new Image();
            img.onload = function () { URL.revokeObjectURL(url); ok(img); };
            img.onerror = function () { URL.revokeObjectURL(url); mal(); };
            img.src = url;
        });
    }

    function aBlob(canvas, tipo, calidad) {
        return new Promise(function (ok) { canvas.toBlob(ok, tipo, calidad); });
    }

    function comprimir(canvas, tipo, calidad) {
        return aBlob(canvas, tipo, calidad).then(function (blob) {
            if (!blob) return null;
            if (tipo === 'image/webp' && blob.type !== 'image/webp') return comprimir(canvas, 'image/jpeg', 0.85);
            if (blob.size > MAX_AVATAR && calidad > 0.35) return comprimir(canvas, tipo, Math.round((calidad - 0.15) * 100) / 100);
            return blob;
        });
    }

    function recortar(img) {
        var lado = Math.min(img.naturalWidth, img.naturalHeight);
        var canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        var ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, 256, 256);
        return comprimir(canvas, 'image/webp', 0.85);
    }

    var previa;
    function ocupado(si) {
        form.querySelector('.ed-foto').classList.toggle('ed-ocupado', si);
        $('ed-archivo').disabled = si;
        $('ed-quitar').disabled = si;
    }

    $('ed-archivo').addEventListener('change', function () {
        var archivo = this.files && this.files[0];
        this.value = '';
        if (!archivo) return;
        if (!/^image\/(png|jpeg|webp)$/.test(archivo.type)) return mensajeFoto('Formato no admitido. Usa PNG, JPG o WebP.', true);
        if (archivo.size > 15 * 1024 * 1024) return mensajeFoto('La imagen pesa demasiado. Prueba con una de menos de 15 MB.', true);
        ocupado(true);
        mensajeFoto('Preparando imagen…');
        cargarImagen(archivo).then(recortar).then(function (blob) {
            if (!blob || blob.size > MAX_AVATAR) throw new Error('tamano');
            if (previa) URL.revokeObjectURL(previa);
            previa = URL.createObjectURL(blob);
            pintarAvatar(previa);
            mensajeFoto('Subiendo…');
            return fetch('/api/avatar', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': blob.type },
                body: blob,
            }).then(function (r) {
                return Promise.resolve(salirSiHaceFalta(r)).then(function (salio) {
                    if (salio) return;
                    return leer(r).then(function (d) {
                        if (!r.ok) throw new Error(d.error || 'No se pudo subir la foto.');
                        estado.avatar = d.avatar;
                        mensajeFoto('Foto actualizada.');
                    });
                });
            });
        }).catch(function (e) {
            pintarAvatar(estado.avatar);
            var texto = e && e.message && e.message !== 'tamano' ? e.message : 'No pudimos procesar esa imagen. Prueba con otra.';
            mensajeFoto(texto, true);
        }).then(function () { ocupado(false); });
    });

    $('ed-quitar').addEventListener('click', function () {
        ocupado(true);
        mensajeFoto('Quitando foto…');
        enviarJSON('DELETE', '/api/avatar').then(function (r) {
            return Promise.resolve(salirSiHaceFalta(r)).then(function (salio) {
                if (salio) return;
                return leer(r);
            }).then(function (d) {
                if (!d) return;
                if (!r.ok) throw new Error(d.error);
                estado.avatar = null;
                pintarAvatar(null);
                mensajeFoto('Foto quitada.');
                $('ed-archivo').focus();
            });
        }).catch(function (e) {
            mensajeFoto((e && e.message) || 'No se pudo quitar la foto.', true);
        }).then(function () { ocupado(false); });
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        limpiarErrores();

        var enlaces = [];
        campos.enlaces.querySelectorAll('input').forEach(function (i) {
            var v = i.value.trim();
            if (v) enlaces.push(v);
        });
        var malo = null;
        enlaces.forEach(function (u) {
            if (malo) return;
            try { if (new URL(u).protocol !== 'https:') malo = u; } catch (x) { malo = u; }
        });
        if (!campos.nombre.value.trim()) {
            errorCampo('nombre', 'Escribe un nombre visible.');
            return campos.nombre.focus();
        }
        if (malo) {
            errorCampo('enlaces', 'Revisa los enlaces: deben ser direcciones completas que empiecen con https://');
            var fila = Array.prototype.find.call(campos.enlaces.querySelectorAll('input'), function (i) { return i.value.trim() === malo; });
            if (fila) { fila.setAttribute('aria-invalid', 'true'); fila.focus(); }
            return;
        }

        var datos = {
            nombre: campos.nombre.value.trim(),
            apodo: campos.apodo.value.trim().toLowerCase(),
            descripcion: campos.descripcion.value.trim(),
            enlaces: enlaces,
            etiquetas: Array.prototype.map.call(campos.etiquetas.querySelectorAll('input:checked'), function (c) { return c.value; }),
            publico: $('ed-publico').checked,
        };

        boton.disabled = true;
        boton.textContent = 'Guardando…';
        enviarJSON('POST', '/api/perfil', datos).then(function (r) {
            return Promise.resolve(salirSiHaceFalta(r)).then(function (salio) {
                if (salio) return;
                return leer(r).then(function (d) {
                    if (!r.ok) {
                        var texto = r.status === 429 ? 'Demasiados cambios seguidos. Espera un momento.' : (d.error || 'No se pudo guardar.');
                        if (d.campo && errorCampo(d.campo, texto)) {
                            var objetivo = campos[d.campo];
                            var foco = objetivo && (objetivo.matches('input, textarea') ? objetivo : objetivo.querySelector('input:not(:disabled)'));
                            if (foco) foco.focus();
                        }
                        resultado.className = 'ed-resultado ed-mal';
                        resultado.textContent = d.campo ? 'Revisa el campo marcado.' : texto;
                        return;
                    }
                    if (d.apodo !== estado.apodo) {
                        location.href = '/u/' + d.apodo;
                        return;
                    }
                    rellenar(d);
                    resultado.textContent = 'Cambios guardados. ';
                    var a = document.createElement('a');
                    a.href = '/u/' + d.apodo;
                    a.textContent = 'Ver tu perfil';
                    resultado.appendChild(a);
                });
            });
        }).catch(function () {
            resultado.className = 'ed-resultado ed-mal';
            resultado.textContent = 'Sin conexión. Tus cambios no se guardaron.';
        }).then(function () {
            boton.disabled = false;
            boton.textContent = 'Guardar cambios';
        });
    });
})();
