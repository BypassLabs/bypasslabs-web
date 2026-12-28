(function () {
    const datos = document.getElementById('datos-progreso');
    if (!datos) return;
    let modulos = [];
    try {
        modulos = JSON.parse(datos.textContent);
    } catch {
        return;
    }

    const dos = (n) => String(n).padStart(2, '0');

    function leer(id, total) {
        const ultimo = total - 1;
        const guardado = parseInt(localStorage.getItem('bypasslabs_' + id + '_unlocked') || '0', 10) || 0;
        const desbloqueado = Math.min(guardado, ultimo);
        const llaveFinal = id === 'genesis' ? 'bypasslabs_key_' + ultimo : 'bypasslabs_' + id + '_key_' + ultimo;
        const terminado = guardado >= total || (desbloqueado >= ultimo && Boolean(localStorage.getItem(llaveFinal)));
        return { resueltos: desbloqueado + (terminado ? 1 : 0), siguiente: desbloqueado, terminado };
    }

    function elegir(estados) {
        const ultimo = localStorage.getItem('bypasslabs_ultimo_modulo');
        const reciente = estados.find((e) => e.id === ultimo && !e.terminado);
        if (reciente) return reciente;
        const empezado = estados.find((e) => e.resueltos > 0 && !e.terminado);
        if (empezado) return empezado;
        return estados.find((e) => !e.terminado) || null;
    }

    function pintar() {
        const estados = modulos.map((m) => Object.assign({ id: m.id, nombre: m.nombre, comandos: m.comandos, total: m.comandos.length }, leer(m.id, m.comandos.length)));
        const hechos = estados.reduce((a, e) => a + e.resueltos, 0);
        const total = estados.reduce((a, e) => a + e.total, 0);
        const actual = elegir(estados);

        document.querySelectorAll('.modulo-ruta[data-modulo]').forEach((fila) => {
            const e = estados.find((x) => x.id === fila.dataset.modulo);
            if (!e) return;
            fila.querySelector('.barra-ruta i').style.width = Math.round((e.resueltos / e.total) * 100) + '%';
            fila.querySelector('.cuenta-ruta').textContent = e.resueltos + '/' + e.total;
            fila.href = '/juegos/' + e.id + '/nivel-' + (e.terminado ? 0 : e.siguiente);
            fila.toggleAttribute('data-hecho', e.terminado);
            fila.toggleAttribute('data-actual', Boolean(actual && hechos > 0 && actual.id === e.id));
        });

        if (!hechos) return;

        const etiqueta = document.querySelector('[data-ruta-etiqueta]');
        const titulo = document.querySelector('[data-ruta-titulo]');
        const texto = document.querySelector('[data-ruta-texto]');
        if (etiqueta) etiqueta.textContent = 'Tu progreso';
        if (titulo) titulo.textContent = 'Este es tu camino';
        if (texto) {
            texto.textContent = actual
                ? 'Llevas ' + hechos + ' de ' + total + ' niveles. Te toca ' + actual.nombre + ', nivel ' + dos(actual.siguiente) + '.'
                : 'Completaste los ' + total + ' niveles. Pronto llegan las máquinas completas.';
        }

        const intro = document.querySelector('[data-texto-portada]');
        if (intro) intro.textContent = actual
            ? 'Wargames de Linux y hacking ético en español. Sigue donde te quedaste: copia el comando y entra a tu siguiente nivel.'
            : 'Wargames de Linux y hacking ético en español. Terminaste todos los niveles.';
        const pista = document.querySelector('[data-pista]');
        const codigo = document.querySelector('.cmd-portada code');
        const copiar = document.querySelector('.cmd-portada .cmd-copiar');
        const boton = document.querySelector('.botones-portada .btn-primario');
        if (!actual) {
            if (pista) {
                pista.textContent = 'Completaste todos los módulos.';
                pista.hidden = false;
            }
            return;
        }
        const comando = actual.comandos[actual.siguiente];
        if (comando && codigo && copiar) {
            codigo.textContent = '';
            const prompt = document.createElement('span');
            prompt.className = 'cmd-prompt';
            prompt.textContent = '$';
            codigo.append(prompt, ' ' + comando);
            copiar.dataset.copiar = comando;
        }
        const enlace = '/juegos/' + actual.id + '/nivel-' + actual.siguiente;
        if (pista) {
            pista.textContent = '';
            const fuerte = document.createElement('strong');
            fuerte.textContent = actual.nombre + ' ' + dos(actual.siguiente);
            const ir = document.createElement('a');
            ir.href = enlace;
            ir.textContent = 'ver la misión';
            pista.append('Te toca ', fuerte, '. La contraseña es tu última flag · ', ir);
            pista.hidden = false;
        }
        if (boton) {
            boton.href = enlace;
            const peso = boton.querySelector('.texto-peso');
            const rotulo = 'Continuar en ' + actual.nombre;
            if (peso) {
                peso.textContent = rotulo;
                peso.dataset.text = rotulo;
            }
        }
    }

    pintar();
    window.addEventListener('bypasslabs:level-unlocked', pintar);
    window.addEventListener('storage', pintar);
})();
