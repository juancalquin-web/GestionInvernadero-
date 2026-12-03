const router = require('express').Router();
const { autenticar } = require('../middlewares/auth');
const controller = require('../controllers/auth.controller');

router.post('/login', controller.login);
router.post('/logout', autenticar, controller.logout);
router.get('/me', autenticar, controller.me);

module.exports = router;