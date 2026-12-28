(function () {
    const cabecera = document.querySelector('.encabezado-cibernetico[data-sesion]');
    const RE_LLAVE = /^bypasslabs_(?:([a-z0-9-]+)_)?key_(\d+)$/;
    const SIN_APODO_PERMITIDO = ['/bienvenida', '/reglas', '/privacidad'];
    let usuario = null;

    function llaveDesbloqueo(modulo) {
        return 'bypasslabs_' + modulo + '_unlocked';
    }

    function aplicarProgreso(progreso) {
        let cambio = false;
        Object.entries(progreso || {}).forEach(function ([modulo, nivel]) {
            const actual = parseInt(localStorage.getItem(llaveDesbloqueo(modulo)) || '0', 10) || 0;
            const meta = modulo === 'genesis' && window.bypasslabsGenesisV2 ? window.bypasslabsGenesisV2(nivel + 1) : nivel + 1;
            if (actual < meta) {
                localStorage.setItem(llaveDesbloqueo(modulo), String(meta));
                cambio = true;
            }
        });
        if (cambio) window.dispatchEvent(new Event('bypasslabs:level-unlocked'));
    }

    function enviar(ruta, datos) {
        return fetch(ruta, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos || {}),
        }).then(function (r) { return r.ok ? r.json() : null; });
    }

    function migrar() {
        const marca = 'bypasslabs_migrado';
        if (localStorage.getItem(marca)) return;
        const banderas = [];
        for (let i = 0; i < localStorage.length; i++) {
            const llave = localStorage.key(i);
            const m = llave && llave.match(RE_LLAVE);
            if (m) banderas.push({ modulo: m[1] || 'genesis', nivel: Number(m[2]), bandera: localStorage.getItem(llave) });
        }
        if (!banderas.length) {
            localStorage.setItem(marca, '1');
            return;
        }
        enviar('/api/migrar', { banderas: banderas.slice(0, 300) }).then(function (r) {
            if (!r) return;
            localStorage.setItem(marca, '1');
            aplicarProgreso(r.progreso);
            window.dispatchEvent(new CustomEvent('bypasslabs:sesion', { detail: { usuario: usuario, progreso: r.progreso } }));
        });
    }

    function estado(valor) {
        if (cabecera) cabecera.dataset.sesion = valor;
    }

    function pintar(u) {
        if (!cabecera) return;
        const q = function (s) { return cabecera.querySelector(s); };
        const resueltos = Number(u.resueltos) || 0;
        const total = Number(u.total) || 0;
        const contador = q('[data-contador]');
        const porcentaje = total ? Math.round((resueltos / total) * 100) : 0;
        if (resueltos) {
            q('[data-contador-texto]').textContent = resueltos + ' / ' + total + ' · ' + porcentaje + '%';
            q('[data-contador-barra]').style.width = porcentaje + '%';
            contador.title = resueltos + ' de ' + total + ' niveles resueltos. Ver progreso';
            contador.setAttribute('aria-label', contador.title);
        } else {
            q('[data-contador-texto]').textContent = 'Empieza aquí →';
            contador.href = '/juegos/genesis/nivel-0';
            contador.dataset.vacio = '';
            contador.setAttribute('aria-label', 'Empieza el primer nivel');
        }

        const img = q('[data-avatar-img]');
        const inicial = q('[data-avatar-inicial]');
        inicial.textContent = (u.apodo || u.nombre || '?').charAt(0);
        if (u.avatar) {
            img.addEventListener('error', function () {
                img.hidden = true;
                inicial.hidden = false;
            }, { once: true });
            img.src = u.avatar;
            img.hidden = false;
            inicial.hidden = true;
        }

        q('[data-nombre]').textContent = u.nombre || u.apodo || '';
        q('[data-apodo]').textContent = u.apodo ? '@' + u.apodo : '';
        if (u.apodo) q('[data-perfil]').href = '/u/' + encodeURIComponent(u.apodo);
        q('[data-admin]').hidden = !u.admin;
    }

    if (cabecera) {
        const salir = cabecera.querySelector('[data-salir]');
        salir.addEventListener('click', function () {
            salir.disabled = true;
            enviar('/api/logout').finally(function () { location.reload(); });
        });
    }

    window.addEventListener('bypasslabs:bandera', function (e) {
        if (!usuario || !e.detail) return;
        enviar('/api/banderas', e.detail);
    });

    window.bypasslabsSesion = fetch('/api/yo', { credentials: 'same-origin' })
        .then(function (r) {
            if (!r.ok) throw new Error(String(r.status));
            return r.json();
        })
        .then(function (datos) {
            if (!datos || !datos.usuario) {
                estado('fuera');
                return { usuario: null };
            }
            usuario = datos.usuario;
            const ruta = location.pathname.replace(/\/$/, '') || '/';
            if (!usuario.completo && SIN_APODO_PERMITIDO.indexOf(ruta) === -1) {
                location.replace('/bienvenida');
                return datos;
            }
            pintar(usuario);
            estado('dentro');
            aplicarProgreso(datos.progreso);
            migrar();
            window.dispatchEvent(new CustomEvent('bypasslabs:sesion', { detail: datos }));
            return datos;
        })
        .catch(function () {
            estado('fuera');
            return { usuario: null, error: true };
        });
})();
