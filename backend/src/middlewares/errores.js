const ApiError = require('../utils/ApiError');

// Cualquier ruta /api que no exista.
function rutaNoEncontrada(req, res) {
    res.status(404).json({ error: 'Ruta no encontrada' });
}

// Middleware final: todos los errores salen con el mismo formato.
function manejarErrores(err, req, res, next) {
    if (res.headersSent) return next(err);

    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({ error: err.message });
    }
    if (err.name === 'ValidationError') {
        const mensajes = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ error: mensajes.join('. ') });
    }
    if (err.name === 'CastError') {
        return res.status(400).json({ error: 'El identificador enviado no es válido' });
    }
    if (err.code === 11000) {
        const campo = Object.keys(err.keyPattern || {})[0] || 'valor';
        return res.status(409).json({ error: `Ya existe un registro con ese ${campo}` });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El JSON enviado no es válido' });
    }

    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { rutaNoEncontrada, manejarErrores };