(function () {
    function $(id) { return document.getElementById(id); }

    var nombresModulo = {
        genesis: 'Génesis',
        babel: 'Babel',
        querubin: 'Querubín',
        parabola: 'Parábola',
        lazaro: 'Lázaro',
        ezequiel: 'Ezequiel',
        purgatorio: 'Purgatorio',
        lucifer: 'Lucifer',
        apocalipsis: 'Apocalipsis',
    };

    function nombreModulo(clave) {
        return nombresModulo[clave] || (clave.charAt(0).toUpperCase() + clave.slice(1));
    }

    function apodoDeRuta() {
        var partes = location.pathname.split('/').filter(Boolean);
        var i = partes.indexOf('u');
        var bruto = i >= 0 && partes[i + 1] ? partes[i + 1] : partes[partes.length - 1];
        try { return decodeURIComponent(bruto || ''); } catch (e) { return bruto || ''; }
    }

    function fecha(iso) {
        var d = new Date(iso);
        if (isNaN(d)) return '';
        return d.toLocaleDateString('es', { year: 'numeric', month: 'long' });
    }

    function fechaCorta(iso) {
        var d = new Date(iso);
        if (isNaN(d)) return '';
        return d.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function pintarAvatar(p) {
        var avatar = $('pf-avatar');
        if (p.avatar) {
            var img = document.createElement('img');
            img.alt = '';
            img.src = p.avatar;
            avatar.appendChild(img);
        } else {
            avatar.textContent = (p.nombre || p.apodo || '?').trim().charAt(0).toUpperCase();
        }
    }

    function pintarEtiquetas(p) {
        if (!p.etiquetas || !p.etiquetas.length) return;
        var cont = $('pf-etiquetas');
        p.etiquetas.forEach(function (et) {
            var li = document.createElement('li');
            li.textContent = et;
            cont.appendChild(li);
        });
        cont.hidden = false;
    }

    function pintarEnlaces(p) {
        if (!p.enlaces || !p.enlaces.length) return;
        var cont = $('pf-enlaces');
        p.enlaces.forEach(function (url) {
            if (!/^https:\/\//i.test(url)) return;
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer nofollow';
            a.textContent = url.replace(/^https:\/\//i, '').replace(/\/$/, '');
            li.appendChild(a);
            cont.appendChild(li);
        });
        if (cont.children.length) cont.hidden = false;
    }

    function pintarProgreso(p) {
        if (!p.progreso) return;
        var claves = Object.keys(p.progreso);
        if (!claves.length) return;
        var lista = $('pf-progreso');
        claves.forEach(function (clave) {
            var dato = p.progreso[clave] || {};
            var resueltos = dato.resueltos || 0;
            var total = dato.total || 0;
            var li = document.createElement('li');

            var nombre = document.createElement('span');
            nombre.className = 'pf-mod-nombre';
            nombre.textContent = nombreModulo(clave);

            var cifra = document.createElement('span');
            cifra.className = 'pf-mod-cifra';
            cifra.textContent = resueltos + '/' + total;

            var barra = document.createElement('span');
            barra.className = 'pf-barra';
            barra.setAttribute('role', 'progressbar');
            barra.setAttribute('aria-label', nombreModulo(clave));
            barra.setAttribute('aria-valuemin', '0');
            barra.setAttribute('aria-valuemax', String(total));
            barra.setAttribute('aria-valuenow', String(resueltos));
            var relleno = document.createElement('span');
            relleno.style.width = (total ? resueltos / total * 100 : 0) + '%';
            barra.appendChild(relleno);

            if (total && resueltos >= total) li.className = 'pf-mod-completo';
            li.appendChild(nombre);
            li.appendChild(cifra);
            li.appendChild(barra);
            lista.appendChild(li);
        });
        $('pf-seccion-progreso').hidden = false;
    }

    function pintarActividad(p) {
        if (!p.actividad || !p.actividad.length) return;
        var lista = $('pf-actividad');
        p.actividad.forEach(function (ev) {
            var li = document.createElement('li');
            var reto = document.createElement('span');
            reto.className = 'pf-act-reto';
            reto.textContent = nombreModulo(ev.modulo) + ' · nivel ' + ev.nivel;
            li.appendChild(reto);
            var cuando = fechaCorta(ev.fecha);
            if (cuando) {
                var f = document.createElement('span');
                f.className = 'pf-act-fecha';
                f.textContent = cuando;
                li.appendChild(f);
            }
            lista.appendChild(li);
        });
        $('pf-seccion-actividad').hidden = false;
    }

    function pintar(p) {
        document.title = (p.nombre || '@' + p.apodo) + ' | BypassLabs';
        pintarAvatar(p);
        $('pf-nombre').textContent = p.nombre || ('@' + p.apodo);
        $('pf-apodo').textContent = '@' + p.apodo;
        if (p.admin) $('pf-admin').hidden = false;

        var desde = fecha(p.miembro_desde);
        if (desde) $('pf-desde').textContent = 'Miembro desde ' + desde;

        if (p.propio) $('pf-propio').hidden = false;

        if (p.descripcion && p.descripcion.trim()) {
            $('pf-descripcion').textContent = p.descripcion.trim();
            $('pf-descripcion').hidden = false;
        }

        pintarEtiquetas(p);
        pintarEnlaces(p);

        $('pf-rango').textContent = p.rango || '—';
        $('pf-porcentaje').textContent = (p.porcentaje != null ? Math.round(p.porcentaje) : 0) + '%';
        $('pf-resueltos').textContent = (p.resueltos || 0) + '/' + (p.total || 0);
        $('pf-modulos').textContent = (p.modulos_completados || 0) + '/' + (p.total_modulos || 0);
        if (p.posicion) {
            $('pf-posicion').textContent = '#' + p.posicion;
            $('pf-posicion-item').hidden = false;
            $('pf-posicion-item').querySelector('.pf-cifra-etiqueta').textContent = 'de ' + p.jugadores + ' jugadores';
        }

        pintarProgreso(p);
        pintarActividad(p);

        $('pf-carga').hidden = true;
        $('pf-panel').hidden = false;
    }

    function noDisponible() {
        $('pf-carga').hidden = true;
        $('pf-error').hidden = false;
    }

    var apodo = apodoDeRuta();
    if (!apodo || apodo === 'perfil') {
        noDisponible();
        return;
    }

    fetch('/api/perfiles/' + encodeURIComponent(apodo), { credentials: 'same-origin' })
        .then(function (r) {
            if (!r.ok) throw new Error();
            return r.json();
        })
        .then(pintar)
        .catch(noDisponible);
})();
