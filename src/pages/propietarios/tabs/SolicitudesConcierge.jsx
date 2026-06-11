import { useEffect, useState } from 'react';
import {
    Box, Typography, CircularProgress, Card, Chip,
    Skeleton, Avatar,
} from '@mui/material';
import {
    StraightenRounded,
    BuildRounded,
    ForestRounded,
    HomeRepairServiceRounded,
    AccessTimeRounded,
    LocationOnRounded,
    CalendarTodayRounded,
    LabelRounded,
} from '@mui/icons-material';

import { useAuthStore } from '@store/authStore';
import apiLandora from '../../../api/axiosClient';

/* ── helpers ─────────────────────────────────────── */

const CATEGORIA_ICON = {
    '01': StraightenRounded,       // Mediciones y Planos
    '02': BuildRounded,            // Construcción
    '03': ForestRounded,           // Medio ambiente
};

function getCatIcon(codigo) {
    const Icon = CATEGORIA_ICON[codigo] ?? HomeRepairServiceRounded;
    return <Icon sx={{ fontSize: '1.1rem', color: 'primary.main' }} />;
}

const STATUS_CONFIG = {
    NUEVA:        { label: 'Nueva',        bg: 'rgba(245,166,35,0.12)',  color: '#B07810', border: 'rgba(245,166,35,0.3)' },
    EN_PROCESO:   { label: 'En proceso',   bg: 'rgba(26,74,58,0.1)',     color: '#1A4A3A', border: 'rgba(26,74,58,0.25)' },
    COMPLETADA:   { label: 'Completada',   bg: 'rgba(34,197,94,0.1)',    color: '#16803C', border: 'rgba(34,197,94,0.25)' },
    CANCELADA:    { label: 'Cancelada',    bg: 'rgba(220,38,38,0.08)',   color: '#B91C1C', border: 'rgba(220,38,38,0.2)' },
    EN_REVISION:  { label: 'En revisión',  bg: 'rgba(99,102,241,0.1)',   color: '#4338CA', border: 'rgba(99,102,241,0.25)' },
};

function StatusChip({ status }) {
    const cfg = STATUS_CONFIG[status] ?? { label: status, bg: 'rgba(107,114,128,0.1)', color: '#6B7280', border: 'rgba(107,114,128,0.25)' };
    return (
        <Box
            component="span"
            sx={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                fontSize: '0.68rem', fontWeight: 600,
                px: 1, py: '3px', borderRadius: '20px',
                bgcolor: cfg.bg, color: cfg.color,
                border: `1px solid ${cfg.border}`,
                lineHeight: 1.4,
            }}
        >
            <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: cfg.color, flexShrink: 0 }} />
            {cfg.label}
        </Box>
    );
}

function formatPrecio(precio) {
    if (!precio) return null;
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(precio);
}

function formatFecha(fechaStr) {
    if (!fechaStr) return null;
    const d = new Date(fechaStr);
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

/* ── Skeleton card ───────────────────────────────── */
function SolicitudSkeleton() {
    return (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', p: 2.5 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
                <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: 2, flexShrink: 0 }} animation="wave" />
                <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Skeleton variant="text" width={80} height={14} animation="wave" />
                        <Skeleton variant="rounded" width={60} height={20} sx={{ borderRadius: '20px' }} animation="wave" />
                    </Box>
                    <Skeleton variant="text" width="60%" height={20} animation="wave" />
                    <Skeleton variant="text" width="80%" height={14} sx={{ mt: 0.5 }} animation="wave" />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Skeleton variant="rounded" width={120} height={24} sx={{ borderRadius: 2 }} animation="wave" />
                        <Skeleton variant="text" width={80} height={20} animation="wave" />
                    </Box>
                </Box>
            </Box>
        </Card>
    );
}

/* ── Solicitud card ──────────────────────────────── */
function SolicitudCard({ sol }) {
    const precio = formatPrecio(sol.precio_cliente);
    const fechaPref = formatFecha(sol.fecha_preferida);

    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                p: 2.5,
                transition: 'box-shadow 0.2s, border-color 0.2s',
                '&:hover': { boxShadow: '0 4px 16px rgba(26,74,58,0.1)', borderColor: 'rgba(26,74,58,0.25)' },
            }}
        >
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                {/* Icono categoría */}
                <Box
                    sx={{
                        width: 40, height: 40, borderRadius: 2, flexShrink: 0, mt: '2px',
                        bgcolor: 'rgba(26,74,58,0.07)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    {getCatIcon(sol.categoria_codigo)}
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    {/* Folio + status */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                            {sol.folio}
                        </Typography>
                        <StatusChip status={sol.status} />
                    </Box>

                    {/* Nombre servicio */}
                    <Typography sx={{ fontSize: '1.2rem', fontWeight: 700, color: 'text.primary', mb: 0.75, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'left' }}>
                        {sol.servicio_nombre}
                    </Typography>

                    {/* Descripción servicio */}
                    <Typography sx={{ fontSize: '0.9rem', color: 'text.secondary', mb: 0.75, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'left' }}>
                        {sol.servicio_descripcion}
                    </Typography>

                    {/* Meta: terreno + categoría */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', mb: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'text.secondary', fontSize: '0.8rem' }}>
                            <LocationOnRounded sx={{ fontSize: '0.9rem', color: 'text.disabled' }} />
                            {sol.terreno_nombre} · {Number(sol.terreno_area).toLocaleString('es-MX')} m²
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'text.secondary', fontSize: '0.8rem' }}>
                            <LabelRounded sx={{ fontSize: '0.9rem', color: 'text.disabled' }} />
                            {sol.categoria_nombre}
                        </Box>
                    </Box>

                    {/* Divider */}
                    <Box sx={{ mt: 1.5, mb: 1.5, height: '1px', bgcolor: 'divider' }} />

                    {/* Footer: proveedor + precio + tiempo */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        {/* Proveedor */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar
                                sx={{
                                    width: 35, height: 35, bgcolor: 'primary.main',
                                    fontSize: '0.8rem', fontWeight: 700,
                                }}
                            >
                                {sol.proveedor_iniciales}
                            </Avatar>
                            <Typography sx={{ fontSize: '0.9rem', color: 'text.secondary' }}>
                                {sol.proveedor_nombre}
                            </Typography>
                        </Box>

                        {/* Precio + tiempo */}
                        <Box sx={{ textAlign: 'right' }}>
                            {precio ? (
                                <Typography sx={{ fontSize: '1.2rem', fontWeight: 700, color: 'primary.main', lineHeight: 1.2 }}>
                                    {precio}
                                </Typography>
                            ) : (
                                <Typography sx={{ fontSize: '0.8rem', color: 'text.disabled', fontStyle: 'italic' }}>
                                    Sin precio aún
                                </Typography>
                            )}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'flex-end', mt: '2px' }}>
                                <AccessTimeRounded sx={{ fontSize: '0.7rem', color: 'text.disabled' }} />
                                <Typography sx={{ fontSize: '0.8rem', color: 'text.disabled' }}>
                                    {sol.tiempo_transcurrido}
                                    {fechaPref && ` · pref. ${fechaPref}`}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Card>
    );
}

/* ════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════ */
export default function SolicitudesConcierge() {
    const user = useAuthStore(state => state.user);
    const [solicitudes, setSolicitudes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user?.id) return;
        const fetchSolicitudes = async () => {
            setIsLoading(true);
            try {
                const res = await apiLandora.get('/concierge/solicitudes/');
                if (res?.ok) setSolicitudes(res.solicitudes);
            } catch (err) {
                setError('No se pudieron cargar las solicitudes.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchSolicitudes();
    }, [user?.id]);

    return (
        <>
            {/* ── Encabezado ── */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
                    Mis Solicitudes
                </Typography>
                {isLoading && (
                    <CircularProgress size={18} thickness={5} sx={{ color: 'primary.main' }} />
                )}
                {!isLoading && solicitudes.length > 0 && (
                    <Box
                        sx={{
                            px: 1.5, py: '3px', borderRadius: '20px',
                            bgcolor: 'rgba(26,74,58,0.08)', fontSize: '0.75rem',
                            color: 'primary.main', fontWeight: 600,
                        }}
                    >
                        {solicitudes.length} solicitud{solicitudes.length !== 1 ? 'es' : ''}
                    </Box>
                )}
            </Box>

            {/* ── Lista ── */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {isLoading && Array.from({ length: 3 }).map((_, i) => <SolicitudSkeleton key={i} />)}

                {!isLoading && solicitudes.map((sol) => (
                    <SolicitudCard key={sol.id} sol={sol} />
                ))}

                {!isLoading && error && (
                    <Typography color="error" sx={{ textAlign: 'center', py: 4 }}>
                        {error}
                    </Typography>
                )}

                {!isLoading && !error && solicitudes.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                        <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
                            Aún no tienes solicitudes de servicios Concierge.
                        </Typography>
                    </Box>
                )}
            </Box>
        </>
    );
}