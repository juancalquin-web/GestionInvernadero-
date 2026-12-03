// Repository: Maneja todas las consultas a Mongo para usuarios.
const Usuario = require('../models/Usuario');

module.exports = {
    // Incluye el hash de la clave.
    buscarPorCorreoConClave: (correo) => Usuario.findOne({ correo }).select('+clave'),
    buscarPorId: (id) => Usuario.findById(id),
    listar: (filtro = {}) => Usuario.find(filtro).sort({ nombre: 1 }),
    crear: (datos) => Usuario.create(datos),
    eliminar: (id) => Usuario.findByIdAndDelete(id),
    contar: (filtro = {}) => Usuario.countDocuments(filtro)
};