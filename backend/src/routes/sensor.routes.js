const router = require('express').Router();
const { autenticar, soloRol } = require('../middlewares/auth');
const controller = require('../controllers/sensor.controller');

router.use(autenticar, soloRol('usuario'));

router.get('/', controller.listar);
router.post('/', controller.crear);
router.get('/:id', controller.obtener);
router.put('/:id', controller.actualizar);
router.delete('/:id', controller.eliminar);

// Datos de un sensor, para el gráfico
router.get('/:id/lecturas', controller.listarLecturas);   
router.post('/:id/lecturas', controller.agregarLectura);

module.exports = router;