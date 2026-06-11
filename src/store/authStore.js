import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

import { useTerrenosStore } from './useTerrenosStore'

/**
 * Store de autenticación con persistencia en localStorage.
 * Contiene el usuario y token.
 */
const useAuthStore = create(
    persist(
        (set, get) => ({
            // ─── Estado ────────────────────────────────────────────────────────
            user: null,
            typeUser: null,
            token: null,
            isAuthenticated: false,

            /** Guardar sesión completa tras login exitoso */
            setSession: ({ user, typeUser, token }) =>
                set({
                    user,
                    typeUser,
                    token,
                    isAuthenticated: true,
                }),

            /** Actualizar solo el access token (tras refresh) */
            setToken: (token) => set({ token }),

            /** Actualizar datos del usuario */
            setUser: (user) => set({ user }),

            /** Limpiar toda la sesión */
            logout: () => {
                useTerrenosStore.getState().clearTerrenos()   // Limpiar los terrenos al hacer el logout
                set({
                    user: null,
                    typeUser: null,
                    token: null,
                    isAuthenticated: false,
                })
            },
            
            /** Getters de conveniencia */
            getUser: () => get().user,
            getToken: () => get().token,
            getTypeUser: () => get().typeUser,
        }),
        {
            name: 'auth-landora',                     // Clave en localStorage
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({                 // Solo persiste estos campos
                user: state.user,
                typeUser: state.typeUser,
                token: state.token,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
)

export { useAuthStore }