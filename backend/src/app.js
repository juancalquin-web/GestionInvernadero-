// Configuración de Express: entrega las páginas del frontend y (en los siguientes pasos) la API.
const path = require('path');
const express = require('express');
const { dbConectada } = require('./config/db');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');
const cors = require('cors');

const app = express();
app.use(cors());

// Permite leer el cuerpo de las peticiones en formato JSON (lo usarán login y CRUD).
app.use(express.json());

// ---------------------- API ----------------------
// Ruta de prueba para saber si el servidor y la base de datos están funcionando.
app.get('/api/health', (req, res) => {
    res.json({
        ok: true,
        baseDeDatos: dbConectada() ? 'conectada' : 'desconectada'
    });
});
app.use('/api', rutaNoEncontrada); // Todas las rutas /api que no existan caen aquí.

// ------------------- Frontend --------------------
// Carpeta raíz del proyecto (donde están Vistas, CSS, JS, Icons).
const raiz = path.join(__dirname, '..', '..');

// Solo se publican las carpetas del frontend. No se publica toda la raíz para que
// nadie pueda descargar backend/ (con el .env) ni datos/ (que tiene contraseñas de prueba).
app.use('/Vistas', express.static(path.join(raiz, 'Vistas')));
app.use('/CSS', express.static(path.join(raiz, 'CSS')));
app.use('/JS', express.static(path.join(raiz, 'JS')));
app.use('/Icons', express.static(path.join(raiz, 'Icons')));

app.get('/', (req, res) => res.sendFile(path.join(raiz, 'index.html')));
app.get('/manifest.json', (req, res) => res.sendFile(path.join(raiz, 'manifest.json')));
app.get('/sw.js', (req, res) => res.sendFile(path.join(raiz, 'sw.js')));

app.use(manejarErrores); 

module.exports = app;
