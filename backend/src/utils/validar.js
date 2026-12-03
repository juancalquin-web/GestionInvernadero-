// Validaciones de los datos que llegan en el cuerpo de las peticiones.
// Si hay algo mal se lanza un ApiError 400 con un mensaje claro
const ApiError = require('./ApiError');

const error = (mensaje) => new ApiError(400, mensaje);

function texto(valor, campo, max = 100) {
    if (typeof valor !== 'string' || valor.trim() === '') throw error(`${campo} es obligatorio`);
    const limpio = valor.trim();
    if (limpio.length > max) throw error(`${campo} no puede superar los ${max} caracteres`);
    return limpio;
}

function fecha(valor, campo) {
    if (typeof valor !== 'string' || valor.trim() === '') throw error(`${campo} es obligatoria`);
    const f = new Date(valor);
    if (Number.isNaN(f.getTime())) throw error(`${campo} no es una fecha válida`);
    return f;
}

function booleano(valor, campo) {
    if (typeof valor !== 'boolean') throw error(`${campo} debe ser true o false`);
    return valor;
}

function numero(valor, campo) {
    if (typeof valor !== 'number' || !Number.isFinite(valor)) throw error(`${campo} debe ser un número`);
    return valor;
}

function opcion(valor, campo, opciones) {
    if (!opciones.includes(valor)) throw error(`${campo} debe ser uno de: ${opciones.join(', ')}`);
    return valor;
}

function correo(valor) {
    const limpio = texto(valor, 'El correo', 120).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) throw error('El correo no tiene un formato válido');
    return limpio;
}

// Arma el objeto limpio solo con los campos permitidos en "reglas".
// Parcial = false (crear): todos los campos son obligatorios, salvo los de "opcionales".
// Parcial = true (editar): solo se validan los campos enviados, pero debe venir al menos uno.
// Los campos que no estén en "reglas" se ignoran.
function construir(body, reglas, { parcial = false, opcionales = [] } = {}) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw error('El cuerpo de la petición debe ser un objeto JSON');
    }
    const datos = {};
    for (const [campo, regla] of Object.entries(reglas)) {
        if (body[campo] === undefined || body[campo] === null) {
            if (!parcial && !opcionales.includes(campo)) throw error(`${campo} es obligatorio`);
            continue;
        }
        datos[campo] = regla(body[campo]);
    }
    if (parcial && Object.keys(datos).length === 0) throw error('No se envió ningún campo para actualizar');
    return datos;
}

module.exports = { texto, fecha, booleano, numero, opcion, correo, construir };