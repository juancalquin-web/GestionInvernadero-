const mongoose = require('mongoose');

const esquema = new mongoose.Schema({
    sensor: { type: mongoose.Schema.Types.ObjectId, ref: 'Sensor', required: true },
    fecha: { type: Date, required: true },
    valor: { type: Number, required: true }
});

esquema.index({ sensor: 1, fecha: 1 });

module.exports = mongoose.model('Lectura', esquema);