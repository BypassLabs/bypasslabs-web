export const lecciones = {
    genesis: {
        0: {
            saber: [
                'Cuando entras por SSH, estás dentro de otra computadora: lo que escribes se ejecuta allá, no en la tuya.',
                'Para empezar necesitas dos comandos. <code>ls</code> muestra lo que hay en la carpeta donde estás y <code>cat</code> muestra lo que tiene un archivo.',
                'Por ejemplo, si <code>ls</code> te muestra <code>recetas.txt</code>, con <code>cat recetas.txt</code> lees lo que tiene adentro.',
            ],
            pistas: [
                'Primero mira qué hay en la carpeta donde apareciste al entrar.',
                'Uno de los comandos de arriba lista los archivos y el otro muestra su contenido.',
                'Lista los archivos y luego usa el comando que lee, seguido del nombre exacto del archivo que viste.',
            ],
            aprendiste: [
                '<code>ls</code> lista y <code>cat</code> lee. Son los comandos que más vas a usar en todo BypassLabs.',
                'Para salir del servidor escribe <code>exit</code>. Luego conéctate con el usuario del siguiente nivel y usa esta flag como contraseña.',
            ],
        },
        1: {
            saber: [
                'Las carpetas están unas dentro de otras, como cajas. <code>pwd</code> te dice en qué carpeta estás, <code>cd nombre</code> entra a una carpeta y <code>cd ..</code> sube una.',
                'Por ejemplo, si estás en <code>/home/ana</code> y escribes <code>cd fotos</code>, pasas a <code>/home/ana/fotos</code>. Con <code>cd ..</code> vuelves atrás.',
                'Después de cada <code>cd</code>, usa <code>ls</code> para ver a dónde puedes entrar.',
            ],
            pistas: [
                'La misión habla de respaldos, de producción y de un año. Busca carpetas con esos nombres.',
                'No adivines la ruta: entra de a una carpeta y usa ls en cada paso.',
                'Hay más de un token. Lee bien lo que dice cada uno antes de copiarlo: solo uno no está vencido ni es de pruebas.',
            ],
            aprendiste: [
                '<code>cd</code> entra, <code>cd ..</code> sube y <code>pwd</code> te ubica. La tecla <kbd>Tab</kbd> completa los nombres por ti, y <code>ls -R</code> muestra todo el árbol de una vez.',
                'En la vida real, los respaldos olvidados en carpetas profundas son de lo primero que revisa un auditor.',
            ],
        },
        2: {
            saber: [
                'En Linux, un archivo cuyo nombre empieza con un punto, como <code>.config</code>, no aparece con un <code>ls</code> normal. No está protegido: solo está oculto a la vista.',
                '<code>ls</code> tiene opciones que cambian lo que muestra. Se escriben con un guion, como <code>ls -l</code>, que muestra más detalles.',
                'Para ver todas las opciones de un comando, escribe <code>ls --help</code>. Saber leer la ayuda es más útil que memorizar.',
            ],
            pistas: [
                'La carpeta tiene más de lo que muestra un ls normal.',
                'Busca en la ayuda de ls la opción que muestra todos los archivos, también los que empiezan con punto.',
                'Es una sola letra después del guion. En inglés, "todos" se dice "all". Luego lee el archivo que aparezca nuevo.',
            ],
            aprendiste: [
                '<code>ls -a</code> muestra todo, incluso lo oculto. <code>ls -la</code> además muestra permisos y dueño.',
                'Los archivos <code>.env</code> guardan contraseñas de bases de datos y servicios. Subirlos por error a un repositorio público es una de las filtraciones más comunes.',
            ],
        },
        3: {
            saber: [
                'La terminal separa las palabras por espacios. Si escribes <code>cat mis notas.txt</code>, intenta abrir dos archivos: <code>mis</code> y <code>notas.txt</code>. Para que lo tome como un solo nombre, lo encierras entre comillas.',
                'Algunos caracteres tienen un significado especial. Un guion solo, <code>-</code>, para muchos comandos significa "lee lo que escribo en el teclado". Y <code>$</code> le pide a la terminal que reemplace algo.',
                'Una ruta que empieza con <code>./</code> le dice a la terminal "este archivo, aquí". Las comillas simples <code>\'...\'</code> hacen que nada de adentro se reemplace.',
            ],
            pistas: [
                'Son tres archivos y cada uno se rompe por una razón distinta. Ve de a uno.',
                'Si un comando se queda esperando sin hacer nada, sal con Ctrl + C: está leyendo tu teclado, no el archivo.',
                'Espacios: comillas. Guion: escríbelo como una ruta de esta carpeta. Símbolos: comillas simples. La tecla Tab también te ayuda a completar los nombres.',
            ],
            aprendiste: [
                'Comillas dobles para espacios, <code>./-</code> o <code>--</code> para nombres con guion, y comillas simples para que <code>$</code> no se reemplace.',
                'Los atacantes usan nombres así para esconder archivos de quien no sabe leerlos. Ahora tú sí sabes.',
            ],
        },
        4: {
            saber: [
                'Casi todos los programas de Linux explican cómo se usan. Hay dos formas de preguntarles: la opción <code>--help</code> (o <code>-h</code>) y el manual, con <code>man</code>.',
                'Por ejemplo, <code>cp --help</code> muestra las opciones de copiar, y <code>man cp</code> abre su manual completo. En el manual bajas con las flechas y sales con <kbd>q</kbd>.',
            ],
            pistas: [
                'Ejecuta token y lee bien lo que te responde: el error ya te dice qué hacer.',
                'Prueba las dos formas de pedir ayuda que viste arriba.',
                'Si abriste el manual y no sabes salir, pulsa q.',
            ],
            aprendiste: [
                '<code>--help</code> para la ayuda rápida y <code>man</code> para el manual completo. Sirve con cualquier herramienta, incluso las que nunca viste.',
                'Un buen pentester no memoriza todo: lee la ayuda rápido. Es lo que vas a hacer en cada nivel de aquí en adelante.',
            ],
        },
        5: {
            saber: [
                '<code>find</code> busca por ti. Por ejemplo, <code>find . -name "*.jpg"</code> busca todas las fotos desde la carpeta actual, en todas sus subcarpetas.',
                'También busca por dueño o por grupo: <code>find / -user ana</code> encuentra todo lo que pertenece a ana en el sistema. Con <code>id</code> ves a qué grupos perteneces tú.',
                'Al buscar desde <code>/</code> salen muchos errores de "Permission denied". Agrega <code>2>/dev/null</code> al final para no verlos.',
            ],
            pistas: [
                'Primero busca dentro de tu carpeta un archivo que no sea un registro normal.',
                'El archivo te dice el nombre del grupo. Revisa con id que estás en él.',
                'Busca desde la raíz todo lo que tenga ese grupo y esconde los errores.',
            ],
            aprendiste: [
                '<code>find</code> busca por nombre (<code>-name</code>), dueño (<code>-user</code>), grupo (<code>-group</code>), tamaño (<code>-size</code>) y más. <code>2>/dev/null</code> descarta los errores.',
                'Buscar archivos de un grupo o usuario es un paso clásico en auditorías: así se encuentran credenciales olvidadas.',
            ],
        },
        6: {
            saber: [
                'Leer un archivo de miles de líneas con <code>cat</code> te llena la pantalla. <code>head</code> muestra el principio, <code>tail</code> muestra el final y <code>wc -l</code> cuenta las líneas.',
                '<code>grep palabra archivo</code> muestra solo las líneas que contienen esa palabra. Por ejemplo, <code>grep ERROR app.log</code> muestra solo los errores.',
            ],
            pistas: [
                'No leas el documento entero: lo importante está cerca del final.',
                'La nota te dice cómo está marcada la línea que buscas.',
                'Usa grep con esa marca sobre el registro de accesos.',
            ],
            aprendiste: [
                '<code>tail</code>, <code>head</code> y <code>grep</code> te dejan revisar archivos gigantes en segundos.',
                'Así trabaja un analista de seguridad: nadie lee un log completo, se filtra por lo que importa.',
            ],
        },
        7: {
            saber: [
                '<code>file</code> te dice qué tipo de archivo es sin abrirlo: texto, imagen, comprimido o datos binarios. Acepta varios a la vez, por ejemplo <code>file fotos/*</code>.',
                'El asterisco <code>*</code> significa "todos los archivos de aquí". Y <code>find</code> puede buscar por tamaño: <code>find . -size 500c</code> busca archivos de exactamente 500 bytes.',
            ],
            pistas: [
                'No abras los binarios con cat: te llenan la pantalla de símbolos raros.',
                'Primero mira el tipo de todos los volcados a la vez. Luego revisa el LEEME.',
                'Entre los que son texto, busca el que pesa exactamente lo que dice el LEEME. La letra c en find significa bytes.',
            ],
            aprendiste: [
                '<code>file</code> identifica el tipo, <code>ls -l</code> muestra el tamaño y <code>find -size</code> filtra por él.',
                'Los atacantes esconden datos en archivos con nombres o extensiones falsas. El tipo real no miente.',
            ],
        },
        8: {
            saber: [
                'La barra vertical <code>|</code> pasa el resultado de un comando al siguiente. Por ejemplo, <code>cat nombres.txt | sort</code> los ordena.',
                '<code>uniq</code> trabaja con líneas iguales que están juntas, por eso casi siempre va después de <code>sort</code>. <code>uniq -u</code> muestra solo las que aparecen una vez.',
                '<code>grep -E</code> acepta patrones. Por ejemplo, <code>grep -E \'^[0-9]{3}$\'</code> deja solo las líneas que son exactamente tres números.',
            ],
            pistas: [
                'Hay dos problemas: líneas que no son válidas y líneas repetidas. Resuelve uno a la vez.',
                'Primero filtra las líneas que tienen exactamente 32 caracteres hexadecimales, de principio a fin.',
                'Después ordena y deja solo lo que aparece una vez, todo en una sola línea con tuberías.',
            ],
            aprendiste: [
                'Con <code>|</code> encadenas comandos simples para resolver problemas grandes. <code>^</code> es el inicio de la línea y <code>$</code> el final.',
                'Así se analizan millones de líneas de logs en segundos durante un incidente.',
            ],
        },
        9: {
            saber: [
                'Muchos archivos guardan datos en columnas separadas por un símbolo, como <code>:</code> o <code>,</code>. La primera línea suele decir qué es cada columna.',
                '<code>cut -d: -f2</code> corta cada línea por los dos puntos y se queda con la segunda columna. Por ejemplo, <code>cut -d, -f1 ventas.csv</code> muestra la primera columna.',
            ],
            pistas: [
                'Lee la primera línea del archivo: dice el nombre de cada columna.',
                'Filtra primero la fila del equipo que pide la misión.',
                'Cuenta en qué posición está la columna del token y córtala.',
            ],
            aprendiste: [
                '<code>cut</code> extrae columnas y <code>awk -F:</code> hace lo mismo con más opciones. Juntos con <code>grep</code> resuelven casi cualquier archivo de datos.',
                'Archivos como <code>/etc/passwd</code> usan este mismo formato: ahora puedes leerlos.',
            ],
        },
        10: {
            saber: [
                'Un programa compilado es casi todo código máquina, pero los textos que el programador escribió quedan guardados tal cual adentro.',
                '<code>strings archivo</code> muestra todos los textos legibles de un archivo binario. Como salen muchos, se combina con <code>grep</code>.',
            ],
            pistas: [
                'Ejecutarlo no sirve de nada: el secreto está adentro, no en lo que muestra.',
                'Saca todo el texto legible del programa.',
                'Filtra por las palabras que suelen acompañar a una llave, en mayúsculas.',
            ],
            aprendiste: [
                '<code>strings</code> es lo primero que se usa con un binario desconocido. Lo vas a volver a ver en Ezequiel, el módulo de ingeniería inversa.',
                'Nunca guardes contraseñas dentro del código: cualquiera con el programa puede leerlas.',
            ],
        },
        11: {
            saber: [
                'Codificar no es cifrar. Base64 convierte cualquier dato en letras y números para enviarlo, pero cualquiera lo revierte con <code>base64 -d</code>.',
                'ROT13 cambia cada letra por la que está 13 lugares después: la A pasa a N, la B a O. <code>tr</code> cambia unos caracteres por otros, por ejemplo <code>tr \'a-z\' \'A-Z\'</code> pasa todo a mayúsculas.',
            ],
            pistas: [
                'Son dos capas. Quita primero la de afuera.',
                'Después de decodificar, el mensaje tiene las letras corridas 13 lugares.',
                'tr necesita dos rangos: el original y el corrido 13 lugares, para mayúsculas y para minúsculas.',
            ],
            aprendiste: [
                '<code>base64 -d</code> decodifica y <code>tr</code> traduce caracteres. Las dos cosas se pueden encadenar con <code>|</code>.',
                'Base64 aparece en todas partes: tokens, correos, cookies. Si ves un texto que termina en <code>=</code>, prueba decodificarlo.',
            ],
        },
        12: {
            saber: [
                '<code>xxd archivo</code> muestra un archivo en hexadecimal, y <code>xxd -r</code> hace lo contrario: del texto hexadecimal vuelve al archivo original.',
                'En tu carpeta no puedes escribir. Crea una tuya con <code>mkdir /tmp/algo</code> y trabaja ahí.',
                'Cada vez que no sepas qué es un archivo, pregúntale a <code>file</code>. Te dirá si es gzip, tar u otra cosa, y así sabes con qué abrirlo.',
            ],
            pistas: [
                'Trabaja en una carpeta tuya dentro de /tmp.',
                'Revierte el volcado a un archivo y pregúntale a file qué es.',
                'Si es un tar comprimido, tar tiene una opción para extraerlo de una vez.',
            ],
            aprendiste: [
                '<code>xxd -r</code> reconstruye archivos y <code>file</code> te dice el siguiente paso. Es el mismo método para cualquier capa.',
                'En análisis forense, así se rescatan archivos de volcados de memoria o de tráfico de red.',
            ],
        },
        13: {
            saber: [
                'La terminal guarda los comandos que escribes en un archivo oculto, <code>.bash_history</code>. Con <code>history</code> los ves numerados.',
                'Las variables de entorno son datos que la sesión guarda en memoria, como <code>HOME</code> o <code>PATH</code>. <code>env</code> las muestra todas y <code>echo $HOME</code> muestra una.',
            ],
            pistas: [
                'Mira qué comandos escribieron antes que tú.',
                'Uno de esos comandos tiene una contraseña escrita después de -p.',
                'La segunda mitad no está en un archivo que puedas listar: está en la memoria de tu sesión.',
            ],
            aprendiste: [
                '<code>history</code> y <code>env</code> son de lo primero que revisa un atacante al entrar a una cuenta.',
                'Nunca escribas contraseñas dentro de un comando: quedan guardadas en el historial.',
            ],
        },
        14: {
            saber: [
                'Cada archivo tiene permisos para tres grupos de personas: el dueño, su grupo y los demás. Cada uno puede leer (<code>r</code>), escribir (<code>w</code>) o ejecutar (<code>x</code>).',
                '<code>ls -l</code> los muestra. Por ejemplo <code>-rw-r-----</code> significa que el dueño lee y escribe, el grupo solo lee y los demás nada.',
                'El dueño de un archivo puede cambiar sus permisos con <code>chmod</code>. Por ejemplo, <code>chmod u+x script.sh</code> le da permiso de ejecutar al dueño.',
            ],
            pistas: [
                'Mira con ls -l de quién es el archivo y qué permisos tiene.',
                'Si el archivo es tuyo, tú puedes cambiar sus permisos.',
                'Dale al dueño el permiso de lectura y vuelve a intentar leerlo. Si tardas, el sistema los quita otra vez cada minuto.',
            ],
            aprendiste: [
                '<code>chmod</code> con letras (<code>u+r</code>) o con números (<code>600</code>) controla quién puede hacer qué.',
                'Los permisos mal puestos son una de las causas más comunes de filtraciones en servidores.',
            ],
        },
        15: {
            saber: [
                'SSH puede usar un par de llaves en lugar de contraseña: la pública se deja en el servidor y la privada la guarda el usuario. <code>ssh -i llave usuario@host</code> entra con esa llave.',
                'SSH rechaza una llave privada si otros usuarios pueden leerla. Tiene que tener permisos solo para su dueño, como <code>600</code>.',
                'Dentro del servidor, el propio servidor se llama <code>localhost</code>. Si SSH avisa que no pudo guardar el host en <code>known_hosts</code>, es normal: tu carpeta es de solo lectura y no impide entrar.',
            ],
            pistas: [
                'Busca la llave en tu carpeta y prueba entrar con ella.',
                'Si SSH se queja de los permisos, arréglalos antes de volver a intentar.',
                'Conéctate a localhost con el usuario del siguiente nivel, indicando la llave.',
            ],
            aprendiste: [
                '<code>ssh -i</code> y <code>chmod 600</code>. Así entran los administradores a cientos de servidores sin escribir contraseñas.',
                'Una llave privada filtrada vale tanto como una contraseña. Por eso se guarda con permisos estrictos.',
            ],
        },
        16: {
            saber: [
                'Cada programa que corre es un proceso con un número, el PID. <code>ps aux</code> los lista todos, y <code>ps -u tuusuario</code> solo los tuyos.',
                'Linux muestra cada proceso como una carpeta dentro de <code>/proc</code>. En <code>/proc/PID/environ</code> están sus variables de entorno, separadas por un carácter nulo. <code>tr \'\\0\' \'\\n\'</code> las pone una por línea.',
                'Un proceso suspendido está congelado. <code>jobs</code> lista los de tu terminal y <code>fg</code> lo trae al frente. Desde ahí, <kbd>Ctrl</kbd> + <kbd>C</kbd> lo termina.',
            ],
            pistas: [
                'Lista tus procesos y busca el agente de Vórtex. Anota su PID.',
                'Su entorno está en /proc. Ponlo legible para encontrar el token.',
                'Para la segunda mitad, mira qué procesos tiene tu terminal, tráelo al frente y termínalo con Ctrl + C.',
            ],
            aprendiste: [
                '<code>ps</code>, <code>/proc</code> y el control de procesos (<code>jobs</code>, <code>fg</code>, <code>kill</code>) son la base para investigar un servidor en vivo.',
                'Los programas maliciosos se esconden como procesos con nombres inocentes. Saber listarlos es el primer paso para cazarlos.',
            ],
        },
        17: {
            saber: [
                'Un servicio de red espera conexiones en un puerto, como el 22 de SSH o el 80 de una web. <code>ss -tln</code> lista los puertos que están escuchando en el servidor.',
                '<code>nc host puerto</code> abre una conexión y te deja escribir. Por ejemplo, <code>nc 127.0.0.1 80</code> habla con una web local. Sales con <kbd>Ctrl</kbd> + <kbd>C</kbd>.',
            ],
            pistas: [
                'Lista los puertos que escuchan. Ignora los que ya conoces, como el 22.',
                'Prueba conectarte a cada puerto que no conozcas.',
                'Uno de ellos te pide una credencial: dale la de este nivel.',
            ],
            aprendiste: [
                '<code>ss -tln</code> para ver puertos y <code>nc</code> para hablar con ellos. Es la versión manual de lo que hace <code>nmap</code>.',
                'Los servicios internos olvidados son una puerta de entrada clásica en las auditorías.',
            ],
        },
        18: {
            saber: [
                'Git guarda cada versión de los archivos. <code>git log</code> lista los cambios guardados, llamados commits, y <code>git log -p</code> muestra qué se agregó y qué se quitó en cada uno.',
                'Un repositorio puede tener varias ramas, versiones paralelas del código. <code>git branch -a</code> las lista, <code>git tag</code> lista las etiquetas y <code>git show nombre</code> muestra lo que tiene una.',
            ],
            pistas: [
                'Lee los mensajes de los commits: uno dice que agregó algo temporal.',
                'Mira los cambios de cada commit, no solo sus mensajes.',
                'La segunda mitad no está en main. Lista todas las ramas y mira lo que tiene la otra.',
            ],
            aprendiste: [
                'Borrar un secreto en un commit nuevo no lo borra del historial. Hay que reescribir el historial o, mejor, cambiar el secreto.',
                'Buscar secretos en repositorios es tan común que existen herramientas solo para eso, como gitleaks.',
            ],
        },
        19: {
            saber: [
                'Cron ejecuta tareas solo, a la hora indicada. Cada línea empieza con cinco campos de tiempo: minuto, hora, día, mes y día de la semana. Cinco asteriscos significan "cada minuto".',
                'Las tareas del sistema suelen estar en <code>/etc/cron.d</code>. Después del tiempo viene el usuario que la ejecuta y el comando.',
                'Un script puede armar nombres de archivo con comandos, como <code>$(date +%Y)</code>, que se reemplaza por el año actual.',
            ],
            pistas: [
                'Empieza por la carpeta de tareas del sistema.',
                'La tarea ejecuta un script: léelo entero.',
                'El nombre del archivo que crea depende de un comando. Ejecuta ese comando tú mismo para saber qué nombre sale.',
            ],
            aprendiste: [
                'Leer tareas programadas es el primer paso para escalar privilegios: si una tarea de root usa algo que tú puedes modificar, puedes controlarla.',
                'Eso es justo lo que vas a explotar en Lucifer, el módulo de escalada de privilegios.',
            ],
        },
        20: {
            saber: [
                'Un bucle repite un comando muchas veces. <code>while read linea; do echo "hola $linea"; done &lt; nombres.txt</code> saluda a cada nombre del archivo.',
                'Lo que imprime un bucle se puede mandar por una tubería. Si un servicio lee varias líneas, puedes enviárselas todas juntas: <code>bucle | nc 127.0.0.1 puerto</code>.',
                'Si la salida es muy larga, agrega <code>| grep palabra</code> al final para ver solo lo que importa.',
            ],
            pistas: [
                'Lee el LEEME: dice qué formato espera la caja fuerte.',
                'Con un bucle sobre codigos.txt, imprime una línea por código con tu credencial delante.',
                'Pasa todas esas líneas a nc en una sola conexión y filtra la respuesta que no diga incorrecto.',
            ],
            aprendiste: [
                'Los bucles convierten horas de trabajo manual en un segundo. Es la base de cualquier script de pentesting.',
                'Por eso los servicios serios limitan los intentos: sin ese límite, cualquier código corto se adivina.',
            ],
        },
        21: {
            saber: [
                'Este nivel no trae nada nuevo: es el examen de todo Génesis. Vas a necesitar filtrar logs, decodificar, buscar procesos y terminar uno.',
                'Para detener un proceso usa <code>kill PID</code>. Si no responde, <code>kill -9 PID</code> lo termina sin preguntar.',
            ],
            pistas: [
                'Sigue las fases en orden. Cada una te da una parte y una pista para la siguiente.',
                'La fase 3 es como el Proceso Fantasma: el entorno del programa guarda la parte.',
                'Cuando tengas las tres primeras partes, detén el programa del intruso y espera el mensaje de contención.',
            ],
            aprendiste: [
                'Terminaste Génesis. Ya sabes moverte por Linux como lo hace alguien de seguridad.',
                'Si llegaste hasta aquí, sigue con Babel (seguridad web) o abre un ticket en el Discord con tu evidencia para tu recompensa.',
            ],
        },
    },
};
