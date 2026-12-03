// Controller: traduce HTTP <-> service.
const authService = require('../services/auth.service');

exports.login = async (req, res) => {
    res.json(await authService.login(req.body));
};

// La sesión es un token (JWT) sin estado en el servidor: cerrar sesión es que el frontend lo descarte.
exports.logout = (req, res) => {
    res.json({ ok: true });
};

exports.me = (req, res) => {
    res.json(req.usuario);
};