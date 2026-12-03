const router = require('express').Router();
const { autenticar } = require('../middlewares/auth');
const controller = require('../controllers/resumen.controller');

// Usuario: su resumen. Administrador: resumen global.
router.get('/', autenticar, controller.obtener);

module.exports = router;