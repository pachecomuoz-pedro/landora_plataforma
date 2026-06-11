import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    LinearProgress,
    Divider,
    Chip,
    Paper,
    Tooltip,
    Alert,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

import NavbarTerrenos from '../terrenos/components/NavbarTerrenos';
import { useTerrenosStore } from '../../../store/useTerrenosStore';
import { getFullDateFormat } from '../../../utils/index';

// Pasos del análisis — duración aumentada para cubrir los ~30s que tarda la API
const PASOS_ANALISIS = [
    { label: 'Analizando datos catastrales...', duracion: 4000 },
    { label: 'Consultando lotes comparables en la zona...', duracion: 6000 },
    { label: 'Evaluando ubicación y radio de búsqueda...', duracion: 5000 },
    { label: 'Calculando valor por m²...', duracion: 6000 },
    { label: 'Procesando referencias del mercado...', duracion: 5000 },
    { label: 'Generando estimación final...', duracion: 4000 },
];

const URL = import.meta.env.VITE_API_BASE_URL;
const DURACION_TOTAL = PASOS_ANALISIS.reduce((s, p) => s + p.duracion, 0); // ~30s

const formatMXN = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(n);

/**
 * ValuacionRapida — Página completa de valuación automática con Motor Value Engine.
 * Ruta: /terrenos/:idTerreno/evaluo/rapida
 */
const ValuacionRapida = () => {
    const { idTerreno } = useParams();
    const navigate = useNavigate();
    const onVolver = () => navigate(`/terrenos/${idTerreno}`);

    const [pasoActual, setPasoActual] = useState(0);
    const [progreso, setProgreso] = useState(0);
    const [listo, setListo] = useState(false);
    const [valuacion, setValuacion] = useState(null);
    const [error, setError] = useState(null);

    const terreno = useTerrenosStore((s) =>
        s.terrenos.find((t) => t.id === Number(idTerreno))
    );

    useEffect(() => {
        let cancelled = false;
        const abortController = new AbortController();

        // Animación de pasos...
        let stepIndex = 0;
        let acumulado = 0;
        
        const avanzarPaso = () => {
            if (cancelled) return;
            if (stepIndex >= PASOS_ANALISIS.length) return;
            
            setPasoActual(stepIndex);
            acumulado += PASOS_ANALISIS[stepIndex].duracion;
            setProgreso(Math.min(Math.round((acumulado / DURACION_TOTAL) * 95), 95));
            stepIndex++;
            
            if (stepIndex < PASOS_ANALISIS.length) {
                setTimeout(avanzarPaso, PASOS_ANALISIS[stepIndex - 1].duracion);
            }
        };
        
        const timerInicio = setTimeout(avanzarPaso, 300);
        
        // Llamada a la API
        const fetchValuacion = async () => {
            try {
                const res = await fetch(
                    `${URL}/opinion_valor/obtener_valuacion/${idTerreno}/terreno/`,
                    { signal: abortController.signal }
                );
                
                if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
                const json = await res.json();
                
                if (cancelled) return;
                
                if (json.status !== 'success') {
                    throw new Error(json.message || 'La valuación no pudo completarse.');
                }
                
                const datos = json.data?.opinionvalor;
                if (!datos) throw new Error('Respuesta inesperada del servidor.');
                
                setProgreso(100);
                setTimeout(() => {
                    if (!cancelled) {
                        setValuacion(datos);
                        setListo(true);
                    }
                }, 600);
            } catch (err) {
                // Ignorar errores de abort (son esperados)
                if (err.name === 'AbortError') {
                    console.log('Petición cancelada');
                    return;
                }
                if (!cancelled) {
                    setError(err.message || 'Ocurrió un error al obtener la valuación.');
                    setListo(true);
                }
            }
        };
        
        fetchValuacion();
        
        return () => {
            cancelled = true;
            clearTimeout(timerInicio);
            abortController.abort();
        };
    }, [idTerreno]);

    // ── Helpers para interpretar la respuesta ─────────────────────────────────
    const tieneRango = valuacion && valuacion.val_min > 0 && valuacion.val_max < 1_000_000_000;
    const sinDatosComparables = valuacion && valuacion.opinionval === 0 && valuacion.lotes_comparados <= 1;

    return (
        <Box>
            <NavbarTerrenos urlBack={`/propietario/terreno/${idTerreno}`} />

            <Box sx={{ maxWidth: 800, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, pt: 3 }}>

                <Box className="valuadores-header">
                    <Typography variant="h5" className="valuadores-titulo">
                        Valuación Rápida
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Estimación automatizada para el terreno{' '}
                        <strong>{terreno?.nombre_terreno}</strong>
                    </Typography>
                </Box>

                {/* ── Estado: cargando ── */}
                {!listo && (
                    <Box className="valuacion-loading-container">
                        <Box className="valuacion-loading-inner">
                            <Box className="valuacion-icon-animado">
                                <HomeWorkIcon sx={{ fontSize: 48, color: '#2D6A4F' }} />
                            </Box>
                            <Typography variant="h6" className="valuacion-loading-titulo">
                                Analizando tu terreno
                            </Typography>

                            <Box className="valuacion-pasos">
                                {PASOS_ANALISIS.map((paso, i) => (
                                    <Box
                                        key={i}
                                        className={`valuacion-paso ${i <= pasoActual ? 'activo' : ''} ${i < pasoActual ? 'completado' : ''}`}
                                    >
                                        {i < pasoActual ? (
                                            <CheckCircleIcon sx={{ fontSize: 16, color: '#40916C' }} />
                                        ) : (
                                            <Box className={`valuacion-paso-dot ${i === pasoActual ? 'pulsando' : ''}`} />
                                        )}
                                        <Typography variant="body2" className="valuacion-paso-label">
                                            {paso.label}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            <Box mt={3} width="100%">
                                <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Typography variant="caption" color="text.secondary">
                                        Progreso del análisis
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                        {progreso}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={progreso}
                                    className="valuacion-progress-bar"
                                />
                            </Box>
                        </Box>
                    </Box>
                )}

                {/* ── Estado: error ── */}
                {listo && error && (
                    <Box mt={4}>
                        <Alert
                            severity="error"
                            icon={<ErrorOutlineIcon />}
                            action={
                                <Chip
                                    label="Intentar de nuevo"
                                    size="small"
                                    onClick={() => window.location.reload()}
                                    sx={{ cursor: 'pointer' }}
                                />
                            }
                        >
                            {error}
                        </Alert>
                        <Box mt={2}>
                            <Typography variant="body2" color="text.secondary">
                                Si el problema persiste, intenta solicitar un{' '}
                                <strong>Valuador Certificado</strong> para un avalúo oficial.
                            </Typography>
                        </Box>
                    </Box>
                )}

                {/* ── Estado: resultado ── */}
                {listo && !error && valuacion && (
                    <Box className="valuacion-resultado-container">

                        {/* Aviso si no hay datos comparables suficientes */}
                        {sinDatosComparables && (
                            <Alert severity="warning" sx={{ mb: 3 }}>
                                No se encontraron suficientes lotes comparables en la zona para generar
                                una estimación precisa. Te recomendamos solicitar un{' '}
                                <strong>Valuador Certificado</strong>.
                            </Alert>
                        )}

                        {/* Valor principal */}
                        {!sinDatosComparables && (() => {
                            const areaM2 = parseFloat(String(terreno?.area_total).replace(/,/g, '')) || 0;
                            const precioM2 = valuacion.opinionval;
                            const precioTotal = areaM2 > 0 ? precioM2 * areaM2 : null;
                            // Checar esto si se va a multiplicar por su area_total
                            // const rangoTotalMin = areaM2 > 0 && tieneRango ? valuacion.val_min * areaM2 : null;
                            // const rangoTotalMax = areaM2 > 0 && tieneRango ? valuacion.val_max * areaM2 : null;

                            return (
                                <Paper className="valuacion-valor-principal" elevation={0}>
                                    <Box display="flex" alignItems="center" justifyContent="center" gap={1} mb={2}>
                                        <TrendingUpIcon sx={{ color: '#1B4332' }} />
                                        <Typography variant="subtitle2" color="text.secondary">
                                            Valuación Estimada del Terreno
                                        </Typography>
                                        <Tooltip
                                            title="Estimación basada en datos de mercado. Para un avalúo oficial solicita un Valuador Certificado."
                                            arrow
                                        >
                                            <InfoOutlinedIcon sx={{ fontSize: 16, color: '#999', cursor: 'pointer' }} />
                                        </Tooltip>
                                    </Box>

                                    {/* Precio total del terreno — el número más importante */}
                                    {precioTotal ? (
                                        <Typography variant="h3" className="valuacion-monto-principal">
                                            {formatMXN(precioTotal)}
                                        </Typography>
                                    ) : (
                                        <Typography variant="h3" className="valuacion-monto-principal">
                                            —
                                        </Typography>
                                    )}

                                    {/* Precio por m² — secundario */}
                                    <Box display="flex" alignItems="baseline" gap={0.5} mt={0.5} mb={2} sx={{ justifyContent: 'center' }}>
                                        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                            {formatMXN(precioM2)}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            / m²
                                        </Typography>
                                        {areaM2 > 0 && (
                                            <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                                                × {areaM2.toLocaleString('es-MX')} m²
                                            </Typography>
                                        )}
                                    </Box>

                                    {/* Rango estimado */}
                                    {/* {(rangoTotalMin && rangoTotalMax) && (
                                        <Box sx={{
                                            bgcolor: '#F0F7F0',
                                            border: '1px solid #C8E6C9',
                                            borderRadius: 2,
                                            px: 2, py: 1.2,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 1,
                                        }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                                                Rango estimado:
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: '#1B4332', fontWeight: 700 }}>
                                                {formatMXN(rangoTotalMin)}
                                            </Typography>
                                            <Typography variant="caption" color="text.disabled">—</Typography>
                                            <Typography variant="body2" sx={{ color: '#1B4332', fontWeight: 700 }}>
                                                {formatMXN(rangoTotalMax)}
                                            </Typography>
                                        </Box>
                                    )} */}
                                </Paper>
                            );
                        })()}

                        <Divider sx={{ my: 3, borderColor: '#C8E6C9' }} />

                        {/* Métricas */}
                        <Box className="valuacion-metricas-grid">
                            <Box className="valuacion-metrica">
                                <Typography variant="h6" className="valuacion-metrica-valor">
                                    {valuacion.lotes_comparados ?? '—'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Lotes comparados
                                </Typography>
                            </Box>
                            <Box className="valuacion-metrica">
                                <Typography variant="h6" className="valuacion-metrica-valor">
                                    {valuacion.radio ? `${valuacion.radio} m` : '—'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Radio de búsqueda
                                </Typography>
                            </Box>
                            {valuacion.date && (
                                <Box className="valuacion-metrica">
                                    <Typography variant="h6" className="valuacion-metrica-valor" sx={{ fontSize: '1rem' }}>
                                        {getFullDateFormat(valuacion.date)}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Fecha del análisis
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        <Divider sx={{ my: 3, borderColor: '#C8E6C9' }} />

                        {/* Aviso legal */}
                        <Box className="valuacion-aviso">
                            <InfoOutlinedIcon sx={{ color: '#2D6A4F', fontSize: 18, flexShrink: 0, mt: '2px' }} />
                            <Typography variant="caption" color="text.secondary">
                                Esta es una <strong>estimación informativa</strong> generada
                                automáticamente con datos del mercado inmobiliario. Para obtener un
                                avalúo con valor legal, solicita un <strong>Valuador Certificado</strong>.
                            </Typography>
                        </Box>

                        <Box mt={2.5} display="flex" gap={1} flexWrap="wrap">
                            <Chip
                                label="Análisis completado"
                                size="small"
                                sx={{ bgcolor: '#E8F5E9', color: '#1B4332', fontWeight: 600 }}
                            />
                            {valuacion.lotes_comparados > 0 && (
                                <Chip
                                    label={`${valuacion.lotes_comparados} lotes de referencia`}
                                    size="small"
                                    sx={{ bgcolor: '#F0F7F0', color: '#2D6A4F' }}
                                />
                            )}
                            {valuacion.date && (
                                <Chip
                                    label={`Datos ${new Date(valuacion.date).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })}`}
                                    size="small"
                                    sx={{ bgcolor: '#F0F7F0', color: '#2D6A4F' }}
                                />
                            )}
                        </Box>

                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default ValuacionRapida;