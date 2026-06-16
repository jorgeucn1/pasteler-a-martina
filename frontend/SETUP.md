# Setup Frontend — Dulce Descontrol

## Stack
- React 18 + Vite
- Tailwind CSS v3

---

## 1. Crear el proyecto (solo la primera vez)

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
```

## 2. Instalar Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### `tailwind.config.js`
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

### `src/index.css` (reemplazar contenido)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## 3. Copiar los archivos generados

```
frontend/src/
├── App.jsx
├── api/
│   └── api.js
└── views/
    ├── ClienteView.jsx
    └── DashboardView.jsx
```

## 4. Variable de entorno (opcional)

Crea un archivo `.env` en la raíz de `/frontend`:
```
VITE_API_URL=http://localhost:5000
```
Si no existe, el valor por defecto ya es `http://localhost:5000`.

## 5. Levantar el frontend

```bash
npm run dev
# → http://localhost:5173
```

> Asegúrate de que el backend esté corriendo en el puerto 5000
> antes de probar los endpoints desde la interfaz.

---

## Estructura de carpetas completa del proyecto

```
/
├── db/
│   └── Script.sql
├── backend/
│   ├── app.js
│   ├── package.json
│   ├── db/connection.js
│   └── routes/
│       ├── pedidos.js
│       └── dashboard.js
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api/api.js
    │   └── views/
    │       ├── ClienteView.jsx
    │       └── DashboardView.jsx
    └── package.json
```
