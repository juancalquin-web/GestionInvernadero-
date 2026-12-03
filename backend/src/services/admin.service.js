const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const v = require('../utils/validar');
const usuarioRepository = require('../repositories/usuario.repository');
const cultivoRepository = require('../repositories/cultivo.repository');
const sensorRepository = require('../repositories/sensor.repository');
const lecturaRepository = require('../repositories/lectura.repository');

const LARGO_MIN_CLAVE = 6;

// Lista global de usuarios, con la cantidad de cultivos y sensores de cada uno.
async function listarUsuarios() {
    const [usuarios, cultivos, sensores] = await Promise.all([
        usuarioRepository.listar(),
        cultivoRepository.contarPorUsuario(),
        sensorRepository.contarPorUsuario()
    ]);
    return usuarios.map((u) => ({
        ...u.toJSON(),
        cantidadCultivos: cultivos.get(String(u._id)) || 0,
        cantidadSensores: sensores.get(String(u._id)) || 0
    }));
}

// Crea un usuario nuevo. Su invernadero parte vacío.
async function crearUsuario(body) {
    const datos = v.construir(
        body,
        {
            nombre: (x) => v.texto(x, 'El nombre', 80),
            correo: v.correo,
            clave: (x) => {
                const clave = v.texto(x, 'La clave', 200);
                if (clave.length < LARGO_MIN_CLAVE) {
                    throw new ApiError(400, `La clave debe tener al menos ${LARGO_MIN_CLAVE} caracteres`);
                }
                return clave;
            },
            rol: (x) => v.opcion(x, 'El rol', ['usuario', 'admin'])
        },
        { opcionales: ['rol'] }
    );
    const usuario = await usuarioRepository.crear({
        ...datos,
        clave: await bcrypt.hash(datos.clave, 10)
    });
    return usuario.toJSON();
}

// Elimina la cuenta y todo lo asociado.
async function eliminarUsuario(adminId, id) {
    const usuario = await usuarioRepository.buscarPorId(id);
    if (!usuario) throw new ApiError(404, 'Usuario no encontrado');
    if (usuario.rol === 'admin') throw new ApiError(403, 'No se pueden eliminar cuentas de administrador');

    const sensorIds = await sensorRepository.idsDeUsuario(usuario._id);
    await lecturaRepository.eliminarPorSensores(sensorIds);
    await sensorRepository.eliminarPorUsuario(usuario._id);
    await cultivoRepository.eliminarPorUsuario(usuario._id);
    await usuarioRepository.eliminar(usuario._id);
}

// Invernaderos de todos los usuarios.
async function listarInvernaderos({ usuarioId } = {}) {
    let usuarios;
    if (usuarioId) {
        const u = await usuarioRepository.buscarPorId(usuarioId);
        if (!u || u.rol !== 'usuario') throw new ApiError(404, 'Usuario no encontrado');
        usuarios = [u];
    } else {
        usuarios = await usuarioRepository.listar({ rol: 'usuario' });
    }

    const ids = usuarios.map((u) => u._id);
    const [cultivos, sensores] = await Promise.all([
        cultivoRepository.listarPorUsuarios(ids),
        sensorRepository.listarPorUsuarios(ids)
    ]);

    return usuarios.map((u) => ({
        usuario: u.toJSON(),
        cultivos: cultivos.filter((c) => String(c.usuario) === String(u._id)),
        sensores: sensores.filter((s) => String(s.usuario) === String(u._id))
    }));
}

module.exports = { listarUsuarios, crearUsuario, eliminarUsuario, listarInvernaderos };