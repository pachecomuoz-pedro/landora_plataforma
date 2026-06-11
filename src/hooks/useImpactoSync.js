import { useEffect } from 'react';
import useImpactoStore from '../store/useImpactoStore';

const INTERVALO_MS = 60_000; // 1 minuto

export function useImpactoSync() {
    const fetchStats = useImpactoStore((s) => s.fetchStats);

    useEffect(() => {
        fetchStats(); // carga inmediata al montar

        const intervalo = setInterval(fetchStats, INTERVALO_MS);
        return () => clearInterval(intervalo);
    }, [fetchStats]);
}
