(() => {
    const datos = document.getElementById('pasos-guia');
    const pedida = new URLSearchParams(location.search).has('guia');

    document.addEventListener('click', (e) => {
        const disparador = e.target.closest('[data-abrir-guia]');
        if (!disparador) return;
        if (datos) {
            e.preventDefault();
            iniciar();
        }
    });

    if (!datos) return;

    let pasos = [];
    try {
        pasos = JSON.parse(datos.textContent);
    } catch {
        return;
    }
    const clave = 'bl-guia-' + (datos.dataset.guia || 'pagina');
    let indice = 0;
    let capa = null;
    let foco = null;
    let tarjeta = null;
    let anterior = null;

    const visible = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    };

    const disponibles = () => pasos.filter((p) => visible(document.querySelector(p.objetivo)));

    function construir() {
        capa = document.createElement('div');
        capa.className = 'guia-capa';
        foco = document.createElement('div');
        foco.className = 'guia-foco';
        tarjeta = document.createElement('div');
        tarjeta.className = 'guia-tarjeta';
        tarjeta.setAttribute('role', 'dialog');
        tarjeta.setAttribute('aria-modal', 'true');
        tarjeta.setAttribute('aria-labelledby', 'guia-titulo');
        tarjeta.innerHTML =
            '<div class="guia-cabecera"><span class="guia-contador"></span><button type="button" class="guia-omitir">Omitir</button></div>' +
            '<h2 id="guia-titulo" class="guia-titulo"></h2><p class="guia-texto"></p>' +
            '<div class="guia-acciones"><button type="button" class="guia-atras">Atrás</button><button type="button" class="guia-siguiente">Siguiente</button></div>';
        capa.append(foco, tarjeta);
        document.body.append(capa);
        tarjeta.querySelector('.guia-omitir').addEventListener('click', cerrar);
        tarjeta.querySelector('.guia-atras').addEventListener('click', () => mostrar(indice - 1));
        tarjeta.querySelector('.guia-siguiente').addEventListener('click', () => {
            if (indice >= lista.length - 1) cerrar();
            else mostrar(indice + 1);
        });
        document.addEventListener('keydown', teclas);
        window.addEventListener('resize', colocar);
        window.addEventListener('scroll', colocar, { passive: true });
    }

    let lista = [];

    function teclas(e) {
        if (!capa) return;
        if (e.key === 'Escape') cerrar();
        else if (e.key === 'ArrowRight') tarjeta.querySelector('.guia-siguiente').click();
        else if (e.key === 'ArrowLeft' && indice > 0) mostrar(indice - 1);
        else if (e.key === 'Tab') {
            const botones = Array.from(tarjeta.querySelectorAll('button:not([hidden])'));
            const i = botones.indexOf(document.activeElement);
            if (e.shiftKey && i <= 0) {
                e.preventDefault();
                botones[botones.length - 1].focus();
            } else if (!e.shiftKey && i === botones.length - 1) {
                e.preventDefault();
                botones[0].focus();
            }
        }
    }

    function colocar() {
        if (!capa || !lista[indice]) return;
        const el = document.querySelector(lista[indice].objetivo);
        if (!el) return;
        const r = el.getBoundingClientRect();
        const m = 8;
        foco.style.top = r.top - m + 'px';
        foco.style.left = r.left - m + 'px';
        foco.style.width = r.width + m * 2 + 'px';
        foco.style.height = r.height + m * 2 + 'px';
        const ancho = Math.min(340, innerWidth - 24);
        const alto = tarjeta.offsetHeight;
        let top = r.bottom + 16;
        if (top + alto > innerHeight - 12) top = r.top - alto - 16;
        if (top < 12) top = Math.max(12, innerHeight - alto - 12);
        let left = r.left;
        left = Math.max(12, Math.min(left, innerWidth - ancho - 12));
        tarjeta.style.width = ancho + 'px';
        tarjeta.style.top = top + 'px';
        tarjeta.style.left = left + 'px';
    }

    function mostrar(n) {
        indice = Math.max(0, Math.min(n, lista.length - 1));
        const paso = lista[indice];
        const el = document.querySelector(paso.objetivo);
        tarjeta.querySelector('.guia-contador').textContent = 'Paso ' + (indice + 1) + ' de ' + lista.length;
        tarjeta.querySelector('.guia-titulo').textContent = paso.titulo;
        tarjeta.querySelector('.guia-texto').textContent = paso.texto;
        tarjeta.querySelector('.guia-atras').hidden = indice === 0;
        tarjeta.querySelector('.guia-siguiente').textContent = indice === lista.length - 1 ? 'Listo' : 'Siguiente';
        el.scrollIntoView({ block: 'center', behavior: 'auto' });
        colocar();
        tarjeta.classList.remove('guia-entra');
        void tarjeta.offsetWidth;
        tarjeta.classList.add('guia-entra');
        tarjeta.querySelector('.guia-siguiente').focus({ preventScroll: true });
    }

    function iniciar() {
        lista = disponibles();
        if (!lista.length) return;
        if (!capa) construir();
        anterior = document.activeElement;
        document.documentElement.classList.add('guia-abierta');
        mostrar(0);
    }

    function cerrar() {
        if (!capa) return;
        try {
            localStorage.setItem(clave, '1');
        } catch {}
        document.removeEventListener('keydown', teclas);
        window.removeEventListener('resize', colocar);
        window.removeEventListener('scroll', colocar);
        capa.remove();
        capa = null;
        document.documentElement.classList.remove('guia-abierta');
        if (anterior && anterior.focus) anterior.focus({ preventScroll: true });
    }

    let vista = false;
    try {
        vista = localStorage.getItem(clave) === '1';
    } catch {}

    if (pedida || !vista) {
        const arrancar = () => setTimeout(iniciar, 700);
        if (document.readyState === 'complete') arrancar();
        else window.addEventListener('load', arrancar, { once: true });
    }
})();
