// Service: reglas del inicio de sesión.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const usuarioRepository = require('../repositories/usuario.repository');
const { texto, correo: validarCorreo } = require('../utils/validar');

async function login(body = {}) {
    const correo = validarCorreo(body.correo);
    const clave = texto(body.clave, 'La clave', 200);

    const usuario = await usuarioRepository.buscarPorCorreoConClave(correo);
    // Mismo mensaje si falla el correo o la clave, para no revelar qué cuentas existen.
    const valida = usuario && (await bcrypt.compare(clave, usuario.clave));
    if (!valida) throw new ApiError(401, 'Correo o clave incorrectos');

    const token = jwt.sign({ sub: usuario.id, rol: usuario.rol }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: process.env.JWT_EXPIRES || '8h'
    });

    // toJSON() quita el hash de la clave.
    return { token, usuario: usuario.toJSON() };
}

module.exports = { login };