import { useEffect, useState } from 'react';
import {
    Box, Container, Typography, Button, Avatar, Chip,
    Card, Skeleton, CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
    HomeWorkRounded,
    AssessmentRounded,
    HourglassTopRounded,
    SellRounded,
    ArrowForwardRounded,
} from '@mui/icons-material';

import { getInitials, getFullDateFormat } from '../../utils/index';

import Navbar from './components/Navbar';
import MisTerrenos from './tabs/MisTerrenos';
import SolicitudesConcierge from './tabs/SolicitudesConcierge';

import { useAuthStore } from '@store/authStore';
import { useTerrenosStore } from '@store/useTerrenosStore';

import { obtenerTerrenosPropietario } from '../../api/terrenos';

const formato = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 2,
    notation: 'compact',
});

/* ── Tabs config ─────────────────────────────────── */
const TABS = [
    { id: 'terrenos',   label: 'Mis Terrenos' },
    { id: 'concierge',  label: 'Solicitudes Concierge' },
];

/* ════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════ */
export default function PropietarioDashboard() {
    const user = useAuthStore(state => state.user);
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('terrenos');

    const {
        terrenos,
        isLoading,
        error,
        setTerrenos,
        setLoading,
        setError,
        isCacheValid,
    } = useTerrenosStore();

    const valor_portafolio = terrenos.filter(t => t.avaluo).reduce((acc, t) => acc + t.avaluo, 0);
    const totalTerrenos = terrenos.length;
    const terrenosValuados = terrenos.filter(t => t.terreno_valuado === 1).length;
    const terrenosEnValuacionArray = terrenos.filter(
        t => t.status === 'EN VALUACION' || t.status === 'SOLICITUD VALUACION'
    );
    const terrenosEnValuacion = terrenosEnValuacionArray.length;
    const photoPreview = user.foto;

    useEffect(() => {
        const fetchTerrenos = async () => {
            setLoading(true);
            try {
                const res = await obtenerTerrenosPropietario(user.id);
                if (res.success) setTerrenos(res.data);
            } catch (err) {
                setError('Error al cargar terrenos');
            } finally {
                setLoading(false);
            }
        };

        if (!user?.id) return;
        if (terrenos.length > 0 && isCacheValid()) return;
        fetchTerrenos();
    }, [user?.id, terrenos.length, isCacheValid]);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>

            {/* ══ NAVBAR ══════════════════════════════════════════ */}
            <Navbar />

            {/* ══ CONTENT ═════════════════════════════════════════ */}
            <Container maxWidth="lg" sx={{ py: 5 }}>

                {/* ── User hero banner ── */}
                <Box
                    sx={{
                        bgcolor: 'primary.main',
                        borderRadius: 3,
                        px: { xs: 3, md: 4 },
                        py: 3,
                        mb: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                        backgroundImage: 'radial-gradient(circle at 90% 50%, rgba(45,107,82,0.4) 0%, transparent 60%)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                            src={photoPreview ? photoPreview : undefined}
                            sx={{
                                bgcolor: 'secondary.main',
                                color: '#1A1A1A',
                                fontWeight: 700,
                                width: 120,
                                height: 120,
                                fontSize: '2rem',
                            }}
                        >
                            {!photoPreview && getInitials(user.nombre_completo)}
                        </Avatar>
                        <Box>
                            <Typography sx={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: '#FAFAF0', lineHeight: 1.2, textAlign: 'left' }}>
                                Hola, {user.nombre_completo}
                            </Typography>
                            <Typography sx={{ fontSize: '0.82rem', color: 'rgba(250,250,240,0.65)', textAlign: 'left' }}>
                                Propietario • {totalTerrenos} propiedades registradas • Miembro desde {getFullDateFormat(user.fecha_creacion)}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                        <Typography sx={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'secondary.main', lineHeight: 1 }}>
                            {formato.format(valor_portafolio)}
                        </Typography>
                        <Typography sx={{ fontSize: '0.72rem', color: 'rgba(250,250,240,0.5)', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 0.3 }}>
                            Valor portafolio
                        </Typography>
                        {/* <Chip
                            label={USER.plusvalia}
                            size="small"
                            sx={{ bgcolor: 'rgba(245,166,35,0.15)', color: 'secondary.main', fontWeight: 700, fontSize: '0.8rem', border: '1px solid rgba(245,166,35,0.3)' }}
                        /> */}
                    </Box>
                </Box>

                {/* ── Stats cards ── */}
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                        gap: 2,
                        mb: 4,
                    }}
                >
                    {[
                        {
                            label: 'Propiedades Activas',
                            value: isLoading ? '—' : totalTerrenos,
                            sub: isLoading ? '' : `${totalTerrenos} registrada${totalTerrenos !== 1 ? 's' : ''}`,
                            Icon: HomeWorkRounded,
                            color: '#1A4A3A',
                            light: 'rgba(26,74,58,0.08)',
                            clickable: false,
                        },
                        {
                            label: 'Propiedades Valuadas',
                            value: isLoading ? '—' : terrenosValuados,
                            sub: isLoading ? '' : terrenosValuados > 0 ? 'Avalúo vigente' : 'Sin avalúos aún',
                            Icon: AssessmentRounded,
                            color: '#2D6B52',
                            light: 'rgba(45,107,82,0.08)',
                            clickable: false,
                        },
                        {
                            label: 'En Valuación',
                            value: isLoading ? '—' : terrenosEnValuacion,
                            sub: isLoading ? '' : terrenosEnValuacion > 0 ? 'Ver valuaciones →' : 'Sin procesos activos',
                            Icon: HourglassTopRounded,
                            color: '#F5A623',
                            light: 'rgba(245,166,35,0.10)',
                            clickable: terrenosEnValuacion > 0,
                        },
                        {
                            label: 'Propiedades Vendidas',
                            value: '0',
                            sub: 'Historial de ventas',
                            Icon: SellRounded,
                            color: '#6B7280',
                            light: 'rgba(107,114,128,0.08)',
                            clickable: false,
                        },
                    ].map(({ label, value, sub, Icon, color, light, clickable }) => (
                        <Card
                            key={label}
                            elevation={0}
                            onClick={clickable ? () => navigate('/propietario/valuaciones') : undefined}
                            sx={{
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: clickable ? 'rgba(245,166,35,0.4)' : 'divider',
                                p: 2.5,
                                position: 'relative',
                                overflow: 'hidden',
                                transition: 'box-shadow 0.22s, transform 0.18s, border-color 0.18s',
                                cursor: clickable ? 'pointer' : 'default',
                                '&:hover': clickable
                                    ? { boxShadow: '0 4px 20px rgba(245,166,35,0.18)', transform: 'translateY(-2px)', borderColor: 'rgba(245,166,35,0.7)' }
                                    : { boxShadow: 3 },
                            }}
                        >
                            <Box sx={{ position: 'absolute', top: 16, right: 16, width: 38, height: 38, borderRadius: 2, bgcolor: light, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Icon sx={{ fontSize: '1.15rem', color }} />
                            </Box>
                            <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontSize: '0.72rem', letterSpacing: '0.07em', mb: 1, textTransform: 'uppercase' }}>
                                {label}
                            </Typography>
                            <Typography sx={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '2.2rem', fontWeight: 700, color, lineHeight: 1, mb: 0.5 }}>
                                {value}
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: '0.78rem', color: clickable ? '#F5A623' : 'text.secondary', fontWeight: clickable ? 600 : 400 }}>
                                {sub}
                            </Typography>
                            {clickable && (
                                <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, bgcolor: 'rgba(245,166,35,0.5)', borderRadius: '0 0 12px 12px' }} />
                            )}
                        </Card>
                    ))}
                </Box>

                {/* ══ TABS NAV ════════════════════════════════════ */}
                <Box
                    sx={{
                        display: 'flex',
                        borderBottom: '1.5px solid',
                        borderColor: 'divider',
                        mb: 3,
                    }}
                >
                    {TABS.map(({ id, label }) => (
                        <Box
                            key={id}
                            component="button"
                            onClick={() => setActiveTab(id)}
                            sx={{
                                mr: 3.5,
                                pb: 1.25,
                                pt: 0.5,
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '0.9em',
                                fontWeight: activeTab === id ? 700 : 500,
                                color: activeTab === id ? 'primary.main' : 'text.secondary',
                                position: 'relative',
                                transition: 'color 0.18s',
                                whiteSpace: 'nowrap',
                                '&::after': activeTab === id
                                    ? {
                                        content: '""',
                                        position: 'absolute',
                                        bottom: '-1.5px',
                                        left: 0, right: 0,
                                        height: '2.5px',
                                        bgcolor: 'secondary.main',
                                        borderRadius: '2px 2px 0 0',
                                    }
                                    : {},
                                '&:hover': { color: 'primary.main' },
                            }}
                        >
                            {label}
                        </Box>
                    ))}
                </Box>

                {/* ══ TAB PANELS ══════════════════════════════════ */}
                {activeTab === 'terrenos' && (
                    <MisTerrenos
                        terrenos={terrenos}
                        isLoading={isLoading}
                        error={error}
                    />
                )}

                {activeTab === 'concierge' && (
                    <SolicitudesConcierge />
                )}

            </Container>
        </Box>
    );
}