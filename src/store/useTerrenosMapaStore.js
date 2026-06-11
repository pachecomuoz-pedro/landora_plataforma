import { create } from 'zustand';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const API_URL = `${API_BASE}/terrenos/mapa/`;

// Tiempo mínimo entre recargas automáticas (30 minutos)
const STALE_MS = 30 * 60 * 1000;

export const useTerrenosMapaStore = create((set, get) => ({
    // ── Estado ────────────────────────────────────────────────────────────────
    terrenos: [],   // [{ id, centroide_lat, centroide_lon, municipio, colonia, area_total }]
    total: 0,
    loading: false,
    error: null,
    lastFetch: null,   // timestamp de la última carga exitosa

    // ── Acciones ──────────────────────────────────────────────────────────────

    /**
     * Carga los terrenos desde el API.
     * Si `force = false` y los datos tienen menos de STALE_MS, no hace nada.
     */
    fetchTerrenos: async (force = false) => {
        const { lastFetch, loading } = get();

        // No recargar si ya está cargando
        if (loading) return;

        // No recargar si los datos son frescos y no es forzado
        if (!force && lastFetch && Date.now() - lastFetch < STALE_MS) return;

        set({ loading: true, error: null });

        try {
            const { data } = await axios.get(API_URL);

            if (data.success) {
                set({
                    terrenos: data.terrenos,
                    total: data.total,
                    lastFetch: Date.now(),
                    loading: false,
                });
            } else {
                set({ error: 'Error al cargar terrenos', loading: false });
            }
        } catch (err) {
            set({
                error: err?.response?.data?.error || 'Error de conexión',
                loading: false,
            });
        }
    },

    /** Fuerza recarga (botón "Actualizar" en la UI) */
    refetch: () => get().fetchTerrenos(true),

    /** Limpia el store (logout) */
    reset: () => set({ terrenos: [], total: 0, lastFetch: null, error: null }),
}));