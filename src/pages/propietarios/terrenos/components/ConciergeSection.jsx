import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box, Typography, Button, Chip, Divider
} from '@mui/material';
import {
    ArrowForwardRounded,
    TrendingUpRounded,
    StraightenRounded,
    FenceRounded,
    CleaningServicesRounded,
    SecurityRounded,
} from '@mui/icons-material';

/* ─── Tokens de color del HTML de referencia ────────────────────────────── */
const C = {
    green:       '#1f4434',
    greenDeep:   '#163528',
    cream:       '#faf7ec',
    ivory:       '#ebe7d8',
    amber:       '#d68b4a',
    amberSoft:   '#f0d4b8',
    amberDeep:   '#b87334',
    inkMute:     '#8a8a82',
    catMediciones:   '#345d8a',
    catMantenimiento:'#d68b4a',
};

/* ─── Datos de servicios ──────────────────────────────────── */
const SERVICIOS = [
    {
        num: '01',
        categoria: 'Mediciones',
        titulo: 'Rectificación de medidas y linderos.',
        impacto: '+8% valuación promedio',
        precio: '$4,500',
        precioLabel: 'desde · MXN',
        Icon: StraightenRounded,
        color: C.catMediciones,
    },
    {
        num: '01',
        categoria: 'Mediciones',
        titulo: 'Colocación de mojoneras perimetrales.',
        impacto: '+5% valuación · evita invasiones',
        precio: '$2,800',
        precioLabel: 'desde · MXN',
        Icon: FenceRounded,
        color: C.catMediciones,
    },
    {
        num: '02',
        categoria: 'Mantenimiento',
        titulo: 'Limpieza y chapeo del terreno.',
        impacto: 'Mejora fotografías · 1ra impresión',
        precio: '$2,000',
        precioLabel: 'desde · MXN',
        Icon: CleaningServicesRounded,
        color: C.catMantenimiento,
    },
    {
        num: '02',
        categoria: 'Mantenimiento',
        titulo: 'Vigilancia periódica del predio.',
        impacto: '+3% valuación · protege la inversión',
        precio: '$1,500',
        precioLabel: 'desde · mes / MXN',
        Icon: SecurityRounded,
        color: C.catMantenimiento,
    },
];

/* ─── Tarjeta de servicio ─────────────────────────────────── */
function ServicioCard({ servicio }) {
    const { num, categoria, titulo, impacto, precio, precioLabel, Icon, color } = servicio;

    return (
        <Box
            component="a"
            href="#"
            onClick={(e) => e.preventDefault()}
            sx={{
                bgcolor: 'rgba(250, 247, 236, 0.04)',
                border: '1px solid rgba(250, 247, 236, 0.1)',
                borderRadius: '18px',
                p: '24px 20px',
                display: 'flex',
                flexDirection: 'column',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'all 0.3s cubic-bezier(0.22, 0.7, 0.36, 1)',
                '&:hover': {
                    bgcolor: 'rgba(250, 247, 236, 0.08)',
                    borderColor: 'rgba(214, 139, 74, 0.4)',
                    transform: 'translateY(-3px)',
                    '& .cta-circle': {
                        bgcolor: C.amber,
                        color: C.greenDeep,
                    },
                },
            }}
        >
            {/* Icono */}
            <Box sx={{
                width: 44, height: 44, borderRadius: '12px',
                bgcolor: color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff',
                mb: '18px',
                flexShrink: 0,
            }}>
                <Icon sx={{ fontSize: '1.25rem' }} />
            </Box>

            {/* Categoría */}
            <Typography sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '9px',
                fontWeight: 500,
                letterSpacing: '0.1em',
                color: 'rgba(250, 247, 236, 0.5)',
                textTransform: 'uppercase',
                mb: '8px',
            }}>
                {num} · {categoria}
            </Typography>

            {/* Título */}
            <Typography sx={{
                fontFamily: "'Fraunces', serif",
                fontSize: '18px',
                fontWeight: 500,
                color: C.cream,
                lineHeight: 1.25,
                letterSpacing: '-0.005em',
                mb: '10px',
                flex: 1,
            }}>
                {titulo}
            </Typography>

            {/* Impacto */}
            <Typography sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '10px',
                fontWeight: 600,
                color: C.amber,
                letterSpacing: '0.05em',
                mb: '14px',
                lineHeight: 1.4,
            }}>
                ↑ {impacto}
            </Typography>

            {/* Pie: precio + CTA */}
            <Box sx={{
                pt: '14px',
                borderTop: '1px solid rgba(250, 247, 236, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <Box>
                    <Typography sx={{
                        fontFamily: "'Fraunces', serif",
                        fontSize: '17px',
                        fontWeight: 500,
                        color: C.cream,
                        letterSpacing: '-0.005em',
                        lineHeight: 1.2,
                    }}>
                        {precio}
                    </Typography>
                    <Typography sx={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '10px',
                        color: 'rgba(250, 247, 236, 0.5)',
                        fontWeight: 400,
                        letterSpacing: '0.02em',
                    }}>
                        {precioLabel}
                    </Typography>
                </Box>

                {/* Círculo CTA */}
                <Box className="cta-circle" sx={{
                    width: 30, height: 30,
                    bgcolor: 'rgba(214, 139, 74, 0.18)',
                    color: C.amber,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    flexShrink: 0,
                }}>
                    <ArrowForwardRounded sx={{ fontSize: '0.75rem' }} />
                </Box>
            </Box>
        </Box>
    );
}

/* ════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
   ════════════════════════════════════════════════════════════ */
export default function ConciergeSection({ precioM2 = null }) {
    const navigate = useNavigate();
    const { id } = useParams();
    const precioActual = precioM2 ?? 2800;
    const precioEstimado = Math.round(precioActual * 1.15);

    const fmt = (n) =>
        new Intl.NumberFormat('es-MX', {
            style: 'currency', currency: 'MXN', maximumFractionDigits: 0,
        }).format(n);

    return (
        <Box sx={{
            position: 'relative',
            background: `linear-gradient(135deg, ${C.greenDeep} 0%, #0a1f17 100%)`,
            color: C.cream,
            borderRadius: '32px',
            p: { xs: '40px 28px', md: '64px 56px' },
            mt: 3,
            mb: '60px',
            overflow: 'hidden',
            '&::before': {
                content: '""',
                position: 'absolute',
                inset: 0,
                background: `
                    radial-gradient(circle at 15% 20%, rgba(214, 139, 74, 0.14), transparent 50%),
                    radial-gradient(circle at 85% 80%, rgba(216, 214, 199, 0.06), transparent 50%)
                `,
                pointerEvents: 'none',
            },
        }}>
            {/* Decoración botánica */}
            <Box sx={{
                position: 'absolute',
                top: -40, right: -40,
                width: 300, height: 300,
                opacity: 0.12,
                pointerEvents: 'none',
                '@keyframes gentleSway': {
                    '0%, 100%': { transform: 'rotate(-1deg)' },
                    '50%': { transform: 'rotate(2deg)' },
                },
                animation: 'gentleSway 14s ease-in-out infinite',
            }}>
                <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
                    <path d="M 30 30 Q 130 130, 180 180 Q 230 230, 280 280" stroke="#d68b4a" strokeWidth="1.5" fill="none"/>
                    <ellipse cx="80" cy="90" rx="20" ry="8" fill="#d68b4a" fillOpacity="0.4" transform="rotate(-25 80 90)"/>
                    <ellipse cx="140" cy="150" rx="22" ry="9" fill="#d68b4a" fillOpacity="0.45" transform="rotate(-20 140 150)"/>
                    <ellipse cx="200" cy="210" rx="24" ry="10" fill="#d68b4a" fillOpacity="0.5" transform="rotate(-15 200 210)"/>
                    <ellipse cx="260" cy="270" rx="20" ry="8" fill="#d68b4a" fillOpacity="0.4" transform="rotate(-10 260 270)"/>
                </svg>
            </Box>

            {/* ── Contenido (z-index sobre el ::before) ── */}
            <Box sx={{ position: 'relative', zIndex: 2 }}>

                {/* Eyebrow */}
                <Box sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px',
                    mb: '32px',
                    '&::before': {
                        content: '""',
                        display: 'block',
                        width: 24, height: '1px',
                        bgcolor: C.amber,
                    },
                }}>
                    <Typography sx={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: '11px',
                        fontWeight: 500,
                        color: C.amber,
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                    }}>
                        Concierge · Servicios sobre el terreno
                    </Typography>
                </Box>

                {/* ── TOP: texto + tarjeta comparadora ── */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1.3fr 1fr' },
                    gap: { xs: 4, md: '48px' },
                    mb: { xs: 5, md: '56px' },
                    alignItems: 'end',
                }}>
                    {/* Texto narrativo */}
                    <Box>
                        <Typography
                            component="h2"
                            sx={{
                                fontFamily: "'Fraunces', serif",
                                fontWeight: 400,
                                fontSize: { xs: '40px', md: 'clamp(40px, 4.5vw, 64px)' },
                                lineHeight: 1.02,
                                color: C.cream,
                                letterSpacing: '-0.025em',
                                mb: '24px',
                                textAlign: 'left',
                            }}
                        >
                            Tu terreno{' '}
                            <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>
                                vale más
                            </Box>
                            <br />
                            cuando lo cuidas.
                        </Typography>

                        <Typography sx={{
                            fontFamily: "'Fraunces', serif",
                            fontStyle: 'italic',
                            fontSize: '20px',
                            color: C.amber,
                            lineHeight: 1.4,
                            mb: '24px',
                            textAlign: 'left',
                        }}>
                            Y nosotros te ayudamos a cuidarlo.
                        </Typography>

                        <Typography sx={{
                            fontSize: '16px',
                            color: 'rgba(250, 247, 236, 0.78)',
                            lineHeight: 1.65,
                            maxWidth: 540,
                            textAlign: 'left',
                        }}>
                            Un terreno con linderos rectificados, mojoneras visibles, limpio y vigilado
                            se valúa hasta{' '}
                            <Box component="strong" sx={{ color: C.amber }}>15% más</Box>
                            {' '}que el mismo terreno descuidado. Estos servicios no son gastos: son{' '}
                            <Box component="em" sx={{ color: C.amber, fontStyle: 'italic' }}>mejoras de valor</Box>
                            {' '}que un avalúo profesional reconoce.
                        </Typography>
                    </Box>

                    {/* Tarjeta comparadora de valor */}
                    <Box sx={{
                        bgcolor: 'rgba(250, 247, 236, 0.05)',
                        border: '1px solid rgba(250, 247, 236, 0.12)',
                        borderRadius: '20px',
                        p: '28px',
                        backdropFilter: 'blur(8px)',
                    }}>
                        {/* Header tarjeta */}
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: '20px',
                            pb: '16px',
                            borderBottom: '1px solid rgba(250, 247, 236, 0.1)',
                        }}>
                            <Typography sx={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: '10px',
                                fontWeight: 500,
                                color: 'rgba(216, 214, 199, 0.8)',
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                            }}>
                                Impacto en valuación
                            </Typography>
                            <Box sx={{
                                bgcolor: C.amber,
                                color: C.greenDeep,
                                px: '12px', py: '5px',
                                borderRadius: '999px',
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: '10px',
                                fontWeight: 700,
                                letterSpacing: '0.06em',
                            }}>
                                ↑ Hasta +15%
                            </Box>
                        </Box>

                        {/* Comparador */}
                        <Box sx={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 24px 1fr',
                            gap: '12px',
                            alignItems: 'center',
                        }}>
                            {/* Precio actual */}
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography sx={{
                                    fontFamily: "'Fraunces', serif",
                                    fontStyle: 'italic',
                                    fontSize: '32px',
                                    fontWeight: 400,
                                    color: 'rgba(250, 247, 236, 0.5)',
                                    lineHeight: 1,
                                    mb: '6px',
                                    letterSpacing: '-0.02em',
                                }}>
                                    {fmt(precioActual)}
                                </Typography>
                                <Typography sx={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '9px',
                                    color: 'rgba(216, 214, 199, 0.7)',
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                }}>
                                    Hoy · $/m²
                                </Typography>
                            </Box>

                            {/* Flecha */}
                            <Box sx={{ color: C.amber, display: 'flex', justifyContent: 'center' }}>
                                <ArrowForwardRounded sx={{ fontSize: '1.4rem' }} />
                            </Box>

                            {/* Precio estimado */}
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography sx={{
                                    fontFamily: "'Fraunces', serif",
                                    fontStyle: 'italic',
                                    fontSize: '32px',
                                    fontWeight: 400,
                                    color: C.amber,
                                    lineHeight: 1,
                                    mb: '6px',
                                    letterSpacing: '-0.02em',
                                }}>
                                    {fmt(precioEstimado)}
                                </Typography>
                                <Typography sx={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '9px',
                                    color: 'rgba(216, 214, 199, 0.7)',
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                }}>
                                    Estimado · post Concierge
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* ── Cabecera servicios ── */}
                <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    gap: 3,
                    flexWrap: 'wrap',
                    mb: '24px',
                }}>
                    <Typography
                        component="h3"
                        sx={{
                            fontFamily: "'Fraunces', serif",
                            fontWeight: 500,
                            fontSize: '28px',
                            color: C.cream,
                            lineHeight: 1.2,
                            letterSpacing: '-0.015em',
                        }}
                    >
                        Cuatro servicios{' '}
                        <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>
                            para empezar
                        </Box>
                        .
                    </Typography>

                    <Box
                        component="a"
                        href="#"
                        onClick={() => navigate(`/propietario/terreno/${id}/concierge`)}
                        sx={{
                            color: C.amber,
                            fontFamily: "'Inter', sans-serif",
                            fontSize: '13px',
                            fontWeight: 600,
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'gap 0.2s',
                            '&:hover': { gap: '10px' },
                        }}
                    >
                        Ver menú completo
                        <ArrowForwardRounded sx={{ fontSize: '0.875rem' }} />
                    </Box>
                </Box>

                {/* ── Grid de servicios ── */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                    gap: '16px',
                    mb: '40px',
                }}>
                    {SERVICIOS.map((s, i) => (
                        <ServicioCard key={i} servicio={s} />
                    ))}
                </Box>

                {/* ── CTA final ── */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    pt: '40px',
                    borderTop: '1px solid rgba(250, 247, 236, 0.1)',
                    gap: 3,
                    flexWrap: 'wrap',
                }}>
                    {/* Texto */}
                    <Box sx={{ flex: 1, minWidth: 280 }}>
                        <Typography sx={{
                            fontFamily: "'Fraunces', serif",
                            fontWeight: 500,
                            fontSize: '22px',
                            color: C.cream,
                            lineHeight: 1.25,
                            mb: '6px',
                            letterSpacing: '-0.005em',
                            textAlign: 'left',
                        }}>
                            ¿No sabes por dónde empezar?{' '}
                            <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>
                                Conversemos.
                            </Box>
                        </Typography>
                        <Typography sx={{
                            fontSize: '14px',
                            color: 'rgba(250, 247, 236, 0.65)',
                            textAlign: 'left',
                        }}>
                            Un asesor revisa tu terreno y te recomienda el orden óptimo de servicios para maximizar el valor.
                        </Typography>
                    </Box>

                    {/* Botones */}
                    <Box sx={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <Button
                            endIcon={<ArrowForwardRounded sx={{ fontSize: '0.875rem !important' }} />}
                            sx={{
                                bgcolor: C.amber,
                                color: C.greenDeep,
                                borderRadius: '999px',
                                fontFamily: "'Inter', sans-serif",
                                fontWeight: 600,
                                fontSize: '14px',
                                textTransform: 'none',
                                px: '28px', py: '15px',
                                boxShadow: 'none',
                                '&:hover': {
                                    bgcolor: '#e29a5a',
                                    transform: 'translateY(-2px)',
                                    boxShadow: 'none',
                                },
                                transition: 'all 0.2s',
                            }}
                        >
                            Agendar asesoría gratuita
                        </Button>

                        <Button
                            sx={{
                                bgcolor: 'transparent',
                                color: C.cream,
                                borderRadius: '999px',
                                border: '1px solid rgba(250, 247, 236, 0.25)',
                                fontFamily: "'Inter', sans-serif",
                                fontWeight: 500,
                                fontSize: '14px',
                                textTransform: 'none',
                                px: '28px', py: '15px',
                                boxShadow: 'none',
                                '&:hover': {
                                    bgcolor: 'rgba(250, 247, 236, 0.06)',
                                    borderColor: C.cream,
                                    boxShadow: 'none',
                                },
                                transition: 'all 0.2s',
                            }}
                            onClick={() => navigate(`/propietario/terreno/${id}/concierge`)}
                        >
                            Ver menú completo
                        </Button>
                    </Box>
                </Box>

            </Box>
        </Box>
    );
}