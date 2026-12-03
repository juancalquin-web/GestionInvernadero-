const resumenService = require('../services/resumen.service');

exports.obtener = async (req, res) => res.json(await resumenService.obtener(req.usuario));