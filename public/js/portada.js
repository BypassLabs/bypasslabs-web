const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add('visible');
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.revelar-scroll').forEach((el) => {
    observador.observe(el);
});

const glifos = '01#$%&*@!?<>[]{}ABCDEFGHIJKLMNOPQRSTUVWXYZ';

document.querySelectorAll('.card-lab.bloqueado').forEach((tarjeta) => {
    const titulo = tarjeta.querySelector('.encriptable');
    const badgeEstado = tarjeta.querySelector('.estado-nodo.offline');
    const textoOriginal = titulo ? titulo.getAttribute('data-texto') : '';
    let intervalo = null;

    tarjeta.addEventListener('mouseenter', () => {
        if (!titulo) return;
        if (badgeEstado) badgeEstado.textContent = 'ACCESS DENIED';

        let iteraciones = 0;
        clearInterval(intervalo);

        intervalo = setInterval(() => {
            titulo.textContent = textoOriginal
                .split('')
                .map((letra, index) => {
                    if (index < iteraciones) return textoOriginal[index];
                    return glifos[Math.floor(Math.random() * glifos.length)];
                })
                .join('');

            if (iteraciones >= textoOriginal.length) {
                clearInterval(intervalo);
            }
            iteraciones += 1 / 2;
        }, 35);
    });

    tarjeta.addEventListener('mouseleave', () => {
        clearInterval(intervalo);
        if (titulo) titulo.textContent = textoOriginal;
        if (badgeEstado) badgeEstado.textContent = 'OFFLINE';
    });
});

const titular = document.querySelector('.portada h1');
if (titular && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    titular.setAttribute('aria-label', titular.textContent.replace(/\s+/g, ' ').trim());
    const letras = [];
    const bloques = titular.querySelectorAll('.frase');
    (bloques.length ? [...bloques] : [titular]).forEach((bloque) => {
        const texto = bloque.textContent.trim();
        bloque.textContent = '';
        bloque.setAttribute('aria-hidden', 'true');
        texto.split(' ').forEach((palabra, i) => {
            if (i) bloque.append(' ');
            const p = document.createElement('span');
            p.className = 'palabra';
            for (const c of palabra) {
                const l = document.createElement('span');
                l.className = 'letra';
                l.dataset.c = c;
                l.textContent = c;
                p.append(l);
                letras.push(l);
            }
            bloque.append(p);
        });
    });

    const MIN = 400, MAX = 800, RADIO = 220;
    let centros = [], cuadro = null, raf = 0, x = 0, y = 0;
    const medir = () => {
        centros = letras.map((l) => {
            const r = l.getBoundingClientRect();
            return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY];
        });
        cuadro = titular.getBoundingClientRect();
    };
    const pintar = () => {
        raf = 0;
        const px = x + scrollX, py = y + scrollY;
        letras.forEach((l, i) => {
            const d = Math.hypot(centros[i][0] - px, centros[i][1] - py);
            const t = Math.max(0, 1 - d / RADIO);
            l.style.fontWeight = Math.round(MIN + (MAX - MIN) * t * t * (3 - 2 * t));
        });
    };
    medir();
    addEventListener('resize', medir);
    document.fonts.ready.then(medir);
    titular.closest('.portada').addEventListener('pointermove', (e) => {
        x = e.clientX; y = e.clientY;
        if (!raf) raf = requestAnimationFrame(pintar);
    });
    titular.closest('.portada').addEventListener('pointerleave', () => {
        letras.forEach((l) => { l.style.fontWeight = ''; });
    });
}

document.querySelectorAll('.cmd-copiar').forEach((boton) => {
    boton.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(boton.dataset.copiar);
            boton.textContent = 'copiado';
        } catch {
            boton.textContent = 'selecciona y copia';
        }
        setTimeout(() => { boton.textContent = 'copiar'; }, 1600);
    });
});

const pestanas = Array.from(document.querySelectorAll('.pestanas-sistema [role="tab"]'));
if (pestanas.length) {
    const elegir = (pestana, enfocar) => {
        pestanas.forEach((p) => {
            const activa = p === pestana;
            p.setAttribute('aria-selected', activa ? 'true' : 'false');
            p.tabIndex = activa ? 0 : -1;
            const panel = document.getElementById(p.getAttribute('aria-controls'));
            if (panel) panel.hidden = !activa;
        });
        if (enfocar) pestana.focus();
    };
    pestanas.forEach((p, i) => {
        p.addEventListener('click', () => elegir(p, false));
        p.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            const paso = e.key === 'ArrowRight' ? 1 : -1;
            elegir(pestanas[(i + paso + pestanas.length) % pestanas.length], true);
        });
    });
    const ua = navigator.userAgent;
    const sistema = /Android|iPhone|iPad/i.test(ua) ? 'android' : /Mac/i.test(ua) ? 'mac' : /Linux|X11/i.test(ua) ? 'linux' : 'windows';
    const inicial = pestanas.find((p) => p.dataset.sistema === sistema);
    if (inicial) elegir(inicial, false);
}
