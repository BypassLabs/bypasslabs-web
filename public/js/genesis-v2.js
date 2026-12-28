(function () {
    const MARCA = 'bypasslabs_genesis_v2';
    const NIVEL = [0, 1, 2, 2, 2, 3, 3, 3, 3, 3, 6, 7, 7, 9, 10, 11, 11, 12, 12, 13, 13, 13, 13, 14, 14, 14, 17, 18, 18, 18, 19, 19];
    const LLAVES = {"0": 0, "1": 1, "2": 4, "5": 9, "6": 10, "8": 12, "9": 13, "10": 14, "11": 16, "12": 18, "13": 22, "16": 25, "17": 26, "18": 29};

    function convertir(desbloqueado) {
        const n = Math.max(0, Math.min(NIVEL.length - 1, Number(desbloqueado) || 0));
        return NIVEL[n];
    }

    window.bypasslabsGenesisV2 = convertir;

    try {
        if (localStorage.getItem(MARCA)) return;
        const viejo = parseInt(localStorage.getItem('bypasslabs_genesis_unlocked') || '0', 10) || 0;
        const antes = {};
        for (let i = 0; i <= 30; i++) {
            const v = localStorage.getItem('bypasslabs_key_' + i);
            if (v !== null) antes[i] = v;
            localStorage.removeItem('bypasslabs_key_' + i);
            localStorage.removeItem('bypasslabs_genesis_leccion_' + i);
            localStorage.removeItem('bypasslabs_genesis_sinpistas_' + i);
        }
        const nuevo = convertir(viejo);
        Object.entries(LLAVES).forEach(function ([nueva, vieja]) {
            if (Number(nueva) < nuevo && antes[vieja] !== undefined) {
                localStorage.setItem('bypasslabs_key_' + nueva, antes[vieja]);
            }
        });
        if (viejo > 0) localStorage.setItem('bypasslabs_genesis_unlocked', String(nuevo));
        if (Number(localStorage.getItem('bypasslabs_ultimo_modulo_nivel')) > 21) localStorage.removeItem('bypasslabs_ultimo_modulo_nivel');
        localStorage.setItem(MARCA, '1');
    } catch (e) {}
})();
