(function () {
    const LLAVE_ROE = 'bypasslabs_roe_accepted';
    const insigniaEstado = document.getElementById('insignia-estado-roe');
    const btnAceptar = document.getElementById('btn-aceptar-roe');
    const cajaConsentimiento = document.getElementById('caja-consentimiento');
    const textoConsentimiento = document.getElementById('texto-consentimiento');

    function renderizarEstadoAceptado() {
        if (insigniaEstado) {
            insigniaEstado.textContent = 'Reglas aceptadas';
            insigniaEstado.classList.remove('pendiente');
            insigniaEstado.classList.add('aceptado');
        }
        if (btnAceptar) {
            btnAceptar.textContent = 'Reglas aceptadas';
            btnAceptar.disabled = true;
            btnAceptar.classList.add('firmado');
        }
        if (cajaConsentimiento) {
            cajaConsentimiento.classList.add('confirmado');
        }
        if (textoConsentimiento) {
            textoConsentimiento.textContent = 'Has aceptado las reglas.';
        }
    }

    if (localStorage.getItem(LLAVE_ROE) === 'true') {
        renderizarEstadoAceptado();
    }

    if (btnAceptar) {
        btnAceptar.addEventListener('click', function () {
            localStorage.setItem(LLAVE_ROE, 'true');
            renderizarEstadoAceptado();
        });
    }
})();
