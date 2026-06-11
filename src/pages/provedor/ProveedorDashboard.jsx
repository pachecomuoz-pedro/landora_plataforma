// src/pages/proveedor/ProveedorDashboard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container, Box, Typography, Skeleton, Alert, Stack,
} from '@mui/material';
import {
    EmailRounded,
    AccessTimeRounded,
    HexagonRounded,
    ArrowForwardRounded,
    VisibilityRounded,
    AddRounded,
} from '@mui/icons-material';

import Navbar from './components/Navbar';
import { useAuthStore } from '@store/authStore';
import {
    obtenerServiciosProveedor,
    obtenerSolicitudesProveedor,
    obtenerServicioDetalle,
} from '../../api/proveedor/proveedorApi';
import PublicarServicioModal from './components/PublicarServicioModal';
import EditarServicioModal from './components/EditarServicioModal';
// ─── Paleta ──────────────────────────────────────────────────────────────────
const C = {
    green:        '#1f4434',
    greenDeep:    '#163528',
    ivory:        '#ebe7d8',
    cream:        '#faf7ec',
    amber:        '#d68b4a',
    amberSoft:    '#f0d4b8',
    amberDeep:    '#b87334',
    ink:          '#1a1a17',
    inkSoft:      '#5a5a55',
    inkMute:      '#8a8a82',
    line:         'rgba(31,68,52,0.12)',
    lineSoft:     'rgba(31,68,52,0.06)',
    statusActive: '#2a6447',
    statusDone:   '#345d8a',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const STATUS_LABEL = {
    NUEVA: 'Nueva', EN_REVISION: 'En revisión', COTIZADA: 'Cotizada',
    PROGRAMADA: 'Programada', EN_EJECUCION: 'En curso',
    COMPLETADA: 'Completada', CANCELADA: 'Cancelada',
};
const STATUS_COLOR = {
    NUEVA:        { bg: C.amber,                    color: C.greenDeep },
    EN_REVISION:  { bg: C.amberSoft,                color: C.amberDeep },
    COTIZADA:     { bg: C.amberSoft,                color: C.amberDeep },
    PROGRAMADA:   { bg: 'rgba(52,93,138,0.15)',     color: C.statusDone },
    EN_EJECUCION: { bg: 'rgba(52,93,138,0.15)',     color: C.statusDone },
    COMPLETADA:   { bg: 'rgba(42,100,71,0.15)',     color: C.statusActive },
    CANCELADA:    { bg: 'rgba(138,138,130,0.15)',   color: C.inkMute },
};
const DOT_COLOR = {
    NUEVA: C.amber, EN_REVISION: C.amber, COTIZADA: C.amber,
    PROGRAMADA: C.statusDone, EN_EJECUCION: C.statusDone,
    COMPLETADA: C.statusActive, CANCELADA: C.inkMute,
};

const formatMonto = (n) =>
    n != null ? `$\u00a0${Number(n).toLocaleString('es-MX', { minimumFractionDigits: 0 })}` : '—';

const today = () => new Date().toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

// ─── StatusTag ────────────────────────────────────────────────────────────────
const StatusTag = ({ status }) => {
    const s = STATUS_COLOR[status] ?? STATUS_COLOR.CANCELADA;
    return (
        <Box sx={{
            fontFamily: '"JetBrains Mono", monospace', fontSize: '9px',
            fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            px: '10px', py: '4px', borderRadius: '999px',
            bgcolor: s.bg, color: s.color, whiteSpace: 'nowrap', flexShrink: 0,
        }}>
            {STATUS_LABEL[status] ?? status}
        </Box>
    );
};

// ─── RowSkeleton ──────────────────────────────────────────────────────────────
const RowSkeleton = () => (
    <Box sx={{ px: 3.5, py: 2.25, borderBottom: `1px solid ${C.lineSoft}` }}>
        <Skeleton variant="text" width="55%" height={20} />
        <Skeleton variant="text" width="38%" height={14} sx={{ mt: 0.5 }} />
    </Box>
);

// ─── KpiCard ──────────────────────────────────────────────────────────────────
const KpiCard = ({ label, value, meta, icon, primary = false }) => (
    <Box sx={{
        flex: '1 1 0',
        minWidth: 0,
        borderRadius: '20px',
        p: 3,
        position: 'relative',
        overflow: 'hidden',
        border: `1px solid ${C.lineSoft}`,
        ...(primary ? {
            background: `linear-gradient(135deg, ${C.greenDeep} 0%, #0a1f17 100%)`,
            borderColor: C.greenDeep,
        } : { bgcolor: '#fff' }),
    }}>
        {primary && (
            <Box sx={{
                position: 'absolute', top: -40, right: -40,
                width: 180, height: 180, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(214,139,74,0.15), transparent 70%)',
                pointerEvents: 'none',
            }} />
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography sx={{
                fontFamily: '"JetBrains Mono", monospace', fontSize: '10px',
                letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500,
                color: primary ? 'rgba(250,247,236,0.6)' : C.inkMute,
            }}>{label}</Typography>
            <Box sx={{
                width: 28, height: 28, borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                bgcolor: primary ? 'rgba(214,139,74,0.2)' : C.cream,
                color: primary ? C.amber : C.green,
                '& svg': { fontSize: 14 },
            }}>{icon}</Box>
        </Box>
        <Typography sx={{
            fontFamily: '"Fraunces", serif', fontWeight: 500, lineHeight: 1,
            fontSize: primary ? '48px' : '38px', mb: 0.75,
            color: primary ? C.cream : C.ink,
        }}>{value}</Typography>
        {meta && (
            <Typography sx={{
                fontSize: '12px', mt: 1,
                color: primary ? 'rgba(250,247,236,0.65)' : C.inkSoft,
            }}>{meta}</Typography>
        )}
    </Box>
);

// ─── Panel wrapper ────────────────────────────────────────────────────────────
const Panel = ({ children, sx = {} }) => (
    <Box sx={{
        bgcolor: '#fff', border: `1px solid ${C.lineSoft}`,
        borderRadius: '20px', overflow: 'hidden', ...sx,
    }}>
        {children}
    </Box>
);

const PanelHead = ({ children }) => (
    <Box sx={{
        px: 3.5, py: 3, borderBottom: `1px solid ${C.lineSoft}`,
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', gap: 2, flexWrap: 'wrap',
    }}>
        {children}
    </Box>
);

const PanelTitle = ({ children }) => (
    <Typography sx={{
        fontFamily: '"Fraunces", serif', fontWeight: 500,
        fontSize: '22px', letterSpacing: '-0.01em', color: C.ink,
        display: 'flex', alignItems: 'center', gap: 1.5,
    }}>{children}</Typography>
);

const CountBadge = ({ n }) => (
    <Box component="span" sx={{
        bgcolor: C.cream, color: C.green,
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: '12px', fontWeight: 700,
        px: 1.25, py: '3px', borderRadius: '999px',
        letterSpacing: '0.04em',
    }}>{n}</Box>
);

const FilterPill = ({ active, onClick, children }) => (
    <Box onClick={onClick} sx={{
        px: 1.75, py: '6px', borderRadius: '999px',
        border: `1px solid ${active ? C.green : C.line}`,
        bgcolor: active ? C.green : C.cream,
        color: active ? '#fff' : C.inkSoft,
        fontSize: '12px', fontWeight: 500,
        cursor: 'pointer', transition: 'all 0.2s', userSelect: 'none',
        whiteSpace: 'nowrap',
    }}>{children}</Box>
);

// ─── Componente principal ─────────────────────────────────────────────────────
export default function ProveedorDashboard() {
    const navigate = useNavigate();
    const user     = useAuthStore(s => s.user);

    const [solicitudes, setSolicitudes] = useState([]);
    const [servicios,   setServicios]   = useState([]);
    const [kpis,        setKpis]        = useState({ nuevas: 0, en_curso: 0, completadas: 0, total: 0 });
    const [loadingSol,  setLoadingSol]  = useState(true);
    const [loadingSer,  setLoadingSer]  = useState(true);
    const [errorSol,    setErrorSol]    = useState(null);
    const [errorSer,    setErrorSer]    = useState(null);
    const [filtroSol,   setFiltroSol]   = useState('todas');

    const [modalOpen, setModalOpen] = useState(false);
    const [servicioEditar, setServicioEditar] = useState(null);
    useEffect(() => {
        const cargar = async () => {
            setLoadingSol(true);
            setErrorSol(null);
            const params = filtroSol !== 'todas' ? { status: filtroSol } : {};
            const res = await obtenerSolicitudesProveedor(params);
            if (!res.success && res.mensaje?.includes('Error')) setErrorSol(res.mensaje);
            else { setSolicitudes(res.data); setKpis(res.kpis); }
            setLoadingSol(false);
        };
        cargar();
    }, [filtroSol]);

    useEffect(() => {
        const cargar = async () => {
            setLoadingSer(true);
            setErrorSer(null);
            const res = await obtenerServiciosProveedor();
            if (!res.success && res.mensaje?.includes('Error')) setErrorSer(res.mensaje);
            else setServicios(res.data);
            setLoadingSer(false);
        };
        cargar();
    }, []);
    const handleEditarServicio = async (srv) => {
        const res = await obtenerServicioDetalle(srv.id);
        if (res.success) setServicioEditar(res.data);
    };
    const nombreCorto = user?.nombre_completo?.split(' ')[0] ?? 'Proveedor';


    return (
        <Box sx={{ minHeight: '100vh', bgcolor: C.ivory }}>
            <Navbar />

            {/* ── Contenedor principal: padding lateral, sin maxWidth ── */}
            <Container maxWidth="xl" sx={{ py: 5 }}>
                {/* ── PAGE HEADER ──────────────────────────────────────── */}
                <Box sx={{ mb: 4.5 }}>
                    <Typography sx={{
                        fontFamily: '"JetBrains Mono", monospace', fontSize: '11px',
                        letterSpacing: '0.12em', textTransform: 'uppercase',
                        color: C.inkMute, fontWeight: 500, mb: 1.5,
                        display: 'flex', alignItems: 'center', gap: 1.25,
                        '&::before': {
                            content: '""', width: 6, height: 6, flexShrink: 0,
                            bgcolor: C.amber, borderRadius: '50%',
                            animation: 'pulse 2s ease-in-out infinite',
                            '@keyframes pulse': {
                                '0%,100%': { opacity: 1 },
                                '50%': { opacity: 0.4 },
                            },
                        },
                    }}>{today()}</Typography>
                    <Typography sx={{
                        fontFamily: '"Fraunces", serif', fontWeight: 500,
                        fontSize: { xs: '32px', md: '42px' },
                        lineHeight: 1.05, letterSpacing: '-0.025em', color: C.ink,
                    }}>
                        Hola,&nbsp;
                        <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>
                            {nombreCorto}
                        </Box>.
                    </Typography>
                </Box>

                {/* ── KPI ROW — flex, se apilan en móvil ───────────────── */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 2,
                    mb: 4,
                }}>
                    <KpiCard
                        primary
                        label="Solicitudes recibidas"
                        value={kpis.total}
                        meta={`${kpis.nuevas} nuevas · ${kpis.en_curso} en curso`}
                        icon={<EmailRounded />}
                    />
                    <KpiCard
                        label="Solicitudes nuevas"
                        value={kpis.nuevas}
                        meta="Esperan cotización"
                        icon={<EmailRounded />}
                    />
                    <KpiCard
                        label="En curso"
                        value={kpis.en_curso}
                        meta="Trabajos activos"
                        icon={<AccessTimeRounded />}
                    />
                    <KpiCard
                        label="Servicios publicados"
                        value={servicios.filter(s => s.activo).length}
                        meta={`${servicios.filter(s => !s.activo).length} pausados`}
                        icon={<HexagonRounded />}
                    />
                </Box>

                {/* ── MAIN ROW — Solicitudes + Servicios ───────────────── */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    gap: 3,
                    alignItems: 'flex-start',
                }}>

                    {/* ── PANEL SOLICITUDES (60%) ───────────────────────── */}
                    <Box sx={{ flex: '3 1 0', minWidth: 0 }}>
                        <Panel>
                            <PanelHead>
                                <PanelTitle>
                                    Solicitudes&nbsp;<CountBadge n={solicitudes.length} />
                                </PanelTitle>
                                <Stack direction="row" spacing={0.75} flexWrap="wrap">
                                    <FilterPill active={filtroSol === 'todas'}        onClick={() => setFiltroSol('todas')}>Todas</FilterPill>
                                    <FilterPill active={filtroSol === 'NUEVA'}        onClick={() => setFiltroSol('NUEVA')}>Nuevas</FilterPill>
                                    <FilterPill active={filtroSol === 'EN_EJECUCION'} onClick={() => setFiltroSol('EN_EJECUCION')}>En curso</FilterPill>
                                </Stack>
                            </PanelHead>

                            {errorSol && <Alert severity="error" sx={{ m: 2 }}>{errorSol}</Alert>}

                            {loadingSol
                                ? [1,2,3,4].map(i => <RowSkeleton key={i} />)
                                : solicitudes.length === 0
                                    ? (
                                        <Box sx={{ p: 4, textAlign: 'center' }}>
                                            <Typography sx={{ color: C.inkMute, fontSize: '14px' }}>
                                                No hay solicitudes con este filtro.
                                            </Typography>
                                        </Box>
                                    )
                                    : solicitudes.map(sol => (
                                        <Box
                                            key={sol.id}
                                            onClick={() => navigate(`/proveedor/solicitudes/${sol.id}`)}
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: 'auto 1fr auto auto',
                                                gap: 2, alignItems: 'center',
                                                px: 3.5, py: 2.25,
                                                borderBottom: `1px solid ${C.lineSoft}`,
                                                '&:last-child': { borderBottom: 'none' },
                                                cursor: 'pointer',
                                                transition: 'background 0.15s',
                                                '&:hover': { bgcolor: C.cream },
                                            }}
                                        >
                                            {/* Dot */}
                                            <Box sx={{
                                                width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                                                bgcolor: DOT_COLOR[sol.status] ?? C.inkMute,
                                                ...(sol.status === 'NUEVA' ? {
                                                    animation: 'pulse 2s ease-in-out infinite',
                                                } : {}),
                                            }} />

                                            {/* Info */}
                                            <Box sx={{ minWidth: 0 }}>
                                                <Typography sx={{
                                                    fontFamily: '"Fraunces", serif', fontWeight: 500,
                                                    fontSize: '16px', color: C.ink, lineHeight: 1.3,
                                                    mb: '4px', letterSpacing: '-0.005em',
                                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                                }}>
                                                    {sol.servicio.nombre}&nbsp;·&nbsp;{sol.terreno.nombre || 'Terreno'}
                                                </Typography>
                                                <Box sx={{
                                                    fontFamily: '"JetBrains Mono", monospace',
                                                    fontSize: '10px', color: C.inkMute,
                                                    letterSpacing: '0.06em', textTransform: 'uppercase',
                                                    display: 'flex', alignItems: 'center', gap: 1.25,
                                                    flexWrap: 'wrap',
                                                }}>
                                                    <span>{sol.propietario.nombre}</span>
                                                    <Box sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: C.inkMute, opacity: 0.4 }} />
                                                    <span>{sol.terreno.ubicacion}{sol.terreno.superficie ? ` · ${sol.terreno.superficie} m²` : ''}</span>
                                                    <Box sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: C.inkMute, opacity: 0.4 }} />
                                                    <span>{sol.tiempo_transcurrido}</span>
                                                </Box>
                                            </Box>

                                            {/* Monto */}
                                            <Box sx={{ textAlign: 'right', lineHeight: 1, flexShrink: 0 }}>
                                                <Typography sx={{
                                                    fontFamily: '"Fraunces", serif', fontWeight: 500,
                                                    fontSize: '18px', color: C.greenDeep, letterSpacing: '-0.01em',
                                                }}>
                                                    {formatMonto(sol.monto)}
                                                </Typography>
                                                <Typography sx={{
                                                    fontFamily: '"JetBrains Mono", monospace',
                                                    fontSize: '9px', color: C.inkMute,
                                                    letterSpacing: '0.06em', textTransform: 'uppercase', mt: '3px',
                                                }}>
                                                    {sol.tipo_solicitud === 'recurrente' ? 'Mensual' : sol.monto ? 'Precio' : 'A cotizar'}
                                                </Typography>
                                            </Box>

                                            {/* Status */}
                                            <StatusTag status={sol.status} />
                                        </Box>
                                    ))
                            }

                            {/* Footer */}
                            <Box sx={{
                                px: 3.5, py: 2, bgcolor: C.cream,
                                display: 'flex', justifyContent: 'center',
                            }}>
                                <Box onClick={() => navigate('/proveedor/solicitudes')} sx={{
                                    display: 'inline-flex', alignItems: 'center', gap: 0.75,
                                    fontSize: '12px', fontWeight: 600, color: C.green,
                                    cursor: 'pointer',
                                }}>
                                    Ver todas las solicitudes
                                    <ArrowForwardRounded sx={{ fontSize: 14 }} />
                                </Box>
                            </Box>
                        </Panel>
                    </Box>

                    {/* ── PANEL SERVICIOS (40%) ─────────────────────────── */}
                    <Box sx={{ flex: '2 1 0', minWidth: 0 }}>
                        <Panel>
                            <PanelHead>
                                <PanelTitle>
                                    Mis servicios&nbsp;<CountBadge n={servicios.length} />
                                </PanelTitle>
                                <FilterPill onClick={() => navigate('/proveedor/servicios')}>
                                    Ver todos
                                </FilterPill>
                            </PanelHead>

                            {errorSer && <Alert severity="error" sx={{ m: 2 }}>{errorSer}</Alert>}

                            {loadingSer
                                ? [1,2,3].map(i => <RowSkeleton key={i} />)
                                : servicios.slice(0, 5).map(srv => {
                                    const activo = srv.activo;
                                    return (
                                        <Box
                                            key={srv.id}
                                            onClick={() => handleEditarServicio(srv)}
                                            sx={{
                                                px: 3.5, py: 2.25,
                                                borderBottom: `1px solid ${C.lineSoft}`,
                                                '&:last-child': { borderBottom: 'none' },
                                                cursor: 'pointer',
                                                transition: 'background 0.15s',
                                                '&:hover': { bgcolor: C.cream },
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1, gap: 1 }}>
                                                <Typography sx={{
                                                    fontFamily: '"Fraunces", serif', fontWeight: 500,
                                                    fontSize: '15px', color: C.ink, lineHeight: 1.3,
                                                    letterSpacing: '-0.005em',
                                                }}>
                                                    {srv.nombre}
                                                </Typography>
                                                <Box sx={{
                                                    fontFamily: '"JetBrains Mono", monospace',
                                                    fontSize: '9px', fontWeight: 700,
                                                    letterSpacing: '0.08em', textTransform: 'uppercase',
                                                    px: 1, py: '3px', borderRadius: '999px', flexShrink: 0,
                                                    ...(activo
                                                        ? { bgcolor: 'rgba(42,100,71,0.15)', color: C.statusActive }
                                                        : { bgcolor: C.ivory, color: C.inkMute, border: `1px solid ${C.line}` }
                                                    ),
                                                }}>
                                                    {activo ? 'Publicado' : 'Pausado'}
                                                </Box>
                                            </Box>
                                            <Box sx={{
                                                display: 'flex', gap: 2.5,
                                                fontFamily: '"JetBrains Mono", monospace',
                                                fontSize: '10px', color: C.inkMute, letterSpacing: '0.04em',
                                            }}>
                                                {activo ? (
                                                    <>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                            <VisibilityRounded sx={{ fontSize: 11 }} />
                                                            <Box component="strong" sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '13px', fontStyle: 'italic', color: C.green, mr: '2px' }}>—</Box>
                                                            vistas
                                                        </Box>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                            <EmailRounded sx={{ fontSize: 11 }} />
                                                            <Box component="strong" sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '13px', fontStyle: 'italic', color: C.green, mr: '2px' }}>{srv.total_solicitudes}</Box>
                                                            solicitudes
                                                        </Box>
                                                    </>
                                                ) : (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                        <AccessTimeRounded sx={{ fontSize: 11 }} />
                                                        Aprobación pendiente
                                                    </Box>
                                                )}
                                            </Box>
                                        </Box>
                                    );
                                })
                            }

                            {/* CTA nuevo servicio */}
                            <Box sx={{
                                m: 3, p: 3.5, textAlign: 'center',
                                background: 'linear-gradient(135deg, rgba(214,139,74,0.06) 0%, rgba(214,139,74,0.02) 100%)',
                                border: `1.5px dashed ${C.amber}`,
                                borderRadius: '16px',
                            }}>
                                <Box sx={{
                                    width: 40, height: 40, borderRadius: '50%',
                                    bgcolor: C.amber, color: C.greenDeep,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    mx: 'auto', mb: 1.5,
                                }}>
                                    <AddRounded sx={{ fontSize: 18 }} />
                                </Box>
                                <Typography sx={{
                                    fontFamily: '"Fraunces", serif', fontWeight: 500,
                                    fontSize: '16px', color: C.ink, mb: '4px', letterSpacing: '-0.005em',
                                }}>
                                    ¿Ofreces algo&nbsp;
                                    <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>más</Box>?
                                </Typography>
                                <Typography sx={{ fontSize: '12px', color: C.inkSoft, mb: 1.75 }}>
                                    Publica un nuevo servicio en 5 minutos.
                                </Typography>
                                <Box
                                    onClick={() => setModalOpen(true)}
                                    sx={{
                                        display: 'inline-flex', alignItems: 'center', gap: 0.75,
                                        bgcolor: C.amber, color: C.greenDeep,
                                        px: 2.25, py: '9px', borderRadius: '999px',
                                        fontFamily: '"Inter", sans-serif', fontSize: '12px',
                                        fontWeight: 600, cursor: 'pointer',
                                        transition: 'background 0.2s',
                                        '&:hover': { bgcolor: '#e29a5a' },
                                    }}
                                >
                                    Publicar servicio
                                    <ArrowForwardRounded sx={{ fontSize: 13 }} />
                                </Box>
                            </Box>
                        </Panel>
                    </Box>
                </Box>
            </Container>
                <PublicarServicioModal
                    open={modalOpen}
                    onClose={() => setModalOpen(false)}
                    onPublicado={(nuevoServicio) => {
                    setServicios(prev => [...prev, nuevoServicio]);
                    }}
                />
                <EditarServicioModal
                    open={!!servicioEditar}
                    servicio={servicioEditar}
                    onClose={() => setServicioEditar(null)}
                    onEditado={(actualizado) => {
                        setServicios(prev => prev.map(s => s.id === actualizado.id ? actualizado : s));
                        setServicioEditar(null);
                    }}
                />
        </Box>
    );
}