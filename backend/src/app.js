// Configuración de Express: entrega las páginas del frontend y la API.
const path = require('path');
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');

const app = express();
app.use(cors());

// Permite leer el cuerpo de las peticiones en formato JSON (lo usarán login y CRUD).
app.use(express.json());

// ---------------------- API ----------------------
app.use('/api', routes);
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

// Siempre al final: formatea todos los errores como { error: "mensaje" }.
app.use(manejarErrores);

module.exports = app;