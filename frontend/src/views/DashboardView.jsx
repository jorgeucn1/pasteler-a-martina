// ============================================================
//  src/views/DashboardView.jsx
//  Panel administrativo de Martina: KPIs + tabla de órdenes
// ============================================================

import { useState, useEffect, useCallback } from 'react'
import { fetchPedidos, fetchDashboard } from '../api/api'

// ── Utilidades ───────────────────────────────────────────────
const formatCLP = (n) => `$${Number(n ?? 0).toLocaleString('es-CL')}`

const formatFecha = (s) =>
  new Date(s + 'T12:00:00').toLocaleDateString('es-CL', {
    day: '2-digit', month: 'short', year: 'numeric',
  })

const HOY = new Date().toLocaleDateString('es-CL', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
})

// ── Colores por estado ────────────────────────────────────────
const BADGE_CLASE = {
  'Cotizado':      'bg-gray-100    text-gray-600   border border-gray-200',
  'Confirmado':    'bg-blue-50     text-blue-700   border border-blue-200',
  'En producción': 'bg-orange-50   text-orange-700 border border-orange-200',
  'Entregado':     'bg-green-50    text-green-700  border border-green-200',
}

const ESTADOS = ['Todos', 'Cotizado', 'Confirmado', 'En producción', 'Entregado']

// ── Componente KPI Card ───────────────────────────────────────
function KpiCard({ titulo, valor, sub, icono, borde, subColor = 'text-gray-400' }) {
  return (
    <div className={`bg-white rounded-2xl p-5 shadow-sm border-l-4 ${borde} flex items-start justify-between`}>
      <div className="min-w-0 flex-1 pr-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{titulo}</p>
        <p className="text-2xl font-bold text-gray-800 leading-tight truncate">{valor}</p>
        {sub && <p className={`text-xs mt-1 leading-snug ${subColor}`}>{sub}</p>}
      </div>
      <span className="text-2xl flex-shrink-0">{icono}</span>
    </div>
  )
}

// ── Esqueleto de carga ────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm animate-pulse">
      <div className="h-3 bg-gray-100 rounded w-1/2 mb-3" />
      <div className="h-7 bg-gray-100 rounded w-1/3 mb-2" />
      <div className="h-2.5 bg-gray-100 rounded w-2/3" />
    </div>
  )
}

// ── Vista principal ───────────────────────────────────────────
export default function DashboardView() {
  const [pedidos, setPedidos]     = useState([])
  const [dash,    setDash]        = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error,   setError]       = useState(null)
  const [filtro,  setFiltro]      = useState('Todos')
  const [lastSync, setLastSync]   = useState(null)

  const cargarDatos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, d] = await Promise.all([fetchPedidos(), fetchDashboard()])
      setPedidos(p)
      setDash(d)
      setLastSync(new Date().toLocaleTimeString('es-CL'))
    } catch {
      setError('No se pudo conectar. Verifica que el backend esté corriendo en el puerto 5000.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { cargarDatos() }, [cargarDatos])

  const pedidosFiltrados = filtro === 'Todos'
    ? pedidos
    : pedidos.filter((p) => p.estado === filtro)

  const alertas = dash?.alertas_stock

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">🎂 Panel de Martina</h1>
          <p className="text-xs text-gray-400 capitalize mt-0.5">{HOY}</p>
        </div>
        <div className="flex items-center gap-3">
          {lastSync && (
            <span className="hidden sm:block text-xs text-gray-400">
              Actualizado {lastSync}
            </span>
          )}
          <button
            onClick={cargarDatos}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500
                       hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className={loading ? 'animate-spin inline-block' : ''}>🔄</span>
            Actualizar
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">

        {/* ── Error global ───────────────────────────────────── */}
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700 flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="font-medium">Error de conexión</p>
              <p className="text-red-500 text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* ── KPI Cards ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {loading ? (
            <>{[1,2,3].map(i => <SkeletonCard key={i} />)}</>
          ) : dash ? (
            <>
              <KpiCard
                titulo="Pedidos esta semana"
                valor={dash.pedidos_semana.total}
                sub="órdenes activas y entregadas"
                icono="📋"
                borde="border-blue-400"
              />
              <KpiCard
                titulo="Ingresos del mes"
                valor={formatCLP(dash.ingresos_mes?.ingresos_totales)}
                sub={`${dash.ingresos_mes?.total_pedidos ?? 0} pedidos entregados`}
                icono="💰"
                borde="border-green-400"
              />
              <KpiCard
                titulo="Alertas de insumos"
                valor={alertas?.total_alertas ?? 0}
                sub={
                  alertas?.total_alertas > 0
                    ? alertas.data.map(a => a.nombre_ingrediente).join(' · ')
                    : 'Stock en orden ✓'
                }
                subColor={alertas?.total_alertas > 0 ? 'text-amber-600' : 'text-green-500'}
                icono={alertas?.total_alertas > 0 ? '⚠️' : '✅'}
                borde={alertas?.total_alertas > 0 ? 'border-amber-400' : 'border-green-400'}
              />
            </>
          ) : null}
        </div>

        {/* ── Alertas de stock expandidas ────────────────────── */}
        {!loading && alertas?.total_alertas > 0 && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
              <span>⚠️</span> Insumos con stock crítico — Revisar antes del próximo pedido
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {alertas.data.map((a) => (
                <div key={a.id_insumo} className="bg-white rounded-xl p-3 border border-amber-100 text-center shadow-sm">
                  <p className="text-xs font-semibold text-gray-700 mb-1">{a.nombre_ingrediente}</p>
                  <p className="text-2xl font-bold text-amber-500">{a.stock_actual}</p>
                  <p className="text-xs text-gray-400">{a.unidad_medida}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Tabla de órdenes ────────────────────────────────── */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

          {/* Cabecera y filtros */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <h2 className="text-base font-semibold text-gray-800 flex-1">
              Todas las órdenes
              <span className="ml-2 text-sm font-normal text-gray-400">
                ({pedidosFiltrados.length})
              </span>
            </h2>
            <div className="flex gap-2 flex-wrap">
              {ESTADOS.map((e) => (
                <button
                  key={e}
                  onClick={() => setFiltro(e)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filtro === e
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Contenido de la tabla */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-10 text-center text-gray-400 text-sm animate-pulse">
                Cargando órdenes...
              </div>
            ) : pedidosFiltrados.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-sm text-gray-400">
                  No hay pedidos con estado <strong>"{filtro}"</strong>
                </p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    <th className="text-left px-6 py-3 w-16">#</th>
                    <th className="text-left px-4 py-3">Cliente</th>
                    <th className="text-left px-4 py-3">Tipo de torta</th>
                    <th className="text-left px-4 py-3">Entrega</th>
                    <th className="text-right px-4 py-3">Total</th>
                    <th className="text-center px-4 py-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pedidosFiltrados.map((p) => (
                    <tr key={p.id_pedido} className="hover:bg-slate-50 transition-colors group">
                      {/* ID */}
                      <td className="px-6 py-4 font-mono text-xs text-gray-300 group-hover:text-gray-400">
                        #{p.id_pedido}
                      </td>
                      {/* Cliente */}
                      <td className="px-4 py-4">
                        <p className="font-medium text-gray-700">{p.cliente}</p>
                        <p className="text-xs text-gray-400">{p.telefono}</p>
                      </td>
                      {/* Torta */}
                      <td className="px-4 py-4 text-gray-600 max-w-xs">
                        <p className="truncate">{p.tipo_torta}</p>
                      </td>
                      {/* Fecha */}
                      <td className="px-4 py-4 text-gray-500 whitespace-nowrap text-xs">
                        {formatFecha(p.fecha_entrega)}
                      </td>
                      {/* Total */}
                      <td className="px-4 py-4 text-right font-semibold text-gray-700">
                        {formatCLP(p.total_ingresos)}
                      </td>
                      {/* Estado */}
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                          BADGE_CLASE[p.estado] ?? 'bg-gray-100 text-gray-600'
                        }`}>
                          {p.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                {/* Totalizador rápido */}
                {pedidosFiltrados.length > 0 && (
                  <tfoot>
                    <tr className="bg-gray-50 border-t border-gray-200">
                      <td colSpan={4} className="px-6 py-3 text-xs text-gray-400 font-medium">
                        Total mostrado
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-gray-700 text-sm">
                        {formatCLP(pedidosFiltrados.reduce((s, p) => s + Number(p.total_ingresos), 0))}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            )}
          </div>
        </section>

      </main>
    </div>
  )
}
