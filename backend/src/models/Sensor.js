const mongoose = require('mongoose');
const transformar = require('./transformar');

const esquema = new mongoose.Schema({
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    nombre: { type: String, required: true, unique: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    unidad: { type: String, required: true, trim: true },
    estado: { type: String, enum: ['Activo', 'Desconectado', 'Mantenimiento'], default: 'Activo' }
}, {
    toJSON: { transform: transformar }
});

module.exports = mongoose.model('Sensor', esquema);