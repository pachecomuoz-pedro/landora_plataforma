import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box, Typography, IconButton, Chip, Divider, Tooltip, Button, AppBar, Toolbar,
} from '@mui/material';
import {
    LocationOnRounded, SquareFootRounded, CategoryRounded, TerrainRounded,
    LandscapeRounded, AttachMoneyRounded, TrendingUpRounded, AssessmentRounded,
    CalendarTodayRounded, DescriptionRounded, ChevronLeftRounded, ChevronRightRounded,
    WaterDropRounded, ShareRounded, CheckCircleRounded, ScheduleRounded,
    SellRounded, HourglassTopRounded, VisibilityOffRounded,
} from '@mui/icons-material';
import { useJsApiLoader } from '@react-google-maps/api';

import {
    ElectricIcon, DrainIcon, StreetLightIcon, RoadIcon,
    TrashIcon, AccessIcon, BusIcon,
} from '../../propietarios/terrenos/components/LandoraIcons';
import { COLORS } from '../../propietarios/terrenos/components/constants';
import MapaPoligono from './MapaPoligono';

import { useTerrenosStore } from '../../../store/useTerrenosStore';
import { getFullDateFormat, parseCoords } from '../../../utils';
import { obtenerTerrenoPorToken, obtenerValuacionesPorTerreno } from '../../../api/terrenos/index';
import ValuacionesBanner from './ValuacionesBanner';


/* ─── Documentos permitidos (solo lectura) ────────────────── */
const DOC_META = [
    { key: 'documento_propiedad',        label: 'Escritura' },
    { key: 'plano_terreno',              label: 'Plano' },
    { key: 'avaluo_comercial',           label: 'Avalúo' },
    { key: 'permiso_construccion',       label: 'Permiso Const.' },
    { key: 'carta_legal',                label: 'Carta Legal' },
    { key: 'estudio_impacto_ambiental',  label: 'Imp. Ambiental' },
    { key: 'certificado_zonificacion',   label: 'Zonificación' },
    { key: 'informe_servicios_publicos', label: 'Serv. Públicos' },
];

/* ─── Icono servicio ──────────────────────────────────────── */
function iconServicio(s) {
    const l = s.toLowerCase();
    if (l.includes('agua'))         return <WaterDropRounded sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('electricidad')) return <ElectricIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('drenaje'))      return <DrainIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('alumbrado'))    return <StreetLightIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('paviment'))     return <RoadIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('basura'))       return <TrashIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('acces'))        return <AccessIcon sx={{ fontSize: '0.75rem' }} />;
    if (l.includes('trans'))        return <BusIcon sx={{ fontSize: '0.75rem' }} />;
    return null;
}

/* ─── Galería ─────────────────────────────────────────────── */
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
                <Box component="img" src={imagenes[idx]} alt={`${nombre} ${idx + 1}`}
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
                        <Box key={i} component="img" src={src} onClick={() => setIdx(i)}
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

/* ─── Fila dato ───────────────────────────────────────────── */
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

/* ─── Sección label ───────────────────────────────────────── */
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

/* ─── Docs grid (solo lectura) ────────────────────────────── */
function DocsGrid({ docs, terreno }) {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.9 }}>
            {docs.map(({ key, label }) => (
                <Tooltip key={key} title={`Abrir ${label}`} placement="top">
                    <Chip
                        icon={<DescriptionRounded sx={{ fontSize: '0.82rem !important' }} />}
                        label={label} size="small"
                        component="a" href={terreno[key]}
                        target="_blank" rel="noopener noreferrer" clickable
                        sx={{
                            fontSize: '0.75rem', height: 30,
                            bgcolor: 'rgba(193,125,10,0.07)', color: '#B5720A',
                            border: '1px solid rgba(193,125,10,0.22)', fontWeight: 500,
                            '& .MuiChip-icon': { color: '#B5720A', ml: '6px' },
                            '&:hover': { bgcolor: 'rgba(193,125,10,0.16)', borderColor: 'rgba(193,125,10,0.4)' },
                            transition: 'all 0.15s',
                        }}
                    />
                </Tooltip>
            ))}
        </Box>
    );
}

/* ─── Navbar pública (sin acciones de propietario) ────────── */
function NavbarPublica({ onCompartir }) {
    return (
        <AppBar position="sticky" elevation={0} sx={{
            bgcolor: '#1B4332',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
            <Toolbar sx={{ minHeight: 56, px: { xs: 2, sm: 3 }, justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <a href="/">
                        <img
                            src="/images/logo-dark.svg"
                            alt="Landora Logo"
                            style={{ height: '40px', width: 'auto' }}
                        />
                    </a>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

/* ════════════════════════════════════════════════════════════
   PÁGINA PÚBLICA — SOLO LECTURA
   ════════════════════════════════════════════════════════════ */
export default function TerrenoPublicoPage() {
    const { token } = useParams();

    const terrenoEnStore = useTerrenosStore((s) =>
        s.terrenos.find((t) => t.token_compartir === token)
    );

    const [terreno, setTerreno] = useState(terrenoEnStore ?? null);
    const [loading, setLoading] = useState(!terrenoEnStore);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (terrenoEnStore) return;
        const fetchTerreno = async () => {
            setLoading(true);
            const res = await obtenerTerrenoPorToken(token);
            if (res.success && res.data) {
                setTerreno(res.data.data);
            } else {
                setError(true);
            }
            setLoading(false);
        };
        fetchTerreno();
    }, [token]);

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries: ['places', 'geometry'],
    });

    const handleCompartir = async () => {
        let tokenCompartir = terreno.token_compartir;

        if (!tokenCompartir) {
            const res = await generarTokenCompartir(terreno.id);
            if (!res.success) return;
            tokenCompartir = res.token;
        }

        const url = `${window.location.origin}/compartir/terreno/${tokenCompartir}/publico`;
        const texto = `Mira este terreno en Landora: *${terreno.nombre_terreno}*\n${url}`;
        const waUrl = `https://wa.me/?text=${encodeURIComponent(texto)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
    };

    if (loading) return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F7FAF8' }}>
            <Typography color="text.secondary">Cargando terreno...</Typography>
        </Box>
    );

    if (error || !terreno) return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F7FAF8' }}>
            <Typography color="text.secondary">Terreno no encontrado.</Typography>
        </Box>
    );

    const servicios = terreno.servicios_disponibles
        ? terreno.servicios_disponibles.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

    const docsDisponibles = DOC_META.filter((d) => !!terreno[d.key]);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#F7FAF8', pb: { xs: 4, md: 6 } }}>

            {/* ── Navbar pública ── */}
            <NavbarPublica onCompartir={handleCompartir} />

            {/* ── Contenido ── */}
            <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, pt: 3 }}>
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
                        <MapaPoligono
                            key={terreno.poligono_coords?.length > 0 ? 'con-poligono' : 'sin-poligono'}
                            isLoaded={isLoaded}
                            COLORS={COLORS}
                            initialPoints={parseCoords(terreno.poligono_coords) || []}
                            latitud={terreno?.direccion_lat ?? 23.634501}
                            longitud={terreno?.direccion_lng ?? -102.552784}
                            onChange={() => {}}
                            onPolygonComplete={() => {}}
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

                        {/* Documentos — solo mobile */}
                        {docsDisponibles.length > 0 && (
                            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                                <SeccionLabel>Documentos ({docsDisponibles.length})</SeccionLabel>
                                <DocsGrid docs={docsDisponibles} terreno={terreno} />
                            </Box>
                        )}
                    </Box>

                    {/* ════ COLUMNA DERECHA (sticky) ════ */}
                    <Box sx={{ position: { md: 'sticky' }, top: { md: 80 } }}>

                        {/* Tarjeta info */}
                        <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(27,67,50,0.12)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(27,67,50,0.08)' }}>
                            <Box sx={{ bgcolor: '#1B4332', px: 2.5, py: 2 }}>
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
                                <FilaDato Icon={SquareFootRounded}    label="Superficie"    value={terreno.area_total ? `${terreno.area_total} m²` : null} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={CategoryRounded}      label="Tipo"          value={terreno.tipo_propiedad} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={TerrainRounded}       label="Uso de suelo"  value={terreno.uso_suelo} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={LandscapeRounded}     label="Topografía"    value={terreno.topografia} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={AttachMoneyRounded}   label="Precio / m²"   value={terreno.precioM2} />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={TrendingUpRounded}    label="Plusvalía"     value={terreno.plusvalia} accent />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={AssessmentRounded}    label="Último avalúo" value={terreno.avaluo} bold />
                                <Divider sx={{ borderColor: 'rgba(27,67,50,0.07)' }} />
                                <FilaDato Icon={CalendarTodayRounded} label="Registrado"    value={getFullDateFormat(terreno.fecha_creacion)} />
                            </Box>
                        </Box>

                        {/* ── Valuaciones solo desktop (columna derecha) ── */}
                        <Box sx={{ display: { xs: 'none', md: 'block' }, mt: 2 }}>
                            <ValuacionesBanner idTerreno={terreno.id} />
                        </Box>

                        {/* Documentos — solo desktop */}
                        {docsDisponibles.length > 0 && (
                            <Box sx={{ display: { xs: 'none', md: 'block' }, mt: 2 }}>
                                <Box sx={{ bgcolor: '#fff', borderRadius: 3, border: '1px solid rgba(27,67,50,0.12)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(27,67,50,0.08)' }}>
                                    <Box sx={{ bgcolor: '#F0F7F0', px: 2.5, py: 1.5, borderBottom: '1px solid rgba(27,67,50,0.1)' }}>
                                        <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#1B4332', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
                                            Documentos ({docsDisponibles.length})
                                        </Typography>
                                    </Box>
                                    <Box sx={{ p: 2 }}>
                                        <DocsGrid docs={docsDisponibles} terreno={terreno} />
                                    </Box>
                                </Box>
                            </Box>
                        )}

                    </Box>
                </Box>
            </Box>

            {/* ── Barra inferior — solo mobile ── */}
            <Box sx={{
                display: { xs: 'flex', md: 'none' },
                position: 'fixed', bottom: 0, left: 0, right: 0,
                bgcolor: 'rgba(255,255,255,0.96)',
                backdropFilter: 'blur(12px)',
                borderTop: '1px solid rgba(27,67,50,0.1)',
                px: 2, py: 1.5, zIndex: 200,
            }}>
                <Button
                    fullWidth variant="contained"
                    startIcon={<ShareRounded sx={{ fontSize: '0.9rem' }} />}
                    onClick={handleCompartir}
                    sx={{
                        bgcolor: '#25D366',
                        borderRadius: 2, textTransform: 'none',
                        fontWeight: 600, fontSize: '0.88rem',
                        boxShadow: 'none',
                        '&:hover': { bgcolor: '#1ebe5c', boxShadow: 'none' },
                    }}
                >
                    Compartir por WhatsApp
                </Button>
            </Box>
        </Box>
    );
}