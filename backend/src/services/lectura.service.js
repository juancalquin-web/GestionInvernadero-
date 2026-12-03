const v = require('../utils/validar');
const sensorService = require('./sensor.service');
const lecturaRepository = require('../repositories/lectura.repository');

// Formato que recibe el frontend:  { id, sensor: "<nombre del sensor>", sensorId, fecha, valor }
const formatear = (lectura, sensor) => ({
    id: lectura.id,
    sensor: sensor.nombre,
    sensorId: sensor.id,
    fecha: lectura.fecha.toISOString(),
    valor: lectura.valor
});

async function listar(usuarioId, sensorId, query = {}) {
    const sensor = await sensorService.obtener(usuarioId, sensorId); // verifica que sea suyo
    const rango = {};
    if (query.desde) rango.desde = v.fecha(String(query.desde), 'La fecha "desde"');
    if (query.hasta) rango.hasta = v.fecha(String(query.hasta), 'La fecha "hasta"');
    const lecturas = await lecturaRepository.listarPorSensor(sensor._id, rango);
    return lecturas.map((l) => formatear(l, sensor));
}

// Registrar un dato nuevo de un sensor.
async function agregar(usuarioId, sensorId, body) {
    const sensor = await sensorService.obtener(usuarioId, sensorId);
    const datos = v.construir(
        body,
        { valor: (x) => v.numero(x, 'El valor'), fecha: (x) => v.fecha(x, 'La fecha de captación') },
        { opcionales: ['fecha'] }
    );
    const lectura = await lecturaRepository.crear({
        sensor: sensor._id,
        valor: datos.valor,
        fecha: datos.fecha || new Date()
    });
    return formatear(lectura, sensor);
}

module.exports = { listar, agregar };