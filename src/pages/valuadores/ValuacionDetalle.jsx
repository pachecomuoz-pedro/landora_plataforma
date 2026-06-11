import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box, Container, Typography, Button, Avatar, Card, Chip,
    Divider, CircularProgress, Dialog, DialogTitle, InputAdornment,
    DialogContent, DialogActions, TextField, LinearProgress, Tooltip,
} from '@mui/material';
import {
    ArrowBackRounded, CheckCircleRounded, CancelRounded,
    PersonRounded, HomeWorkRounded, DescriptionRounded,
    AttachMoneyRounded, SmartToyRounded, LocationOnRounded,
    OpenInNewRounded, WarningAmberRounded, TaskAltRounded,
    PhoneRounded, EmailRounded, CakeRounded, PublicRounded,
    FolderRounded, UploadFileRounded,
} from '@mui/icons-material';
import { GoogleMap, useJsApiLoader, Polygon } from '@react-google-maps/api';

import { useAuthStore } from '@store/authStore';
import { obtenerSolicitudValuacion } from '../../api/valuadores'
import { getFullDateFormat, parseMonto } from '../../utils'
import Navbar from './components/NavbarValuador';

import { aceptarRechazarSolicitudValuacion, completarSolicitudValuacion } from '../../api/valuadores';

const STATUS_CONFIG = {
    'PENDIENTE': { label: 'Pendiente', bg: 'rgba(245,166,35,0.12)', color: '#C17D0A', dot: '#F5A623' },
    'EN PROCESO': { label: 'En Proceso', bg: 'rgba(45,107,82,0.10)', color: '#2D6B52', dot: '#2D6B52' },
    'COMPLETADA': { label: 'Completada', bg: 'rgba(26,74,58,0.10)', color: '#1A4A3A', dot: '#1A4A3A' },
    'RECHAZADA': { label: 'Rechazada', bg: 'rgba(239,68,68,0.10)', color: '#EF4444', dot: '#EF4444' },
};

/* ── Sección genérica ─────────────────────────────────────── */
function Section({ icon, title, accent = '#1A4A3A', children }) {
    return (
        <Card elevation={0} sx={{
            borderRadius: 3, border: '1px solid', borderColor: 'divider',
            overflow: 'hidden', mb: 3, mx: { xs: 0.5, sm: 0 }
        }}>
            <Box sx={{
                px: 3, py: 2,
                display: 'flex', alignItems: 'center', gap: 1.5,
                borderBottom: '1px solid', borderColor: 'divider',
                bgcolor: `${accent}08`,
            }}>
                <Box sx={{
                    width: 32, height: 32, borderRadius: 2,
                    bgcolor: `${accent}14`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    {React.cloneElement(icon, { sx: { fontSize: '1rem', color: accent } })}
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: accent }}>
                    {title}
                </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
                {children}
            </Box>
        </Card>
    );
}

/* ── Campo info ───────────────────────────────────────────── */
function InfoField({ label, value, mono = false }) {
    return (
        <Box>
            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: 'text.secondary', mb: 0.4 }}>
                {label}
            </Typography>
            <Typography sx={{ fontSize: '0.88rem', fontWeight: mono ? 600 : 500, color: value ? 'text.primary' : 'text.secondary', fontFamily: mono ? 'monospace' : 'inherit' }}>
                {value || '—'}
            </Typography>
        </Box>
    );
}

/* ── Documento chip ───────────────────────────────────────── */
function DocChip({ label, url }) {
    if (!url) return (
        <Chip
            label={label}
            size="small"
            sx={{ bgcolor: 'rgba(0,0,0,0.04)', color: 'text.disabled', fontSize: '0.75rem' }}
        />
    );
    return (
        <Chip
            icon={<FolderRounded sx={{ fontSize: '0.8rem !important' }} />}
            label={label}
            size="small"
            component="a"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            clickable
            deleteIcon={<OpenInNewRounded sx={{ fontSize: '0.75rem !important' }} />}
            onDelete={() => window.open(url, '_blank')}
            sx={{
                bgcolor: 'rgba(26,74,58,0.08)', color: 'primary.main',
                fontWeight: 600, fontSize: '0.75rem',
                border: '1px solid rgba(26,74,58,0.18)',
                '&:hover': { bgcolor: 'rgba(26,74,58,0.14)' },
            }}
        />
    );
}

/* ── Mapa mini (Google Maps estático) ─────────────────────── */
function MiniMap({ coords }) {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '',
        libraries: ["places", "geometry"],
    });

    if (!coords) return null;

    let parsed = [];
    try { parsed = typeof coords === 'string' ? JSON.parse(coords) : coords; } catch { return null; }
    if (!parsed.length) return null;

    const center = parsed.reduce(
        (acc, p) => ({ lat: acc.lat + p.lat / parsed.length, lng: acc.lng + p.lng / parsed.length }),
        { lat: 0, lng: 0 }
    );

    return (
        <Box sx={{
            borderRadius: 2, overflow: 'hidden',
            border: '1px solid', borderColor: 'divider',
            height: 400, width: '100%',
        }}>
            {!isLoaded ? (
                <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(26,74,58,0.04)' }}>
                    <CircularProgress size={20} color="primary" />
                </Box>
            ) : (
                <GoogleMap
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    center={center}
                    zoom={17}
                    options={{
                        mapTypeId: 'satellite',
                        disableDefaultUI: true,
                        gestureHandling: 'none',   // solo visual, sin interacción
                        zoomControl: false,
                    }}
                >
                    <Polygon
                        paths={parsed}
                        options={{
                            fillColor: '#1A4A3A',
                            fillOpacity: 0.35,
                            strokeColor: '#F5A623',
                            strokeOpacity: 1,
                            strokeWeight: 2,
                        }}
                    />
                </GoogleMap>
            )}
        </Box>
    );
}

/* ── Dialog confirmación ──────────────────────────────────── */
function ConfirmDialog({ open, type, onClose, onConfirm, loading }) {
    const [nota, setNota] = useState('');
    const isAccept = type === 'accept';
    const isComplete = type === 'complete';
    const isReject = type === 'reject';

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
            PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}>
            <Box sx={{ height: 5, bgcolor: isReject ? '#EF4444' : '#1A4A3A' }} />
            <DialogTitle sx={{ pb: 1, pt: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                    width: 40, height: 40, borderRadius: 2,
                    bgcolor: isReject ? 'rgba(239,68,68,0.1)' : 'rgba(26,74,58,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    {isReject
                        ? <WarningAmberRounded sx={{ color: '#EF4444', fontSize: '1.3rem' }} />
                        : <TaskAltRounded sx={{ color: '#1A4A3A', fontSize: '1.3rem' }} />
                    }
                </Box>
                <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.2 }}>
                        {isComplete ? 'Marcar como completada' : isAccept ? 'Aceptar solicitud' : 'Rechazar solicitud'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                        {isComplete ? 'Ingresa el valor final del avalúo' : isAccept ? 'La valuación pasará a "En Proceso"' : 'Esta acción no se puede deshacer'}
                    </Typography>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ pt: 1 }}>
                {isComplete ? (
                    <TextField
                        fullWidth size="small"
                        label="Valor del avalúo (MXN)"
                        placeholder="Ej: 850000"
                        value={nota}
                        onChange={(e) => {
                            // Solo permite números
                            const val = e.target.value.replace(/[^0-9]/g, '');
                            setNota(val);
                        }}
                        inputProps={{ inputMode: 'numeric' }}
                        InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        }}
                        sx={{ mt: 1 }}
                    />
                ) : isReject ? (
                    <TextField
                        fullWidth multiline rows={3} size="small"
                        label="Motivo de rechazo"
                        placeholder="Describe el motivo del rechazo…"
                        value={nota}
                        onChange={(e) => setNota(e.target.value)}
                        sx={{ mt: 1 }}
                    />
                ) : null /* accept: sin campo */}
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={loading}
                    sx={{ borderRadius: 2, flex: 1 }}>
                    Cancelar
                </Button>
                <Button
                    variant="contained"
                    onClick={() => onConfirm(nota)}
                    disabled={
                        loading ||
                        (isReject && !nota.trim()) ||
                        (isComplete && !nota.trim())
                    }
                    startIcon={loading
                        ? <CircularProgress size={14} color="inherit" />
                        : isReject ? <CancelRounded /> : <CheckCircleRounded />
                    }
                    sx={{
                        borderRadius: 2, flex: 1,
                        bgcolor: isReject ? '#EF4444' : '#1A4A3A',
                        '&:hover': { bgcolor: isReject ? '#C43737' : '#2D6B52' },
                    }}
                >
                    {isComplete ? 'Completar' : isAccept ? 'Confirmar' : 'Rechazar'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════════ */
export default function ValuacionDetalle() {
    const { id } = useParams();
    const navigate = useNavigate();
    const token = useAuthStore(state => state.token);

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dialog, setDialog] = useState(null);  // 'accept' | 'reject' | null
    const [actionLoading, setActionLoading] = useState(false);
    const [archivoAvaluo, setArchivoAvaluo] = useState(null);

    const fileInputRef = React.useRef(null);

    /* Fetch */
    useEffect(() => {
        const fetch_ = async () => {
            try {
                setLoading(true);
                const res = await obtenerSolicitudValuacion(id);
                if (!res.success) {
                    setError(res.mensaje || 'No se pudieron cargar las solicitudes');
                    setData([]); // Vaciar solicitudes en caso de error
                    return;
                }
                setData(res.data);
            } catch (e) {
                setError('No se pudo cargar la solicitud.');
            } finally {
                setLoading(false);
            }
        };
        fetch_();
    }, [id]);

    const handleAction = async (nota) => {
        setActionLoading(true);
        try {
            const endpoint =
                dialog === 'accept' ? 'aceptar' :
                    dialog === 'reject' ? 'rechazar' :
                /* complete */          'completar';

            if (dialog === 'complete') {
                const formData = new FormData();
                formData.append('monto_avaluo', Number(nota));
                if (archivoAvaluo) formData.append('archivo_valuacion', archivoAvaluo);

                await completarSolicitudValuacion(id, formData);
            } else {
                await aceptarRechazarSolicitudValuacion(id, endpoint, { nota });
            }

            setData(prev => ({
                ...prev,
                status: dialog === 'reject' ? 'RECHAZADA' : dialog === 'complete' ? 'COMPLETADA' : 'EN PROCESO',
                ...(dialog === 'complete' && { monto_avaluo: Number(nota) }),
            }));
            setDialog(null);
        } catch {
            // manejar error
        } finally {
            setActionLoading(false);
        }
    };

    const handleUploadAvaluo = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setArchivoAvaluo(file);
        e.target.value = '';
    };

    /* ── Loading / Error ── */
    if (loading) return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: 2 }}>
                <CircularProgress size={28} color="primary" />
                <Typography color="text.secondary">Cargando solicitud…</Typography>
            </Box>
        </Box>
    );

    if (error || !data) return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />
            <Box sx={{ textAlign: 'center', mt: 10 }}>
                <Typography color="error" mb={2}>{error}</Typography>
                <Button onClick={() => navigate(-1)} startIcon={<ArrowBackRounded />}>Volver</Button>
            </Box>
        </Box>
    );

    const { terreno, propietario } = data;
    const st = STATUS_CONFIG[data.status] ?? STATUS_CONFIG['PENDIENTE'];
    const montoAvaluo = parseMonto(data.monto_avaluo);
    const montoIA = parseMonto(data.monto_avaluo_ia);
    const servicios = terreno.servicios_disponibles?.split(',').filter(Boolean) ?? [];
    const isPendiente = data.status === 'PENDIENTE';
    const isEnProceso = data.status === 'EN PROCESO';
    const isClosed = data.status === 'COMPLETADA' || data.status === 'RECHAZADA';

    const DOCS = [
        { label: 'Documento de propiedad', url: terreno.documento_propiedad },
        { label: 'Plano del terreno', url: terreno.plano_terreno },
        { label: 'Avalúo comercial', url: terreno.avaluo_comercial },
        { label: 'Permiso de construcción', url: terreno.permiso_construccion },
        { label: 'Carta legal', url: terreno.carta_legal },
        { label: 'Estudio de impacto ambiental', url: terreno.estudio_impacto_ambiental },
        { label: 'Certificado de zonificación', url: terreno.certificado_zonificacion },
        { label: 'Informe de servicios públicos', url: terreno.informe_servicios_publicos },
    ];

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />

            <Container maxWidth="lg" sx={{ py: 5, px: { xs: 2, sm: 3, md: 4 } }}>
                {/* ── Hero header ── */}
                <Box sx={{
                    bgcolor: 'primary.main',
                    borderRadius: 3, px: { xs: 2.5, md: 4 }, py: { xs: 2.5, md: 3 }, mb: 4,
                    backgroundImage: 'radial-gradient(circle at 90% 50%, rgba(45,107,82,0.5) 0%, transparent 55%)',
                }}>
                    <Box sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        justifyContent: 'space-between',
                        alignItems: { xs: 'flex-start', md: 'center' },
                        gap: { xs: 2.5, md: 3 },
                    }}>
                        {/* Info principal — izquierda */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                <Chip
                                    label={st.label}
                                    size="small"
                                    sx={{
                                        bgcolor: 'rgba(255,255,255,0.12)', color: '#FAFAF0',
                                        fontWeight: 700, fontSize: '0.72rem',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                    }}
                                />
                                {/* <Typography sx={{ fontSize: '0.75rem', color: 'rgba(250,250,240,0.5)', letterSpacing: '0.1em' }}>
                                    {data.id}
                                </Typography> */}
                            </Box>
                            <Typography sx={{
                                fontFamily: 'Fraunces, Georgia, serif',
                                fontSize: { xs: '1.3rem', md: '1.8rem' }, fontWeight: 700,
                                color: '#FAFAF0', lineHeight: 1.15, mb: 0.5,
                                textAlign: 'left'
                            }}>
                                {terreno.nombre_terreno}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                                <LocationOnRounded sx={{ fontSize: '0.85rem', color: 'secondary.main', flexShrink: 0 }} />
                                <Typography sx={{ fontSize: '0.82rem', color: 'rgba(250,250,240,0.65)' }}>
                                    {terreno.direccion}
                                </Typography>
                            </Box>
                        </Box>

                        {/* Métricas — derecha en desktop, abajo en móvil */}
                        <Box sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: { xs: 3, md: 4 },
                            flexShrink: 0,
                        }}>
                            <Box>
                                <Typography sx={{
                                    fontFamily: 'Fraunces, Georgia, serif',
                                    fontSize: { xs: '1.4rem', md: '2rem' }, fontWeight: 700,
                                    color: 'secondary.main', lineHeight: 1,
                                }}>
                                    {terreno.area_total} m²
                                </Typography>
                                <Typography sx={{ fontSize: '0.68rem', color: 'rgba(250,250,240,0.45)', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                                    Área total
                                </Typography>
                            </Box>
                            <Box>
                                <Typography sx={{
                                    fontFamily: 'Fraunces, Georgia, serif',
                                    fontSize: { xs: '1.4rem', md: '2rem' }, fontWeight: 700,
                                    color: '#FAFAF0', lineHeight: 1,
                                }}>
                                    {getFullDateFormat(data.fecha_solicitud)}
                                </Typography>
                                <Typography sx={{ fontSize: '0.68rem', color: 'rgba(250,250,240,0.45)', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                                    Fecha solicitud
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* ── Botones de acción ── */}
                {!isClosed && (
                    <Box
                        sx={{
                            display: 'flex',
                            gap: 2,
                            mb: 4,
                            flexWrap: 'wrap',
                            flexDirection: {
                                xs: 'column-reverse',
                                sm: 'row'
                            },
                            alignItems: {
                                xs: 'stretch',
                                sm: 'center'
                            },
                            justifyContent: {
                                xs: 'flex-end',
                                sm: 'flex-end'
                            }
                        }}
                    >
                        {/* Subir avalúo */}
                        {isEnProceso && (
                            <>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<UploadFileRounded />}
                                        onClick={() => fileInputRef.current?.click()}
                                        sx={{
                                            borderRadius: 2, fontWeight: 700, px: 3,
                                            borderColor: archivoAvaluo ? '#1A4A3A' : 'primary.main',
                                            color: archivoAvaluo ? '#1A4A3A' : 'primary.main',
                                            bgcolor: archivoAvaluo ? 'rgba(26,74,58,0.06)' : 'transparent',
                                            '&:hover': { bgcolor: 'rgba(26,74,58,0.06)' },
                                            width: { xs: '100%', sm: 'auto' },
                                        }}
                                    >
                                        {archivoAvaluo ? 'Cambiar archivo' : 'Subir avalúo'}
                                    </Button>

                                    {archivoAvaluo && (
                                        <Chip
                                            icon={<FolderRounded sx={{ fontSize: '0.85rem !important' }} />}
                                            label={archivoAvaluo.name}
                                            size="small"
                                            onDelete={() => setArchivoAvaluo(null)}
                                            sx={{
                                                maxWidth: 220,
                                                bgcolor: 'rgba(26,74,58,0.08)', color: '#1A4A3A',
                                                border: '1px solid rgba(26,74,58,0.2)', fontWeight: 600,
                                                fontSize: '0.75rem',
                                                '& .MuiChip-icon': { color: '#1A4A3A' },
                                                '& .MuiChip-label': {
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                },
                                            }}
                                        />
                                    )}
                                </Box>
                            </>
                        )}

                        <Box sx={{ flex: 1 }} />

                        {/* Rechazar */}
                        <Button
                            variant="outlined"
                            startIcon={<CancelRounded />}
                            onClick={() => setDialog('reject')}
                            sx={{
                                borderRadius: 2, fontWeight: 700, px: 3,
                                borderColor: '#EF4444', color: '#EF4444',
                                '&:hover': { bgcolor: 'rgba(239,68,68,0.06)', borderColor: '#C43737' },
                            }}
                        >
                            Rechazar solicitud
                        </Button>

                        {/* Aceptar */}
                        {isPendiente && (
                            <Button
                                variant="contained"
                                startIcon={<CheckCircleRounded />}
                                onClick={() => setDialog('accept')}
                                sx={{
                                    borderRadius: 2, fontWeight: 700, px: 4,
                                    bgcolor: '#1A4A3A',
                                    boxShadow: '0 4px 16px rgba(26,74,58,0.3)',
                                    '&:hover': { bgcolor: '#2D6B52', boxShadow: '0 6px 20px rgba(26,74,58,0.4)' },
                                }}
                            >
                                Aceptar solicitud
                            </Button>
                        )}

                        {isEnProceso && (
                            <Tooltip
                                title={!archivoAvaluo ? 'Primero sube el archivo de avalúo' : ''}
                                placement="top"
                            >
                                <span>
                                    <Button
                                        variant="contained"
                                        startIcon={<TaskAltRounded />}
                                        onClick={() => setDialog('complete')}
                                        disabled={!archivoAvaluo}
                                        sx={{
                                            borderRadius: 2, fontWeight: 700, px: 4,
                                            bgcolor: '#1A4A3A',
                                            boxShadow: '0 4px 16px rgba(26,74,58,0.3)',
                                            '&:hover': { bgcolor: '#2D6B52' },
                                            width: { xs: '100%', sm: 'auto' },
                                        }}
                                    >
                                        Marcar completada
                                    </Button>
                                </span>
                            </Tooltip>
                        )}
                    </Box>
                )}

                {/* ── Banner si está cerrada ── */}
                {isClosed && (
                    <Box sx={{
                        borderRadius: 2, px: 3, py: 1.8, mb: 4,
                        bgcolor: data.status === 'COMPLETADA' ? 'rgba(26,74,58,0.06)' : 'rgba(239,68,68,0.06)',
                        border: '1px solid',
                        borderColor: data.status === 'COMPLETADA' ? 'rgba(26,74,58,0.2)' : 'rgba(239,68,68,0.2)',
                        display: 'flex', alignItems: 'center', gap: 1.5,
                    }}>
                        {data.status === 'COMPLETADA'
                            ? <TaskAltRounded sx={{ color: '#1A4A3A' }} />
                            : <WarningAmberRounded sx={{ color: '#EF4444' }} />
                        }
                        <Typography sx={{
                            fontWeight: 600, fontSize: '0.88rem',
                            color: data.status === 'COMPLETADA' ? '#1A4A3A' : '#EF4444',
                        }}>
                            {data.status === 'COMPLETADA'
                                ? `Valuación completada el ${data.fecha_entrega ? getFullDateFormat(data.fecha_entrega) : getFullDateFormat(new Date())}`
                                : 'Esta solicitud fue rechazada y no admite más cambios.'}
                        </Typography>
                    </Box>
                )}

                {/* ── Grid 2 columnas ── */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>

                    {/* Columna izquierda */}
                    <Box>

                        {/* Propietario */}
                        <Section icon={<PersonRounded />} title="Propietario">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                <Avatar
                                    src={propietario.foto}
                                    sx={{ width: 120, height: 120, border: '3px solid', borderColor: 'rgba(26,74,58,0.15)' }}
                                >
                                    {propietario.nombre_completo?.charAt(0)}
                                </Avatar>
                                <Box>
                                    <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: 'text.primary' }}>
                                        {propietario.nombre_completo}
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <EmailRounded sx={{ fontSize: '0.9rem', color: 'primary.main', opacity: 0.6 }} />
                                    <Box>
                                        <Typography sx={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'text.secondary', fontWeight: 700 }}>Correo</Typography>
                                        <Typography sx={{ fontSize: '0.84rem' }}>{propietario.correo}</Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <PhoneRounded sx={{ fontSize: '0.9rem', color: 'primary.main', opacity: 0.6 }} />
                                    <Box>
                                        <Typography sx={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'text.secondary', fontWeight: 700 }}>Teléfono</Typography>
                                        <Typography sx={{ fontSize: '0.84rem' }}>{propietario.telefono}</Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CakeRounded sx={{ fontSize: '0.9rem', color: 'primary.main', opacity: 0.6 }} />
                                    <Box>
                                        <Typography sx={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'text.secondary', fontWeight: 700 }}>Nacimiento</Typography>
                                        <Typography sx={{ fontSize: '0.84rem' }}>{getFullDateFormat(propietario.fecha_nacimiento)}</Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <PublicRounded sx={{ fontSize: '0.9rem', color: 'primary.main', opacity: 0.6 }} />
                                    <Box>
                                        <Typography sx={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'text.secondary', fontWeight: 700 }}>Estado</Typography>
                                        <Typography sx={{ fontSize: '0.84rem' }}>{propietario.estado}, {propietario.pais}</Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </Section>

                        {/* Valuación */}
                        <Section icon={<AttachMoneyRounded />} title="Datos del Avalúo" accent="#2D6B52">
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>

                                {/* Monto avalúo */}
                                <Box sx={{
                                    borderRadius: 2.5, p: 2.5,
                                    bgcolor: montoAvaluo ? 'rgba(26,74,58,0.06)' : 'rgba(0,0,0,0.03)',
                                    border: '1px solid', borderColor: montoAvaluo ? 'rgba(26,74,58,0.18)' : 'divider',
                                }}>
                                    <Typography sx={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'text.secondary', fontWeight: 700, mb: 0.5 }}>
                                        Monto Avalúo
                                    </Typography>
                                    <Typography sx={{
                                        fontFamily: 'Fraunces, Georgia, serif',
                                        fontSize: '1.5rem', fontWeight: 700, lineHeight: 1,
                                        color: montoAvaluo ? 'primary.main' : 'text.disabled',
                                        fontSize: { xs: '1.1rem', md: '1.5rem' },
                                    }}>
                                        {montoAvaluo ?? 'Pendiente'}
                                    </Typography>
                                </Box>

                                {/* Monto IA */}
                                <Box sx={{
                                    borderRadius: 2.5, p: 2.5,
                                    bgcolor: montoIA ? 'rgba(45,107,82,0.06)' : 'rgba(0,0,0,0.03)',
                                    border: '1px solid', borderColor: montoIA ? 'rgba(45,107,82,0.18)' : 'divider',
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mb: 0.5 }}>
                                        <SmartToyRounded sx={{ fontSize: '0.75rem', color: '#2D6B52' }} />
                                        <Typography sx={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'text.secondary', fontWeight: 700 }}>
                                            Estimación IA
                                        </Typography>
                                    </Box>
                                    <Typography sx={{
                                        fontFamily: 'Fraunces, Georgia, serif',
                                        fontSize: { xs: '1.1rem', md: '1.5rem' },
                                        // fontSize: '1.5rem', fontWeight: 700, lineHeight: 1,
                                        fontWeight: 700, lineHeight: 1,
                                        color: montoIA ? '#2D6B52' : 'text.disabled',
                                    }}>
                                        {montoIA ?? 'Sin datos'}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                <InfoField label="Fecha solicitud" value={getFullDateFormat(data.fecha_solicitud)} />
                                <InfoField label="Fecha entrega" value={data.fecha_entrega ? getFullDateFormat(data.fecha_entrega) : 'Pendiente'} />
                                <InfoField label="Estatus solicitud" value={st.label} />
                                <InfoField label="Estatus terreno" value={terreno.status} />
                            </Box>

                            {/* Archivo avalúo */}
                            {data.archivo_valuacion && (
                                <Box sx={{ mt: 2.5 }}>
                                    <Divider sx={{ mb: 2 }} />
                                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'text.secondary', mb: 1 }}>
                                        Archivo de Valuación
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        href={data.archivo_valuacion}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        startIcon={<FolderRounded />}
                                        endIcon={<OpenInNewRounded sx={{ fontSize: '0.8rem !important' }} />}
                                        sx={{ borderRadius: 2, fontWeight: 600, fontSize: '0.78rem' }}
                                    >
                                        Ver documento
                                    </Button>
                                </Box>
                            )}
                        </Section>

                        {/* Documentos */}
                        <Section icon={<DescriptionRounded />} title="Documentos del Expediente">
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {DOCS.map(({ label, url }) => (
                                    <DocChip key={label} label={label} url={url} />
                                ))}
                            </Box>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 1.5 }}>
                                {DOCS.filter(d => d.url).length} de {DOCS.length} documentos disponibles
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={(DOCS.filter(d => d.url).length / DOCS.length) * 100}
                                sx={{
                                    mt: 1, height: 5, borderRadius: 5,
                                    bgcolor: 'rgba(26,74,58,0.08)',
                                    '& .MuiLinearProgress-bar': { bgcolor: 'primary.main', borderRadius: 5 },
                                }}
                            />
                        </Section>

                    </Box>

                    {/* Columna derecha */}
                    <Box>

                        {/* Características del terreno */}
                        <Section icon={<HomeWorkRounded />} title="Características del Terreno">
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2.5 }}>
                                <InfoField label="Área total" value={`${terreno.area_total} m²`} />
                                <InfoField label="Uso de suelo" value={terreno.uso_suelo} />
                                <InfoField label="Tipo de propiedad" value={terreno.tipo_propiedad} />
                                <InfoField label="Topografía" value={terreno.topografia} />
                                <InfoField label="Fecha creación" value={getFullDateFormat(terreno.fecha_creacion)} />
                            </Box>

                            {terreno.descripcion && (
                                <Box sx={{ bgcolor: 'rgba(26,74,58,0.04)', borderRadius: 2, p: 2, mb: 2.5, border: '1px solid', borderColor: 'rgba(26,74,58,0.1)' }}>
                                    <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'text.secondary', mb: 0.6 }}>
                                        Descripción
                                    </Typography>
                                    <Typography sx={{ fontSize: '0.85rem', color: 'text.primary', lineHeight: 1.55 }}>
                                        {terreno.descripcion}
                                    </Typography>
                                </Box>
                            )}

                            {/* Servicios disponibles */}
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'text.secondary', mb: 1 }}>
                                Servicios disponibles
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                {servicios.length > 0 ? servicios.map(s => (
                                    <Chip key={s} label={s} size="small" sx={{
                                        bgcolor: 'rgba(26,74,58,0.08)', color: 'primary.main',
                                        fontWeight: 600, fontSize: '0.72rem',
                                        border: '1px solid rgba(26,74,58,0.15)',
                                    }} />
                                )) : (
                                    <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>Sin servicios registrados</Typography>
                                )}
                            </Box>
                        </Section>

                        {/* Ubicación / Polígono */}
                        <Section icon={<LocationOnRounded />} title="Ubicación y Polígono" accent="#2D6B52">
                            <MiniMap coords={terreno.poligono_coords} />
                            <Box sx={{ mt: 2 }}>
                                <InfoField label="Dirección" value={terreno.direccion} />
                            </Box>
                            {terreno.poligono_kmz && (
                                <Box sx={{ mt: 2 }}>
                                    <DocChip label="Archivo KMZ/KML" url={terreno.poligono_kmz} />
                                </Box>
                            )}
                        </Section>
                    </Box>
                </Box>
            </Container>

            {/* ── Dialogs ── */}
            <ConfirmDialog
                open={dialog !== null}
                type={dialog}
                onClose={() => setDialog(null)}
                onConfirm={handleAction}
                loading={actionLoading}
            />

            {/* Hidden file input */}
            <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" hidden onChange={handleUploadAvaluo} />
        </Box>
    );
}