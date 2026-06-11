import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

/**
 * Store de terrenos con persistencia en localStorage.
 * Cachea los terrenos del propietario para evitar peticiones innecesarias al backend.
 */
const useTerrenosStore = create(
    persist(
        (set, get) => ({
            // ─── Estado ────────────────────────────────────────────────────────
            terrenos: [],
            lastFetch: null,          // Timestamp del último fetch exitoso
            isLoading: false,
            error: null,
            hasHydrated: false,

            // ─── Acciones ──────────────────────────────────────────────────────

            /** Guardar terrenos tras fetch exitoso */
            setTerrenos: (terrenos) =>
                set({
                    terrenos,
                    lastFetch: Date.now(),
                    error: null,
                }),

            /** Agregar un terreno nuevo (tras creación) */
            addTerreno: (terreno) =>
                set((state) => ({
                    terrenos: [...state.terrenos, terreno],
                })),

            /** Actualizar un terreno existente por id */
            updateTerreno: (id, cambios) =>
                set((state) => ({
                    terrenos: state.terrenos.map((t) =>
                        t.id === id ? { ...t, ...cambios } : t
                    ),
                })),

            /** Eliminar un terreno por id */
            removeTerreno: (id) =>
                set((state) => ({
                    terrenos: state.terrenos.filter((t) => t.id !== id),
                })),

            /** Limpiar terrenos al hacer logout */
            clearTerrenos: () =>
                set({
                    terrenos: [],
                    lastFetch: null,
                    error: null,
                }),

            setLoading: (isLoading) => set({ isLoading }),
            setError: (error) => set({ error }),
            setHasHydrated: (state) => set({ hasHydrated: state }),

            // ─── Getters ───────────────────────────────────────────────────────

            getTerrenos: () => get().terrenos,
            getTerrenoById: (id) => get().terrenos.find((t) => t.id === id) ?? null,
            getNumberOfTerrenos: () => get().terrenos.length,
            onRehydrateStorage: () => (state) => {
                state.setHasHydrated(true)
            },

            /**
             * Devuelve true si el caché sigue siendo válido.
             * @param {number} ttlMs  Tiempo de vida en ms (default: 5 minutos)
             */
            isCacheValid: (ttlMs = 5 * 60 * 1000) => {
                const { lastFetch } = get()
                if (!lastFetch) return false
                return Date.now() - lastFetch < ttlMs
            },
        }),
        {
            name: 'terrenos-landora',                  // Clave en localStorage
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({                  // Solo persiste estos campos
                terrenos: state.terrenos,
                lastFetch: state.lastFetch,
            }),
        }
    )
)

export { useTerrenosStore }