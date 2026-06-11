import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box, Typography, CircularProgress, Button
} from '@mui/material';
import {
    ArrowForwardRounded,
    ArrowRightAltRounded,
    InfoOutlined,
} from '@mui/icons-material';

import NavbarTerrenos from '../terrenos/components/NavbarTerrenos';
import ConciergeModal from './ConciergeModal';

const API_URL = import.meta.env.VITE_API_BASE_URL;

/* ─── Paleta Landora Concierge ───────────────────────────── */
const C = {
    green:      '#1f4434',
    greenDeep:  '#163528',
    ivory:      '#ebe7d8',
    cream:      '#faf7ec',
    amber:      '#d68b4a',
    amberDeep:  '#b87334',
    amberSoft:  '#f0d4b8',
    ink:        '#1a1a17',
    inkSoft:    '#5a5a55',
    inkMute:    '#8a8a82',
    line:       'rgba(31,68,52,0.12)',
    lineSoft:   'rgba(31,68,52,0.06)',
};

const CAT_COLORS = {
    1: '#345d8a',
    2: '#d68b4a',
    3: '#5e7c3c',
    4: '#5e3a8a',
};

const CAT_TITLES = {
    1: { h2: ['Documentar tu tierra ', 'técnicamente', '.'],    tipo: 'Servicio puntual',         desc: 'Trabajo profesional con entregable documental para trámites legales, valuaciones o desarrollo.' },
    2: { h2: ['Mantener tu terreno ', 'en buen estado', '.'],   tipo: 'Puntual o recurrente',     desc: 'Trabajo físico en sitio para que el predio se conserve presentable, accesible y protegido.' },
    3: { h2: ['Tu terreno ', 'vigilado mes a mes', '.'],         tipo: 'Membresía mensual',        desc: 'Pack de membresía con foto satelital, foto en sitio y reporte mensual. Trazabilidad continua del predio.' },
    4: { h2: ['Lo legal y oficial, ', 'resuelto', '.'],          tipo: 'Cotización personalizada', desc: 'Gestoría completa de trámites notariales, catastrales y permisos. Tú firmas, nosotros nos encargamos del resto.' },
};

const ROMAN = { 1: 'i', 2: 'ii', 3: 'iii', 4: 'iv' };

/* ─── Helpers ────────────────────────────────────────────── */
const fmt = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);

function formatPrecio(servicio) {
    const { tipo_precio, precio_base, unidad_precio } = servicio;
    if (tipo_precio === 'a_cotizar' || !precio_base) return { texto: 'Cotización', unidad: null, isCotizar: true };
    const tags = servicio.tags ?? [];
    if (tags.includes('INCLUIDO EN PACK')) return { texto: 'Incluido en Pack', unidad: null, isCotizar: true };
    const unidadMap = {
        servicio: 'MXN', mes: 'Mes / MXN', hectárea: 'Ha / MXN',
        visita: 'Visita / MXN', pieza: 'Pieza / MXN', viaje: 'Viaje / MXN', semestre: 'Sem. / MXN',
    };
    return {
        texto: fmt(parseFloat(precio_base)),
        unidad: `Desde · ${unidadMap[unidad_precio] ?? 'MXN'}`,
        isCotizar: false,
    };
}

function agruparPorCategoria(servicios) {
    return servicios.reduce((acc, s) => {
        const key = s.id_categoria;
        if (!acc[key]) acc[key] = { id: key, nombre: s.categoria_nombre, codigo: s.categoria_codigo, servicios: [] };
        acc[key].servicios.push(s);
        return acc;
    }, {});
}

/* ─── Avatar del proveedor ───────────────────────────────── */
const AVATAR_COLORS = ['#345d8a', '#5e7c3c', '#5e3a8a', '#b87334', '#1f4434', '#7a4f28'];

function ProveedorAvatar({ foto, nombre, size = 42 }) {
    const iniciales = nombre
        ? nombre.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('')
        : '?';
    const bgColor = nombre
        ? AVATAR_COLORS[nombre.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
        : AVATAR_COLORS[0];

    if (foto) {
        return (
            <Box
                component="img"
                src={foto}
                alt={nombre}
                sx={{
                    width: size, height: size, borderRadius: '50%',
                    objectFit: 'cover', flexShrink: 0,
                    border: `2px solid ${C.line}`,
                }}
            />
        );
    }

    return (
        <Box sx={{
            width: size, height: size, borderRadius: '50%',
            bgcolor: bgColor, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.2)',
        }}>
            <Typography sx={{
                fontFamily: '"Inter", sans-serif',
                fontSize: size * 0.35 + 'px',
                fontWeight: 700, color: '#fff', lineHeight: 1, userSelect: 'none',
            }}>
                {iniciales}
            </Typography>
        </Box>
    );
}

/* ─── Rating ─────────────────────────────────────────────── */
function RatingStars({ rating }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
            <Box component="span" sx={{ color: C.amber, fontSize: '11px', lineHeight: 1 }}>★</Box>
            <Typography sx={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '14px', fontWeight: 600, color: C.inkSoft, lineHeight: 1,
            }}>
                {parseFloat(rating).toFixed(1)}
            </Typography>
        </Box>
    );
}

/* ─── Tag chip ───────────────────────────────────────────── */
function TagChip({ tag }) {
    if (['RECOMENDADO', 'CON VALUACIÓN', 'VISTA IZOMEREOS', 'ALGO INTERESANTE'].includes(tag)) {
        return (
            <Box component="span" sx={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '9px', fontWeight: 700,
                bgcolor: C.amber, color: C.greenDeep,
                px: '8px', py: '3px', borderRadius: 99,
                letterSpacing: '0.06em', textTransform: 'uppercase',
            }}>
                ★ Disponible
            </Box>
        );
    }
    if (tag === 'INCLUIDO EN PACK') {
        return (
            <Box component="span" sx={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '9px', fontWeight: 600,
                bgcolor: C.ivory, color: C.inkMute,
                px: '8px', py: '3px', borderRadius: 99,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                border: `1px solid ${C.line}`,
            }}>
                Incluido en Pack
            </Box>
        );
    }
    return null;
}

/* ─── Fila de servicio ───────────────────────────────────── */
function ServiceRow({ servicio, onSolicitar }) {
    const isFeatured = servicio.activo;
    const precio = formatPrecio(servicio);
    const tags = servicio.tags ?? [];
    const hasAvailableTag = tags.some(t => ['RECOMENDADO', 'CON VALUACIÓN', 'VISTA IZOMEREOS', 'ALGO INTERESANTE'].includes(t));
    const nombreProveedor = servicio.proveedor_nombre_completo ?? '';
    const fotoProveedor   = servicio.proveedor_foto ?? '';
    const ratingProveedor = servicio.proveedor_rating ?? null;

    return (
        <Box
            onClick={isFeatured ? () => onSolicitar(servicio) : undefined}
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 160px 44px' },
                gap: { xs: '12px', sm: '20px' },
                alignItems: 'center',
                px: { xs: 2.5, sm: 3.5 },
                py: 3,
                borderBottom: `1px solid ${C.lineSoft}`,
                '&:last-child': { borderBottom: 'none' },
                cursor: isFeatured ? 'pointer' : 'default',
                opacity: isFeatured ? 1 : 0.52,
                transition: 'background 0.2s',
                background: isFeatured
                    ? 'linear-gradient(90deg, rgba(214,139,74,0.04), transparent)'
                    : 'transparent',
                '&:hover': isFeatured ? {
                    background: 'linear-gradient(90deg, rgba(214,139,74,0.08), rgba(214,139,74,0.02))',
                    '& .service-cta': {
                        bgcolor: C.green,
                        color: '#fff',
                        borderColor: C.green,
                    },
                } : {},
            }}
        >
            {/* ── Izquierda: avatar + info ── */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>

                {/* Avatar */}
                <Box sx={{ pt: 0.3, flexShrink: 0 }}>
                    <ProveedorAvatar foto={fotoProveedor} nombre={nombreProveedor} size={50} />
                </Box>

                {/* Texto */}
                <Box>
                    <Typography sx={{
                        fontFamily: '"Fraunces", Georgia, serif',
                        fontWeight: 600, fontSize: { xs: '1rem', sm: '1.15rem' },
                        color: C.ink, lineHeight: 1.25, mb: 0.5,
                        letterSpacing: '-0.005em', textAlign: 'left'
                    }}>
                        {servicio.nombre}.
                    </Typography>

                    {/* Proveedor + rating */}
                    {nombreProveedor && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                            <Typography sx={{
                                fontFamily: '"Inter", sans-serif',
                                fontSize: '14px', color: C.inkMute, fontWeight: 500,
                            }}>
                                {nombreProveedor}
                            </Typography>
                            {ratingProveedor && (
                                <>
                                    <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: C.inkMute, opacity: 0.4 }} />
                                    <RatingStars rating={ratingProveedor} />
                                </>
                            )}
                        </Box>
                    )}

                    {servicio.descripcion && (
                        <Typography sx={{ fontSize: '16px', color: C.inkSoft, lineHeight: 1.5, mb: 1, textAlign: 'left' }}>
                            {servicio.descripcion}
                        </Typography>
                    )}
                    {servicio.subtitulo && !servicio.descripcion && (
                        <Typography sx={{ fontSize: '16px', color: C.inkSoft, lineHeight: 1.5, mb: 1, textAlign: 'left' }}>
                            {servicio.subtitulo}
                        </Typography>
                    )}

                    {/* Tags */}
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        {isFeatured && hasAvailableTag && <TagChip tag="RECOMENDADO" />}
                        {!isFeatured && (
                            <Box component="span" sx={{
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: '9px', fontWeight: 600,
                                bgcolor: C.ivory, color: C.inkMute,
                                px: '8px', py: '3px', borderRadius: 99,
                                letterSpacing: '0.06em', textTransform: 'uppercase',
                                border: `1px solid ${C.line}`,
                            }}>
                                Pronto
                            </Box>
                        )}
                        {tags.includes('INCLUIDO EN PACK') && <TagChip tag="INCLUIDO EN PACK" />}
                    </Box>
                </Box>
            </Box>

            {/* ── Precio ── */}
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                <Typography sx={{
                    fontWeight: 600,
                    fontSize: precio.isCotizar ? '18px' : '24px',
                    fontStyle: precio.isCotizar ? 'italic' : 'normal',
                    color: precio.isCotizar ? C.inkMute : C.greenDeep,
                    lineHeight: 1, mb: 0.5, letterSpacing: '-0.01em',
                }}>
                    {precio.texto}
                </Typography>
                {precio.unidad && (
                    <Typography sx={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: '12px', color: C.inkMute,
                        letterSpacing: '0.06em', textTransform: 'uppercase',
                    }}>
                        {precio.unidad}
                    </Typography>
                )}
            </Box>

            {/* ── CTA icon ── */}
            <Box
                className="service-cta"
                sx={{
                    width: 36, height: 36, borderRadius: '50%',
                    bgcolor: C.cream, border: `1px solid ${C.line}`,
                    color: C.green,
                    display: { xs: 'none', sm: 'flex' },
                    alignItems: 'center', justifyContent: 'center',
                    justifySelf: 'end',
                    transition: 'all 0.2s',
                }}
            >
                {isFeatured
                    ? <ArrowRightAltRounded sx={{ fontSize: '1rem' }} />
                    : <InfoOutlined sx={{ fontSize: '0.9rem', color: C.inkMute }} />
                }
            </Box>
        </Box>
    );
}

/* ─── Sección de categoría ───────────────────────────────── */
function CategorySection({ categoria, onSolicitar }) {
    const { id, nombre, codigo, servicios } = categoria;
    const meta = CAT_TITLES[id] ?? { h2: [nombre, '', ''], tipo: '', desc: '' };
    const color = CAT_COLORS[id] ?? C.green;

    return (
        <Box
            component="section"
            id={`cat-${id}`}
            sx={{
                py: { xs: 7, md: 10 },
                borderBottom: `1px solid ${C.lineSoft}`,
                '&:last-of-type': { borderBottom: 'none' },
            }}
        >
            <Box sx={{ maxWidth: 1080, mx: 'auto', px: { xs: 3, md: 5 } }}>
                <Box sx={{
                    display: 'flex', alignItems: 'flex-start',
                    justifyContent: 'space-between', gap: 4,
                    mb: 5, flexWrap: 'wrap', textAlign: 'left',
                }}>
                    <Box sx={{ flex: 1, minWidth: 280 }}>
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, mb: 1.75 }}>
                            <Box sx={{
                                width: 26, height: 26, borderRadius: 1,
                                bgcolor: color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Typography sx={{
                                    fontFamily: '"Fraunces", Georgia, serif',
                                    fontStyle: 'italic', fontWeight: 400, fontSize: '14px', color: '#fff',
                                }}>
                                    {ROMAN[id]}
                                </Typography>
                            </Box>
                            <Typography sx={{
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: '15px', fontWeight: 500,
                                letterSpacing: '0.16em', textTransform: 'uppercase',
                                color: C.inkSoft,
                            }}>
                                {codigo} · {nombre}
                            </Typography>
                        </Box>

                        <Typography sx={{
                            fontFamily: '"Fraunces", Georgia, serif',
                            fontWeight: 500, fontSize: { xs: '2rem', md: '2.5rem' },
                            lineHeight: 1.1, color: C.ink,
                            letterSpacing: '-0.02em', mb: 1.5,
                        }}>
                            {meta.h2[0]}
                            <Box component="em" sx={{ fontStyle: 'italic', color: C.green }}>{meta.h2[1]}</Box>
                            {meta.h2[2]}
                        </Typography>

                        <Typography sx={{ fontSize: '15px', color: C.inkSoft, maxWidth: 480, lineHeight: 1.6 }}>
                            {meta.desc}
                        </Typography>
                    </Box>

                    <Box sx={{
                        bgcolor: C.cream, border: `1px solid ${C.line}`,
                        px: 2, py: 1, borderRadius: 99, alignSelf: 'flex-start', mt: '6px',
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: '13px', color: C.inkSoft,
                        letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500,
                        flexShrink: 0,
                    }}>
                        {meta.tipo}
                    </Box>
                </Box>

                <Box sx={{
                    bgcolor: '#fff',
                    border: `1px solid ${C.lineSoft}`,
                    borderRadius: '20px',
                    overflow: 'hidden',
                }}>
                    {servicios.map((s) => (
                        <ServiceRow key={s.id} servicio={s} onSolicitar={onSolicitar} />
                    ))}
                </Box>
            </Box>
        </Box>
    );
}

/* ════════════════════════════════════════════════════════════
   PÁGINA PRINCIPAL
   ════════════════════════════════════════════════════════════ */
export default function ConciergeMenuPage() {
    const navigate = useNavigate();
    const { id: idTerreno } = useParams();

    const [categorias, setCategorias] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalServicio, setModalServicio] = useState(null);

    useEffect(() => {
        fetch(`${API_URL}/concierge/servicios/`)
            .then((r) => r.json())
            .then((data) => {
                if (data.ok) setCategorias(agruparPorCategoria(data.servicios));
                else setError('No se pudieron cargar los servicios.');
            })
            .catch(() => setError('Error de conexión.'))
            .finally(() => setLoading(false));
    }, []);

    const handleSolicitar = (servicio) => setModalServicio(servicio);

    const catList = Object.values(categorias).sort((a, b) => a.id - b.id);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: C.ivory }}>
            <NavbarTerrenos />

            {/* Breadcrumb */}
            <Box sx={{
                bgcolor: C.ivory,
                borderBottom: `1px solid ${C.lineSoft}`,
                px: { xs: 3, md: 5 }, py: 2.5,
            }}>
                <Box sx={{
                    maxWidth: 1080, mx: 'auto',
                    display: 'flex', alignItems: 'center', gap: 1.25,
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '11px', color: C.inkMute,
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                }}>
                    <Box component="span" onClick={() => navigate('/propietario/terrenos')}
                        sx={{ color: C.green, cursor: 'pointer', fontWeight: 500, '&:hover': { color: C.greenDeep } }}>
                        Mis propiedades
                    </Box>
                    <Box component="span" sx={{ opacity: 0.4 }}>→</Box>
                    <Box component="span" onClick={() => navigate(-1)}
                        sx={{ color: C.green, cursor: 'pointer', fontWeight: 500, '&:hover': { color: C.greenDeep } }}>
                        Mi terreno
                    </Box>
                    <Box component="span" sx={{ opacity: 0.4 }}>→</Box>
                    <span>Concierge</span>
                </Box>
            </Box>

            {/* Hero */}
            <Box component="header" sx={{ py: { xs: 8, md: 10 } }}>
                <Box sx={{ maxWidth: 1080, mx: 'auto', px: { xs: 3, md: 5 } }}>
                    <Box sx={{
                        display: 'flex', alignItems: 'center', gap: 1.5, mb: 3,
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: '14px', fontWeight: 500,
                        color: C.amber, letterSpacing: '0.18em', textTransform: 'uppercase',
                        '&::before': { content: '""', display: 'block', width: 24, height: '1px', bgcolor: C.amber },
                    }}>
                        Landora Concierge
                    </Box>

                    <Typography sx={{
                        fontFamily: '"Fraunces", Georgia, serif',
                        fontWeight: 500,
                        fontSize: { xs: '2.4rem', md: '3.8rem' },
                        lineHeight: 1.05, color: C.ink,
                        letterSpacing: '-0.025em', mb: 2.5,
                        maxWidth: 800, textAlign: 'left',
                    }}>
                        Lo que tu tierra{' '}
                        <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>necesite</Box>,
                        <br />cuando lo necesite.
                    </Typography>

                    <Typography sx={{
                        fontFamily: '"Fraunces", Georgia, serif',
                        fontSize: '19px', color: C.inkSoft,
                        lineHeight: 1.55, maxWidth: 640, mb: 4.5, textAlign: 'left',
                    }}>
                        Servicios profesionales sobre tu terreno: mediciones, mantenimiento, monitoreo y trámites.
                        Tú no buscas proveedores ni coordinas nada — nosotros lo gestionamos por ti.
                    </Typography>

                    <Box sx={{
                        display: 'flex', gap: { xs: 4, md: 7 },
                        pt: 4, borderTop: `1px solid ${C.line}`, flexWrap: 'wrap',
                    }}>
                        {[
                            { num: '4', em: null, lbl: 'Categorías' },
                            { num: '↑ +15', em: '%', lbl: 'Valuación promedio' },
                            { num: '24', em: 'h', lbl: 'Respuesta inicial' },
                        ].map(({ num, em, lbl }) => (
                            <Box key={lbl}>
                                <Typography sx={{
                                    fontFamily: '"Fraunces", Georgia, serif',
                                    fontStyle: 'italic', fontWeight: 400,
                                    fontSize: '40px', color: C.green,
                                    lineHeight: 1, mb: 0.75, letterSpacing: '-0.02em',
                                }}>
                                    {num}{em && <Box component="em" sx={{ color: C.amber }}>{em}</Box>}
                                </Typography>
                                <Typography sx={{
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: '12px', color: C.inkSoft,
                                    letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 500,
                                }}>
                                    {lbl}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>

            {/* Nav sticky */}
            {!loading && catList.length > 0 && (
                <Box component="nav" sx={{
                    position: 'sticky', top: 64,
                    bgcolor: 'rgba(235,231,216,0.92)',
                    backdropFilter: 'blur(12px)',
                    borderTop: `1px solid ${C.lineSoft}`,
                    borderBottom: `1px solid ${C.lineSoft}`,
                    py: 2, zIndex: 50,
                }}>
                    <Box sx={{
                        maxWidth: 1080, mx: 'auto', px: { xs: 3, md: 5 },
                        display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center',
                    }}>
                        <Typography sx={{
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: '14px', color: C.inkMute,
                            letterSpacing: '0.1em', textTransform: 'uppercase',
                            fontWeight: 500, mr: 1,
                        }}>
                            Saltar a →
                        </Typography>
                        {catList.map((cat) => (
                            <Box key={cat.id} component="a" href={`#cat-${cat.id}`} sx={{
                                display: 'inline-flex', alignItems: 'center', gap: 1,
                                px: 2, py: 1, borderRadius: 99,
                                bgcolor: C.cream, border: `1px solid ${C.line}`,
                                color: C.inkSoft, fontSize: '14px', fontWeight: 500,
                                textDecoration: 'none', transition: 'all 0.2s',
                                '&:hover': { bgcolor: '#fff', borderColor: C.green, color: C.green },
                            }}>
                                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: CAT_COLORS[cat.id] }} />
                                {cat.nombre}
                            </Box>
                        ))}
                    </Box>
                </Box>
            )}

            {/* Contenido */}
            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
                    <CircularProgress sx={{ color: C.green }} />
                </Box>
            )}

            {error && (
                <Box sx={{ maxWidth: 1080, mx: 'auto', px: { xs: 3, md: 5 }, py: 8 }}>
                    <Typography sx={{ color: C.inkSoft }}>{error}</Typography>
                </Box>
            )}

            {!loading && !error && catList.map((cat) => (
                <CategorySection key={cat.id} categoria={cat} onSolicitar={handleSolicitar} />
            ))}

            {/* Final CTA */}
            {!loading && (
                <Box sx={{ maxWidth: 1080, mx: 'auto', px: { xs: 3, md: 5 } }}>
                    <Box sx={{
                        bgcolor: C.greenDeep, borderRadius: '28px',
                        px: { xs: 3, md: 7 }, py: { xs: 5, md: 8 },
                        my: 10, textAlign: 'center',
                        position: 'relative', overflow: 'hidden',
                        '&::before': {
                            content: '""', position: 'absolute', inset: 0,
                            background: 'radial-gradient(circle at 50% 0%, rgba(214,139,74,0.12), transparent 60%)',
                            pointerEvents: 'none',
                        },
                    }}>
                        <Box sx={{ position: 'relative', zIndex: 2, maxWidth: 640, mx: 'auto' }}>
                            <Typography sx={{
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: '11px', color: C.amber,
                                letterSpacing: '0.18em', textTransform: 'uppercase',
                                fontWeight: 500, mb: 3,
                            }}>
                                ¿No sabes por dónde empezar?
                            </Typography>
                            <Typography sx={{
                                fontFamily: '"Fraunces", Georgia, serif',
                                fontWeight: 500, fontSize: { xs: '2rem', md: '2.75rem' },
                                lineHeight: 1.05, color: C.cream,
                                letterSpacing: '-0.02em', mb: 2,
                            }}>
                                Un asesor te ayuda a{' '}
                                <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>elegir</Box>.
                            </Typography>
                            <Typography sx={{
                                fontSize: '16px', color: 'rgba(250,247,236,0.7)',
                                lineHeight: 1.6, mb: 4,
                            }}>
                                En 15 minutos te recomendamos el orden óptimo de servicios para maximizar
                                el valor de tu terreno, según su estado actual y tus objetivos.
                            </Typography>
                            <Button
                                endIcon={<ArrowForwardRounded sx={{ fontSize: '0.9rem !important' }} />}
                                sx={{
                                    bgcolor: C.amber, color: C.greenDeep,
                                    px: 4, py: 1.75, borderRadius: 99,
                                    fontWeight: 600, fontSize: '14px',
                                    textTransform: 'none', boxShadow: 'none',
                                    '&:hover': { bgcolor: '#e29a5a', transform: 'translateY(-2px)', boxShadow: 'none' },
                                    transition: 'all 0.2s',
                                }}
                            >
                                Agendar asesoría gratuita
                            </Button>
                        </Box>
                    </Box>
                </Box>
            )}

            <ConciergeModal
                open={Boolean(modalServicio)}
                onClose={() => setModalServicio(null)}
                servicio={modalServicio}
            />
        </Box>
    );
}