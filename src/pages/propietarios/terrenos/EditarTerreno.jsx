import { useParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useJsApiLoader } from "@react-google-maps/api";

import { useTerrenosStore } from '../../../store/useTerrenosStore';
import EditarTerrenoForm from './components/EditarTerrenoForm';

export default function EditarTerreno() {
    const { id } = useParams();
    const navigate = useNavigate();
    const terreno = useTerrenosStore((s) =>
        s.terrenos.find((t) => t.id === Number(id))
    );

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries: ["places", "geometry"],
    });

    // Si no existe el terreno en el store, regresa al dashboard
    useEffect(() => {
        if (!terreno) navigate('/propietario', { replace: true });
    }, [terreno]);

    if (!terreno) return null;

    return <EditarTerrenoForm terrenoInicial={terreno} isLoaded={isLoaded}/>;
}