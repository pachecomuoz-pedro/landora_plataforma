# MyApp — Plantilla React + MUI

Base sólida para aplicaciones web con React 19, Material UI 6, Zustand y React Query.

---

## 🚀 Inicio rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Iniciar servidor de desarrollo
npm run dev
```

---

## 🗂️ Estructura del proyecto

```
src/
├── assets/               # Imágenes, fuentes, iconos estáticos
├── components/
│   ├── common/           # Componentes reutilizables globales
│   │   ├── ProtectedRoute.jsx   # Guard: requiere autenticación
│   │   ├── GuestRoute.jsx       # Guard: solo para no autenticados
│   │   ├── LoadingSpinner.jsx   # Spinner de carga
│   │   └── GlobalSnackbar.jsx   # Notificaciones globales
│   └── layout/           # Estructuras de página
│       ├── MainLayout.jsx       # Navbar + contenido
│       ├── AuthLayout.jsx       # Layout centrado para auth
│       └── Navbar.jsx           # Barra de navegación
├── hooks/
│   └── useAuth.js        # Hook centralizado de autenticación
├── pages/
│   ├── auth/
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── HomePage.jsx      # Landing pública
│   ├── DashboardPage.jsx # Página protegida de ejemplo
│   └── NotFoundPage.jsx  # Página 404
├── router/
│   └── index.jsx         # Configuración de React Router v7
├── services/
│   ├── api.js            # Instancia de Axios con interceptors
│   └── authService.js    # Endpoints de autenticación
├── store/
│   ├── authStore.js      # Zustand: usuario, token, sesión
│   └── uiStore.js        # Zustand: sidebar, snackbar, loading
├── theme/
│   └── index.js          # Tema personalizado de MUI
└── utils/
    └── index.js          # Funciones utilitarias
```

---

## 🛠️ Stack tecnológico

| Librería | Versión | Uso |
|---|---|---|
| React | 19 | UI framework |
| Vite | 6 | Build tool |
| Material UI | 6 | Componentes y estilos |
| React Router | 7 | Navegación y rutas |
| Zustand | 5 | Estado global |
| TanStack Query | 5 | Fetching y caché |
| Axios | 1.7 | Cliente HTTP |

---

## 🔐 Autenticación

El flujo completo vive en `src/hooks/useAuth.js`:

```jsx
import { useAuth } from '@hooks/useAuth'

function MiComponente() {
  const { login, isLoggingIn, user, logout } = useAuth()

  const handleLogin = () => {
    login({ email: 'user@email.com', password: '123456' })
  }
}
```

El token JWT se guarda en `localStorage` automáticamente y se adjunta a todas las peticiones de Axios.

---

## 🌐 Llamadas a la API

```js
import api from '@services/api'

// Obtener datos
const data = await api.get('/productos')

// Enviar datos
const nuevo = await api.post('/productos', { nombre: 'Camisa' })
```

Para React Query, crea un nuevo servicio en `src/services/` y un hook en `src/hooks/`:

```jsx
// src/hooks/useProductos.js
import { useQuery } from '@tanstack/react-query'
import api from '@services/api'

export function useProductos() {
  return useQuery({
    queryKey: ['productos'],
    queryFn: () => api.get('/productos'),
  })
}
```

---

## 🎨 Personalizar el tema

Edita `src/theme/index.js` para cambiar colores, tipografía y estilos globales de MUI:

```js
const palette = {
  primary: {
    main: '#1a56db',  // Tu color principal
  },
}
```

---

## 📦 Agregar una nueva página protegida

1. Crea `src/pages/MiPagina.jsx`
2. Agrégala al router en `src/router/index.jsx`:

```jsx
{
  element: <ProtectedRoute />,
  children: [
    {
      element: <MainLayout />,
      children: [
        { path: '/mi-pagina', element: <MiPagina /> },
      ],
    },
  ],
},
```

---

## 🔔 Mostrar notificaciones

Desde cualquier componente:

```js
import { useUIStore } from '@store/uiStore'

const showSnackbar = useUIStore((s) => s.showSnackbar)

showSnackbar('Guardado exitosamente', 'success')
showSnackbar('Error al cargar datos', 'error')
```

---

## Variables de entorno

| Variable | Descripción | Default |
|---|---|---|
| `VITE_API_BASE_URL` | URL base de la API | `http://localhost:8000/api/v1` |
| `VITE_API_TIMEOUT` | Timeout de peticiones en ms | `10000` |
| `VITE_APP_NAME` | Nombre de la app | `My App` |