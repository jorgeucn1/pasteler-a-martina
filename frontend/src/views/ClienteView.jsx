// ============================================================
//  src/views/ClienteView.jsx
//  Vista móvil para clientes: catálogo + formulario de pedido
// ============================================================

import { useState } from 'react'
import { crearPedido } from '../api/api'

// Catálogo de tortas con precios e ingredientes pre-cargados
const CATALOGO = [
  {
    id: 1,
    nombre: 'Torta de Chocolate 3 Pisos',
    emoji: '🍫',
    descripcion: 'Ganache satinada, tres capas húmedas',
    precio: 35000,
    ingredientes: 'Harina 500g, Mantequilla 300g, Azúcar 400g, Huevos 6u, Cacao 200g, Crema 500ml',
  },
  {
    id: 2,
    nombre: 'Torta Frambuesa y Manjar',
    emoji: '🍓',
    descripcion: 'Manjar artesanal, frambuesas frescas',
    precio: 28000,
    ingredientes: 'Harina 400g, Mantequilla 250g, Azúcar 350g, Huevos 4u, Frambuesa 300g, Manjar 400g',
  },
  {
    id: 3,
    nombre: 'Cheesecake de Maracuyá',
    emoji: '🥭',
    descripcion: 'Cremosa con coulis de maracuyá',
    precio: 22000,
    ingredientes: 'Galleta 200g, Mantequilla 100g, Queso crema 600g, Azúcar 200g, Maracuyá 250g, Huevos 3u',
  },
  {
    id: 4,
    nombre: 'Torta Vainilla Frutos Rojos',
    emoji: '🫐',
    descripcion: 'Esponjosa, con mix de frutos silvestres',
    precio: 30000,
    ingredientes: 'Harina 450g, Mantequilla 280g, Azúcar 380g, Huevos 5u, Vainilla 10ml, Frutos rojos 250g',
  },
  {
    id: 5,
    nombre: 'Torta Red Velvet 2 Pisos',
    emoji: '❤️',
    descripcion: 'Aterciopelada, frosting de queso crema',
    precio: 38000,
    ingredientes: 'Harina 480g, Mantequilla 260g, Azúcar 420g, Huevos 5u, Cacao 80g, Colorante rojo 20ml, Queso crema 400g',
  },
]

const formatCLP = (n) => `$${Number(n).toLocaleString('es-CL')}`
const hoyISO    = () => new Date().toISOString().split('T')[0]
const FORM_VACÍO = { nombre: '', telefono: '', fecha_entrega: '' }

export default function ClienteView() {
  const [seleccionada, setSeleccionada] = useState(null)
  const [form, setForm]       = useState(FORM_VACÍO)
  const [loading, setLoading] = useState(false)
  const [exito, setExito]     = useState(false)
  const [error, setError]     = useState(null)

  const handleSeleccionar = (torta) => {
    setSeleccionada(torta)
    setExito(false)
    setError(null)
    setTimeout(() => document.getElementById('form-pedido')?.scrollIntoView({ behavior: 'smooth' }), 80)
  }

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!seleccionada) return setError('Elige una torta del catálogo primero.')

    setLoading(true)
    setError(null)

    try {
      /*
       * NOTA DE INTEGRACIÓN:
       * id_cliente: 1 es un valor de demostración. En producción se llamaría
       * GET /api/clientes?telefono=... para obtener o crear el cliente real.
       */
      await crearPedido({
        id_cliente:              1,
        fecha_entrega:           form.fecha_entrega,
        tipo_torta:              seleccionada.nombre,
        ingredientes_necesarios: seleccionada.ingredientes,
        total_ingresos:          seleccionada.precio,
        estado:                  'Cotizado',
      })

      setExito(true)
      setForm(FORM_VACÍO)
      setSeleccionada(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-rose-50 pb-16">

      {/* ── Header ────────────────────────────────────────── */}
      <header className="bg-gradient-to-br from-rose-400 to-pink-300 px-6 pt-8 pb-12 text-white text-center">
        <p className="text-xs font-semibold tracking-widest uppercase text-rose-100 mb-2">
          Pastelería artesanal
        </p>
        <h1 className="text-3xl font-bold tracking-tight drop-shadow">🎂 Dulce Descontrol</h1>
        <p className="text-sm text-rose-100 mt-2 font-light">Hecha con amor, entregada a tiempo</p>
      </header>

      <div className="max-w-md mx-auto px-4 -mt-6 space-y-5">

        {/* ── Catálogo (scroll horizontal) ──────────────────── */}
        <section>
          <h2 className="text-sm font-semibold text-rose-800 mb-3 px-1">Nuestro catálogo</h2>
          <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-hide">
            {CATALOGO.map((t) => {
              const activa = seleccionada?.id === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => handleSeleccionar(t)}
                  className={`snap-start flex-shrink-0 w-40 rounded-2xl p-4 text-left transition-all duration-200 border-2 ${
                    activa
                      ? 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-200 scale-105'
                      : 'bg-white text-gray-800 border-transparent shadow-sm hover:border-rose-200 hover:shadow-md'
                  }`}
                >
                  <span className="text-3xl block mb-2">{t.emoji}</span>
                  <p className="text-xs font-semibold leading-tight mb-1">{t.nombre}</p>
                  <p className={`text-xs leading-tight mb-3 ${activa ? 'text-rose-100' : 'text-gray-400'}`}>
                    {t.descripcion}
                  </p>
                  <p className={`text-sm font-bold ${activa ? 'text-white' : 'text-rose-500'}`}>
                    {formatCLP(t.precio)}
                  </p>
                </button>
              )
            })}
          </div>
        </section>

        {/* ── Formulario de pedido ──────────────────────────── */}
        <section id="form-pedido" className="bg-white rounded-3xl shadow-sm border border-rose-100 p-6">
          <h2 className="text-base font-semibold text-gray-800">Nuevo pedido personalizado</h2>
          <p className="text-xs text-gray-400 mt-0.5 mb-5">
            {seleccionada
              ? `✅ Seleccionaste: ${seleccionada.emoji} ${seleccionada.nombre}`
              : 'Elige una torta del catálogo para comenzar'}
          </p>

          {/* Feedback */}
          {exito && (
            <div className="mb-4 rounded-2xl bg-green-50 border border-green-200 p-4 text-sm text-green-700 text-center">
              🎉 ¡Pedido enviado! Martina te confirma por WhatsApp en 24h.
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-600">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nombre */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tu nombre</label>
              <input
                type="text" name="nombre" value={form.nombre}
                onChange={handleChange} required
                placeholder="Ej: Valentina Morales"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm
                           focus:outline-none focus:ring-2 focus:ring-rose-300 focus:bg-white transition"
              />
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Teléfono</label>
              <input
                type="tel" name="telefono" value={form.telefono}
                onChange={handleChange} required
                placeholder="+56 9 1234 5678"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm
                           focus:outline-none focus:ring-2 focus:ring-rose-300 focus:bg-white transition"
              />
            </div>

            {/* Torta seleccionada (solo lectura) */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de torta</label>
              <div className={`w-full px-4 py-3 rounded-xl border text-sm font-medium ${
                seleccionada
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-gray-50 border-gray-200 text-gray-400'
              }`}>
                {seleccionada ? `${seleccionada.emoji} ${seleccionada.nombre}` : 'Selecciona del catálogo'}
              </div>
            </div>

            {/* Fecha de entrega */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha de entrega</label>
              <input
                type="date" name="fecha_entrega" value={form.fecha_entrega}
                onChange={handleChange} required min={hoyISO()}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm
                           focus:outline-none focus:ring-2 focus:ring-rose-300 focus:bg-white transition"
              />
            </div>

            {/* Total estimado */}
            {seleccionada && (
              <div className="flex items-center justify-between bg-rose-50 rounded-xl px-4 py-3 border border-rose-100">
                <span className="text-sm text-gray-500">Total estimado</span>
                <span className="text-xl font-bold text-rose-600">{formatCLP(seleccionada.precio)}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !seleccionada}
              className="w-full py-3.5 rounded-xl bg-rose-500 text-white font-semibold text-sm shadow-sm
                         hover:bg-rose-600 active:scale-95 transition-all
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '⏳ Enviando pedido...' : 'Confirmar Pedido'}
            </button>
          </form>
        </section>

        <p className="text-center text-xs text-gray-400 pb-4">
          Martina confirmará tu pedido por WhatsApp 🎀
        </p>
      </div>
    </div>
  )
}
