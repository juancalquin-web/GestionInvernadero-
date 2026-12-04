// Punto de entrada: primero conecta a MongoDB y después enciende el servidor.
// Si la base de datos no está disponible, se muestra el error y el servidor no parte.
require('dotenv').config();

const { poblarSiVacio } = require('./seed/seed');
const app = require('./app');
const { conectarDB } = require('./config/db');

const PORT = process.env.PORT || 3000;

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('Faltan MONGO_URI o JWT_SECRET en el archivo .env');
    process.exit(1);
}

conectarDB(process.env.MONGO_URI)
    .then(async () => {
        const poblado = await poblarSiVacio();
        if (poblado) {
            console.log('Base de datos poblada automáticamente:', poblado);
        }
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('No se pudo conectar a MongoDB:', err.message);
        process.exit(1);
    });
