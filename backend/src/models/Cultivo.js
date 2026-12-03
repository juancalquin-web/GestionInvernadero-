const mongoose = require('mongoose');
const transformar = require('./transformar');

const esquema = new mongoose.Schema({
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    nombre: { type: String, required: true, trim: true },
    tipo: { type: String, required: true, trim: true },       // Flor, Árbol, Alimentario, etc.
    fecha: { type: Date, required: true },                    // fecha de cultivo
    estacional: { type: Boolean, required: true }
}, {
    toJSON: {
        transform(doc, ret) {
            if (ret.fecha instanceof Date) ret.fecha = ret.fecha.toISOString().slice(0, 10);
            return transformar(doc, ret);
        }
    }
});

module.exports = mongoose.model('Cultivo', esquema);