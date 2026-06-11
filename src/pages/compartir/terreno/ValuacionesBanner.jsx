// ValuacionesBanner.jsx
import { useState, useEffect } from 'react';
import { Box, Typography, Chip } from '@mui/material';
import {
    AssessmentRounded,
    CheckCircleRounded,
    ScheduleRounded,
    HourglassTopRounded,
    VisibilityOffRounded,
} from '@mui/icons-material';
import { obtenerValuacionesPorTerreno } from '../../../api/terrenos/index';

/* ─── Helpers ─────────────────────────────────────────────── */
const STATUS_CONFIG = {
    'pendiente':   { label: 'Pendiente',   color: '#B45309', bg: 'rgba(180,83,9,0.08)',   border: 'rgba(180,83,9,0.2)',   Icon: HourglassTopRounded  },
    'completada':  { label: 'Completada',  color: '#15803D', bg: 'rgba(21,128,61,0.08)',  border: 'rgba(21,128,61,0.2)',  Icon: CheckCircleRounded   },
    'rechazada':   { label: 'Rechazada',   color: '#B91C1C', bg: 'rgba(185,28,28,0.08)', border: 'rgba(185,28,28,0.2)',  Icon: VisibilityOffRounded },
    'en proceso':  { label: 'En proceso',  color: '#1D4ED8', bg: 'rgba(29,78,216,0.08)', border: 'rgba(29,78,216,0.2)',  Icon: ScheduleRounded      },
};

// Normaliza el status: quita guiones bajos, pasa a minúsculas y trim
function normalizeStatus(status) {
    if (!status) return 'pendiente';
    return status.toLowerCase().replace(/_/g, ' ').trim();
}

// Considera "null" string y null como vacío
function isValido(valor) {
    return valor !== null && valor !== undefined && valor !== 'null' && valor !== '';
}

function formatDinero(valor) {
    if (!isValido(valor)) return null;
    const num = parseFloat(String(valor).replace(/[^0-9.]/g, ''));
    if (isNaN(num)) return null;
    return new Intl.NumberFormat('es-MX', {
        style: 'currency', currency: 'MXN', maximumFractionDigits: 0,
    }).format(num);
}

function formatFecha(fecha) {
    if (!isValido(fecha)) return null;
    return new Date(fecha).toLocaleDateString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
    });
}

/* ─── Tarjeta individual de valuación ─────────────────────── */
function TarjetaValuacion({ v, index }) {
    const key    = normalizeStatus(v.status);
    const cfg    = STATUS_CONFIG[key] ?? STATUS_CONFIG['pendiente'];
    const Icon   = cfg.Icon;
    const precio   = formatDinero(v.monto_avaluo);
    const precioIA = formatDinero(v.monto_avaluo_ia);
    const precioM2 = formatDinero(v.precio_m2);  
    const fechaSolicitud = formatFecha(v.fecha_solicitud);
    const fechaEntrega   = formatFecha(v.fecha_entrega);

    return (
        <Box sx={{
            borderRadius: 2.5,
            border: `1px solid ${cfg.border}`,
            bgcolor: cfg.bg,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.8,
            position: 'relative',
            overflow: 'hidden',
            transition: 'box-shadow 0.2s',
            '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.08)' },
        }}>
            {/* Número decorativo */}
            <Typography sx={{
                position: 'absolute', right: 10, top: 6,
                fontSize: '2.5rem', fontWeight: 900,
                color: cfg.color, opacity: 0.07, lineHeight: 1, userSelect: 'none',
            }}>
                #{index + 1}
            </Typography>

            {/* Status badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                <Icon sx={{ fontSize: '0.9rem', color: cfg.color }} />
                <Typography sx={{
                    fontSize: '0.7rem', fontWeight: 800, color: cfg.color,
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                }}>
                    {cfg.label}
                </Typography>
            </Box>

            {/* Monto avalúo */}
            {precio ? (
                <Typography sx={{
                    fontSize: '1.3rem', fontWeight: 800,
                    color: '#15803D', lineHeight: 1.1,
                    letterSpacing: '-0.02em',
                }}>
                    {precio}
                </Typography>
            ) : (
                <Typography sx={{ fontSize: '0.82rem', color: 'text.disabled', fontStyle: 'italic' }}>
                    Monto pendiente
                </Typography>
            )}

            {/* Precio IA */}
            {precioIA && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                        Estimado IA:
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#1D4ED8' }}>
                        {precioIA}
                    </Typography>
                </Box>
            )}
            {/* Precio por m² ← nuevo bloque */}
            {precioM2 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                        Estimado por m²:
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#1D4ED8' }}>
                        {precioM2}
                    </Typography>
                </Box>
            )}
            {/* Fecha solicitud */}
            {fechaSolicitud && (
                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mt: 0.3 }}>
                    Solicitada: {fechaSolicitud}
                </Typography>
            )}

            {/* Fecha entrega */}
            {fechaEntrega && (
                <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                    Entrega: {fechaEntrega}
                </Typography>
            )}

            {/* Motivo rechazo */}
            {isValido(v.motivo_rechazo) && (
                <Box sx={{
                    mt: 0.5, p: 1, borderRadius: 1.5,
                    bgcolor: 'rgba(185,28,28,0.06)',
                    border: '1px solid rgba(185,28,28,0.15)',
                }}>
                    <Typography sx={{ fontSize: '0.72rem', color: '#B91C1C', lineHeight: 1.5 }}>
                        <strong>Motivo:</strong> {v.motivo_rechazo}
                    </Typography>
                </Box>
            )}
        </Box>
    );
}

/* ─── Banner principal ────────────────────────────────────── */
export default function ValuacionesBanner({ idTerreno }) {
    const [valuaciones, setValuaciones] = useState([]);
    const [cargando, setCargando]       = useState(true);

    useEffect(() => {
        if (!idTerreno) return;
        obtenerValuacionesPorTerreno(idTerreno).then((res) => {
            if (res?.success && Array.isArray(res.data)) {
                setValuaciones(res.data);
            }
            setCargando(false);
        });
    }, [idTerreno]);

    if (cargando || valuaciones.length === 0) return null;

    return (
        <Box sx={{ mb: 3 }}>
            <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                bgcolor: '#1B4332', borderRadius: '12px 12px 0 0',
                px: 2.5, py: 1.5,
            }}>
                <AssessmentRounded sx={{ color: '#6EE7B7', fontSize: '1.1rem' }} />
                <Typography sx={{
                    color: '#fff', fontWeight: 700, fontSize: '0.88rem',
                    letterSpacing: '0.01em',
                }}>
                    Valuaciones del terreno
                </Typography>
                <Chip label={valuaciones.length} size="small" sx={{
                    ml: 'auto', height: 20, fontSize: '0.7rem', fontWeight: 700,
                    bgcolor: 'rgba(110,231,183,0.2)', color: '#6EE7B7',
                    border: '1px solid rgba(110,231,183,0.3)',
                }} />
            </Box>

            <Box sx={{
                bgcolor: '#fff',
                border: '1px solid rgba(27,67,50,0.12)',
                borderTop: 'none',
                borderRadius: '0 0 12px 12px',
                p: 2,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fill, minmax(220px, 1fr))' },
                gap: 1.5,
                boxShadow: '0 4px 20px rgba(27,67,50,0.08)',
            }}>
                {valuaciones.map((v, i) => (
                    <TarjetaValuacion key={v.id} v={v} index={i} />
                ))}
            </Box>
        </Box>
    );
}