const Lectura = require('../models/Lectura');

module.exports = {
    // Datos de un sensor ordenados en el tiempo.
    listarPorSensor(sensorId, { desde, hasta } = {}) {
        const filtro = { sensor: sensorId };
        if (desde || hasta) {
            filtro.fecha = {};
            if (desde) filtro.fecha.$gte = desde;
            if (hasta) filtro.fecha.$lte = hasta;
        }
        return Lectura.find(filtro).sort({ fecha: 1 });
    },
    crear: (datos) => Lectura.create(datos),
    eliminarPorSensor: (sensorId) => Lectura.deleteMany({ sensor: sensorId }),
    eliminarPorSensores: (sensorIds) => Lectura.deleteMany({ sensor: { $in: sensorIds } }),
    contar: (filtro = {}) => Lectura.countDocuments(filtro),
    // Métricas por sensor: Map sensorId -> { cantidad, promedio, minimo, maximo, ultimo, ultimaFecha }
    async estadisticas(sensorIds) {
        const filas = await Lectura.aggregate([
            { $match: { sensor: { $in: sensorIds } } },
            { $sort: { fecha: 1 } },
            {
                $group: {
                    _id: '$sensor',
                    cantidad: { $sum: 1 },
                    promedio: { $avg: '$valor' },
                    minimo: { $min: '$valor' },
                    maximo: { $max: '$valor' },
                    ultimo: { $last: '$valor' },
                    ultimaFecha: { $last: '$fecha' }
                }
            }
        ]);
        return new Map(filas.map((f) => [String(f._id), f]));
    }
};