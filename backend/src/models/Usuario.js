const mongoose = require('mongoose');
const transformar = require('./transformar');

const esquema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
    clave: { type: String, required: true, select: false },
    rol: { type: String, enum: ['usuario', 'admin'], default: 'usuario' }
}, {
    toJSON: {
        transform(doc, ret) {
            delete ret.clave;
            return transformar(doc, ret);
        }
    }
});

module.exports = mongoose.model('Usuario', esquema);