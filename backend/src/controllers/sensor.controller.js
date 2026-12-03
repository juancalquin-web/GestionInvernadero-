const sensorService = require('../services/sensor.service');
const lecturaService = require('../services/lectura.service');

exports.listar = async (req, res) => res.json(await sensorService.listar(req.usuario._id));
exports.obtener = async (req, res) => res.json(await sensorService.obtener(req.usuario._id, req.params.id));
exports.crear = async (req, res) => res.status(201).json(await sensorService.crear(req.usuario._id, req.body));
exports.actualizar = async (req, res) =>
    res.json(await sensorService.actualizar(req.usuario._id, req.params.id, req.body));
exports.eliminar = async (req, res) => {
    await sensorService.eliminar(req.usuario._id, req.params.id);
    res.status(204).end();
};

exports.listarLecturas = async (req, res) =>
    res.json(await lecturaService.listar(req.usuario._id, req.params.id, req.query));
exports.agregarLectura = async (req, res) =>
    res.status(201).json(await lecturaService.agregar(req.usuario._id, req.params.id, req.body));