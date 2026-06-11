import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Badge,
    IconButton,
    Tooltip,
    Fade,
    Box,
    Typography,
    Divider,
    Button,
} from '@mui/material';
import {
    NotificationsOutlined,
    CheckCircleOutline,
    CancelOutlined,
    AssignmentTurnedInOutlined,
    FiberManualRecord,
} from '@mui/icons-material';
import { useNotificacionesStore } from '../../../store/useNotificacionesStore';
import './NotificacionesCampana.css';

// ─── Icono y color según tipo de notificación ───────────────────────────────
const TIPO_CONFIG = {
    SOLICITUD_ACEPTADA: {
        icono: <CheckCircleOutline sx={{ fontSize: 16 }} />,
        color: '#2D6A4F',
        bg: '#D8F3DC',
    },
    SOLICITUD_RECHAZADA: {
        icono: <CancelOutlined sx={{ fontSize: 16 }} />,
        color: '#9B2226',
        bg: '#FFE8E8',
    },
    AVALUO_COMPLETADO: {
        icono: <AssignmentTurnedInOutlined sx={{ fontSize: 16 }} />,
        color: '#1B4332',
        bg: '#B7E4C7',
    },
    SOLICITUD_RECIBIDA: {
        icono: <NotificationsOutlined sx={{ fontSize: 16 }} />,
        color: '#4A5568',
        bg: '#EDF2F7',
    },
};

// ─── Formatear tiempo relativo ────────────────────────────────────────────
function tiempoRelativo(isoString) {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'ahora';
    if (mins < 60) return `hace ${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `hace ${hrs}h`;
    return `hace ${Math.floor(hrs / 24)}d`;
}

// ─── Componente individual de notificación ────────────────────────────────
function ItemNotificacion({ notif, onLeer }) {
    const cfg = TIPO_CONFIG[notif.tipo] || TIPO_CONFIG.SOLICITUD_RECIBIDA;

    return (
        <Box
            className={`notif-item ${notif.leida ? 'notif-item--leida' : 'notif-item--nueva'}`}
            onClick={() => !notif.leida && onLeer(notif.id)}
        >
            {/* Punto indicador de no leída */}
            {!notif.leida && (
                <FiberManualRecord
                    sx={{ fontSize: 8, color: '#1B4332', flexShrink: 0, mt: '2px' }}
                />
            )}
            {notif.leida && <Box sx={{ width: 8, flexShrink: 0 }} />}

            {/* Ícono del tipo */}
            <Box
                className="notif-item__icono"
                sx={{ background: cfg.bg, color: cfg.color }}
            >
                {cfg.icono}
            </Box>

            {/* Contenido */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                    className="notif-item__titulo"
                    sx={{ fontWeight: notif.leida ? 400 : 600 }}
                >
                    {notif.titulo}
                </Typography>
                <Typography className="notif-item__mensaje">{notif.mensaje}</Typography>
                <Typography className="notif-item__tiempo">
                    {tiempoRelativo(notif.creada_en)}
                </Typography>
            </Box>
        </Box>
    );
}

// ─── Componente principal: la campanita ──────────────────────────────────
export default function NotificacionesCampana({ userId }) {
    const [abierto, setAbierto] = useState(false);
    const panelRef = useRef(null);
    const btnRef = useRef(null);
    const navigate = useNavigate();

    const notificaciones = useNotificacionesStore((s) => s.notificaciones);
    const marcarLeida = useNotificacionesStore((s) => s.marcarLeida);
    const marcarTodasLeidas = useNotificacionesStore((s) => s.marcarTodasLeidas);
    const noLeidas = useNotificacionesStore((s) => s.noLeidas());

    // Cerrar al hacer clic fuera
    useEffect(() => {
        if (!abierto) return;
        const handler = (e) => {
            if (
                panelRef.current &&
                !panelRef.current.contains(e.target) &&
                !btnRef.current.contains(e.target)
            ) {
                setAbierto(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [abierto]);

    const handleLeer = (id) => {
        marcarLeida(id, userId);
        navigate('/propietario/valuaciones')
    };

    const handleTodasLeidas = () => {
        marcarTodasLeidas(userId);
    };

    return (
        <Box className="notif-wrapper">
            {/* Botón campanita */}
            <Tooltip title="Notificaciones" placement="bottom">
                <IconButton
                    ref={btnRef}
                    onClick={() => setAbierto((prev) => !prev)}
                    className={`notif-btn ${abierto ? 'notif-btn--activo' : ''}`}
                    size="small"
                    aria-label="Ver notificaciones"
                    sx={{
                        backgroundColor: '#F5A623',
                    }}
                >
                    <Badge
                        badgeContent={noLeidas > 0 ? noLeidas : null}
                        sx={{
                            '& .MuiBadge-badge': {
                                background: '#EF4444',
                                color: '#fff',
                                fontSize: '0.65rem',
                                minWidth: 22,
                                height: 22,
                                padding: '0 4px',
                            },
                        }}
                    >
                        <NotificationsOutlined
                            sx={{
                                fontSize: 22,
                                color: abierto ? '#1B4332' : 'var(--color-icon, #000)',
                                transition: 'color 0.2s',
                            }}
                        />
                    </Badge>
                </IconButton>
            </Tooltip>

            {/* Panel dropdown */}
            <Fade in={abierto} timeout={180}>
                <Box ref={panelRef} className="notif-panel" role="dialog" aria-label="Notificaciones" sx={{ pointerEvents: abierto ? 'auto' : 'none' }}>
                    {/* Encabezado */}
                    <Box className="notif-panel__header">
                        <Typography className="notif-panel__titulo">
                            Notificaciones
                            {noLeidas > 0 && (
                                <Box component="span" className="notif-badge-count">
                                    {noLeidas}
                                </Box>
                            )}
                        </Typography>
                        {noLeidas > 0 && (
                            <Button
                                size="small"
                                onClick={handleTodasLeidas}
                                sx={{
                                    fontSize: '0.72rem',
                                    color: '#1B4332',
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    padding: '2px 8px',
                                    minWidth: 0,
                                    '&:hover': { background: '#D8F3DC' },
                                }}
                            >
                                Marcar todas leídas
                            </Button>
                        )}
                    </Box>

                    <Divider sx={{ borderColor: '#E8F4EC' }} />

                    {/* Lista */}
                    <Box className="notif-panel__lista">
                        {notificaciones.length === 0 ? (
                            <Box className="notif-panel__vacia">
                                <NotificationsOutlined sx={{ fontSize: 32, color: '#B7DCBE', mb: 1 }} />
                                <Typography sx={{ fontSize: '0.82rem', color: '#6B7280' }}>
                                    Sin notificaciones
                                </Typography>
                            </Box>
                        ) : (
                            notificaciones.map((n, idx) => (
                                <Box key={n.id}>
                                    <ItemNotificacion notif={n} onLeer={handleLeer} />
                                    {idx < notificaciones.length - 1 && (
                                        <Divider sx={{ borderColor: '#F0F7F0', mx: 2 }} />
                                    )}
                                </Box>
                            ))
                        )}
                    </Box>
                </Box>
            </Fade>
        </Box>
    );
}