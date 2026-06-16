// ============================================================
//  src/api/api.js
//  Capa de acceso al backend. Configura la URL base en un
//  archivo .env como:  VITE_API_URL=http://localhost:5000
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

// ── GET /api/pedidos ─────────────────────────────────────
export async function fetchPedidos() {
  const res = await fetch(`${BASE_URL}/api/pedidos`)
  if (!res.ok) throw new Error('Error al obtener los pedidos')
  const { data } = await res.json()
  return data
}

// ── GET /api/dashboard ───────────────────────────────────
export async function fetchDashboard() {
  const res = await fetch(`${BASE_URL}/api/dashboard`)
  if (!res.ok) throw new Error('Error al obtener el dashboard')
  const { dashboard } = await res.json()
  return dashboard
}

// ── POST /api/pedidos ────────────────────────────────────
export async function crearPedido(payload) {
  const res = await fetch(`${BASE_URL}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.mensaje ?? 'Error al crear el pedido')
  }
  return res.json()
}
