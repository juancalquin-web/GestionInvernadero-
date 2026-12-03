function guardarSesion(token, usuario){
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
}
function obtenerToken(){
    return localStorage.getItem('token');
}
function obtenerUsuario(){
    const usuario = localStorage.getItem('usuario');
    if(usuario === null){
        return null;
    }
    return JSON.parse(usuario);
}
function cerrarSesion(){
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
}

async function api(ruta, opciones ){
    const headers = {
        'Content-Type': 'application/json'
    };

    const token = obtenerToken();
    if(token){
        headers['Authorization'] = 'Bearer ' + token;
    }

    const respuesta = await fetch('/api'+ ruta, { ...opciones, headers});
    const datos = await respuesta.json().catch(() => ({}));

    if(respuesta.status === 401 && token){
        cerrarSesion();
        window.location.replace('/Vistas/login.html');
        throw new Error('Sesión expirada');
    }

    if(respuesta.ok === false){
        throw new Error(datos.error || 'Error en la petición (' + respuesta.status + ')');
    }
    
    return datos;

}
api.get = function(ruta){
    return api(ruta, { method: 'GET' });
};
api.post = function(ruta, datos){
    return api(ruta, { method: 'POST', body: JSON.stringify(datos)});
};
api.put = function(ruta, datos){
    return api(ruta, {method: 'PUT', body: JSON.stringify(datos)});
};

api.delete = function(ruta) {
    return api(ruta, { method: 'DELETE'});
};

function exigirSesion(rolRequerido){
    const token = obtenerToken();
    const usuario = obtenerUsuario();

    if(!token || !usuario){
        window.location.replace('/Vistas/login.html');
        return;
    }
    if(usuario.rol !== rolRequerido){
        if (usuario.rol === 'admin'){
            window.location.replace('/Vistas/Admin/admin.html');
        }
        else{
            window.location.replace('/Vistas/Usuario/dashboard.html');
        }
    }
}
