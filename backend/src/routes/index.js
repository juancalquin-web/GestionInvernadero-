const router = require('express').Router();
const { dbConectada } = require('../config/db');

router.get('/health', (req, res) => {
    res.json({ ok: true, baseDeDatos: dbConectada() ? 'conectada' : 'desconectada' });
});

router.use('/auth', require('./auth.routes'));
router.use('/cultivos', require('./cultivo.routes'));
router.use('/sensores', require('./sensor.routes'));
router.use('/resumen', require('./resumen.routes'));
router.use('/admin', require('./admin.routes'));

module.exports = router;