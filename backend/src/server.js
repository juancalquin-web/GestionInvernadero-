// Punto de entrada: primero conecta a MongoDB y después enciende el servidor.
// Si la base de datos no está disponible, se muestra el error y el servidor no parte.
require('dotenv').config();

const app = require('./app');
const { conectarDB } = require('./config/db');

const PORT = process.env.PORT || 3000;

conectarDB(process.env.MONGO_URI)
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor escuchando en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('No se pudo conectar a MongoDB:', err.message);
        process.exit(1);
    });
