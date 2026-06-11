import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@store/authStore'

/**
 * Redirige a usuarios ya autenticados fuera de las páginas de auth (login, register).
 * Si el usuario llegó desde una ruta protegida, lo devuelve a ella.
 */
function GuestRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  const from = location.state?.from?.pathname || '/dashboard'

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  return <Outlet />
}

export default GuestRoute