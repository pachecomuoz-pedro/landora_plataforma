import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';

export default function ProtectedRoute({ children, allowedRoles }) {
    const user = useAuthStore(state => state.user);
    const typeUser = useAuthStore(state => state.typeUser);

    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(typeUser))
        return <Navigate to="/" replace />;

    return children;
}