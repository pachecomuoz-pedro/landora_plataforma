// Conecta al SSE del backend y mantiene el estado de notificaciones
// Úsalo una sola vez en el layout del propietario (PropietarioDashboard o similar)

import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { useNotificacionesStore } from '../store/useNotificacionesStore';
import { useTerrenosStore } from '../store/useTerrenosStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const MAX_NOTIF = 10;
const RECONNECT_DELAY_MS = 5000;

// Mapeo de tipo de notificación → nuevo status del terreno
const TIPO_A_STATUS = {
    SOLICITUD_ACEPTADA: 'EN VALUACION',
    SOLICITUD_RECHAZADA: 'PENDIENTE',
    AVALUO_COMPLETADO:   'EN VENTA',
};

export function useNotificaciones() {
    const user = useAuthStore(state => state.user);
    const { agregarNotificacion, setNotificaciones, setConectado } = useNotificacionesStore();
    const updateTerreno = useTerrenosStore(s => s.updateTerreno);
    const esRef = useRef(null);
    const reconnectTimer = useRef(null);
    const mountedRef = useRef(true);

    const conectar = useCallback(() => {
        if (!mountedRef.current || !user?.id) return; // ← guard

        const token = useAuthStore.getState().token; // ← leer token directo del store

        const es = new EventSource(
            `${API_BASE}/notificaciones/stream?id_usuario=${user?.id}`,
            { withCredentials: true }
        );
        esRef.current = es;

        es.onopen = () => {
            if (mountedRef.current) setConectado(true);
        };

        es.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.tipo === 'ping') return;
                
                if (mountedRef.current) {
                    // 1. Mostrar en la campanita
                    agregarNotificacion(data);

                    // 2. Actualizar el terreno en el store si aplica
                    const nuevoStatus = TIPO_A_STATUS[data.tipo];
                    if (nuevoStatus && data.terreno_id) {
                        updateTerreno(data.terreno_id, { status: nuevoStatus });
                    }
                }
            } catch (_) {}
        };

        es.onerror = () => {
            es.close();
            if (mountedRef.current) {
                setConectado(false);
                reconnectTimer.current = setTimeout(conectar, RECONNECT_DELAY_MS);
            }
        };
    }, [agregarNotificacion, setConectado, updateTerreno, user?.id]);

    // Cargar notificaciones existentes al montar
    useEffect(() => {
        mountedRef.current = true;

        const cargarIniciales = async () => {
            try {
                const res = await fetch(`${API_BASE}/notificaciones/${user.id}/`, {
                    credentials: 'include',
                });
                if (!res.ok) return;
                const data = await res.json();
                setNotificaciones(data.notificaciones.slice(0, MAX_NOTIF));
            } catch (_) { }
        };

        cargarIniciales();
        conectar();

        return () => {
            mountedRef.current = false;
            esRef.current?.close();
            clearTimeout(reconnectTimer.current);
        };
    }, [conectar, setNotificaciones]);
}