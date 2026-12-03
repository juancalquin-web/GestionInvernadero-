const cultivoService = require('../services/cultivo.service');

exports.listar = async (req, res) => res.json(await cultivoService.listar(req.usuario._id, req.query));
exports.tipos = async (req, res) => res.json(await cultivoService.tipos(req.usuario._id));
exports.obtener = async (req, res) => res.json(await cultivoService.obtener(req.usuario._id, req.params.id));
exports.crear = async (req, res) => res.status(201).json(await cultivoService.crear(req.usuario._id, req.body));
exports.actualizar = async (req, res) =>
    res.json(await cultivoService.actualizar(req.usuario._id, req.params.id, req.body));
exports.eliminar = async (req, res) => {
    await cultivoService.eliminar(req.usuario._id, req.params.id);
    res.status(204).end();
};