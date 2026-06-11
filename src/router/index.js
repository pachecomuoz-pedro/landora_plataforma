import { createBrowserRouter, Navigate } from 'react-router-dom'

// Layouts
import MainLayout from '@components/layout/MainLayout'
import AuthLayout from '@components/layout/AuthLayout'

// Guards
import ProtectedRoute from '@components/common/ProtectedRoute'
import GuestRoute from '@components/common/GuestRoute'

// Auth pages
import LoginPage from '@pages/auth/LoginPage'
import RegisterPage from '@pages/auth/RegisterPage'

// App pages
import HomePage from '@pages/HomePage'
import DashboardPage from '@pages/DashboardPage'
import NotFoundPage from '@pages/NotFoundPage'

const router = createBrowserRouter([
    // ─── Rutas públicas (solo para no autenticados) ─────────────────────────
    {
        element: <GuestRoute />,
        children: [
            {
                element: <AuthLayout />,
                children: [
                    { path: '/login', element: <LoginPage /> },
                    { path: '/register', element: <RegisterPage /> },
                ],
            },
        ],
    },

    // ─── Rutas protegidas (requieren autenticación) ─────────────────────────
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <MainLayout />,
                children: [
                    { path: '/dashboard', element: <DashboardPage /> },
                    // Agrega aquí tus nuevas rutas privadas:
                    // { path: '/profile', element: <ProfilePage /> },
                    // { path: '/settings', element: <SettingsPage /> },
                ],
            },
        ],
    },

    // ─── Rutas públicas generales ───────────────────────────────────────────
    {
        element: <MainLayout />,
        children: [
            { path: '/', element: <HomePage /> },
        ],
    },

    // ─── Fallback ───────────────────────────────────────────────────────────
    { path: '/404', element: <NotFoundPage /> },
    { path: '*', element: <Navigate to="/404" replace /> },
])

export default router