import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    TextField,
    InputAdornment,
    CircularProgress,
    Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ValuadorCard from './ValuadorCard';
import ValuadorDetailModal from './ValuadorDetailModal';

import NavbarTerrenos from '../terrenos/components/NavbarTerrenos';
import { useTerrenosStore } from '../../../store/useTerrenosStore';
import { obtenerValuadoresActivos, registrarAvaluo } from '../../../api/propietarios';

/**
 * ValuadoresGrid — Página completa de selección de valuador.
 * Lee idTerreno de los params de la ruta: /terrenos/:idTerreno/evaluo/valuadores
 */
const ValuadoresGrid = () => {
    const { idTerreno } = useParams();
    const { updateTerreno } = useTerrenosStore();
    const navigate = useNavigate();

    const terreno = useTerrenosStore((s) =>
        s.terrenos.find((t) => t.id === Number(idTerreno))
    );

    const onSolicitar = async (idTerrenoParam, idValuador) => {
        const payload = {
            id_propietario: terreno.id_propietario,
            id_terreno: Number(idTerrenoParam),
            id_valuador: idValuador,
            status: 'PENDIENTE',
            monto_avaluo: null,
            monto_avaluo_ia: null,
            fecha_entrega: "",
            archivo_valuacion: null,
        };
        
        const formData = new FormData();

        for (const key in payload) {
            formData.append(key, payload[key]);
        }

        try {
            const result = await registrarAvaluo(formData);

            if (!result.success) {
                setErrorCreacion(result?.mensaje || "Ocurrió un error al registrar el avaluo");
                return;
            }

            updateTerreno(Number(idTerrenoParam), { 
                status: "SOLICITUD VALUACION",
                solicitud_pendiente: true
            });
        } catch (err) {
            const msg = err?.response?.data?.message ?? 'Ocurrió un error al editar la cuenta';
            setErrorCreacion(msg);
        }
    };

    const [valuadores, setValuadores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [selectedValuador, setSelectedValuador] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    // TODO: reemplazar con llamada real
    // useEffect(() => { fetchValuadores().then(setValuadores); }, []);
    useEffect(() => {
        const fetchValuadores = async () => {
            setLoading(true);
            setError(null);
            const response = await obtenerValuadoresActivos();

            if (!response.success) {
                setError(response.mensaje || 'Error al cargar valuadores');
                setLoading(false);
                return;
            }

            setValuadores(response.data);
            setLoading(false);
        };

        fetchValuadores();
    }, []);

    const valuadoresFiltrados = valuadores.filter((v) =>
        v.nombre_completo.toLowerCase().includes(search.toLowerCase()) ||
        (v.zonas || []).some((z) => z.toLowerCase().includes(search.toLowerCase()))
    );

    const handleCardClick = (valuador) => {
        setSelectedValuador(valuador);
        setModalOpen(true);
    };

    return (
        <Box>
            {/* Navbar */}
            <NavbarTerrenos urlBack={`/propietario/terreno/${idTerreno}`} />

            {/* Contenido */}
            <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, pt: 3 }}>
                <Box className="valuadores-header">
                    <Typography variant="h5" className="valuadores-titulo">
                        Elige tu Valuador
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={3}>
                        Selecciona un valuador certificado para tu terreno <strong>{terreno.nombre_terreno}</strong>
                    </Typography>

                    {/* Buscador */}
                    <TextField
                        placeholder="Buscar por nombre o zona..."
                        variant="outlined"
                        size="small"
                        fullWidth
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="valuadores-search"
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ color: '#2D6A4F', fontSize: 20 }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ maxWidth: 420 }}
                    />
                </Box>

                {/* Contenido */}
                {loading ? (
                    <Box className="valuadores-loading">
                        <CircularProgress size={40} sx={{ color: '#1B4332' }} />
                        <Typography variant="body2" color="text.secondary" mt={2}>
                            Cargando valuadores disponibles...
                        </Typography>
                    </Box>
                ) : error ? (
                    <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
                ) : valuadoresFiltrados.length === 0 ? (
                    <Box className="valuadores-empty">
                        <Typography variant="body1" color="text.secondary">
                            No se encontraron valuadores con ese criterio.
                        </Typography>
                    </Box>
                ) : (
                    <Box className="valuadores-grid">
                        {valuadoresFiltrados.map((v) => (
                            <ValuadorCard 
                                key={v.id} 
                                valuador={v} 
                                onClick={handleCardClick}
                                bloqueado={!!terreno?.solicitud_pendiente}
                            />
                        ))}
                    </Box>
                )}

                {/* Modal de detalle */}
                <ValuadorDetailModal
                    open={modalOpen}
                    onClose={() => setModalOpen(false)}
                    valuador={selectedValuador}
                    idTerreno={idTerreno}
                    onSolicitar={onSolicitar}
                    solicitudPendiente={!!terreno?.solicitud_pendiente}
                />
            </Box>
        </Box>
    );
};

export default ValuadoresGrid;