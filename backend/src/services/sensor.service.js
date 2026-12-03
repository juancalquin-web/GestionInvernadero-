const ApiError = require('../utils/ApiError');
const v = require('../utils/validar');
const sensorRepository = require('../repositories/sensor.repository');
const lecturaRepository = require('../repositories/lectura.repository');

const ESTADOS = ['Activo', 'Desconectado', 'Mantenimiento'];

const reglas = {
    nombre: (x) => v.texto(x, 'El nombre', 80),
    descripcion: (x) => v.texto(x, 'La descripción', 200),
    unidad: (x) => v.texto(x, 'La unidad', 30),
    estado: (x) => v.opcion(x, 'El estado', ESTADOS)
};

const listar = (usuarioId) => sensorRepository.listar(usuarioId);

async function obtener(usuarioId, id) {
    const sensor = await sensorRepository.buscar(id, usuarioId);
    if (!sensor) throw new ApiError(404, 'Sensor no encontrado');
    return sensor;
}

// El nombre único lo garantiza el índice de Mongo.
function crear(usuarioId, body) {
    const datos = v.construir(body, reglas, { opcionales: ['estado'] });
    return sensorRepository.crear({ ...datos, usuario: usuarioId });
}

async function actualizar(usuarioId, id, body) {
    const datos = v.construir(body, reglas, { parcial: true });
    const sensor = await sensorRepository.actualizar(id, usuarioId, datos);
    if (!sensor) throw new ApiError(404, 'Sensor no encontrado');
    return sensor;
}

// Al eliminar un sensor también se eliminan sus datos.
async function eliminar(usuarioId, id) {
    const sensor = await sensorRepository.eliminar(id, usuarioId);
    if (!sensor) throw new ApiError(404, 'Sensor no encontrado');
    await lecturaRepository.eliminarPorSensor(sensor._id);
}

module.exports = { listar, obtener, crear, actualizar, eliminar };