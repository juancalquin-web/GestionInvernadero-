const ApiError = require('../utils/ApiError');
const v = require('../utils/validar');
const cultivoRepository = require('../repositories/cultivo.repository');

const reglas = {
    nombre: (x) => v.texto(x, 'El nombre', 80),
    tipo: (x) => v.texto(x, 'El tipo', 40),
    fecha: (x) => v.fecha(x, 'La fecha de cultivo'),
    estacional: (x) => v.booleano(x, 'Estacional')
};

const listar = (usuarioId, query = {}) =>
    cultivoRepository.listar(usuarioId, {
        tipo: typeof query.tipo === 'string' ? query.tipo.trim() : undefined,
        orden: query.orden === 'asc' ? 'asc' : 'desc'
    });

const tipos = (usuarioId) => cultivoRepository.tiposDeUsuario(usuarioId);

async function obtener(usuarioId, id) {
    const cultivo = await cultivoRepository.buscar(id, usuarioId);
    if (!cultivo) throw new ApiError(404, 'Cultivo no encontrado');
    return cultivo;
}

function crear(usuarioId, body) {
    const datos = v.construir(body, reglas);
    return cultivoRepository.crear({ ...datos, usuario: usuarioId });
}

async function actualizar(usuarioId, id, body) {
    const datos = v.construir(body, reglas, { parcial: true });
    const cultivo = await cultivoRepository.actualizar(id, usuarioId, datos);
    if (!cultivo) throw new ApiError(404, 'Cultivo no encontrado');
    return cultivo;
}

async function eliminar(usuarioId, id) {
    const cultivo = await cultivoRepository.eliminar(id, usuarioId);
    if (!cultivo) throw new ApiError(404, 'Cultivo no encontrado');
}

module.exports = { listar, tipos, obtener, crear, actualizar, eliminar };