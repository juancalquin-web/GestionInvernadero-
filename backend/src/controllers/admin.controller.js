const adminService = require('../services/admin.service');

exports.listarUsuarios = async (req, res) => res.json(await adminService.listarUsuarios());
exports.crearUsuario = async (req, res) => res.status(201).json(await adminService.crearUsuario(req.body));
exports.eliminarUsuario = async (req, res) => {
    await adminService.eliminarUsuario(req.usuario._id, req.params.id);
    res.status(204).end();
};
exports.listarInvernaderos = async (req, res) => res.json(await adminService.listarInvernaderos(req.query));