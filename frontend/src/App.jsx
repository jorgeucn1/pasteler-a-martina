// ============================================================
//  src/App.jsx
//  Raíz de la aplicación. Alterna entre vista cliente
//  (móvil) y el dashboard administrativo de Martina.
//
//  En producción, reemplazar el toggle por React Router:
//    /          → ClienteView
//    /dashboard → DashboardView (ruta protegida)
// ============================================================

import { useState } from 'react'
import ClienteView   from './views/ClienteView'
import DashboardView from './views/DashboardView'

export default function App() {
  const [vista, setVista] = useState('cliente')

  return (
    <div className="min-h-screen">

      {/* ── Barra de navegación de vistas ─────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center items-center gap-2 px-4 py-2
                      bg-white/90 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <button
          onClick={() => setVista('cliente')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
            vista === 'cliente'
              ? 'bg-rose-500 text-white shadow-sm'
              : 'text-gray-500 hover:text-rose-500 hover:bg-rose-50'
          }`}
        >
          📱 Vista Cliente
        </button>
        <span className="text-gray-200 text-xs">|</span>
        <button
          onClick={() => setVista('dashboard')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
            vista === 'dashboard'
              ? 'bg-rose-500 text-white shadow-sm'
              : 'text-gray-500 hover:text-rose-500 hover:bg-rose-50'
          }`}
        >
          🖥️ Dashboard Martina
        </button>
      </nav>

      {/* ── Contenido principal (offset por la nav fija) ───── */}
      <div className="pt-10">
        {vista === 'cliente' ? <ClienteView /> : <DashboardView />}
      </div>

    </div>
  )
}
