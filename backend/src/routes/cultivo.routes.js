const router = require('express').Router();
const { autenticar, soloRol } = require('../middlewares/auth');
const controller = require('../controllers/cultivo.controller');

router.use(autenticar, soloRol('usuario'));

router.get('/', controller.listar);          
router.get('/tipos', controller.tipos);      
router.post('/', controller.crear);
router.get('/:id', controller.obtener);
router.put('/:id', controller.actualizar);
router.delete('/:id', controller.eliminar);

module.exports = router;