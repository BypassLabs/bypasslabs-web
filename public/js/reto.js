(function () {
    const { nivel, hashObjetivo, llaveAnterior, llaveSiguiente, llaveDesbloqueo, textoClaveInicial, esUltimoNivel, juego } =
        JSON.parse(document.getElementById('datos-reto').textContent);
    (function () {
        const LLAVE_DESBLOQUEO = llaveDesbloqueo;

        const entrada = document.getElementById('entrada-bandera');
        const botonVerificar = document.getElementById('boton-verificar');
        const respuesta = document.getElementById('mensaje-respuesta');
        const cajaBandera = document.getElementById('caja-bandera');
        const botonSiguiente = document.getElementById('boton-siguiente-nivel');
        const botonCopiarSsh = document.getElementById('boton-copiar-ssh');
        const mostrarBanderaAnterior = document.getElementById('mostrar-bandera-anterior');
        const botonCopiarClave = document.getElementById('boton-copiar-clave');

        async function calcularSHA256(texto) {
            const datos = new TextEncoder().encode(texto);
            const bufferHash = await crypto.subtle.digest('SHA-256', datos);
            const arregloHash = Array.from(new Uint8Array(bufferHash));
            return arregloHash.map(function (b) {
                return b.toString(16).padStart(2, '0');
            }).join('');
        }

        if (nivel === 0) {
            if (botonCopiarClave) {
                botonCopiarClave.addEventListener('click', function () {
                    navigator.clipboard.writeText(textoClaveInicial).then(function () {
                        botonCopiarClave.textContent = '✓';
                        setTimeout(function () {
                            botonCopiarClave.textContent = 'COPIAR';
                        }, 1200);
                    });
                });
            }
        } else if (llaveAnterior) {
            const banderaAnteriorGuardada = localStorage.getItem(llaveAnterior);
            if (banderaAnteriorGuardada && mostrarBanderaAnterior && botonCopiarClave) {
                mostrarBanderaAnterior.textContent = banderaAnteriorGuardada;
                botonCopiarClave.classList.remove('oculto');
                botonCopiarClave.addEventListener('click', function () {
                    navigator.clipboard.writeText(banderaAnteriorGuardada).then(function () {
                        botonCopiarClave.textContent = '✓';
                        setTimeout(function () {
                            botonCopiarClave.textContent = 'COPIAR';
                        }, 1200);
                    });
                });
            }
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
            localStorage.setItem(llaveSiguiente, banderaCapturada);
            const desbloqueadoActual = parseInt(localStorage.getItem(LLAVE_DESBLOQUEO) || '0', 10);
            const metaDesbloqueo = esUltimoNivel ? nivel : nivel + 1;
            if (desbloqueadoActual < metaDesbloqueo) {
                localStorage.setItem(LLAVE_DESBLOQUEO, String(metaDesbloqueo));
            }
            localStorage.setItem('bypasslabs_ultimo_modulo', LLAVE_DESBLOQUEO.replace(/^bypasslabs_|_unlocked$/g, ''));
            window.dispatchEvent(new Event('bypasslabs:level-unlocked'));
            window.dispatchEvent(new CustomEvent('bypasslabs:bandera', {
                detail: { modulo: LLAVE_DESBLOQUEO.replace(/^bypasslabs_|_unlocked$/g, ''), nivel: nivel, bandera: banderaCapturada }
            }));
        }

        const desbloqueadoActual = parseInt(localStorage.getItem(LLAVE_DESBLOQUEO) || '0', 10);
        const yaResuelto = esUltimoNivel
            ? Boolean(localStorage.getItem(llaveSiguiente))
            : desbloqueadoActual > nivel;

        if (yaResuelto && respuesta && cajaBandera && botonSiguiente) {
            respuesta.textContent = esUltimoNivel
                ? '[+] Módulo superado. Has completado todas las misiones de ' + juego + '.'
                : '[+] Nivel superado previamente. El Nivel ' + String(nivel + 1).padStart(2, '0') + ' se encuentra desbloqueado.';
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

                if (hashIntento === hashObjetivo) {
                    desbloquearSiguienteNivel(intentoUsuario);
                    respuesta.textContent = esUltimoNivel
                        ? '[+] Firma SHA-256 verificada. ¡Has completado el módulo ' + juego + '!'
                        : '[+] Firma SHA-256 verificada. Acceso al Nivel ' + String(nivel + 1).padStart(2, '0') + ' desbloqueado.';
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
})();
