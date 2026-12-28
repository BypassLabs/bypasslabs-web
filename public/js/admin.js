(() => {
    const MODULOS = [
        ['genesis', 'Génesis', 22], ['babel', 'Babel', 10], ['querubin', 'Querubín', 10],
        ['parabola', 'Parábola', 6], ['lazaro', 'Lázaro', 6], ['ezequiel', 'Ezequiel', 5],
        ['purgatorio', 'Purgatorio', 4], ['lucifer', 'Lucifer', 5], ['apocalipsis', 'Apocalipsis', 4],
    ];
    const NOMBRE_MODULO = Object.fromEntries(MODULOS.map(([id, n]) => [id, n]));
    const ACCIONES = {
        suspender: 'Suspensión', reactivar: 'Reactivación', ocultar: 'Perfil oculto', mostrar: 'Perfil visible',
        quitar_avatar: 'Foto quitada', quitar_descripcion: 'Descripción quitada', quitar_enlaces: 'Enlaces quitados',
        forzar_apodo: 'Cambio de apodo forzado', cerrar_sesiones: 'Sesiones cerradas', invalidar_progreso: 'Progreso invalidado',
        hacer_admin: 'Ahora es admin', quitar_admin: 'Admin retirado', borrar: 'Cuenta borrada',
        cerrar_denuncia: 'Denuncia descartada', descartar_denuncia: 'Denuncia descartada',
    };

    const $ = (id) => document.getElementById(id);
    const fmtFecha = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });
    const fmtDia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' });
    const fmtRel = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
    const fmtNum = new Intl.NumberFormat('es');

    function el(tag, props, ...hijos) {
        const n = document.createElement(tag);
        if (props) for (const [k, v] of Object.entries(props)) {
            if (v == null || v === false) continue;
            if (k === 'class') n.className = v;
            else if (k === 'text') n.textContent = v;
            else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
            else n.setAttribute(k, v === true ? '' : v);
        }
        for (const h of hijos.flat()) if (h != null && h !== false) n.append(h instanceof Node ? h : String(h));
        return n;
    }

    function fecha(v) {
        if (v == null || v === '') return null;
        if (typeof v === 'number') return new Date(v < 1e12 ? v * 1000 : v);
        let s = String(v);
        if (/^\d{4}-\d{2}-\d{2} \d/.test(s)) s = s.replace(' ', 'T');
        if (/T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) s += 'Z';
        const d = new Date(s);
        return isNaN(d) ? null : d;
    }
    const fechaTexto = (v) => { const d = fecha(v); return d ? fmtFecha.format(d) : '—'; };
    function relativo(v) {
        const d = fecha(v);
        if (!d) return 'nunca';
        const s = (d.getTime() - Date.now()) / 1000;
        const a = Math.abs(s);
        if (a < 60) return 'ahora';
        if (a < 3600) return fmtRel.format(Math.round(s / 60), 'minute');
        if (a < 86400) return fmtRel.format(Math.round(s / 3600), 'hour');
        if (a < 86400 * 30) return fmtRel.format(Math.round(s / 86400), 'day');
        if (a < 86400 * 365) return fmtRel.format(Math.round(s / (86400 * 30)), 'month');
        return fmtRel.format(Math.round(s / (86400 * 365)), 'year');
    }

    async function api(url, metodo, cuerpo) {
        const opts = { method: metodo || 'GET', credentials: 'same-origin', headers: {} };
        if (cuerpo !== undefined) {
            opts.headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(cuerpo);
        }
        let r;
        try { r = await fetch(url, opts); } catch { return { ok: false, status: 0, json: { error: 'No se pudo conectar con el servidor.' } }; }
        let json = {};
        try { json = await r.json(); } catch { json = {}; }
        if (r.status === 401) { location.href = '/entrar'; }
        return { ok: r.ok, status: r.status, json };
    }
    const mensajeError = (res) => (res.json && res.json.error) || (res.status === 429 ? 'Demasiadas peticiones. Espera un momento.' : 'Error del servidor (' + res.status + ').');
    function mostrarError(nodo, texto) { nodo.textContent = texto || ''; nodo.hidden = !texto; }

    function filaBarra(etiqueta, valor, max) {
        const pct = max > 0 ? (valor / max) * 100 : 0;
        return el('div', { class: 'fila-barra' },
            el('span', { class: 'etq', text: etiqueta }),
            el('span', { class: 'pista', 'aria-hidden': 'true' }, el('span', { class: 'relleno', style: 'width:' + pct.toFixed(1) + '%' })),
            el('span', { class: 'num', text: fmtNum.format(valor) }));
    }

    function pintarResumen(d) {
        const c = d.cifras || {};
        const cifras = [
            ['Usuarios', c.usuarios], ['Nuevos 7 días', c.nuevos_7], ['Nuevos 30 días', c.nuevos_30],
            ['Activos ahora (15 min)', c.activos_ahora], ['Activos 7 días', c.activos_7], ['Con sesión abierta', c.con_sesion],
            ['Suspendidos', c.suspendidos], ['Resoluciones', c.resoluciones], ['Denuncias abiertas', c.denuncias_abiertas],
        ];
        $('cifras').replaceChildren(...cifras.map(([k, v]) => el('div', null, el('dt', { text: k }), el('dd', { text: fmtNum.format(v || 0) }))));
        $('cuenta-denuncias').textContent = c.denuncias_abiertas ? '(' + c.denuncias_abiertas + ')' : '';

        const diario = d.diario || [];
        const maxD = Math.max(1, ...diario.map((x) => x.resoluciones || 0));
        const cols = diario.map((x) => {
            const f = fecha(x.dia + (String(x.dia).length === 10 ? 'T12:00:00' : ''));
            const etq = f ? fmtDia.format(f) : String(x.dia);
            const v = x.resoluciones || 0;
            return el('div', { class: 'col', role: 'img', 'aria-label': etq + ': ' + v + ' resoluciones', title: etq + ': ' + v },
                el('span', { class: 'valor', text: v }),
                el('span', { class: 'bar', style: 'height:' + ((v / maxD) * 100).toFixed(1) + '%' }));
        });
        const etqs = el('div', { class: 'diario-etiquetas', 'aria-hidden': 'true' }, diario.map((x) => {
            const f = fecha(x.dia + (String(x.dia).length === 10 ? 'T12:00:00' : ''));
            return el('span', { text: f ? String(f.getUTCDate()) : '' });
        }));
        $('diario').replaceChildren(...(cols.length ? cols : [el('p', { class: 'vacio', text: 'Sin datos.' })]));
        $('diario').after(etqs);

        const rangos = d.rangos || [];
        const maxR = Math.max(1, ...rangos.map((x) => x.usuarios || 0));
        $('rangos').replaceChildren(...rangos.map((x) => filaBarra(x.rango, x.usuarios || 0, maxR)));
        const prov = d.proveedores || [];
        const maxP = Math.max(1, ...prov.map((x) => x.usuarios || 0));
        $('proveedores').replaceChildren(...prov.map((x) => filaBarra(x.proveedor === 'github' ? 'GitHub' : x.proveedor === 'google' ? 'Google' : x.proveedor, x.usuarios || 0, maxP)));

        const porModulo = {};
        for (const x of d.embudo || []) (porModulo[x.modulo] ||= {})[x.nivel] = x.jugadores || 0;
        const ids = MODULOS.map((m) => m[0]).concat(Object.keys(porModulo).filter((m) => !NOMBRE_MODULO[m]));
        $('embudo').replaceChildren(...ids.map((id) => {
            const datos = porModulo[id] || {};
            const def = MODULOS.find((m) => m[0] === id);
            const total = Math.max(def ? def[2] : 0, ...Object.keys(datos).map((n) => Number(n) + 1));
            const valores = Array.from({ length: total }, (_, n) => datos[n] || 0);
            const max = Math.max(1, ...valores);
            return el('div', { class: 'embudo-modulo' },
                el('h3', { text: NOMBRE_MODULO[id] || id }),
                valores.map((v, n) => filaBarra('N' + n, v, max)));
        }));
    }

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const cargadas = new Set(['resumen']);
    function activar(tab, foco) {
        for (const t of tabs) {
            const sel = t === tab;
            t.setAttribute('aria-selected', String(sel));
            t.tabIndex = sel ? 0 : -1;
            $(t.getAttribute('aria-controls')).hidden = !sel;
        }
        if (foco) tab.focus();
        const nombre = tab.id.slice(4);
        history.replaceState(null, '', '#' + nombre);
        if (!cargadas.has(nombre)) {
            cargadas.add(nombre);
            if (nombre === 'usuarios') cargarUsuarios();
            if (nombre === 'denuncias') cargarDenuncias();
            if (nombre === 'auditoria') cargarAuditoria();
        }
    }
    tabs.forEach((t, i) => {
        t.addEventListener('click', () => activar(t));
        t.addEventListener('keydown', (e) => {
            let j = null;
            if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
            else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
            else if (e.key === 'Home') j = 0;
            else if (e.key === 'End') j = tabs.length - 1;
            if (j != null) { e.preventDefault(); activar(tabs[j], true); }
        });
    });

    let pagina = 0;
    let temporizador = null;
    let consulta = 0;
    function avatar(u) {
        if (u.avatar) return el('img', { class: 'avatar', src: u.avatar, alt: '', loading: 'lazy', width: '28', height: '28' });
        const base = u.apodo || u.nombre || '?';
        return el('span', { class: 'avatar', 'aria-hidden': 'true', text: base.charAt(0).toUpperCase() });
    }
    function marcas(u) {
        const m = [];
        if (u.suspendido_en) m.push(el('span', { class: 'marca mala', text: 'suspendido' }));
        if (u.oculto) m.push(el('span', { class: 'marca mala', text: 'oculto' }));
        if (!u.publico) m.push(el('span', { class: 'marca', text: 'privado' }));
        if (u.rol === 'admin') m.push(el('span', { class: 'marca admin-m', text: 'admin' }));
        if (!u.apodo) m.push(el('span', { class: 'marca', text: 'sin apodo' }));
        return m;
    }
    function enlaceApodo(apodo) {
        if (!apodo) return el('span', { class: 'vacio', text: 'sin apodo' });
        return el('a', { class: 'apodo', href: '/u/' + encodeURIComponent(apodo), onclick: (e) => e.stopPropagation() }, '@' + apodo);
    }
    async function cargarUsuarios() {
        const n = ++consulta;
        const params = new URLSearchParams({ q: $('buscar').value.trim(), pagina: String(pagina) });
        const f = $('filtro').value;
        if (f) params.set('filtro', f);
        const res = await api('/api/admin/usuarios?' + params);
        if (n !== consulta) return;
        if (!res.ok) { mostrarError($('usuarios-error'), mensajeError(res)); return; }
        mostrarError($('usuarios-error'), '');
        const lista = res.json.usuarios || [];
        $('usuarios').replaceChildren(...(lista.length ? lista.map((u) => {
            const tr = el('tr', {
                tabindex: '0',
                'aria-label': 'Ver detalle de ' + (u.apodo ? '@' + u.apodo : u.nombre || 'usuario'),
                onclick: () => abrirDetalle(u.id),
                onkeydown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === tr) { e.preventDefault(); abrirDetalle(u.id); } },
            },
                el('td', null, avatar(u)),
                el('td', { 'data-etiqueta': 'Apodo' }, enlaceApodo(u.apodo)),
                el('td', { 'data-etiqueta': 'Nombre', text: u.nombre || '—' }),
                el('td', { class: 'num', 'data-etiqueta': 'Resueltos', text: u.resueltos || 0 }),
                el('td', { 'data-etiqueta': 'Último acceso', title: fechaTexto(u.ultimo_acceso), text: relativo(u.ultimo_acceso) }),
                el('td', { 'data-etiqueta': 'Estado' }, marcas(u)),
                el('td', { class: 'num', 'data-etiqueta': 'Denuncias', text: u.denuncias || 0 }),
                el('td', { class: 'num', 'data-etiqueta': 'Sesiones', text: u.sesiones || 0 }));
            return tr;
        }) : [el('tr', null, el('td', { colspan: '8', class: 'vacio', text: 'Sin resultados.' }))]));
        $('pag-actual').textContent = 'Página ' + (pagina + 1);
        $('pag-anterior').disabled = pagina === 0;
        $('pag-siguiente').disabled = lista.length < 50;
    }
    $('buscar').addEventListener('input', () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => { pagina = 0; cargarUsuarios(); }, 300);
    });
    $('filtro').addEventListener('change', () => { pagina = 0; cargarUsuarios(); });
    $('pag-anterior').addEventListener('click', () => { if (pagina > 0) { pagina--; cargarUsuarios(); } });
    $('pag-siguiente').addEventListener('click', () => { pagina++; cargarUsuarios(); });

    const dlgC = $('confirmar');
    let resolverC = null;
    function confirmar({ titulo, texto, motivo, escribir, boton, peligro = true }) {
        $('confirmar-titulo').textContent = titulo;
        $('confirmar-texto').textContent = texto || '';
        $('confirmar-motivo').value = '';
        $('confirmar-motivo-campo').hidden = !motivo;
        $('confirmar-escribir').value = '';
        $('confirmar-escribir-campo').hidden = !escribir;
        $('confirmar-escribir-etiqueta').textContent = escribir ? 'Escribe ' + escribir + ' para confirmar' : '';
        $('confirmar-aceptar').textContent = boton || 'Confirmar';
        $('confirmar-aceptar').className = 'btn ' + (peligro ? 'btn-peligro' : 'btn-primario');
        mostrarError($('confirmar-error'), '');
        dlgC.dataset.motivo = motivo ? '1' : '';
        dlgC.dataset.escribir = escribir || '';
        dlgC.showModal();
        (motivo ? $('confirmar-motivo') : escribir ? $('confirmar-escribir') : $('confirmar-cancelar')).focus();
        return new Promise((r) => { resolverC = r; });
    }
    function cerrarC(valor) {
        if (dlgC.open) dlgC.close();
        if (resolverC) { const r = resolverC; resolverC = null; r(valor); }
    }
    $('confirmar-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const motivo = $('confirmar-motivo').value.trim();
        if (dlgC.dataset.motivo && !motivo) { mostrarError($('confirmar-error'), 'El motivo es obligatorio.'); $('confirmar-motivo').focus(); return; }
        if (dlgC.dataset.escribir && $('confirmar-escribir').value.trim() !== dlgC.dataset.escribir) {
            mostrarError($('confirmar-error'), 'El texto no coincide.'); $('confirmar-escribir').focus(); return;
        }
        cerrarC({ motivo });
    });
    $('confirmar-cancelar').addEventListener('click', () => cerrarC(null));
    dlgC.addEventListener('close', () => cerrarC(null));

    const dlgD = $('detalle');
    let detalleId = null;
    $('detalle-cerrar').addEventListener('click', () => dlgD.close());

    async function abrirDetalle(id) {
        detalleId = id;
        $('detalle-titulo').textContent = 'Usuario';
        $('detalle-cuerpo').replaceChildren(el('p', { class: 'vacio', text: 'Cargando…' }));
        if (!dlgD.open) dlgD.showModal();
        await cargarDetalle();
    }

    async function cargarDetalle() {
        const id = detalleId;
        const res = await api('/api/admin/usuarios/' + encodeURIComponent(id));
        if (id !== detalleId) return;
        if (!res.ok) { $('detalle-cuerpo').replaceChildren(el('p', { class: 'error', role: 'alert', text: mensajeError(res) })); return; }
        pintarDetalle(res.json);
    }

    function seccion(titulo, items, vacio) {
        return [el('h3', { text: titulo }), items.length ? el('ul', { class: 'lista-simple' }, items) : el('p', { class: 'vacio', text: vacio })];
    }

    function pintarDetalle(d) {
        const u = d.usuario || {};
        const nombreVisible = u.apodo ? '@' + u.apodo : (u.nombre || 'Usuario #' + u.id);
        $('detalle-titulo').textContent = nombreVisible;
        const esAdmin = u.rol === 'admin';

        const datos = [
            ['ID', String(u.id)], ['Nombre', u.nombre || '—'], ['Rol', u.rol || 'usuario'],
            ['Estado', null], ['Creado', fechaTexto(u.creado_en)],
            ['Último acceso', u.ultimo_acceso ? fechaTexto(u.ultimo_acceso) + ' (' + relativo(u.ultimo_acceso) + ')' : 'nunca'],
        ];
        if (u.suspendido_en) datos.push(['Suspendido', fechaTexto(u.suspendido_en)], ['Motivo', u.motivo_suspension || '—']);
        datos.push(['Descripción', u.descripcion || '—']);
        const dl = el('dl', { class: 'datos' });
        for (const [k, v] of datos) {
            dl.append(el('dt', { text: k }));
            if (k === 'Estado') {
                const m = marcas(u);
                dl.append(el('dd', null, m.length ? m : 'normal'));
            } else dl.append(el('dd', { text: v }));
        }
        dl.append(el('dt', { text: 'Perfil' }), el('dd', null, enlaceApodo(u.apodo)));
        const enlaces = Array.isArray(u.enlaces) ? u.enlaces : [];
        dl.append(el('dt', { text: 'Enlaces' }), el('dd', null, enlaces.length ? enlaces.map((url) =>
            el('div', null, el('a', { href: url, rel: 'nofollow ugc noopener noreferrer', target: '_blank', text: url }))) : '—'));
        const etiquetas = Array.isArray(u.etiquetas) ? u.etiquetas : [];
        dl.append(el('dt', { text: 'Etiquetas' }), el('dd', { text: etiquetas.length ? etiquetas.join(', ') : '—' }));

        const sesiones = (d.sesiones || []).map((s) => el('li', null,
            el('span', { class: 'mono', text: s.ref }), ' · ', fechaTexto(s.creada_en),
            el('span', { class: 'sub', text: (s.agente || 'Agente desconocido') + (s.expira_en ? ' · expira ' + fechaTexto(s.expira_en) : '') })));
        const denuncias = (d.denuncias || []).map((x) => el('li', null,
            el('span', { text: x.motivo }),
            el('span', { class: 'sub', text: (x.abierta ? 'Abierta' : 'Cerrada') + ' · ' + fechaTexto(x.creada_en) + ' · por ' + (x.denunciante ? '@' + x.denunciante : 'desconocido') })));
        const progreso = (d.progreso || []).slice(0, 30).map((p) => el('li', null,
            (NOMBRE_MODULO[p.modulo] || p.modulo) + ' nivel ' + p.nivel,
            el('span', { class: 'sub', text: fechaTexto(p.resuelto_en) })));

        const errorNodo = el('p', { class: 'error', role: 'alert', hidden: true });
        const casilla = el('input', { type: 'checkbox', id: 'cerrar-denuncias' });
        const etiquetaU = u.apodo || String(u.id);

        const ejecutar = async (accion, extra, boton) => {
            const cuerpo = Object.assign({ accion }, extra || {});
            if (casilla.checked) cuerpo.denuncias = true;
            mostrarError(errorNodo, '');
            if (boton) boton.disabled = true;
            const res = await api('/api/admin/usuarios/' + encodeURIComponent(u.id) + '/accion', 'POST', cuerpo);
            if (boton) boton.disabled = false;
            if (res.status === 401) return;
            if (!res.ok) { mostrarError(errorNodo, mensajeError(res)); return; }
            refrescarTrasAccion();
            if (accion === 'borrar') { dlgD.close(); return; }
            await cargarDetalle();
        };
        const boton = (texto, accion, opciones = {}) => {
            const b = el('button', { type: 'button', class: 'btn' + (opciones.peligro ? ' btn-peligro' : ''), text: texto });
            b.addEventListener('click', async () => {
                let extra = opciones.extra ? opciones.extra() : {};
                if (opciones.confirmar) {
                    const conf = typeof opciones.confirmar === 'function' ? opciones.confirmar() : opciones.confirmar;
                    const r = await confirmar(Object.assign({ boton: texto }, conf));
                    if (!r) return;
                    if (conf.motivo) extra.motivo = r.motivo;
                }
                ejecutar(accion, extra, b);
            });
            return b;
        };

        const selModulo = el('select', { 'aria-label': 'Módulo a invalidar' },
            el('option', { value: '', text: 'Todos los módulos' }),
            MODULOS.map(([id, n]) => el('option', { value: id, text: n })));

        const grupos = [
            ['Cuenta', [
                u.suspendido_en
                    ? boton('Reactivar', 'reactivar')
                    : boton('Suspender', 'suspender', { peligro: true, confirmar: { titulo: 'Suspender a ' + nombreVisible, texto: 'No podrá entrar ni se mostrará su perfil.', motivo: true } }),
                boton('Cerrar sesiones', 'cerrar_sesiones', { confirmar: { titulo: 'Cerrar sesiones', texto: 'Se cerrarán todas las sesiones abiertas de ' + nombreVisible + '.' } }),
                esAdmin
                    ? boton('Quitar admin', 'quitar_admin', { peligro: true, confirmar: { titulo: 'Quitar admin', texto: nombreVisible + ' dejará de tener acceso al panel.' } })
                    : boton('Hacer admin', 'hacer_admin', { confirmar: { titulo: 'Hacer admin', texto: nombreVisible + ' tendrá acceso completo a este panel.' } }),
            ]],
            ['Perfil', [
                u.oculto ? boton('Mostrar perfil', 'mostrar') : boton('Ocultar perfil', 'ocultar'),
                boton('Quitar foto', 'quitar_avatar', { confirmar: { titulo: 'Quitar foto', texto: 'Se borrará la foto de perfil.' } }),
                boton('Quitar descripción', 'quitar_descripcion', { confirmar: { titulo: 'Quitar descripción', texto: 'Se borrará la descripción del perfil.' } }),
                boton('Quitar enlaces', 'quitar_enlaces', { confirmar: { titulo: 'Quitar enlaces', texto: 'Se borrarán los enlaces del perfil.' } }),
                boton('Forzar cambio de apodo', 'forzar_apodo', { confirmar: { titulo: 'Forzar cambio de apodo', texto: 'Deberá elegir un apodo nuevo al volver a entrar.' } }),
            ]],
            ['Progreso', [
                selModulo,
                boton('Invalidar progreso', 'invalidar_progreso', {
                    peligro: true,
                    extra: () => (selModulo.value ? { modulo: selModulo.value } : {}),
                    confirmar: () => ({
                        titulo: 'Invalidar progreso',
                        texto: (selModulo.value ? 'Se borrarán las resoluciones de ' + NOMBRE_MODULO[selModulo.value] : 'Se borrarán todas las resoluciones') + '. No se puede deshacer.',
                    }),
                }),
            ]],
            ['Zona de peligro', [
                boton('Borrar cuenta', 'borrar', { peligro: true, confirmar: { titulo: 'Borrar cuenta', texto: 'Se borrarán la cuenta y todos sus datos. No se puede deshacer.', motivo: true, escribir: etiquetaU } }),
            ]],
        ];

        $('detalle-cuerpo').replaceChildren(
            dl,
            ...seccion('Sesiones abiertas', sesiones, 'Sin sesiones abiertas.'),
            ...seccion('Denuncias', denuncias, 'Sin denuncias.'),
            ...seccion('Últimas resoluciones', progreso, 'Sin resoluciones.'),
            el('h3', { text: 'Moderación' }),
            errorNodo,
            el('label', { class: 'casilla' }, casilla, 'Cerrar también sus denuncias'),
            ...grupos.map(([t, items]) => el('div', { class: 'grupo-acciones', role: 'group', 'aria-label': t },
                el('h3', { text: t }), el('div', { class: 'botones' }, items))),
        );
    }

    function refrescarTrasAccion() {
        if (cargadas.has('usuarios')) cargarUsuarios();
        if (cargadas.has('denuncias')) cargarDenuncias();
        if (cargadas.has('auditoria')) cargarAuditoria();
        cargarResumen();
    }

    async function cargarDenuncias() {
        const res = await api('/api/admin/denuncias');
        if (!res.ok) { mostrarError($('denuncias-error'), mensajeError(res)); return; }
        mostrarError($('denuncias-error'), '');
        const lista = res.json.denuncias || [];
        $('cuenta-denuncias').textContent = lista.length ? '(' + lista.length + ')' : '';
        $('denuncias').replaceChildren(...(lista.length ? lista.map((x) => {
            const descartar = el('button', { type: 'button', class: 'btn', text: 'Descartar' });
            descartar.addEventListener('click', async () => {
                descartar.disabled = true;
                const r = await api('/api/admin/denuncias/' + encodeURIComponent(x.id) + '/cerrar', 'POST', {});
                if (!r.ok) { descartar.disabled = false; mostrarError($('denuncias-error'), mensajeError(r)); return; }
                cargarDenuncias();
                if (cargadas.has('auditoria')) cargarAuditoria();
            });
            return el('li', null,
                el('p', { class: 'motivo', text: x.motivo }),
                el('span', { class: 'meta' },
                    'Denunciado: ',
                    el('button', { type: 'button', class: 'enlace-btn', onclick: () => abrirDetalle(x.usuario_id) }, x.apodo ? '@' + x.apodo : 'usuario #' + x.usuario_id),
                    ' · por ', x.denunciante ? '@' + x.denunciante : 'desconocido',
                    ' · ', fechaTexto(x.creada_en)),
                descartar);
        }) : [el('li', { class: 'vacio', text: 'No hay denuncias abiertas.' })]));
    }

    async function cargarAuditoria() {
        const res = await api('/api/admin/auditoria');
        if (!res.ok) { mostrarError($('auditoria-error'), mensajeError(res)); return; }
        mostrarError($('auditoria-error'), '');
        const lista = (res.json.registros || []).slice(0, 200);
        $('auditoria').replaceChildren(...(lista.length ? lista.map((r) => {
            let det = r.detalle;
            if (det != null && typeof det === 'object') det = JSON.stringify(det);
            return el('tr', null,
                el('td', { 'data-etiqueta': 'Fecha', text: fechaTexto(r.creada_en) }),
                el('td', { class: 'apodo', 'data-etiqueta': 'Admin', text: r.admin_apodo ? '@' + r.admin_apodo : '—' }),
                el('td', { 'data-etiqueta': 'Acción', text: ACCIONES[r.accion] || String(r.accion || '').replace(/_/g, ' ') }),
                el('td', { class: 'apodo', 'data-etiqueta': 'Objetivo', text: r.objetivo_apodo ? '@' + r.objetivo_apodo : '—' }),
                el('td', { 'data-etiqueta': 'Detalle', text: det || '—' }));
        }) : [el('tr', null, el('td', { colspan: '5', class: 'vacio', text: 'Sin registros.' }))]));
    }

    async function cargarResumen() {
        const res = await api('/api/admin/resumen');
        if (res.ok) {
            document.querySelectorAll('.diario-etiquetas').forEach((n) => n.remove());
            pintarResumen(res.json);
        }
        return res;
    }

    (async () => {
        const res = await cargarResumen();
        const estado = $('admin-estado');
        if (res.status === 401) return;
        if (res.status === 403 && res.json.registro) { location.href = '/bienvenida'; return; }
        if (res.status === 404 || res.status === 403) { estado.textContent = 'No tienes acceso a esta página'; return; }
        if (!res.ok) { estado.textContent = mensajeError(res); estado.classList.add('error'); return; }
        estado.hidden = true;
        $('admin-panel').hidden = false;
        const inicial = tabs.find((t) => t.id === 'tab-' + location.hash.slice(1));
        if (inicial) activar(inicial);
    })();
})();
