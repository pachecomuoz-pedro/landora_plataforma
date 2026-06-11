import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Chip,
    Card, CardContent, IconButton, Menu, MenuItem,
    Divider,
} from '@mui/material';
import {
    LocationOnRounded, SquareFootRounded, AttachMoneyRounded,
    TrendingUpRounded, AssessmentRounded, MoreVertRounded,
    VerifiedRounded, ArrowForwardRounded, ChevronLeftRounded,
    ChevronRightRounded, TerrainRounded, CategoryRounded,
    LandscapeRounded, CalendarTodayRounded,
} from '@mui/icons-material';

import { getFullDateFormat } from '../../../utils/index';

import TerrainPlaceholder from './TerrainPlaceholder';

/* ─── Configuración estatus ─────────────────────────────── */
const ESTATUS_CONFIG = {
    'PENDIENTE':   { color: '#F59E0B', label: 'Pendiente' },   // Amarillo/mostaza → espera, alerta suave
    'SOLICITUD VALUACION': { color: '#C17D0A', label: 'Solicitud de Valuación' }, // Naranja tostado → solicitud de valuación
    'EN VALUACION':{ color: '#2563EB', label: 'En Valuación' }, // Azul → análisis, confianza, revisión
    'OCULTA':      { color: '#6B7280', label: 'Oculta' },      // Gris neutro → desactivado, sin visibilidad
    'EN VENTA':    { color: '#1A4A3A', label: 'En Venta' },    // Verde oscuro → disponibilidad, acción positiva
    'VENDIDA':  { color: '#1E40AF', label: 'Vendida' },  // Naranja tostado → actividad en curso
}

/* ─── Carrusel ───────────────────────────────────────────── */
function ImageCarousel({ imagenes, nombre }) {
    const [idx, setIdx] = useState(0);
    const total = imagenes?.length ?? 0;

    const prev = (e) => { e.stopPropagation(); setIdx((i) => (i - 1 + total) % total); };
    const next = (e) => { e.stopPropagation(); setIdx((i) => (i + 1) % total); };

    if (!total) return <TerrainPlaceholder />;

    return (
        <Box sx={{ position: 'relative', height: '100%', width: '100%', bgcolor: '#0F2D22' }}>
            <Box
                component="img"
                src={imagenes[idx]}
                alt={`${nombre} ${idx + 1}`}
                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', userSelect: 'none' }}
            />

            {total > 1 && (
                <>
                    <IconButton onClick={prev} size="small" sx={{ position: 'absolute', left: 6, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(0,0,0,0.45)', color: '#fff', p: 0.3, '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' } }}>
                        <ChevronLeftRounded fontSize="small" />
                    </IconButton>
                    <IconButton onClick={next} size="small" sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(0,0,0,0.45)', color: '#fff', p: 0.3, '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' } }}>
                        <ChevronRightRounded fontSize="small" />
                    </IconButton>

                    {/* Dots */}
                    <Box sx={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 0.6 }}>
                        {imagenes.map((_, i) => (
                            <Box key={i} onClick={(e) => { e.stopPropagation(); setIdx(i); }}
                                sx={{ width: i === idx ? 14 : 6, height: 6, borderRadius: 99, bgcolor: i === idx ? '#fff' : 'rgba(255,255,255,0.45)', cursor: 'pointer', transition: 'width 0.2s' }}
                            />
                        ))}
                    </Box>
                </>
            )}
        </Box>
    );
}

/* ═══════════════════════════════════════════════════════════
   PROPIEDADCARD
   ═══════════════════════════════════════════════════════════ */
export default function PropiedadCard({ prop }) {
    const navigate = useNavigate();
    const [menuAnchor, setMenuAnchor] = useState(null);

    const estatus  = prop.status ?? null;
    const validado = prop.validado ?? false;
    const est      = ESTATUS_CONFIG[estatus] ?? ESTATUS_CONFIG['PENDIENTE'];

    const editarTerreno = () => {
        setMenuAnchor(null);
        navigate(`/propietario/editar-terreno/${prop.id}`);
    }

    const detalleTerreno = () => {
        setMenuAnchor(null);
        navigate(`/propietario/terreno/${prop.id}`);
    }

    return (
        <>
            <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden', transition: 'box-shadow 0.22s, transform 0.22s', '&:hover': { boxShadow: 4, transform: 'translateY(-3px)' } }}>

                {/* ── Carrusel ── */}
                <Box sx={{ position: 'relative', height: 180 }}>
                    <ImageCarousel imagenes={prop.imagenes} nombre={prop.nombre_terreno} />

                    {validado && (
                        <Chip icon={<VerifiedRounded sx={{ fontSize: '0.8rem !important' }} />} label="Filtro Landora: Validado" size="small"
                            sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1, bgcolor: 'rgba(255,255,255,0.92)', color: 'primary.main', fontWeight: 700, fontSize: '0.68rem', backdropFilter: 'blur(4px)', '& .MuiChip-icon': { color: 'primary.main' } }}
                        />
                    )}
                    {estatus && (
                        <Chip label={est.label} size="small"
                            sx={{ position: 'absolute', bottom: 22, left: 12, zIndex: 1, bgcolor: 'rgba(255,255,255,0.88)', color: est.color, fontWeight: 700, fontSize: '0.68rem', border: `1px solid ${est.color}30`, backdropFilter: 'blur(4px)' }}
                        />
                    )}
                </Box>

                <CardContent sx={{ p: 2.5 }}>

                    {/* ── Título + menú ── */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.3, flex: 1 }}>
                            {prop.nombre_terreno}
                        </Typography>
                        {/* <IconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ ml: 1, mt: -0.5, color: 'text.secondary' }}>
                            <MoreVertRounded fontSize="small" />
                        </IconButton>
                        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
                            <MenuItem onClick={editarTerreno}>Editar propiedad</MenuItem>
                            <MenuItem onClick={() => setMenuAnchor(null)} sx={{ color: 'error.main' }}>Archivar</MenuItem>
                        </Menu> */}
                    </Box>

                    {/* ── Dirección ── */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2, color: 'text.secondary' }}>
                        <LocationOnRounded sx={{ fontSize: '0.85rem' }} />
                        <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{prop.direccion}</Typography>
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    {/* ── Datos principales ── */}
                    {[
                        { Icon: SquareFootRounded,  label: 'Superficie',    value: prop.area_total ? `${prop.area_total} m²` : '—' },
                        { Icon: CategoryRounded,    label: 'Tipo',          value: prop.tipo_propiedad ?? '—' },
                        { Icon: TerrainRounded,     label: 'Uso de suelo',  value: prop.uso_suelo      ?? '—' },
                        { Icon: LandscapeRounded,   label: 'Topografía',    value: prop.topografia     ?? '—' },
                        { Icon: AttachMoneyRounded, label: 'Precio / m²',   value: prop.precio_m2 ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(prop.precio_m2) : '—'},
                        { Icon: TrendingUpRounded,  label: 'Plusvalía',     value: prop.plusvalia      ?? '—', accent: true },
                        { Icon: AssessmentRounded,  label: 'Último avalúo', value: prop.avaluo ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(prop.avaluo) : '—', bold: true },
                    ].map(({ Icon, label, value, accent, bold }) => (
                        <Box key={label} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: 'text.secondary' }}>
                                <Icon sx={{ fontSize: '0.9rem' }} />
                                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{label}</Typography>
                            </Box>
                            <Typography variant="body2" sx={{ fontSize: '0.82rem', fontWeight: bold ? 700 : accent ? 600 : 500, color: value === '—' ? 'text.disabled' : accent ? 'secondary.dark' : 'text.primary' }}>
                                {value}
                            </Typography>
                        </Box>
                    ))}

                    {/* ── Fecha creación ── */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: 'text.secondary' }}>
                            <CalendarTodayRounded sx={{ fontSize: '0.9rem' }} />
                            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Registrado</Typography>
                        </Box>
                        <Typography variant="body2" sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                            {getFullDateFormat(prop.fecha_creacion) ?? '—'}
                        </Typography>
                    </Box>

                    <Divider sx={{ mt: 2, mb: 2 }} />

                    {/* ── CTA ── */}
                    <Button
                        fullWidth variant="outlined" color="primary" size="small"
                        endIcon={<ArrowForwardRounded />}
                        onClick={detalleTerreno}
                        sx={{ borderRadius: 50, fontWeight: 600, fontSize: '0.78rem' }}
                    >
                        Ver detalle
                    </Button>

                </CardContent>
            </Card>
        </>
    );
}