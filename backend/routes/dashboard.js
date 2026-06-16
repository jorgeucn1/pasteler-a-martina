// ============================================================
//  routes/dashboard.js
//  GET /api/dashboard
//  Retorna en una sola llamada las 3 métricas del negocio:
//    1. pedidos_semana   → pedidos de la semana en curso
//    2. ingresos_mes     → ingresos del mes (solo Entregados)
//    3. alertas_stock    → insumos bajo umbral crítico
// ============================================================

const express           = require('express');
const router            = express.Router();
const { getConnection } = require('../db/connection');

router.get('/', (req, res) => {
  try {
    const db = getConnection();

    // ── 1. Pedidos de la semana en curso ──────────────────
    const pedidosSemana = db.prepare(`
      SELECT
        p.id_pedido,
        c.nombre     AS cliente,
        p.fecha_entrega,
        p.tipo_torta,
        p.total_ingresos,
        p.estado
      FROM pedidos p
      JOIN clientes c ON p.id_cliente = c.id_cliente
      WHERE p.fecha_entrega
        BETWEEN date('now', '-6 days') AND date('now', '+6 days')
      ORDER BY p.fecha_entrega ASC
    `).all();

    // ── 2. Ingresos del mes actual (solo pedidos Entregados) ──
    const ingresosMes = db.prepare(`
      SELECT
        strftime('%Y-%m', fecha_entrega) AS mes,
        COUNT(*)                          AS total_pedidos,
        SUM(total_ingresos)               AS ingresos_totales
      FROM pedidos
      WHERE estado = 'Entregado'
        AND strftime('%Y-%m', fecha_entrega) = strftime('%Y-%m', 'now')
      GROUP BY mes
    `).get();

    // ── 3. Alertas de stock bajo ──────────────────────────
    const alertasStock = db.prepare(`
      SELECT
        id_insumo,
        nombre_ingrediente,
        stock_actual,
        unidad_medida,
        CASE
          WHEN unidad_medida = 'unidades' AND stock_actual < 10   THEN 'STOCK BAJO'
          WHEN unidad_medida != 'unidades' AND stock_actual < 1.0 THEN 'STOCK BAJO'
          ELSE 'OK'
        END AS alerta
      FROM inventario
      WHERE
        (unidad_medida = 'unidades'  AND stock_actual < 10)
        OR (unidad_medida != 'unidades' AND stock_actual < 1.0)
      ORDER BY stock_actual ASC
    `).all();

    res.json({
      ok: true,
      dashboard: {
        pedidos_semana: {
          total: pedidosSemana.length,
          data:  pedidosSemana
        },
        ingresos_mes: ingresosMes ?? {
          mes:             null,
          total_pedidos:   0,
          ingresos_totales: 0
        },
        alertas_stock: {
          total_alertas: alertasStock.length,
          data:          alertasStock
        }
      }
    });

  } catch (error) {
    console.error('Error en GET /api/dashboard:', error.message);
    res.status(500).json({ ok: false, mensaje: 'Error al obtener métricas del dashboard' });
  }
});

module.exports = router;
