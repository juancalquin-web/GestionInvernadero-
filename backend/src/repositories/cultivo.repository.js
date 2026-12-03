const Cultivo = require('../models/Cultivo');

const escaparRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
    // Cultivos de un usuario. Filtro por tipo y orden por fecha.
    listar(usuarioId, { tipo, orden } = {}) {
        const filtro = { usuario: usuarioId };
        if (tipo) filtro.tipo = new RegExp(`^${escaparRegex(tipo)}$`, 'i');
        return Cultivo.find(filtro).sort({ fecha: orden === 'asc' ? 1 : -1 });
    },
    listarPorUsuarios: (usuarioIds) => Cultivo.find({ usuario: { $in: usuarioIds } }).sort({ fecha: -1 }),
    tiposDeUsuario: (usuarioId) => Cultivo.distinct('tipo', { usuario: usuarioId }),
    // Siempre se busca por id y dueño: así nadie toca cultivos ajenos.
    buscar: (id, usuarioId) => Cultivo.findOne({ _id: id, usuario: usuarioId }),
    crear: (datos) => Cultivo.create(datos),
    actualizar: (id, usuarioId, datos) =>
        Cultivo.findOneAndUpdate({ _id: id, usuario: usuarioId }, datos, { new: true, runValidators: true }),
    eliminar: (id, usuarioId) => Cultivo.findOneAndDelete({ _id: id, usuario: usuarioId }),
    eliminarPorUsuario: (usuarioId) => Cultivo.deleteMany({ usuario: usuarioId }),
    contar: (filtro = {}) => Cultivo.countDocuments(filtro),
    // Devuelve un Map  usuarioId -> cantidad de cultivos
    async contarPorUsuario() {
        const filas = await Cultivo.aggregate([{ $group: { _id: '$usuario', total: { $sum: 1 } } }]);
        return new Map(filas.map((f) => [String(f._id), f.total]));
    }
};