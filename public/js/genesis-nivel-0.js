(function () {
    const NUMERO_NIVEL = 0;
    const LLAVE_DESBLOQUEO = 'bypasslabs_genesis_unlocked';
    const LLAVE_SIGUIENTE_BOVEDA = 'bypasslabs_key_0';
    const HASH_OBJETIVO = 'f7efcd73d4587cc6fb2e39b74057993b41a33df749074436e7ccfd6a2f57ca88';

    const entrada = document.getElementById('entrada-bandera');
    const botonVerificar = document.getElementById('boton-verificar');
    const respuesta = document.getElementById('mensaje-respuesta');
    const cajaBandera = document.getElementById('caja-bandera');
    const botonSiguiente = document.getElementById('boton-siguiente-nivel');
    const botonCopiarSsh = document.getElementById('boton-copiar-ssh');
    const botonCopiarClave = document.getElementById('boton-copiar-clave');

    async function calcularSHA256(texto) {
        const datos = new TextEncoder().encode(texto);
        const bufferHash = await crypto.subtle.digest('SHA-256', datos);
        const arregloHash = Array.from(new Uint8Array(bufferHash));
        return arregloHash.map(function (b) {
            return b.toString(16).padStart(2, '0');
        }).join('');
    }

    if (botonCopiarClave) {
        botonCopiarClave.addEventListener('click', function () {
            navigator.clipboard.writeText('genesis0').then(function () {
                botonCopiarClave.textContent = '✓';
                setTimeout(function () {
                    botonCopiarClave.textContent = 'COPIAR';
                }, 1200);
            });
        });
    }

    if (botonCopiarSsh) {
        botonCopiarSsh.addEventListener('click', function () {
            const comando = botonCopiarSsh.getAttribute('data-cmd');
            if (!comando) return;
            navigator.clipboard.writeText(comando).then(function () {
                botonCopiarSsh.textContent = '✓ COPIADO';
                setTimeout(function () {
                    botonCopiarSsh.textContent = 'COPIAR';
                }, 1200);
            });
        });
    }

    function desbloquearSiguienteNivel(banderaCapturada) {
        localStorage.setItem(LLAVE_SIGUIENTE_BOVEDA, banderaCapturada);
        const desbloqueadoActual = parseInt(localStorage.getItem(LLAVE_DESBLOQUEO) || '0', 10);
        if (desbloqueadoActual < NUMERO_NIVEL + 1) {
            localStorage.setItem(LLAVE_DESBLOQUEO, String(NUMERO_NIVEL + 1));
        }
        localStorage.setItem('bypasslabs_ultimo_modulo', 'genesis');
        window.dispatchEvent(new Event('bypasslabs:level-unlocked'));
        window.dispatchEvent(new CustomEvent('bypasslabs:bandera', {
            detail: { modulo: 'genesis', nivel: NUMERO_NIVEL, bandera: banderaCapturada }
        }));
    }

    const yaDesbloqueado = parseInt(localStorage.getItem(LLAVE_DESBLOQUEO) || '0', 10) > NUMERO_NIVEL;
    if (yaDesbloqueado && respuesta && cajaBandera && botonSiguiente) {
        respuesta.textContent = '[+] Nivel superado previamente. El Nivel 01 se encuentra desbloqueado.';
        respuesta.style.color = 'var(--acento-terminal)';
        cajaBandera.style.borderColor = 'var(--acento-terminal)';
        botonSiguiente.classList.remove('oculto');
    }

    if (botonVerificar && entrada && respuesta && cajaBandera && botonSiguiente) {
        botonVerificar.addEventListener('click', async function () {
            const intentoUsuario = entrada.value.trim().toLowerCase().replace(/^bypass\{/, '').replace(/\}$/, '');

            if (!intentoUsuario) {
                respuesta.textContent = '[-] Pega la flag que encontraste en el servidor.';
                respuesta.style.color = '#ffbd2e';
                cajaBandera.style.borderColor = '#ffbd2e';
                return;
            }

            if (/\s/.test(intentoUsuario)) {
                respuesta.textContent = '[-] La flag no lleva espacios. Copia solo el texto, sin espacios ni saltos de línea.';
                respuesta.style.color = '#ffbd2e';
                cajaBandera.style.borderColor = '#ffbd2e';
                return;
            }

            if (intentoUsuario.length !== 32) {
                respuesta.textContent = '[-] La flag tiene 32 caracteres y la tuya tiene ' + intentoUsuario.length + '. ¿La copiaste completa?';
                respuesta.style.color = '#ffbd2e';
                cajaBandera.style.borderColor = '#ffbd2e';
                return;
            }

            const hashIntento = await calcularSHA256('bypass{' + intentoUsuario + '}');

            if (hashIntento === HASH_OBJETIVO) {
                desbloquearSiguienteNivel(intentoUsuario);
                respuesta.textContent = '[+] Firma SHA-256 verificada. Acceso al Nivel 01 desbloqueado.';
                respuesta.style.color = 'var(--acento-terminal)';
                cajaBandera.style.borderColor = 'var(--acento-terminal)';
                botonSiguiente.classList.remove('oculto');
            } else {
                respuesta.textContent = '[-] El formato está bien, pero no es esta flag. ¿Leíste el archivo correcto?';
                window.dispatchEvent(new Event('bypasslabs:intento-fallido'));
                respuesta.style.color = '#ff5f56';
                cajaBandera.style.borderColor = '#ff5f56';
            }
        });

        entrada.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                botonVerificar.click();
            }
        });
    }
})();
