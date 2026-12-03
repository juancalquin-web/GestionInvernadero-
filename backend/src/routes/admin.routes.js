const router = require('express').Router();
const { autenticar, soloRol } = require('../middlewares/auth');
const controller = require('../controllers/admin.controller');

router.use(autenticar, soloRol('admin'));

router.get('/usuarios', controller.listarUsuarios);
router.post('/usuarios', controller.crearUsuario);
router.delete('/usuarios/:id', controller.eliminarUsuario);
router.get('/invernaderos', controller.listarInvernaderos);   

module.exports = router;