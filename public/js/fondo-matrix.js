const canvas = document.getElementById('matrix-bg');
if (canvas) {
    const ctx = canvas.getContext('2d');
    const caracteres = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ日月火水木金土0123456789'.split('');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tamano = 18;
    let ancho = 0;
    let alto = 0;
    let gotas = [];
    let ultimo = 0;

    if (document.fonts) document.fonts.load('18px "Noto Sans JP"', 'ｱ日').then(() => inicializar());

    const azar = () => caracteres[(Math.random() * caracteres.length) | 0];

    function inicializar() {
        const ppp = Math.min(window.devicePixelRatio || 1, 2);
        ancho = window.innerWidth;
        alto = window.innerHeight;
        tamano = ancho < 600 ? 15 : 18;
        canvas.width = ancho * ppp;
        canvas.height = alto * ppp;
        ctx.setTransform(ppp, 0, 0, ppp, 0, 0);
        ctx.font = tamano + 'px "JetBrains Mono", "Noto Sans JP", "MS Gothic", monospace';
        ctx.textBaseline = 'top';
        const filas = Math.ceil(alto / tamano);
        gotas = Array.from({ length: Math.ceil(ancho / tamano) }, () => ({
            fila: quieto ? (Math.random() * filas) | 0 : -((Math.random() * filas) | 0),
            ritmo: 1 + ((Math.random() * 3) | 0),
            letra: azar(),
        }));
        if (quieto) for (let i = 0; i < 25; i++) dibujar();
    }

    let tic = 0;
    function dibujar() {
        tic++;
        ctx.fillStyle = 'rgba(5, 8, 6, 0.06)';
        ctx.fillRect(0, 0, ancho, alto);
        for (let i = 0; i < gotas.length; i++) {
            const g = gotas[i];
            if (tic % g.ritmo) continue;
            const x = i * tamano;
            if (g.fila >= 0) {
                ctx.clearRect(x, g.fila * tamano, tamano, tamano);
                ctx.fillStyle = '#00c853';
                ctx.fillText(g.letra, x, g.fila * tamano);
            }
            g.fila++;
            g.letra = azar();
            if (g.fila >= 0) {
                ctx.fillStyle = '#c8ffdc';
                ctx.fillText(g.letra, x, g.fila * tamano);
            }
            if (g.fila * tamano > alto && Math.random() > 0.97) g.fila = -((Math.random() * 15) | 0);
        }
    }

    function bucle(t) {
        if (t - ultimo > 45) {
            ultimo = t;
            dibujar();
        }
        requestAnimationFrame(bucle);
    }

    inicializar();
    window.addEventListener('resize', inicializar);
    if (!quieto) requestAnimationFrame(bucle);
}
