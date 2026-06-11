import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box, Typography, IconButton, Chip, Button, Divider, Tooltip,
    Menu, MenuItem
} from '@mui/material';
import {
    EditRounded, LocationOnRounded,
    SquareFootRounded, CategoryRounded, TerrainRounded,
    LandscapeRounded, AttachMoneyRounded, TrendingUpRounded,
    AssessmentRounded, CalendarTodayRounded, DescriptionRounded,
    ChevronLeftRounded, ChevronRightRounded, WaterDropRounded,
    ShareRounded, RequestQuoteRounded, PictureAsPdfRounded,
    SellRounded, HourglassTopRounded, VisibilityOffRounded,
    CheckCircleRounded, ScheduleRounded, EmailRounded, ContentCopyRounded 
} from '@mui/icons-material';
import { useJsApiLoader } from "@react-google-maps/api";

import {
    ElectricIcon,
    DrainIcon,
    StreetLightIcon,
    RoadIcon,
    TrashIcon,
    AccessIcon,
    BusIcon,
} from './LandoraIcons';
import { COLORS } from "./constants"

import NavbarTerrenos from './NavbarTerrenos';
import MapaPoligono from '../../../propietarios/terrenos/components/MapaPoligono';
import EvaluoFlow from '../../valuaciones/EvaluoFlow';
import ValuacionesBanner from './ValuacionesBanner';
import ConciergeSection from './ConciergeSection';

import { useTerrenosStore } from '../../../../store/useTerrenosStore';
import { getFullDateFormat, parseCoords } from '../../../../utils'
import { generarTokenCompartir } from '../../../../api/terrenos/index';


/* ─── Config de estatus ──────────────────────────────────── */
const STATUS_CONFIG = {
    'PENDIENTE': {
        label: 'Pendiente',
        bg: '#FEF3C7',        // amarillo claro
        color: '#B45309',     // naranja oscuro
        icon: <ScheduleRounded sx={{ fontSize: '0.72rem' }} />
    },
    'SOLICITUD VALUACION': {
        label: 'Solicitud de valuación',
        bg: '#FDE68A',        // amarillo suave
        color: '#92400E',     // marrón/naranja fuerte
        icon: <HourglassTopRounded sx={{ fontSize: '0.72rem' }} />
    },
    'EN VALUACION': {
        label: 'En valuación',
        bg: '#E0F2FE',        // azul muy claro
        color: '#2563EB',     // azul medio
        icon: <AssessmentRounded sx={{ fontSize: '0.72rem' }} />
    },
    'OCULTA': {
        label: 'Oculta',
        bg: '#F3F4F6',        // gris claro
        color: '#6B7280',     // gris medio
        icon: <VisibilityOffRounded sx={{ fontSize: '0.72rem' }} />
    },
    'EN VENTA': {
        label: 'En venta',
        bg: '#D1FAE5',        // verde claro
        color: '#065F46',     // verde oscuro
        icon: <SellRounded sx={{ fontSize: '0.72rem' }} />
    },
    'VENDIDA': {
        label: 'Vendida',
        bg: '#DBEAFE',        // azul claro
        color: '#1E40AF',     // azul intenso
        icon: <CheckCircleRounded sx={{ fontSize: '0.72rem' }} />
    },
};


/* ─── Documentos ─────────────────────────────────────────── */
const DOC_META = [
    { key: 'documento_propiedad', label: 'Escritura' },
    { key: 'plano_terreno', label: 'Plano' },
    { key: 'avaluo_comercial', label: 'Avalúo' },
    { key: 'permiso_construccion', label: 'Permiso Const.' },
    { key: 'carta_legal', label: 'Carta Legal' },
    { key: 'estudio_impacto_ambiental', label: 'Imp. Ambiental' },
    { key: 'certificado_zonificacion', label: 'Zonificación' },
    { key: 'informe_servicios_publicos', label: 'Serv. Públicos' },
];

/* ─── Icono por servicio ─────────────────────────────────── */
function iconServicio(s) {
    const l = s.toLowerCase();
    if (l.includes('agua')) return <WaterDropRounded sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('electricidad')) return <ElectricIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('drenaje')) return <DrainIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('alumbrado')) return <StreetLightIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('paviment')) return <RoadIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('basura')) return <TrashIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('acces')) return <AccessIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('trans')) return <BusIcon sx={{ fontSize: '0.75rem' }} />;
    return null;
}

/* ─── Galería con flechas ────────────────────────────────── */
function Galeria({ imagenes, nombre }) {
    const [idx, setIdx] = useState(0);
    const total = imagenes?.length ?? 0;

    if (!total) return (
        <Box sx={{
            width: '100%', aspectRatio: '16/9', borderRadius: 3,
            bgcolor: '#0F2D22', display: 'flex', alignItems: 'center',
            justifyContent: 'center', border: '1px solid rgba(255,255,255,0.06)',
        }}>
            <Typography sx={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.85rem' }}>
                Sin imágenes
            </Typography>
        </Box>
    );

    const prev = () => setIdx((i) => (i - 1 + total) % total);
    const next = () => setIdx((i) => (i + 1) % total);

    return (
        <Box>
            <Box sx={{
                position: 'relative', width: '100%', aspectRatio: '4/3',
                borderRadius: 3, overflow: 'hidden', bgcolor: '#0a1f17',
                border: '1px solid rgba(27,67,50,0.2)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            }}>
                <Box
                    component="img"
                    src={imagenes[idx]}
                    alt={`${nombre} ${idx + 1}`}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'opacity 0.25s ease' }}
                />
                <Box sx={{
                    position: 'absolute', top: 12, right: 12,
                    bgcolor: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(6px)',
                    borderRadius: 99, px: 1.4, py: 0.35,
                }}>
                    <Typography sx={{ color: '#fff', fontSize: '0.72rem', fontWeight: 600 }}>
                        {idx + 1} / {total}
                    </Typography>
                </Box>
                {total > 1 && (
                    <>
                        <IconButton onClick={prev} size="small" sx={{
                            position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                            bgcolor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', color: '#fff',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.75)', transform: 'translateY(-50%) scale(1.08)' },
                            transition: 'all 0.15s',
                        }}>
                            <ChevronLeftRounded />
                        </IconButton>
                        <IconButton onClick={next} size="small" sx={{
                            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                            bgcolor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', color: '#fff',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.75)', transform: 'translateY(-50%) scale(1.08)' },
                            transition: 'all 0.15s',
                        }}>
                            <ChevronRightRounded />
                        </IconButton>
                    </>
                )}
            </Box>
            {total > 1 && (
                <Box sx={{
                    display: 'flex', gap: 1, mt: 1.2, overflowX: 'auto', pb: 0.5,
                    '&::-webkit-scrollbar': { height: 4 },
                    '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(27,67,50,0.3)', borderRadius: 99 },
                }}>
                    {imagenes.map((src, i) => (
                        <Box
                            key={i} component="img" src={src}
                            onClick={() => setIdx(i)}
                            sx={{
                                width: 64, height: 48, objectFit: 'cover',
                                borderRadius: 1.5, cursor: 'pointer', flexShrink: 0,
                                border: '2px solid',
                                borderColor: i === idx ? '#1B4332' : 'transparent',
                                opacity: i === idx ? 1 : 0.5,
                                transition: 'opacity 0.2s, border-color 0.2s, transform 0.15s',
                                '&:hover': { opacity: 0.85, transform: 'scale(1.04)' },
                            }}
                        />
                    ))}
                </Box>
            )}
        </Box>
    );
}

/* ─── Fila de dato ───────────────────────────────────────── */
function FilaDato({ Icon, label, value, accent, bold }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.9 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                <Icon sx={{ fontSize: '0.95rem' }} />
                <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>{label}</Typography>
            </Box>
            <Typography variant="body2" sx={{
                fontSize: '0.85rem',
                fontWeight: bold ? 700 : accent ? 600 : 500,
                color: !value || value === '—'
                    ? 'text.disabled'
                    : accent ? 'secondary.dark'
                        : 'text.primary',
            }}>
                {value || '—'}
            </Typography>
        </Box>
    );
}

/* ─── Label de sección ───────────────────────────────────── */
function SeccionLabel({ children }) {
    return (
        <Typography sx={{
            fontSize: '0.68rem', fontWeight: 700, color: 'text.secondary',
            textTransform: 'uppercase', letterSpacing: '0.09em', mb: 1.2, mt: 2.8,
        }}>
            {children}
        </Typography>
    );
}

/* ─── Grid de documentos clickeables ────────────────────── */
function DocsGrid({ docs, terreno }) {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.9 }}>
            {docs.map(({ key, label }) => {
                const existe = !!terreno[key];
                return (
                    <Tooltip
                        key={key}
                        title={existe ? `Abrir ${label}` : `Falta ${label}`}
                        placement="top"
                    >
                        <span> {/* span necesario para que Tooltip funcione en elemento disabled */}
                            <Chip
                                icon={<DescriptionRounded sx={{ fontSize: '0.82rem !important' }} />}
                                label={label}
                                size="small"
                                component={existe ? "a" : "div"}
                                href={existe ? terreno[key] : undefined}
                                target={existe ? "_blank" : undefined}
                                rel={existe ? "noopener noreferrer" : undefined}
                                clickable={existe}
                                sx={{
                                    fontSize: '0.75rem', height: 30, fontWeight: 500,
                                    cursor: existe ? 'pointer' : 'default',
                                    ...(existe ? {
                                        bgcolor: 'rgba(22,101,52,0.08)',
                                        color: '#166534',
                                        border: '1px solid rgba(22,101,52,0.25)',
                                        '& .MuiChip-icon': { color: '#166534', ml: '6px' },
                                        '&:hover': { bgcolor: 'rgba(22,101,52,0.16)', borderColor: 'rgba(22,101,52,0.4)' },
                                    } : {
                                        bgcolor: 'rgba(185,28,28,0.06)',
                                        color: '#9B1C1C',
                                        border: '1px solid rgba(185,28,28,0.2)',
                                        '& .MuiChip-icon': { color: '#9B1C1C', ml: '6px' },
                                    }),
                                    transition: 'all 0.15s',
                                }}
                            />
                        </span>
                    </Tooltip>
                );
            })}
        </Box>
    );
}

/* ════════════════════════════════════════════════════════════
   PÁGINA PRINCIPAL
   ════════════════════════════════════════════════════════════ */
export default function TerrenoDetallePage({ onVolver }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const terreno = useTerrenosStore((s) =>
        s.terrenos.find((t) => t.id === Number(id))
    );
    const [evaluoOpen, setEvaluoOpen] = useState(false);
    const [shareAnchor, setShareAnchor] = useState(null);
    const [shareUrl, setShareUrl] = useState('');
    const [loadingShare, setLoadingShare] = useState(false);
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries: ["places", "geometry"],
    });

    if (!terreno) return null;

    const servicios = terreno.servicios_disponibles
        ? terreno.servicios_disponibles.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

    const docsDisponibles = DOC_META.filter((d) => !!terreno[d.key]);

    const statusCfg = terreno.status
        ? (STATUS_CONFIG[terreno.status] ?? { label: terreno.status, bg: 'rgba(255,255,255,0.15)', color: '#fff', icon: null })
        : null;

    const handleEditar = () => navigate(`/propietario/editar-terreno/${terreno.id}`);

    /* ─── Compartir terreno ──────────────────────────────────── */
    const handleCompartir = async (e) => {
        const anchor = e.currentTarget;
        let token = terreno.token_compartir;

        if (!token) {
            const res = await generarTokenCompartir(terreno.id);
            if (!res.success) return;
            token = res.token;
        }

        const url = `${window.location.origin}/compartir/terreno/${token}/publico`;
        setShareUrl(url);
        setShareAnchor(anchor);
    };

    const handleShareWhatsApp = () => {
        const texto = `Mira este terreno en Landora: *${terreno.nombre_terreno}*\n${shareUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener,noreferrer');
        handleCloseShare();
    };

    // const handleShareMail = () => {
    //     const subject = encodeURIComponent(`Terreno en Landora: ${terreno.nombre_terreno}`);
    //     const body = encodeURIComponent(`Te comparto este terreno:\n${shareUrl}`);
        
    //     // Intenta abrir cliente de correo nativo
    //     const mailto = `mailto:?subject=${subject}&body=${body}`;
    //     const newTab = window.open(mailto);
        
    //     // Si no abrió nada (sin cliente configurado), fallback a Gmail
    //     setTimeout(() => {
    //         if (!newTab || newTab.closed) {
    //             const gmailUrl = `https://mail.google.com/mail/?view=cm&su=${subject}&body=${body}`;
    //             window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    //         }
    //     }, 500);
        
    //     handleCloseShare();
    // };

    const handleShareMail = () => {
        const subject = encodeURIComponent(`Terreno en Landora: ${terreno.nombre_terreno}`);
        const body = encodeURIComponent(`Te comparto este terreno:\n${shareUrl}`);
        window.open(
            `https://mail.google.com/mail/?view=cm&su=${subject}&body=${body}`,
            '_blank', 'noopener,noreferrer'
        );
        handleCloseShare();
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareUrl);
        // tu snackbar aquí
        handleCloseShare();
    };

    const handleCloseShare = () => setShareAnchor(null);


    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#F7FAF8', pb: { xs: 10, md: 6 } }}>

            {/* ── Navbar ── */}
            <NavbarTerrenos />

            {/* Valucion */}
            <EvaluoFlow open={evaluoOpen} onClose={() => setEvaluoOpen(false)} idTerreno={terreno.id} />

            {/* ── Contenido ── */}
            <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, pt: 3 }}>
                {/* ── Grid dos columnas ── */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 380px' },
                    gap: { xs: 3, md: 4 },
                    alignItems: 'start',
                }}>

                    {/* ════ COLUMNA IZQUIERDA ════ */}
                    <Box>
                        <Galeria imagenes={terreno.imagenes} nombre={terreno.nombre_terreno} />

                        {terreno.descripcion && (
                            <>
                                <SeccionLabel>Descripción</SeccionLabel>
                                <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(27,67,50,0.1)', p: 2.5 }}>
                                    <Typography variant="body2" sx={{ fontSize: '0.88rem', lineHeight: 1.75, color: 'text.secondary' }}>
                                        {terreno.descripcion}
                                    </Typography>
                                </Box>
                            </>
                        )}

                        <SeccionLabel>Ubicación y polígono</SeccionLabel>
                        {/* <Box sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(27,67,50,0.12)', height: 340, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}> */}
                        <MapaPoligono
                            key={terreno.poligono_coords?.length > 0 ? "con-poligono" : "sin-poligono"}
                            isLoaded={isLoaded}
                            COLORS={COLORS}
                            initialPoints={parseCoords(terreno.poligono_coords) || []}
                            latitud={terreno?.direccion_lat ?? 23.634501}
                            longitud={terreno?.direccion_lng ?? -102.552784}
                            onChange={(pts) => update("poligono_coords", pts)}
                            onPolygonComplete={(pts, areaSqm) => {
                                update("poligono_coords", pts);
                                update("poligono_area_m2", areaSqm);
                            }}
                            readOnly={true}
                        />
                        {servicios.length > 0 && (
                            <>
                                <SeccionLabel>Servicios disponibles ({servicios.length})</SeccionLabel>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.9 }}>
                                    {servicios.map((s) => (
                                        <Chip key={s} icon={iconServicio(s)} label={s} size="small"
                                            sx={{
                                                fontSize: '0.76rem', height: 28,
                                                bgcolor: 'rgba(27,67,50,0.07)', color: '#1B4332',
                                                border: '1px solid rgba(27,67,50,0.15)', fontWeight: 500,
                                                '& .MuiChip-icon': { color: '#1B4332', ml: '6px' },
                                            }}
                                        />
                                    ))}
                                </Box>
                            </>
                        )}

                        {/* ── Valuaciones solo mobile (columna izquierda en xs) ── */}
                        <Box sx={{ display: { xs: 'block', md: 'none' }, mt: 2 }}>
                            <ValuacionesBanner idTerreno={terreno.id} />
                        </Box>

                        {/* Documentos solo mobile */}
                        {docsDisponibles.length > 0 && (
                            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                                <SeccionLabel>Documentos ({docsDisponibles.length})</SeccionLabel>
                                <DocsGrid docs={DOC_META} terreno={terreno} />
                            </Box>
                        )}
                    </Box>

                    {/* ════ COLUMNA DERECHA (sticky) ════ */}
                    <Box sx={{ position: { md: 'sticky' }, top: { md: 80 } }}>

                        {/* Tarjeta de info */}
                        <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(27,67,50,0.12)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(27,67,50,0.08)' }}>
                            <Box sx={{ bgcolor: '#1B4332', px: 2.5, py: 2 }}>
                                {statusCfg && (
                                    <Box sx={{
                                        display: 'inline-flex', alignItems: 'center', gap: 0.5,
                                        bgcolor: statusCfg.bg, color: statusCfg.color,
                                        borderRadius: 99, px: 1.2, py: 0.3, mb: 1,
                                    }}>
                                        {statusCfg.icon}
                                        <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, lineHeight: 1 }}>
                                            {statusCfg.label}
                                        </Typography>
                                    </Box>
                                )}
                                <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.25, mb: 0.5 }}>
                                    {terreno.nombre_terreno}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <LocationOnRounded sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)' }} />
                                    <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.78rem' }}>
                                        {terreno.direccion}
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ px: 2.5, pb: 2 }}>
                                <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#1B4332', textTransform: 'uppercase', letterSpacing: '0.08em', mt: 2, mb: 1 }}>
                                    Información general
                                </Typography>
                                <FilaDato Icon={SquareFootRounded} label="Superficie" value={terreno.area_total ? `${terreno.area_total} m²` : null} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={CategoryRounded} label="Tipo" value={terreno.tipo_propiedad} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={TerrainRounded} label="Uso de suelo" value={terreno.uso_suelo} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={LandscapeRounded} label="Topografía" value={terreno.topografia} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={AttachMoneyRounded} label="Precio / m²" value={terreno.precio_m2 ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(terreno.precio_m2) : null} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={TrendingUpRounded} label="Plusvalía" value={terreno.plusvalia} accent />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato
                                    Icon={AssessmentRounded}
                                    label="Último avalúo"
                                    value={
                                        terreno.avaluo
                                            ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(terreno.avaluo)
                                            : null
                                    }
                                    bold
                                />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={CalendarTodayRounded} label="Registrado" value={getFullDateFormat(terreno.fecha_creacion)} />

                                {/* ── Bloque de avalúo completado ── */}
                                <Box sx={{ display: { xs: 'none', md: 'block' }, mt: 2 }}>
                                    <ValuacionesBanner idTerreno={terreno.id} />
                                </Box>
                            </Box>
                        </Box>

                        {/* Documentos solo desktop */}
                        {docsDisponibles.length > 0 && (
                            <Box sx={{ display: { xs: 'none', md: 'block' }, mt: 2 }}>
                                <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(27,67,50,0.12)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(27,67,50,0.08)' }}>
                                    <Box sx={{ bgcolor: '#F0F7F0', px: 2.5, py: 1.5, borderBottom: '1px solid rgba(27,67,50,0.1)' }}>
                                        <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#1B4332', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
                                            Documentos ({docsDisponibles.length}/{DOC_META.length})
                                        </Typography>
                                    </Box>
                                    <Box sx={{ p: 2 }}>
                                        <DocsGrid docs={DOC_META} terreno={terreno} />
                                    </Box>
                                </Box>
                            </Box>
                        )}

                        {/* Acciones solo desktop */}
                        <Box sx={{ display: { xs: 'none', md: 'block' }, mt: 2 }}>
                            <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(27,67,50,0.12)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(27,67,50,0.08)' }}>
                                <Box sx={{ bgcolor: '#F0F7F0', px: 2.5, py: 1.5, borderBottom: '1px solid rgba(27,67,50,0.1)' }}>
                                    <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#1B4332', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
                                        Acciones
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Button
                                        fullWidth variant="contained"
                                        startIcon={<EditRounded sx={{ fontSize: '0.9rem' }} />}
                                        onClick={handleEditar}
                                        sx={{
                                            bgcolor: '#1B4332', borderRadius: 2, textTransform: 'none',
                                            fontWeight: 600, fontSize: '0.82rem', py: 1, boxShadow: 'none',
                                            '&:hover': { bgcolor: '#163829', boxShadow: '0 3px 10px rgba(27,67,50,0.3)' },
                                        }}
                                    >
                                        Editar terreno
                                    </Button>
                                    <Button
                                        fullWidth variant="outlined"
                                        startIcon={<RequestQuoteRounded sx={{ fontSize: '0.9rem' }} />}
                                        sx={{
                                            borderColor: '#1B4332', color: '#1B4332', borderRadius: 2,
                                            textTransform: 'none', fontWeight: 600, fontSize: '0.82rem', py: 1,
                                            '&:hover': { bgcolor: 'rgba(27,67,50,0.06)', borderColor: '#1B4332' },
                                        }}
                                        onClick={() => setEvaluoOpen(true)}
                                        disabled={terreno.status === 'EN VALUACION' || terreno.status === 'SOLICITUD VALUACION'} // deshabilitado si ya está en proceso de valuación
                                    >
                                        {terreno.status === 'EN VALUACION' || terreno.status === 'SOLICITUD VALUACION' ? 'Avalúo pendiente o en valuación' : 'Solicitar avalúo'}
                                    </Button>
                                    <Button
                                        fullWidth variant="text"
                                        onClick={handleCompartir}
                                        startIcon={<ShareRounded sx={{ fontSize: '0.9rem' }} />}
                                        sx={{
                                            color: 'text.secondary', borderRadius: 2, textTransform: 'none',
                                            fontWeight: 500, fontSize: '0.82rem', py: 1,
                                            '&:hover': { bgcolor: 'rgba(0,0,0,0.04)', color: 'text.primary' },
                                        }}
                                    >
                                        Compartir
                                    </Button>

                                    <Menu
                                        anchorEl={shareAnchor}
                                        open={Boolean(shareAnchor)}
                                        onClose={handleCloseShare}
                                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                        PaperProps={{
                                            sx: { borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', minWidth: 190, mt: 0.5 }
                                        }}
                                    >
                                        <MenuItem onClick={handleShareWhatsApp} sx={{ gap: 1.5, fontSize: '0.85rem', py: 1 }}>
                                            <svg viewBox="0 0 24 24" width="18" height="18" fill="#25D366" style={{ flexShrink: 0 }}>
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                            </svg>
                                            WhatsApp
                                        </MenuItem>

                                        <MenuItem onClick={handleShareMail} sx={{ gap: 1.5, fontSize: '0.85rem', py: 1 }}>
                                            <EmailRounded sx={{ fontSize: 18, color: '#1B4332' }} />
                                            Correo electrónico
                                        </MenuItem>

                                        <Divider sx={{ my: 0.5 }} />

                                        <MenuItem onClick={handleCopyLink} sx={{ gap: 1.5, fontSize: '0.85rem', py: 1 }}>
                                            <ContentCopyRounded sx={{ fontSize: 18, color: 'text.secondary' }} />
                                            Copiar enlace
                                        </MenuItem>
                                    </Menu>
                                </Box>
                            </Box>
                        </Box>

                    </Box>
                </Box>
            </Box>

            {/* ── Barra de acciones fija en mobile ── */}
            <Box sx={{
                display: { xs: 'flex', md: 'none' },
                position: 'fixed', bottom: 0, left: 0, right: 0,
                bgcolor: 'rgba(255,255,255,0.96)',
                backdropFilter: 'blur(12px)',
                borderTop: '1px solid rgba(27,67,50,0.1)',
                px: 2, py: 1.5, gap: 1, zIndex: 200,
            }}>
                <Button
                    variant="outlined" size="small"
                    startIcon={<ShareRounded sx={{ fontSize: '0.85rem' }} />}
                    sx={{ borderColor: 'rgba(27,67,50,0.3)', color: '#1B4332', borderRadius: 2, textTransform: 'none', fontWeight: 500, fontSize: '0.78rem', minWidth: 0, px: 1.5 }}
                    onClick={handleCompartir}
                >
                    Compartir
                </Button>
                <Button
                    variant="outlined" size="small"
                    startIcon={<RequestQuoteRounded sx={{ fontSize: '0.85rem' }} />}
                    sx={{ borderColor: '#1B4332', color: '#1B4332', borderRadius: 2, textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', flex: 1 }}
                    disabled={terreno.status === 'EN VALUACION' || terreno.status === 'SOLICITUD VALUACION'} 
                    onClick={() => setEvaluoOpen(true)}
                >
                    {terreno.status === 'EN VALUACION' || terreno.status === 'SOLICITUD VALUACION' ? 'Avalúo pendiente o en valuación' : 'Solicitar avalúo'}
                </Button>
                <Button
                    variant="contained" size="small"
                    startIcon={<EditRounded sx={{ fontSize: '0.85rem' }} />}
                    onClick={handleEditar}
                    sx={{ bgcolor: '#1B4332', borderRadius: 2, textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', flex: 1, boxShadow: 'none', '&:hover': { bgcolor: '#163829' } }}
                >
                    Editar
                </Button>
            </Box>

            <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, pt: 3 }}>
                <ConciergeSection precioM2={terreno.precio_m2} />
            </Box>
        </Box>
    );
}