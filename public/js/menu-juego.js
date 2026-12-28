(function () {
    const LLAVE_MENU = 'bypasslabs_sidebar_collapsed';
    const espacioTrabajo = document.getElementById('espacio-juego');
    const btnAlternar = document.getElementById('btn-alternar-menu');
    const btnCerrar = document.getElementById('btn-cerrar-menu');
    const fondoMenu = document.getElementById('fondo-menu');
    const textoBtnMenu = document.getElementById('texto-btn-menu');
    const contadorDesbloqueados = document.getElementById('contador-desbloqueados');

    const svgBloqueado = '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z"/></svg>';
    const svgDesbloqueado = '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M240-640h360v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85h-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640Zm0 480h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM240-160v-400 400Z"/></svg>';

    if (!espacioTrabajo) return;

    const nivelActivo = parseInt(espacioTrabajo.getAttribute('data-nivel-activo') || '0', 10);
    const rutaJuego = espacioTrabajo.getAttribute('data-ruta-juego') || 'genesis';
    const totalNiveles = parseInt(espacioTrabajo.getAttribute('data-total-niveles') || '21', 10);
    const LLAVE_DESBLOQUEO = 'bypasslabs_' + rutaJuego + '_unlocked';

    function esPantallaMovil() {
        return window.innerWidth <= 768;
    }

    function obtenerNivelDesbloqueado() {
        const valorGuardado = localStorage.getItem(LLAVE_DESBLOQUEO);
        const numeroConvertido = parseInt(valorGuardado || '0', 10);
        return isNaN(numeroConvertido) || numeroConvertido < 0 ? 0 : numeroConvertido;
    }

    function aplicarEstadoMenu(colapsado) {
        if (colapsado) {
            espacioTrabajo.classList.add('colapsado');
            if (textoBtnMenu) textoBtnMenu.textContent = 'Mostrar Niveles';
        } else {
            espacioTrabajo.classList.remove('colapsado');
            if (textoBtnMenu) textoBtnMenu.textContent = 'Ocultar Niveles';
        }
    }

    if (esPantallaMovil()) {
        aplicarEstadoMenu(true);
    } else {
        const guardadoColapsado = localStorage.getItem(LLAVE_MENU) === 'true';
        aplicarEstadoMenu(guardadoColapsado);
    }

    if (btnAlternar) {
        btnAlternar.addEventListener('click', function () {
            const estaColapsado = espacioTrabajo.classList.contains('colapsado');
            const siguienteEstado = !estaColapsado;
            if (!esPantallaMovil()) {
                localStorage.setItem(LLAVE_MENU, String(siguienteEstado));
            }
            aplicarEstadoMenu(siguienteEstado);
        });
    }

    if (btnCerrar) {
        btnCerrar.addEventListener('click', function () {
            aplicarEstadoMenu(true);
        });
    }

    if (fondoMenu) {
        fondoMenu.addEventListener('click', function () {
            aplicarEstadoMenu(true);
        });
    }

    function sincronizarInterfazNiveles() {
        const desbloqueado = obtenerNivelDesbloqueado();
        const mostrarDesbloqueado = Math.min(desbloqueado, totalNiveles);

        if (nivelActivo > desbloqueado) {
            window.location.href = '/juegos/' + rutaJuego + '/nivel-' + desbloqueado;
            return;
        }

        if (contadorDesbloqueados) {
            contadorDesbloqueados.textContent = String(mostrarDesbloqueado).padStart(2, '0') + ' / ' + totalNiveles;
        }

        const elementosNivel = document.querySelectorAll('.item-nivel');
        elementosNivel.forEach(function (elemento) {
            const numeroNivel = parseInt(elemento.getAttribute('data-nivel') || '0', 10);
            const icono = elemento.querySelector('.icono-nivel');

            elemento.classList.remove('bloqueado', 'completado', 'activo');

            if (numeroNivel === nivelActivo) {
                elemento.classList.add('activo');
                elemento.setAttribute('href', '/juegos/' + rutaJuego + '/nivel-' + numeroNivel);
                if (icono) icono.innerHTML = '<span class="indicador-activo">&gt;</span>';
            } else if (numeroNivel < desbloqueado) {
                elemento.classList.add('completado');
                elemento.setAttribute('href', '/juegos/' + rutaJuego + '/nivel-' + numeroNivel);
                if (icono) icono.innerHTML = svgDesbloqueado;
            } else if (numeroNivel === desbloqueado) {
                elemento.setAttribute('href', '/juegos/' + rutaJuego + '/nivel-' + numeroNivel);
                if (icono) icono.innerHTML = svgDesbloqueado;
            } else {
                elemento.classList.add('bloqueado');
                elemento.setAttribute('href', '#');
                if (icono) icono.innerHTML = svgBloqueado;
            }
        });
    }

    sincronizarInterfazNiveles();
    window.addEventListener('bypasslabs:level-unlocked', sincronizarInterfazNiveles);
})();
