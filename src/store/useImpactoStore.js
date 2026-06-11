import { create } from 'zustand';
import apiLandora from '../api/axiosClient';

const useImpactoStore = create((set) => ({
    usuarios: 0,
    terrenos: 0,
    arboles: 0,
    loading: true,
    error: false,

    fetchStats: async () => {
        try {
            const { data } = await apiLandora.get('/administradores/stats/capital-impacto/');
            const usuarios = data.usuarios ?? 0;
            const terrenos = data.terrenos ?? 0;
            set({
                usuarios,
                terrenos,
                arboles: usuarios + terrenos,
                loading: false,
                error: false,
            });
        } catch {
            set({ loading: false, error: true });
        }
    },
}));

export default useImpactoStore;