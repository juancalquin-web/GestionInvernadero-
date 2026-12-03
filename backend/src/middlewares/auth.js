const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const usuarioRepository = require('../repositories/usuario.repository');

// Exige un token válido en la cabecera:  Authorization: Bearer <token>
// Además comprueba que la cuenta siga existiendo.
async function autenticar(req, res, next) {
    const [tipo, token] = (req.headers.authorization || '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new ApiError(401, 'Debes iniciar sesión');

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        throw new ApiError(401, 'La sesión expiró o el token no es válido');
    }

    const usuario = await usuarioRepository.buscarPorId(payload.sub);
    if (!usuario) throw new ApiError(401, 'La cuenta ya no existe');

    req.usuario = usuario;
    next();
}

// Restringe una ruta a ciertos roles: soloRol('admin'), soloRol('usuario')
function soloRol(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.usuario.rol)) throw new ApiError(403, 'No tienes permiso para esta acción');
        next();
    };
}

module.exports = { autenticar, soloRol };