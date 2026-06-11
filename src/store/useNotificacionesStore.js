import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const MAX_NOTIF = 10;

export const useNotificacionesStore = create(
	persist(
		(set, get) => ({
			notificaciones: [],
			conectado: false,

			// Setters básicos
			setConectado: (v) => set({ conectado: v }),

			setNotificaciones: (lista) =>
				set({ notificaciones: lista.slice(0, MAX_NOTIF) }),

			// Nueva notificación que llega por SSE
			agregarNotificacion: (notif) =>
				set((state) => {
					// Evitar duplicados
					if (state.notificaciones.find((n) => n.id === notif.id)) return state;
					const nuevas = [notif, ...state.notificaciones].slice(0, MAX_NOTIF);
					return { notificaciones: nuevas };
				}),

			// Cuántas no leídas
			noLeidas: () => get().notificaciones.filter((n) => !n.leida).length,

			// Marcar una como leída (local + backend)
			marcarLeida: async (notifId, userId) => {
				set((state) => ({
					notificaciones: state.notificaciones.map((n) =>
						n.id === notifId ? { ...n, leida: true } : n
					),
				}));
				try {
					await fetch(`${API_BASE}/notificaciones/${notifId}/leer/${userId}/`, {
						method: 'PATCH',
						credentials: 'include',
					});
				} catch (_) { }
			},

			// Marcar todas como leídas (local + backend)
			marcarTodasLeidas: async (userId) => {
				set((state) => ({
					notificaciones: state.notificaciones.map((n) => ({
						...n,
						leida: true,
					})),
				}));
				try {
					await fetch(`${API_BASE}/notificaciones/leer-todas/${userId}/`, {
						method: 'PATCH',
						credentials: 'include',
					});
				} catch (_) { }
			},
		}),
		{
			name: 'landora-notificaciones',
			// Solo persiste las notificaciones, no el estado de conexión
			partialize: (state) => ({ notificaciones: state.notificaciones }),
		}
	)
);