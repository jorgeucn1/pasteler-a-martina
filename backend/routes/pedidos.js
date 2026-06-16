// ============================================================
//  routes/pedidos.js
//  GET  /api/pedidos  → Lista todos los pedidos con cliente
//  POST /api/pedidos  → Crea un nuevo pedido (estado = Cotizado)
// ============================================================

const express      = require('express');
const router       = express.Router();
const { getConnection } = require('../db/connection');

const ESTADOS_VALIDOS = ['Cotizado', 'Confirmado', 'En producción', 'Entregado'];

// ──────────────────────────────────────────────────────────
//  GET /api/pedidos
//  Retorna todos los pedidos con el nombre del cliente
// ──────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getConnection();

    const pedidos = db.prepare(`
      SELECT
        p.id_pedido,
        c.nombre         AS cliente,
        c.telefono,
        p.fecha_entrega,
        p.tipo_torta,
        p.ingredientes_necesarios,
        p.total_ingresos,
        p.estado
      FROM pedidos p
      JOIN clientes c ON p.id_cliente = c.id_cliente
      ORDER BY p.fecha_entrega ASC
    `).all();

    res.json({
      ok:     true,
      total:  pedidos.length,
      data:   pedidos
    });

  } catch (error) {
    console.error('Error en GET /api/pedidos:', error.message);
    res.status(500).json({ ok: false, mensaje: 'Error al obtener pedidos' });
  }
});

// ──────────────────────────────────────────────────────────
//  POST /api/pedidos
//  Crea un nuevo pedido enviado desde la app móvil.
//  Body esperado (JSON):
//  {
//    "id_cliente": 1,
//    "fecha_entrega": "2026-06-25",
//    "tipo_torta": "Torta de chocolate",
//    "ingredientes_necesarios": "Harina 500g, ...",
//    "total_ingresos": 35000,
//    "estado": "Cotizado"          ← opcional, por defecto "Cotizado"
//  }
// ──────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const {
    id_cliente,
    fecha_entrega,
    tipo_torta,
    ingredientes_necesarios,
    total_ingresos,
    estado = 'Cotizado'           // valor por defecto
  } = req.body;

  // ── Validación de campos obligatorios ──
  if (!id_cliente || !fecha_entrega || !tipo_torta || !ingredientes_necesarios || !total_ingresos) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Faltan campos obligatorios: id_cliente, fecha_entrega, tipo_torta, ingredientes_necesarios, total_ingresos'
    });
  }

  if (!ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({
      ok: false,
      mensaje: `Estado inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}`
    });
  }

  if (isNaN(total_ingresos) || Number(total_ingresos) <= 0) {
    return res.status(400).json({
      ok: false,
      mensaje: 'total_ingresos debe ser un número mayor a 0'
    });
  }

  try {
    const db = getConnection();

    // Verificar que el cliente exista
    const cliente = db.prepare('SELECT id_cliente FROM clientes WHERE id_cliente = ?').get(id_cliente);
    if (!cliente) {
      return res.status(404).json({ ok: false, mensaje: `Cliente con id ${id_cliente} no encontrado` });
    }

    const resultado = db.prepare(`
      INSERT INTO pedidos (id_cliente, fecha_entrega, tipo_torta, ingredientes_necesarios, total_ingresos, estado)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id_cliente, fecha_entrega, tipo_torta, ingredientes_necesarios, Number(total_ingresos), estado);

    res.status(201).json({
      ok:         true,
      mensaje:    'Pedido creado exitosamente',
      id_pedido:  resultado.lastInsertRowid
    });

  } catch (error) {
    console.error('Error en POST /api/pedidos:', error.message);
    res.status(500).json({ ok: false, mensaje: 'Error al crear el pedido' });
  }
});

module.exports = router;
