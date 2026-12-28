(function () {
    const caja = document.querySelector('[data-pistas]');
    if (!caja) return;

    const modulo = caja.dataset.modulo;
    const nivel = Number(caja.dataset.nivel);
    const clave = 'bypasslabs_' + modulo + '_leccion_' + nivel;
    const marcaSinPistas = 'bypasslabs_' + modulo + '_sinpistas_' + nivel;
    const pistas = Array.from(caja.querySelectorAll('[data-pista]'));
    const estadoTexto = caja.querySelector('[data-estado-pistas]');
    const aprendiste = document.querySelector('[data-aprendiste]');
    const sello = document.querySelector('[data-sin-pistas]');

    function leer() {
        let d = {};
        try {
            d = JSON.parse(localStorage.getItem(clave) || '{}') || {};
        } catch {
            d = {};
        }
        d.abiertas = Array.isArray(d.abiertas) ? d.abiertas : [];
        return d;
    }

    let datos = leer();
    const guardar = () => {
        try {
            localStorage.setItem(clave, JSON.stringify(datos));
        } catch {}
    };
    guardar();

    function resuelto() {
        const desbloqueado = parseInt(localStorage.getItem('bypasslabs_' + modulo + '_unlocked') || '0', 10) || 0;
        const llave = modulo === 'genesis' ? 'bypasslabs_key_' + nivel : 'bypasslabs_' + modulo + '_key_' + nivel;
        return desbloqueado > nivel || Boolean(localStorage.getItem(llave));
    }

    function pintar() {
        pistas.forEach((li, i) => {
            const boton = li.querySelector('button');
            const espera = li.querySelector('[data-espera]');
            const texto = li.querySelector('.texto-pista');
            const abierta = datos.abiertas.includes(i);
            li.toggleAttribute('data-abierta', abierta);
            li.toggleAttribute('data-lista', !abierta);
            texto.hidden = !abierta;
            boton.disabled = false;
            boton.setAttribute('aria-expanded', String(abierta));
            espera.textContent = abierta ? 'ocultar' : 'ver pista';
        });
        if (estadoTexto) {
            estadoTexto.textContent = resuelto()
                ? 'Nivel resuelto'
                : datos.abiertas.length
                    ? 'Usaste ' + datos.abiertas.length + ' de ' + pistas.length
                    : 'Ábrelas solo si te trabas';
        }
    }

    pistas.forEach((li, i) => {
        li.querySelector('button').addEventListener('click', () => {
            if (datos.abiertas.includes(i)) {
                li.querySelector('.texto-pista').hidden = !li.querySelector('.texto-pista').hidden;
                li.querySelector('[data-espera]').textContent = li.querySelector('.texto-pista').hidden ? 'ver de nuevo' : 'ocultar';
                return;
            }
            datos.abiertas.push(i);
            guardar();
            pintar();
        });
    });

    function mostrarCierre(recien) {
        if (aprendiste) aprendiste.hidden = false;
        if (recien && !datos.abiertas.length) {
            try {
                localStorage.setItem(marcaSinPistas, '1');
            } catch {}
        }
        if (sello) sello.hidden = localStorage.getItem(marcaSinPistas) !== '1';
    }

    window.addEventListener('bypasslabs:bandera', (e) => {
        if (e.detail && Number(e.detail.nivel) === nivel) {
            mostrarCierre(true);
            pintar();
        }
    });

    if (resuelto()) mostrarCierre(false);
    pintar();
})();
