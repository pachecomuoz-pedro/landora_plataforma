import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Container, Typography, Chip, Avatar,
    Card, CardMedia, Skeleton, Divider, Button,
    IconButton
} from '@mui/material';
import {
    CheckCircleRounded,
    CancelRounded,
    HourglassTopRounded,
    PhoneRounded,
    EmailRounded,
    PictureAsPdfRounded,
    LocationOnRounded,
    SquareFootRounded,
    WarningAmberRounded,
} from '@mui/icons-material';

import Navbar from './terrenos/components/NavbarTerrenos';
import { useAuthStore } from '@store/authStore';
import { getFullDateFormat, parseMonto } from '../../utils'
import { obtenerTerrenosAvaluados } from '../../api/propietarios';

/* ── Helpers ───────────────────────────────────────────────── */
const STATUS_CONFIG = {
    'PENDIENTE': {
        label: 'Pendiente',
        color: '#0D47A1',
        bg: 'rgba(30, 136, 229, 0.07)',
        border: '1px solid rgba(30, 136, 229, 0.2)',
        Icon: HourglassTopRounded,
    },
    'EN PROCESO': {
        label: 'En proceso',
        color: '#F5A623',
        bg: 'rgba(245,166,35,0.12)',
        border: 'rgba(245,166,35,0.35)',
        Icon: HourglassTopRounded,
    },
    'COMPLETADA': {
        label: 'Completada',
        color: '#2D6B52',
        bg: 'rgba(45,107,82,0.10)',
        border: 'rgba(45,107,82,0.30)',
        Icon: CheckCircleRounded,
    },
    'RECHAZADA': {
        label: 'Rechazada',
        color: '#D64C4C',
        bg: 'rgba(214,76,76,0.10)',
        border: 'rgba(214,76,76,0.30)',
        Icon: CancelRounded,
    },
};

const formatArea = (val) => {
    const n = parseFloat(val);
    if (n >= 10000) return `${(n / 10000).toFixed(2)} ha`;
    return `${n.toLocaleString('es-MX')} m²`;
};

const getInitials = (name) =>
    name?.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';

/* ── Sub-componente: card de valuador ─────────────────────── */
function ValuadorInfo({ valuador, status }) {
    const rechazada = status === 'RECHAZADA' || status === 'PENDIENTE';

    return (
        <Box
            sx={{
                bgcolor: 'rgba(26,74,58,0.04)',
                border: '1px solid rgba(26,74,58,0.10)',
                borderRadius: 2,
                p: 1.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.2,
                opacity: rechazada ? 0.5 : 1,
            }}
        >
            {/* Fila superior: avatar + nombre + botones */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar
                    src={valuador?.foto || undefined}
                    sx={{
                        width: 40, height: 40,
                        bgcolor: '#1B4332',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: '#fff',
                        flexShrink: 0,
                    }}
                >
                    {!valuador?.foto && getInitials(valuador?.nombre_completo)}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#1B4332', lineHeight: 1.2 }}>
                        {valuador?.nombre_completo}
                    </Typography>
                    <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
                        {valuador?.estado} · {valuador?.solicitudes_completadas} avalúo{valuador?.solicitudes_completadas !== 1 ? 's' : ''} completado{valuador?.solicitudes_completadas !== 1 ? 's' : ''}
                    </Typography>
                </Box>
                {/* Botones solo si NO está rechazada */}
                {!rechazada && (
                    <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
                        <IconButton
                            size="small"
                            component="a"
                            href={`tel:${valuador?.telefono}`}
                            sx={{ color: '#1B4332', bgcolor: 'rgba(26,74,58,0.08)', '&:hover': { bgcolor: 'rgba(26,74,58,0.15)' } }}
                        >
                            <PhoneRounded sx={{ fontSize: '1rem' }} />
                        </IconButton>
                        <IconButton
                            size="small"
                            component="a"
                            href={`mailto:${valuador?.correo}`}
                            sx={{ color: '#1B4332', bgcolor: 'rgba(26,74,58,0.08)', '&:hover': { bgcolor: 'rgba(26,74,58,0.15)' } }}
                        >
                            <EmailRounded sx={{ fontSize: '1rem' }} />
                        </IconButton>
                    </Box>
                )}
            </Box>

            {/* Fila de contacto visible solo si NO está rechazada */}
            {!rechazada && (
                <Box
                    sx={{
                        display: 'flex',
                        gap: 2,
                        pt: 1,
                        borderTop: '1px solid rgba(26,74,58,0.08)',
                        flexWrap: 'wrap',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <PhoneRounded sx={{ fontSize: '0.8rem', color: 'text.secondary' }} />
                        <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                            {valuador?.telefono}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <EmailRounded sx={{ fontSize: '0.8rem', color: 'text.secondary' }} />
                        <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                            {valuador?.correo}
                        </Typography>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

/* ── Sub-componente: card de solicitud ────────────────────── */
function SolicitudCard({ solicitud }) {
    const navigate = useNavigate();
    const { status, terreno, valuador, motivo_rechazo, archivo_valuacion, monto_avaluo, fecha_solicitud, fecha_entrega } = solicitud;
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['EN PROCESO'];
    const [imgError, setImgError] = useState(false);

    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: cfg.border,
                overflow: 'hidden',
                transition: 'box-shadow 0.2s',
                '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
            }}
        >
            {/* ── Franja de imagen + badge de status ── */}
            <Box sx={{ position: 'relative', height: 140 }}>
                {!imgError && terreno.imagenes?.[0] ? (
                    <CardMedia
                        component="img"
                        height="140"
                        image={terreno.imagenes[0]}
                        alt={terreno.nombre_terreno}
                        onError={() => setImgError(true)}
                        sx={{ objectFit: 'cover' }}
                    />
                ) : (
                    <Box sx={{ height: 140, bgcolor: 'rgba(26,74,58,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <SquareFootRounded sx={{ fontSize: '2.5rem', color: 'rgba(26,74,58,0.25)' }} />
                    </Box>
                )}
                {/* Overlay degradado */}
                <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)' }} />
                {/* Badge status */}
                <Chip
                    icon={<cfg.Icon sx={{ fontSize: '0.85rem !important', color: `${cfg.color} !important` }} />}
                    label={cfg.label}
                    size="small"
                    sx={{
                        position: 'absolute', top: 10, right: 10,
                        bgcolor: cfg.bg,
                        color: cfg.color,
                        border: `1px solid ${cfg.border}`,
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        backdropFilter: 'blur(6px)',
                    }}
                />
                {/* Nombre del terreno sobre imagen */}
                <Box sx={{ position: 'absolute', bottom: 10, left: 12, right: 12 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff', lineHeight: 1.2, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
                        {terreno.nombre_terreno}
                    </Typography>
                </Box>
            </Box>

            {/* ── Cuerpo ── */}
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>

                {/* Info básica terreno */}
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                        <LocationOnRounded sx={{ fontSize: '0.8rem', color: 'text.secondary' }} />
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{terreno.direccion}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>·</Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{formatArea(terreno.area_total)}</Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>·</Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{terreno.tipo_propiedad}</Typography>
                </Box>

                <Divider />

                {/* ── CASO 1: PENDIENTE ── */}
                {status === 'PENDIENTE' && (
                    <Box sx={{ display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            bgcolor: 'rgba(30, 136, 229, 0.07)',
                            border: '1px solid rgba(30, 136, 229, 0.2)',
                            borderRadius: 2,
                            p: 1.5,
                        }}
                    >
                        <HourglassTopRounded sx={{ fontSize: '1rem', color: '#1E88E5', flexShrink: 0, }} />
                        <Typography sx={{ fontSize: '0.8rem', color: '#0D47A1', }}>
                            El valuador aún no acepta o rechaza tu avalúo. Te notificaremos cuando esté listo.
                        </Typography>
                    </Box>
                )}

                {/* ── CASO 2: RECHAZADA ── */}
                {status === 'RECHAZADA' && (
                    <Box
                        sx={{
                            bgcolor: 'rgba(214,76,76,0.06)',
                            border: '1px solid rgba(214,76,76,0.20)',
                            borderRadius: 2,
                            p: 1.5,
                            display: 'flex',
                            gap: 1,
                        }}
                    >
                        <WarningAmberRounded sx={{ fontSize: '1rem', color: '#D64C4C', flexShrink: 0, mt: '1px' }} />
                        <Box>
                            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#D64C4C', mb: 0.3, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Motivo de rechazo
                            </Typography>
                            <Typography sx={{ fontSize: '0.8rem', color: '#5a2020', lineHeight: 1.4 }}>
                                {motivo_rechazo || 'Sin motivo especificado'}
                            </Typography>
                        </Box>
                    </Box>
                )}

                {/* ── CASO 3: EN PROCESO ── */}
                {status === 'EN PROCESO' && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'rgba(245,166,35,0.07)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 2, p: 1.5 }}>
                        <HourglassTopRounded sx={{ fontSize: '1rem', color: '#F5A623', flexShrink: 0 }} />
                        <Typography sx={{ fontSize: '0.8rem', color: '#7a5200' }}>
                            El valuador está trabajando en tu avalúo. Te notificaremos cuando esté listo.
                        </Typography>
                    </Box>
                )}

                {/* ── CASO 4: COMPLETADA ── */}
                {status === 'COMPLETADA' && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {/* Monto */}
                        {parseMonto(monto_avaluo) && (
                            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    Valor del avalúo
                                </Typography>
                                <Typography sx={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: '#2D6B52', lineHeight: 1 }}>
                                    {parseMonto(monto_avaluo)}
                                </Typography>
                            </Box>
                        )}
                        {/* Fechas */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>Solicitado: {getFullDateFormat(fecha_solicitud)}</Typography>
                            {fecha_entrega && <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>Entregado: {getFullDateFormat(fecha_entrega)}</Typography>}
                        </Box>
                        {/* Botón PDF */}
                        {archivo_valuacion && (
                            <Button
                                component="a"
                                href={archivo_valuacion}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="outlined"
                                size="small"
                                startIcon={<PictureAsPdfRounded />}
                                sx={{
                                    borderColor: '#2D6B52',
                                    color: '#2D6B52',
                                    fontWeight: 700,
                                    fontSize: '0.78rem',
                                    borderRadius: 2,
                                    mt: 0.5,
                                    '&:hover': { bgcolor: 'rgba(45,107,82,0.08)', borderColor: '#1B4332' },
                                }}
                            >
                                Ver documento de avalúo
                            </Button>
                        )}
                    </Box>
                )}

                <Divider />

                {/* Valuador siempre visible */}
                <Box>
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 0.8 }}>
                        Valuador asignado
                    </Typography>
                    <ValuadorInfo valuador={valuador} status={status} />
                </Box>

                {/* Link al terreno */}
                <Button
                    variant="text"
                    size="small"
                    onClick={() => navigate(`/propietario/terreno/${terreno.id}`)}
                    sx={{ color: '#1B4332', fontWeight: 600, fontSize: '0.75rem', alignSelf: 'flex-start', p: 0, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}
                >
                    Ver detalle del terreno →
                </Button>
            </Box>
        </Card>
    );
}

/* ════════════════════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════════════════════ */
export default function ValuacionesPage() {
    const navigate = useNavigate();
    const user = useAuthStore(state => state.user);
    const [solicitudes, setSolicitudes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filtro, setFiltro] = useState('TODAS');

    useEffect(() => {
        const fetchSolicitudes = async () => {
            setIsLoading(true);
            try {
                // TODO: reemplazar con llamada real
                const res = await obtenerTerrenosAvaluados(user.id);
                if (res.success) setSolicitudes(res.data);
                await new Promise(r => setTimeout(r, 300)); // simula latencia
            } catch (err) {
                console.error('Error al cargar solicitudes', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSolicitudes();
    }, [user?.id]);

    const FILTROS = [
        { key: 'TODAS', label: 'Todas' },
        { key: 'PENDIENTE', label: 'Pendientes' },
        { key: 'EN PROCESO', label: 'En proceso' },
        { key: 'COMPLETADA', label: 'Completadas' },
        { key: 'RECHAZADA', label: 'Rechazadas' },
    ];

    const solicitudesFiltradas = filtro === 'TODAS'
        ? solicitudes
        : solicitudes.filter(s => s.status === filtro);

    // Conteos para badges
    const conteos = solicitudes.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
    }, {});

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />

            <Container maxWidth="lg" sx={{ py: 5 }}>

                {/* ── Header ── */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <Box>
                        <Typography variant="h2" sx={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '1.5rem', fontWeight: 700, lineHeight: 1 }}>
                            Mis Valuaciones
                        </Typography>
                        <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', mt: 0.3 }}>
                            Historial de solicitudes de avalúo
                        </Typography>
                    </Box>
                </Box>

                {/* ── Filtros ── */}
                <Box sx={{ display: 'flex', gap: 1, mb: 4, flexWrap: 'wrap', mt: 3 }}>
                    {FILTROS.map(({ key, label }) => {
                        const count = key === 'TODAS' ? solicitudes.length : (conteos[key] || 0);
                        const active = filtro === key;
                        const cfg = STATUS_CONFIG[key];
                        return (
                            <Chip
                                key={key}
                                label={`${label}${count > 0 ? ` (${count})` : ''}`}
                                onClick={() => setFiltro(key)}
                                size="small"
                                sx={{
                                    fontWeight: active ? 700 : 500,
                                    fontSize: '0.8rem',
                                    bgcolor: active ? (cfg ? cfg.bg : 'rgba(26,74,58,0.10)') : 'transparent',
                                    color: active ? (cfg ? cfg.color : '#1B4332') : 'text.secondary',
                                    border: '1px solid',
                                    borderColor: active ? (cfg ? cfg.border : 'rgba(26,74,58,0.30)') : 'divider',
                                    cursor: 'pointer',
                                    transition: 'all 0.18s',
                                    '&:hover': { bgcolor: cfg ? cfg.bg : 'rgba(26,74,58,0.06)' },
                                }}
                            />
                        );
                    })}
                </Box>

                {/* ── Grid de cards ── */}
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' },
                        gap: 3,
                    }}
                >
                    {/* Skeletons */}
                    {isLoading && Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i} elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
                            <Skeleton variant="rectangular" height={140} animation="wave" />
                            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <Skeleton variant="text" width="70%" />
                                <Skeleton variant="text" width="50%" />
                                <Skeleton variant="rounded" height={60} />
                                <Skeleton variant="rounded" height={52} />
                            </Box>
                        </Card>
                    ))}

                    {/* Cards reales */}
                    {!isLoading && solicitudesFiltradas.map(s => (
                        <SolicitudCard key={s.id} solicitud={s} />
                    ))}

                    {/* Sin resultados */}
                    {!isLoading && solicitudesFiltradas.length === 0 && (
                        <Box sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 8 }}>
                            <HourglassTopRounded sx={{ fontSize: '3rem', color: 'rgba(0,0,0,0.12)', mb: 1 }} />
                            <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
                                {filtro === 'TODAS' ? 'No tienes solicitudes de avalúo aún.' : `No tienes solicitudes ${filtro.toLowerCase()}.`}
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Container>
        </Box>
    );
}