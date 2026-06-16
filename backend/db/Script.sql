-- ============================================================
--  Dulce Descontrol - Base de Datos Relacional
--  Sistema de Gestión Operacional - Pastelería de Martina
--  Ingeniería Comercial UCN | Fase 2: Implementación
-- ============================================================

-- ============================================================
--  DDL - DEFINICIÓN DE TABLAS
-- ============================================================

CREATE TABLE clientes (
    id_cliente   INTEGER      PRIMARY KEY AUTOINCREMENT,
    nombre       VARCHAR(100) NOT NULL,
    telefono     VARCHAR(20)  NOT NULL
);

CREATE TABLE pedidos (
    id_pedido              INTEGER      PRIMARY KEY AUTOINCREMENT,
    id_cliente             INTEGER      NOT NULL,
    fecha_entrega          DATE         NOT NULL,
    tipo_torta             VARCHAR(100) NOT NULL,
    ingredientes_necesarios TEXT        NOT NULL,
    total_ingresos         DECIMAL(10,2) NOT NULL,
    estado                 VARCHAR(20)  NOT NULL,
    CONSTRAINT fk_cliente
        FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    CONSTRAINT chk_estado
        CHECK (estado IN ('Cotizado', 'Confirmado', 'En producción', 'Entregado'))
);

CREATE TABLE inventario (
    id_insumo          INTEGER      PRIMARY KEY AUTOINCREMENT,
    nombre_ingrediente VARCHAR(100) NOT NULL,
    stock_actual       DECIMAL(10,3) NOT NULL,
    unidad_medida      VARCHAR(20)  NOT NULL
);

-- ============================================================
--  DML - INSERCIÓN DE DATOS DE PRUEBA
-- ============================================================

-- Clientes
INSERT INTO clientes (nombre, telefono) VALUES
    ('Valentina Morales',  '+56 9 8123 4567'),
    ('Carla Fuentes',      '+56 9 7654 3210'),
    ('Jorge Sepúlveda',    '+56 9 9234 5678'),
    ('Amanda Ríos',        '+56 9 6345 7890'),
    ('Tomás Castillo',     '+56 9 5456 8901');

-- Pedidos (simulan la semana actual y distintos estados para el dashboard)
INSERT INTO pedidos (id_cliente, fecha_entrega, tipo_torta, ingredientes_necesarios, total_ingresos, estado) VALUES
    (1, '2026-06-16', 'Torta de chocolate 3 pisos',
        'Harina 500g, Mantequilla 300g, Azúcar 400g, Huevos 6u, Cacao 200g, Crema 500ml',
        35000, 'En producción'),

    (2, '2026-06-17', 'Torta de frambuesa y manjar',
        'Harina 400g, Mantequilla 250g, Azúcar 350g, Huevos 4u, Frambuesa 300g, Manjar 400g',
        28000, 'Confirmado'),

    (3, '2026-06-18', 'Cheesecake de maracuyá',
        'Galleta 200g, Mantequilla 100g, Queso crema 600g, Azúcar 200g, Maracuyá 250g, Huevos 3u',
        22000, 'Cotizado'),

    (4, '2026-06-14', 'Torta de vainilla con frutos rojos',
        'Harina 450g, Mantequilla 280g, Azúcar 380g, Huevos 5u, Vainilla 10ml, Frutos rojos 250g',
        30000, 'Entregado'),

    (5, '2026-06-19', 'Torta red velvet 2 pisos',
        'Harina 480g, Mantequilla 260g, Azúcar 420g, Huevos 5u, Cacao 80g, Colorante rojo 20ml, Queso crema 400g',
        38000, 'Confirmado');

-- Inventario (stocks bajos marcados para generar alertas de stock en dashboard)
INSERT INTO inventario (nombre_ingrediente, stock_actual, unidad_medida) VALUES
    ('Harina',        2.500,  'kg'),
    ('Mantequilla',   0.800,  'kg'),   -- ⚠ stock bajo
    ('Azúcar',        3.200,  'kg'),
    ('Huevos',        12.000, 'unidades'),
    ('Cacao en polvo', 0.350, 'kg'),   -- ⚠ stock bajo
    ('Queso crema',   0.600,  'kg'),
    ('Crema de leche', 1.000, 'litros'),
    ('Vainilla',      0.050,  'litros'),-- ⚠ stock bajo
    ('Manjar',        1.200,  'kg'),
    ('Frambuesa',     0.400,  'kg');

-- ============================================================
--  VISTAS OPERACIONALES (apoyo al dashboard de Martina)
-- ============================================================

-- Pedidos de la semana en curso
CREATE VIEW v_pedidos_semana AS
SELECT
    p.id_pedido,
    c.nombre          AS cliente,
    c.telefono,
    p.fecha_entrega,
    p.tipo_torta,
    p.total_ingresos,
    p.estado
FROM pedidos p
JOIN clientes c ON p.id_cliente = c.id_cliente
WHERE p.fecha_entrega BETWEEN date('now', 'weekday 0', '-6 days') AND date('now', 'weekday 0');

-- Ingresos del mes actual
CREATE VIEW v_ingresos_mes AS
SELECT
    strftime('%Y-%m', fecha_entrega) AS mes,
    COUNT(*)                          AS total_pedidos,
    SUM(total_ingresos)               AS ingresos_totales
FROM pedidos
WHERE estado = 'Entregado'
  AND strftime('%Y-%m', fecha_entrega) = strftime('%Y-%m', 'now')
GROUP BY mes;

-- Alertas de stock bajo (umbral: menos de 1 kg / litro / 10 unidades)
CREATE VIEW v_alertas_stock AS
SELECT
    id_insumo,
    nombre_ingrediente,
    stock_actual,
    unidad_medida,
    CASE
        WHEN unidad_medida = 'unidades' AND stock_actual < 10 THEN 'STOCK BAJO'
        WHEN unidad_medida != 'unidades' AND stock_actual < 1.0  THEN 'STOCK BAJO'
        ELSE 'OK'
    END AS alerta
FROM inventario
WHERE
    (unidad_medida = 'unidades' AND stock_actual < 10)
    OR (unidad_medida != 'unidades' AND stock_actual < 1.0);
