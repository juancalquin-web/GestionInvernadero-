// Carga los datos base de datos a MongoDB (usuarios, cultivos, sensores y lecturas).
// (usuarios, cultivos, sensores y lecturas). Las claves se guardan con hash bcrypt.
//   npm run seed   -> limpia todo y vuelve a cargar los datos desde cero.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Cultivo = require('../models/Cultivo');
const Sensor = require('../models/Sensor');
const Lectura = require('../models/Lectura');

const carpetaDatos = path.join(__dirname, '..', '..', '..', 'datos');

function leer(archivo) {
    const contenido = fs.readFileSync(path.join(carpetaDatos, archivo), 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(contenido);
}

async function poblar() {
    await Promise.all([Lectura.deleteMany({}), Sensor.deleteMany({}), Cultivo.deleteMany({}), Usuario.deleteMany({})]);

    // Usuarios (el id numérico del JSON se traduce al _id que crea Mongo)
    const idUsuario = new Map();
    for (const u of leer('usuarios.json')) {
        const creado = await Usuario.create({
            nombre: u.nombre,
            correo: u.correo,
            clave: await bcrypt.hash(u.clave, 10),
            rol: u.rol === 'admin' ? 'admin' : 'usuario'
        });
        idUsuario.set(u.id, creado._id);
    }

    const cultivos = await Cultivo.insertMany(
        leer('cultivos.json').map((c) => ({
            usuario: idUsuario.get(c.usuarioId),
            nombre: c.nombre,
            tipo: c.tipo,
            fecha: new Date(c.fecha),
            estacional: c.estacional
        }))
    );

    const sensores = await Sensor.insertMany(
        leer('sensores.json').map((s) => ({
            usuario: idUsuario.get(s.usuarioId),
            nombre: s.nombre,
            descripcion: s.descripcion,
            unidad: s.unidad,
            estado: s.estado
        }))
    );
    const idSensor = new Map(sensores.map((s) => [s.nombre, s._id]));

    // Las lecturas del JSON identifican al sensor por su nombre.
    const lecturas = await Lectura.insertMany(
        leer('lecturas.json')
            .filter((l) => idSensor.has(l.sensor))
            .map((l) => ({ sensor: idSensor.get(l.sensor), fecha: new Date(l.fecha), valor: l.valor }))
    );

    return { usuarios: idUsuario.size, cultivos: cultivos.length, sensores: sensores.length, lecturas: lecturas.length };
}

// Al iniciar el servidor: si la base está vacía, se llena sola.
async function poblarSiVacio() {
    if ((await Usuario.countDocuments()) > 0) return null;
    return poblar();
}

module.exports = { poblar, poblarSiVacio };

// Ejecución directa:  npm run seed
if (require.main === module) {
    require('dotenv').config();
    const mongoose = require('mongoose');
    const { conectarDB } = require('../config/db');
    conectarDB(process.env.MONGO_URI)
        .then(poblar)
        .then((r) => {
            console.log('Base de datos poblada:', r);
            return mongoose.disconnect();
        })
        .catch((err) => {
            console.error('Error al poblar la base de datos:', err.message);
            process.exit(1);
        });
}