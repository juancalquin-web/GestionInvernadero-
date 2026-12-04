(() => {
  const raiz = new URL('../', document.currentScript.src);

  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.href = new URL('manifest.json', raiz).href;
  document.head.appendChild(manifest);

  const colorTema = document.createElement('meta');
  colorTema.name = 'theme-color';
  colorTema.content = '#16834A';
  document.head.appendChild(colorTema);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register(new URL('sw.js', raiz).href)
      .catch((err) => console.warn('No se pudo registrar el service worker:', err));
  }
  //en otras palabras, no funciona con fetch
})();
     //--------------------------------------------------------------------------------------------------------------------------------------------------------------

const claveToken = 'invernadero: token';
const claveUsuario = 'invernadero: usuario';


const sesion = {
    guardar(token, usuario) {
        localStorage.setItem(claveToken, token);
        localStorage.setItem(claveUsuario, JSON.stringify(usuario));
    },

    token() {
        return localStorage.getItem(claveToken);
    },

    usuario() {
        try {
            return JSON.parse(localStorage.getItem(claveUsuario));
        } catch (err) {
            return null;
        }
    },

    limpiar() {
        localStorage.removeItem(claveToken);
        localStorage.removeItem(claveUsuario);
    }
};


async function api(ruta, { metodo = 'GET', cuerpo } = {}) {
    const opciones = { method: metodo, headers: {} };

    if (sesion.token()) {
        opciones.headers.Authorization = 'Bearer ' + sesion.token();
    }
    if (cuerpo !== undefined) {
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(cuerpo);
    }

    let respuesta;
    try {
        respuesta = await fetch('/api' + ruta, opciones);
    } catch (err) {
        throw new Error('No se pudo conectar con el servidor.');
    }

    
    if (respuesta.status === 204) {
        return null;
    }

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        
        if (respuesta.status === 401 && sesion.token()) {
            sesion.limpiar();
            window.location.href = '/Vistas/login.html';
        }
                const error = new Error(datos.error || 'Ocurrió un error inesperado.');
        error.estado = respuesta.status; // 400, 403, 404, 409...
        throw error;
    }

    return datos;
}
//--------------------------------------------------------------------------------------------------------------------------------------------------------------
       //--------------------------------------------------------------------------------------------------------------------------------------------------------------

function irAlPanel(usuario) {
    if (usuario.rol === 'admin') {
        window.location.replace('/Vistas/Admin/admin.html');
    }
    else {
        window.location.replace('/Vistas/Usuario/dashboard.html');
    }
}

function protegerVista() {
    const ruta = window.location.pathname;
    const usuario = sesion.usuario();
    const tieneSesion = sesion.token() && usuario;

    let rolRequerido = null;
    if (ruta.includes('/Vistas/Admin/')) {
        rolRequerido = 'admin';
    }
    else if (ruta.includes('/Vistas/Usuario/')) {
        rolRequerido = 'usuario';
    }

    if (rolRequerido === null) {
        if (tieneSesion && ruta.endsWith('login.html')) {
            irAlPanel(usuario);
        }
        return;
    }

    if (!tieneSesion) {
        sesion.limpiar();
        window.location.replace('/Vistas/login.html');
        return;
    }

    if (usuario.rol !== rolRequerido) {
        irAlPanel(usuario);
        return;
    }

    api('/auth/me').catch(() => {});
}
protegerVista();
window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
        protegerVista();
    }
});

document.addEventListener('alpine:init', () => {

    Alpine.store('datos', {
        visualEstado(estado) {
            if (estado === 'Activo') {
                return { clase: 'success-mark', icono: '\u{1F7E2}' };
            } else if (estado === 'Mantenimiento') {
                return { clase: 'warning-mark', icono: '\u26A0\uFE0F' };
            } else {
                return { clase: 'danger-mark', icono: '\u{1F534}' };
            }
        },

        textoEstacional(estacional) {
            if (estacional) {
                return 'Si';
            }
            else {
                return 'No';
            }
        }
    });

    // Resumen del dashboard: todos los números se calculan desde el store.
              // Resumen del dashboard: los números vienen de GET /api/resumen.
    Alpine.data('resumen', () => ({
        cargando: true,
        error: '',
        cultivosRegistrados: 0,
        datosRecolectados: 0,
        metricas: [], 
        
        async init() {
            try {
                const resumen = await api('/resumen');
                this.cultivosRegistrados = resumen.cultivos;
                this.datosRecolectados = resumen.lecturas;
                this.metricas = resumen.metricas;
            }
            catch (err) {
                this.error = err.message;
            }
            finally {
                this.cargando = false;
            }
        },

        contarSensores(estado) {
            return this.metricas.filter((m) => m.estado === estado).length; //m de métrica
        },

        get sensoresActivos() {
            return this.contarSensores('Activo');
        },

        get sensoresMantenimiento() {
            return this.contarSensores('Mantenimiento');
        },

        get sensoresDesconectados() {
            return this.contarSensores('Desconectado');
        },

        get alertas() {
            return this.metricas
                .filter((m) => m.estado !== 'Activo')
                .map((m) => ({ id: m.sensorId, nombre: m.sensor, estado: m.estado }));
        },

        formatearValor(valor, unidad) {
            if (valor === null || valor === undefined) {
                return '—';
            }
            return `${valor} ${unidad}`;
        },

        formatearFecha(iso) {
            if (!iso) {
                return '—';
            }
            return new Date(iso).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
        }
    }));

    
    
    Alpine.data('resumenAdmin', () => ({
        cargando: true,
        error: '',
        totalUsuarios: 0,
        cantidadInvernaderos: 0,
        totalCultivos: 0,
        totalSensores: 0,
        datosRecolectados: 0,

        async init() {
            try {
                const resumen = await api('/resumen');
                this.totalUsuarios = resumen.usuarios;
                this.cantidadInvernaderos = resumen.invernaderos;
                this.totalCultivos = resumen.cultivos;
                this.totalSensores = resumen.sensores;
                this.datosRecolectados = resumen.lecturas;
            }
            catch (err) {
                this.error = err.message;
            }
            finally {
                this.cargando = false;
            }
        }
    }));

        
    Alpine.data('filtroCultivos', () => ({
        filtroTipo: '',
        orden: 'fecha-asc',
        cultivosVisibles: [],
        tipos: [],
        cargando: true,
        errorCultivos: '',

        async init() {
            await this.cargarTipos();
            await this.cargarCultivos();
            // Cada vez que cambia el filtro o el orden se vuelve a consultar al backend.
            this.$watch('filtroTipo', () => this.cargarCultivos());
            this.$watch('orden', () => this.cargarCultivos());
        },

        
        async cargarTipos() {
            try {
                const tipos = await api('/cultivos/tipos');
                this.tipos = tipos.sort((a, b) => a.localeCompare(b, 'es'));
            }
            catch (err) {
                this.errorCultivos = err.message;
            }
        },

        
        async cargarCultivos() {
            this.cargando = true;
            this.errorCultivos = '';

            const params = new URLSearchParams();
            if (this.filtroTipo !== '') {
                params.set('tipo', this.filtroTipo);
            }
            if (this.orden === 'fecha-desc') {
                params.set('orden', 'desc');
            }
            else {
                params.set('orden', 'asc');
            }

            try {
                this.cultivosVisibles = await api('/cultivos?' + params.toString());
            }
            catch (err) {
                this.errorCultivos = err.message;
            }
            finally {
                this.cargando = false;
            }
        },

        
        async refrescar() {
            await this.cargarTipos();
            if (this.filtroTipo !== '' && !this.tipos.includes(this.filtroTipo)) {
                this.filtroTipo = ''; // el $watch vuelve a cargar la lista
                return;
            }
            await this.cargarCultivos();
        },

        limpiarFiltro() {
            this.filtroTipo = '';
        },

        
        cultivoEditandoId: null,
        formCultivo: { nombre: '', tipo: '', fecha: '', estacional: false },
        erroresCultivo: {},
        mensajeCultivo: '',

        iniciarEdicion(cultivo) {
            this.cultivoEditandoId = cultivo.id;
            this.formCultivo = {
                nombre: cultivo.nombre,
                tipo: cultivo.tipo,
                fecha: cultivo.fecha,
                estacional: cultivo.estacional
            };
            this.erroresCultivo = {};
            this.mensajeCultivo = '';
            this.errorCultivos = '';
        },

        cancelarEdicion() {
            this.cultivoEditandoId = null;
            this.erroresCultivo = {};
        },

        validarEdicion() {
            const c = this.formCultivo;
            const errores = {};

            if (!c.nombre.trim()) {
                errores.nombre = 'Ingresa el nombre del cultivo.';
            }
            if (!c.tipo.trim()) {
                errores.tipo = 'Ingresa el tipo de cultivo (por ejemplo, Flor o Alimentario).';
            }
            if (!c.fecha) {
                errores.fecha = 'Selecciona la fecha de cultivo.';
            }

            this.erroresCultivo = errores;
            return Object.keys(errores).length === 0;
        },

        
        async guardarEdicion() {
            this.mensajeCultivo = '';
            this.errorCultivos = '';
            if (!this.validarEdicion()) {
                return;
            }

            const nombre = this.formCultivo.nombre.trim();
            try {
                await api(`/cultivos/${this.cultivoEditandoId}`, {
                    metodo: 'PUT',
                    cuerpo: {
                        nombre,
                        tipo: this.formCultivo.tipo.trim(),
                        fecha: this.formCultivo.fecha,
                        estacional: this.formCultivo.estacional
                    }
                });
                this.mensajeCultivo = `Cultivo "${nombre}" actualizado.`;
                this.cancelarEdicion();
                await this.refrescar();
            }
            catch (err) {
                this.errorCultivos = err.message;
            }
        },

        
        async eliminarCultivo(cultivo) {
            const confirmar = window.confirm(`¿Eliminar el cultivo "${cultivo.nombre}"? Esta acción no se puede deshacer.`);
            if (!confirmar) {
                return;
            }

            this.mensajeCultivo = '';
            this.errorCultivos = '';
            try {
                await api(`/cultivos/${cultivo.id}`, { metodo: 'DELETE' });
                if (this.cultivoEditandoId === cultivo.id) {
                    this.cancelarEdicion();
                }
                this.mensajeCultivo = `Cultivo "${cultivo.nombre}" eliminado.`;
                await this.refrescar();
            }
            catch (err) {
                this.errorCultivos = err.message;
            }
        }
    }));

    
    Alpine.data('edicionSensores', () => ({
        sensores: [],
        cargando: true,
        errorSensor: '',
        sensorEditandoId: null,
        nombreSensor: '',
        formSensor: { descripcion: '', unidad: '', estado: 'Activo' },
        erroresSensor: {},
        mensajeSensor: '',

        async init() {
            await this.cargarSensores();
        },

        
        async cargarSensores() {
            this.cargando = true;
            try {
                this.sensores = await api('/sensores');
            }
            catch (err) {
                this.errorSensor = err.message;
            }
            finally {
                this.cargando = false;
            }
        },

        iniciarEdicion(sensor) {
            this.sensorEditandoId = sensor.id;
            this.nombreSensor = sensor.nombre;
            this.formSensor = {
                descripcion: sensor.descripcion,
                unidad: sensor.unidad,
                estado: sensor.estado
            };
            this.erroresSensor = {};
            this.mensajeSensor = '';
            this.errorSensor = '';
        },

        cancelarEdicion() {
            this.sensorEditandoId = null;
            this.erroresSensor = {};
        },

        validarEdicion() {
            const s = this.formSensor;
            const errores = {};

            if (!s.descripcion.trim()) {
                errores.descripcion = 'Ingresa una descripción del sensor.';
            }
            if (!s.unidad.trim()) {
                errores.unidad = 'Ingresa la unidad que mide el sensor (por ejemplo, °C o pH).';
            }

            this.erroresSensor = errores;
            return Object.keys(errores).length === 0;
        },

       
        async guardarEdicion() {
            this.mensajeSensor = '';
            this.errorSensor = '';
            if (!this.validarEdicion()) {
                return;
            }

            try {
                await api(`/sensores/${this.sensorEditandoId}`, {
                    metodo: 'PUT',
                    cuerpo: {
                        descripcion: this.formSensor.descripcion.trim(),
                        unidad: this.formSensor.unidad.trim(),
                        estado: this.formSensor.estado
                    }
                });
                this.mensajeSensor = `Sensor "${this.nombreSensor}" actualizado.`;
                this.cancelarEdicion();
                await this.cargarSensores();
            }
            catch (err) {
                this.errorSensor = err.message;
            }
        },

        
        async eliminarSensor(sensor) {
            const confirmar = window.confirm(`¿Eliminar el sensor "${sensor.nombre}"? También se borrarán todas sus lecturas. Esta acción no se puede deshacer.`);
            if (!confirmar) {
                return;
            }

            this.mensajeSensor = '';
            this.errorSensor = '';
            try {
                await api(`/sensores/${sensor.id}`, { metodo: 'DELETE' });
                if (this.sensorEditandoId === sensor.id) {
                    this.cancelarEdicion();
                }
                this.mensajeSensor = `Sensor "${sensor.nombre}" eliminado.`;
                await this.cargarSensores();
            }
            catch (err) {
                this.errorSensor = err.message;
            }
        }
    }));
    //Comienzo a pensar que estamos haciendo algo que no nos pedían,
    //eso o es normal tener tantas líneas en un archivo js
    //...no, creo que es lo normal
    //el profe mostró algo similar el viernes pasado y era súper largo
    //Hace sueño =-=

    // Administración de usuarios: listado con conteos, eliminación con confirmación
    // y alta de usuario nuevo (todo simulado sobre el store).
        Alpine.data('adminUsuarios', () => ({
        usuarios: [],
        cargando: true,
        errorUsuarios: '',
        enviando: false,
        mostrarForm: false,
        nuevo: { nombre: '', correo: '', clave: '' },
        erroresUsuario: {},
        mensajeUsuario: '',

        async init() {
            await this.cargarUsuarios();
        },

        async cargarUsuarios() {
            this.cargando = true;
            try {
                this.usuarios = await api('/admin/usuarios');
            }
            catch (err) {
                this.errorUsuarios = err.message;
            }
            finally {
                this.cargando = false;
            }
        },

        abrirFormulario() {
            this.mostrarForm = true;
            this.mensajeUsuario = '';
            this.errorUsuarios = '';
        },

        cancelarAlta() {
            this.mostrarForm = false;
            this.nuevo = { nombre: '', correo: '', clave: '' };
            this.erroresUsuario = {};
        },

        validarAlta() {
            const nombre = this.nuevo.nombre.trim();
            const correo = this.nuevo.correo.trim();
            const errores = {};

            if (!nombre) {
                errores.nombre = 'Ingresa el nombre del usuario.';
            }

            if (!correo) {
                errores.correo = 'Ingresa el correo electrónico del usuario.';
            }
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
                errores.correo = 'El correo no tiene un formato válido.';
            }

            if (!this.nuevo.clave) {
                errores.clave = 'Ingresa una contraseña para el usuario.';
            }
            else if (this.nuevo.clave.length < 6) {
                errores.clave = 'La contraseña debe tener al menos 6 caracteres.';
            }

            this.erroresUsuario = errores;
            return Object.keys(errores).length === 0;
        },

        async crearUsuario() {
            this.mensajeUsuario = '';
            this.errorUsuarios = '';
            if (!this.validarAlta()) {
                return;
            }

            const nombre = this.nuevo.nombre.trim();
            this.enviando = true;
            try {
                await api('/admin/usuarios', {
                    metodo: 'POST',
                    cuerpo: {
                        nombre,
                        correo: this.nuevo.correo.trim(),
                        clave: this.nuevo.clave
                    }
                });
                this.cancelarAlta();
                this.mensajeUsuario = `Usuario "${nombre}" creado con un invernadero vacío.`;
                await this.cargarUsuarios();
            }
            catch (err) {
                if (err.estado === 409) {
                    this.erroresUsuario = { correo: 'Ya existe un usuario con ese correo.' };
                }
                else {
                    this.errorUsuarios = err.message;
                }
            }
            finally {
                this.enviando = false;
            }
        },

        async eliminarUsuario(usuario) {
            if (usuario.rol === 'admin') {
                this.mensajeUsuario = 'No se puede eliminar al administrador.';
                return;
            }
            const confirmar = window.confirm(`¿Eliminar al usuario "${usuario.nombre}"? También se borrarán sus cultivos, sensores y datos. Esta acción no se puede deshacer.`);
            if (!confirmar) {
                return;
            }

            this.mensajeUsuario = '';
            this.errorUsuarios = '';
            try {
                await api(`/admin/usuarios/${usuario.id}`, { metodo: 'DELETE' });
                this.mensajeUsuario = `Usuario "${usuario.nombre}" eliminado.`;
                await this.cargarUsuarios();
            }
            catch (err) {
                this.errorUsuarios = err.message;
            }
        }
    }));

    // Consulta global de cultivos y sensores de todos los usuarios, con filtro por usuario.
    //Cada filtro nuevo es sufrir :c
        Alpine.data('invernaderosGlobal', () => ({
        usuarioId: '',
        usuarios: [],
        invernaderos: [],
        cargando: true,
        error: '',

        async init() {
            try {
                const todos = await api('/admin/usuarios');
                this.usuarios = todos.filter((u) => u.rol === 'usuario');
            }
            catch (err) {
                this.error = err.message;
            }

            await this.cargarInvernaderos();
            this.$watch('usuarioId', () => this.cargarInvernaderos());
        },

        async cargarInvernaderos() {
            const elegido = this.usuarioId;
            this.cargando = true;
            this.error = '';

            let ruta = '/admin/invernaderos';
            if (elegido !== '') {
                ruta += '?usuarioId=' + encodeURIComponent(elegido);
            }

            try {
                const invernaderos = await api(ruta);
                if (this.usuarioId === elegido) {
                    this.invernaderos = invernaderos;
                }
            }
            catch (err) {
                this.error = err.message;
                this.invernaderos = [];
            }
            finally {
                this.cargando = false;
            }
        },

        get recursosVisibles() {
            const store = Alpine.store('datos');
            const lista = [];

            this.invernaderos.forEach((invernadero) => {
                invernadero.cultivos.forEach((c) => {
                    lista.push({
                        clave: `c${c.id}`,
                        propietario: invernadero.usuario.nombre,
                        recurso: c.nombre,
                        tipo: `Cultivo (${c.tipo})`,
                        estado: '—',
                        clase: ''
                    });
                });

                invernadero.sensores.forEach((s) => {
                    lista.push({
                        clave: `s${s.id}`,
                        propietario: invernadero.usuario.nombre,
                        recurso: s.nombre,
                        tipo: `Sensor (${s.unidad})`,
                        estado: s.estado,
                        clase: store.visualEstado(s.estado).clase
                    });
                });
            });

            return lista;
        }
    }));


    //-------------------------------------------------------------------------------------------------------------------------------------------------
    //Componente para el formulario de login.html
    //Busca el correo ingresado entre los usuarios registrados y redirige a la opágina de inicio que 
    //corresponda según su rol: admin->admin.html y usuario->dashboard.html
    Alpine.data('login', () => ({
        correo: '',
        clave: '',
        error: '',
        errores: {},
        cargando: false,

        //validar() --> valida que lo que se escribe esté correcto
        validar() {
            this.errores = {};
            const correo = this.correo.trim();

            if (!correo) {
                this.errores.correo = 'Ingresa tu correo electrónico.';
            } 
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
                this.errores.correo = 'El correo no tiene un formato válido.';
            }

            if (!this.clave) {
                this.errores.clave = 'Ingresa tu contraseña.';
            } 
            else if (this.clave.length < 4) {
                this.errores.clave = 'La contraseña debe tener al menos 4 caracteres.';
            }

            return Object.keys(this.errores).length === 0;
        },

        // Devuelve 'true' o 'false' para aria-invalid, según si el campo tiene error.
        ariaInvalido(campo) {
            if (this.errores[campo]) {
                return 'true';
            } 
            else {
                return 'false';
            }
        },

            async ingresar() {
            this.error = '';
            if (!this.validar()) {
                return;
            }

            this.cargando = true;
            try {
                const respuesta = await api('/auth/login', {
                    metodo: 'POST',
                    cuerpo: { correo: this.correo.trim(), clave: this.clave }
                });

                sesion.guardar(respuesta.token, respuesta.usuario);

               
                if (respuesta.usuario.rol === 'admin') {
                    window.location.href = 'Admin/admin.html';
                }
                else {
                    window.location.href = 'Usuario/dashboard.html';
                }
            }
            catch (err) {
                this.error = err.message;
            }
            finally {
                this.cargando = false;
            }
        }
    }));

    
    Alpine.data('crearRegistro', () => ({
        tipo: 'cultivo',
        exito: '',
        errorGeneral: '',
        enviando: false,
        erroresCultivo: {},
        erroresSensor: {},
        cultivo: { nombre: '', tipo: '', fecha: '', estacional: false },
        sensor: { nombre: '', descripcion: '', unidad: '', estado: 'Activo' },

       
        ariaInvalido(errores, campo) {
            if (errores[campo]) {
                return 'true';
            }
            else {
                return 'false';
            }
        },

        
        cambiarTipo() {
            this.erroresCultivo = {};
            this.erroresSensor = {};
            this.exito = '';
            this.errorGeneral = '';
        },

        validarCultivo() {
            const c = this.cultivo; 
            const errores = {};

            if (!c.nombre.trim()) {
                errores.nombre = 'Ingresa el nombre del cultivo.';
            }
            if (!c.tipo.trim()) {
                errores.tipo = 'Ingresa el tipo de cultivo (por ejemplo, Flor o Alimentario).';
            }
            if (!c.fecha) {
                errores.fecha = 'Selecciona la fecha de cultivo.';
            }

            this.erroresCultivo = errores;
            return Object.keys(errores).length === 0;
        },

        
        validarSensor() {
            const s = this.sensor; //s de sensor
            const nombre = s.nombre.trim();
            const errores = {};

            if (!nombre) {
                errores.nombre = 'Ingresa el nombre del sensor.';
            }
            else if (!/^[A-Za-z0-9_]+$/.test(nombre)) {
                errores.nombre = 'Usa solo letras, números y guion bajo (_). Ejemplo: Juan_Temperatura_2.';
            }
            if (!s.descripcion.trim()) {
                errores.descripcion = 'Ingresa una descripción del sensor.';
            }
            if (!s.unidad.trim()) {
                errores.unidad = 'Ingresa la unidad que mide el sensor (por ejemplo, °C o pH).';
            }

            this.erroresSensor = errores;
            return Object.keys(errores).length === 0;
        },

        
        async enviarCultivo() {
            this.exito = '';
            this.errorGeneral = '';
            if (!this.validarCultivo()) {
                return;
            }

            const nombre = this.cultivo.nombre.trim();
            this.enviando = true;
            try {
                await api('/cultivos', {
                    metodo: 'POST',
                    cuerpo: {
                        nombre,
                        tipo: this.cultivo.tipo.trim(),
                        fecha: this.cultivo.fecha,
                        estacional: this.cultivo.estacional
                    }
                });
                this.cultivo = { nombre: '', tipo: '', fecha: '', estacional: false };
                this.exito = `Cultivo "${nombre}" creado.`;
            }
            catch (err) {
                this.errorGeneral = err.message;
            }
            finally {
                this.enviando = false;
            }
        },

        // POST /sensores
        async enviarSensor() {
            this.exito = '';
            this.errorGeneral = '';
            if (!this.validarSensor()) {
                return;
            }

            const nombre = this.sensor.nombre.trim();
            this.enviando = true;
            try {
                await api('/sensores', {
                    metodo: 'POST',
                    cuerpo: {
                        nombre,
                        descripcion: this.sensor.descripcion.trim(),
                        unidad: this.sensor.unidad.trim(),
                        estado: this.sensor.estado
                    }
                });
                this.sensor = { nombre: '', descripcion: '', unidad: '', estado: 'Activo' };
                this.exito = `Sensor "${nombre}" creado.`;
            }
            catch (err) {
                if (err.estado === 409) {
                    // Nombre repetido: se muestra junto al campo.
                    this.erroresSensor = { nombre: 'Ya existe un sensor con ese nombre. Elige otro.' };
                }
                else {
                    this.errorGeneral = err.message;
                }
            }
            finally {
                this.enviando = false;
            }
        }
    }));     

    //----------------------------------------------------------------------------------------------------------------------------------

        
    Alpine.data('estadisticas', () => ({
        sensores: [],
        lecturas: [],
        sensorNombre: '',
        limite: '10',
        cargando: true,
        error: '',

        async init() {
            try {
                
                this.sensores = await api('/sensores');
                if (this.sensores.length > 0) {
                    this.sensorNombre = this.sensores[0].nombre;
                    await this.cargarLecturas();
                }
            }
            catch (err) {
                this.error = err.message;
            }
            finally {
                this.cargando = false;
            }

            
            this.$watch('sensorNombre', () => this.cargarLecturas());
        },

       
        async cargarLecturas() {
            const sensor = this.sensorActual;
            this.error = '';
            if (!sensor) {
                this.lecturas = [];
                return;
            }

            this.cargando = true;
            try {
                const lecturas = await api(`/sensores/${sensor.id}/lecturas`);
                
                if (this.sensorNombre === sensor.nombre) {
                    this.lecturas = lecturas;
                }
            }
            catch (err) {
                this.error = err.message;
                this.lecturas = [];
            }
            finally {
                this.cargando = false;
            }
        },

        get sensorActual() {
            return this.sensores.find((s) => s.nombre === this.sensorNombre) || null;
        },

        get unidad() {
            return this.sensorActual ? this.sensorActual.unidad : '';
        },

        get tituloGrafico() {
            return this.sensorActual ? `Lecturas de ${this.sensorActual.nombre}` : 'Sin sensores';
        },

        
        get lecturasGrafico() {
            return [...this.lecturas]
                .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
                .slice(-Number(this.limite));
        },

        
        get lecturasTabla() {
            return [...this.lecturasGrafico].reverse();
        },

        
        formatearFecha(iso) {
            const f = new Date(iso);
            const dos = (n) => String(n).padStart(2, '0');
            return `${dos(f.getUTCDate())}-${dos(f.getUTCMonth() + 1)}-${f.getUTCFullYear()} ${dos(f.getUTCHours())}:${dos(f.getUTCMinutes())}`;
        },

        
        escapar(texto) {
            return String(texto)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },

        
        get escala() {
            const valores = this.lecturasGrafico.map((l) => l.valor);
            if (valores.length === 0) {
                return { min: 0, max: 1 };
            }

            let min = Math.min(...valores);
            let max = Math.max(...valores);
            if (min === max) {
                min -= 1;
                max += 1;
            }
            const margen = (max - min) * 0.1;
            return { min: min - margen, max: max + margen };
        },

        
        get puntos() {
            const datos = this.lecturasGrafico;
            if (datos.length === 0) {
                return [];
            }

            const { min, max } = this.escala;
            const xInicio = 60;
            const xFin = 700;
            const yBase = 235;
            const yTope = 40;

            return datos.map((l, i) => {
                let x;
                if (datos.length === 1) {
                    x = (xInicio + xFin) / 2;
                }
                else {
                    x = xInicio + i * (xFin - xInicio) / (datos.length - 1);
                }
                const y = yBase - (l.valor - min) / (max - min) * (yBase - yTope);
                const fecha = this.formatearFecha(l.fecha);
                return {
                    x: x.toFixed(1),
                    y: y.toFixed(1),
                    valor: l.valor,
                    fecha,
                    etiqueta: fecha.slice(0, 5) // DD-MM
                };
            });
        },

        
        get graficoHtml() {
            const puntos = this.puntos;
            if (puntos.length === 0) {
                return '<p class="muted">No hay lecturas para este sensor.</p>';
            }

            const polilinea = puntos.map((p) => `${p.x},${p.y}`).join(' ');
            const marcas = puntos.map((p) => `
            <g>
            <circle class="chart-point" cx="${p.x}" cy="${p.y}" r="5"><title>${this.escapar(p.fecha)}: ${this.escapar(p.valor)} ${this.escapar(this.unidad)}</title></circle>
            <text class="chart-label" x="${p.x}" y="260" text-anchor="middle">${this.escapar(p.etiqueta)}</text>
            </g>`).join('');

            
            const { min, max } = this.escala;
            const yDe = (v) => (235 - (v - min) / (max - min) * (235 - 40)).toFixed(1);
            const marcasY = [0, 0.5, 1].map((k) => {
                const v = min + k * (max - min);
                const texto = this.escapar(String(Number(v.toFixed(2))));
                return `
                <line class="chart-gridline" x1="60" y1="${yDe(v)}" x2="700" y2="${yDe(v)}"></line>
                <text class="chart-label" x="52" y="${yDe(v)}" dy="4" text-anchor="end">${texto}</text>`;
            }).join('');

            const unidad = this.escapar(this.unidad);
            let etiquetaUnidad = '';
            if (unidad) {
                etiquetaUnidad = ` (${unidad})`;
            }

            return `
            <svg viewBox="0 0 720 290" role="img" aria-labelledby="titulo-grafico descripcion-grafico">
            <desc id="descripcion-grafico">Gráfico de ${puntos.length} lecturas de ${this.escapar(this.sensorNombre)}, ordenadas cronológicamente.</desc>
            ${marcasY}
            <line class="chart-gridline" x1="60" y1="40" x2="60" y2="235"></line>
            <text class="chart-label" transform="rotate(-90 14 137)" x="14" y="137" text-anchor="middle">Valor${etiquetaUnidad}</text>
            <polyline class="chart-line" points="${polilinea}"></polyline>
            ${marcas}
            <text class="chart-label" x="380" y="284" text-anchor="middle">Fecha (DD-MM)</text>
            </svg>`;
        }
    }));
    

    //-----------------------------------------------------------------------------------------------------------------------------------------------------------------------

    //Restauración de valores iniciales en los datos al cverrar sesión

    document.addEventListener('click', async (e) => { 
        const enlace = e.target.closest('.button-logout');
        if (!enlace) {
            return;
        }
        e.preventDefault();

        try {
            await api('/auth/logout', { metodo: 'POST' });
        }
        catch (err) {
            // Aunque falle la llamada, la sesión local se cierra igual.
        }

        sesion.limpiar();
        
        window.location.href = '/Vistas/login.html';
    });
});