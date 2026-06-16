// ============================================================
//  app.js  —  Servidor principal
//  Dulce Descontrol | Backend API REST
//  Puerto: 5000
// ============================================================

const express  = require('express');
const cors     = require('cors');

const pedidosRouter   = require('./routes/pedidos');
const dashboardRouter = require('./routes/dashboard');

const app  = express();
const PORT = 5000;

// ── Middlewares globales ───────────────────────────────────
app.use(cors());               // Permite peticiones del frontend/app móvil
app.use(express.json());       // Parsea body en formato JSON

// ── Rutas ─────────────────────────────────────────────────
app.use('/api/pedidos',   pedidosRouter);
app.use('/api/dashboard', dashboardRouter);

// ── Ruta raíz (health check) ──────────────────────────────
app.get('/', (req, res) => {
  res.json({
    mensaje:  '🎂 API Dulce Descontrol activa',
    version:  '1.0.0',
    endpoints: {
      pedidos:   'GET | POST /api/pedidos',
      dashboard: 'GET /api/dashboard'
    }
  });
});

// ── Ruta no encontrada (404) ──────────────────────────────
app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: `Ruta ${req.path} no encontrada` });
});

// ── Inicio del servidor ───────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎂  Dulce Descontrol Backend corriendo en http://localhost:${PORT}`);
  console.log(`    → GET  http://localhost:${PORT}/api/pedidos`);
  console.log(`    → POST http://localhost:${PORT}/api/pedidos`);
  console.log(`    → GET  http://localhost:${PORT}/api/dashboard\n`);
});

module.exports = app;
