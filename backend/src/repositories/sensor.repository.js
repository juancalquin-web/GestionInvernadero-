const Sensor = require('../models/Sensor');

module.exports = {
    listar: (usuarioId) => Sensor.find({ usuario: usuarioId }).sort({ nombre: 1 }),
    listarPorUsuarios: (usuarioIds) => Sensor.find({ usuario: { $in: usuarioIds } }).sort({ nombre: 1 }),
    idsDeUsuario: (usuarioId) => Sensor.distinct('_id', { usuario: usuarioId }),
    buscar: (id, usuarioId) => Sensor.findOne({ _id: id, usuario: usuarioId }),
    crear: (datos) => Sensor.create(datos),
    actualizar: (id, usuarioId, datos) =>
        Sensor.findOneAndUpdate({ _id: id, usuario: usuarioId }, datos, { new: true, runValidators: true }),
    eliminar: (id, usuarioId) => Sensor.findOneAndDelete({ _id: id, usuario: usuarioId }),
    eliminarPorUsuario: (usuarioId) => Sensor.deleteMany({ usuario: usuarioId }),
    contar: (filtro = {}) => Sensor.countDocuments(filtro),
    async contarPorUsuario() {
        const filas = await Sensor.aggregate([{ $group: { _id: '$usuario', total: { $sum: 1 } } }]);
        return new Map(filas.map((f) => [String(f._id), f.total]));
    }
};