import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';

const roleRoutes = {
    administrador: '/administrador',
    propietario: '/propietario',
    valuador: '/valuador',
    proveedor: '/proveedor',
};

export default function PublicRoute({ children }) {
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const typeUser = useAuthStore(state => state.typeUser);

    if (isAuthenticated) {
        const redirectPath = roleRoutes[typeUser] || '/';
        return <Navigate to={redirectPath} replace />;
    }

    return children;
}