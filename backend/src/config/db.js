// Conexión a MongoDB usando mongoose.
// Se deja en un archivo aparte para que el resto del backend no tenga que saber cómo se conecta.
const mongoose = require('mongoose');

async function conectarDB(uri) {
    if (!uri) {
        throw new Error('Falta MONGO_URI en el archivo .env');
    }
    await mongoose.connect(uri);
    console.log('MongoDB conectado:', mongoose.connection.name);
}

// true si la conexión está activa (readyState 1 = conectado).
function dbConectada() {
    return mongoose.connection.readyState === 1;
}

module.exports = { conectarDB, dbConectada };
