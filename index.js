const express = require('express');
const app = express();

// Middleware para parsear JSON
app.use(express.json());

// Middleware para logging de peticiones
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// Registro de rutas
app.use('/platos',       require('./routes/platos'));
app.use('/ingredientes', require('./routes/ingredientes'));
app.use('/mesas',        require('./routes/mesas'));
app.use('/ordenes',      require('./routes/ordenes'));

// Ruta raíz con información de la API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    mensaje: 'Bienvenido a la API del Restaurante',
    version: '1.0.0',
    endpoints: {
      platos:       'http://localhost:3000/platos',
      ingredientes: 'http://localhost:3000/ingredientes',
      mesas:        'http://localhost:3000/mesas',
      ordenes:      'http://localhost:3000/ordenes'
    }
  });
});

// Middleware para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    mensaje: `Ruta '${req.originalUrl}' no encontrada`
  });
});

// Middleware global de manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    mensaje: 'Error interno del servidor',
    error: err.message
  });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () =>
  console.log(`\n🍽️  API Restaurante corriendo en http://localhost:${server.address().port}\n`)
);

module.exports = app;
