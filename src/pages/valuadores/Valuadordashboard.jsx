import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Container, Typography, Button, Avatar, Card, ListItemIcon,
    Chip, IconButton, Menu, MenuItem, ListItemText, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, TextField,
    InputAdornment, Select, FormControl, InputLabel, CircularProgress,
} from '@mui/material';
import {
    MoreVertRounded, VisibilityOutlined, HomeWorkRounded,
    AssessmentRounded, HourglassTopRounded, CheckCircleRounded,
    CancelRounded, PlayArrowRounded, TimelineOutlined,
    SearchRounded, ArrowForwardRounded, PersonRounded,
    DescriptionRounded, CalendarTodayRounded,
    AttachMoneyRounded, SmartToyRounded, FolderRounded,
} from '@mui/icons-material';

import { useAuthStore } from '@store/authStore';
import { getInitials } from '../../utils/index';
import { obtenerSolicitudesValuacionValuador } from '../../api/valuadores';
import { getFullDateFormat } from '../../utils';
import Navbar from './components/Navbar';

/* ── Config ─────────────────────────────────────────────── */
const API_BASE = import.meta.env.VITE_API_URL ?? '';

const STATUS_CONFIG = {
    'PENDIENTE':  { label: 'Pendiente',  bg: 'rgba(245,166,35,0.12)',  color: '#C17D0A'  },
    'EN PROCESO': { label: 'En Proceso', bg: 'rgba(45,107,82,0.10)',   color: '#2D6B52'  },
    'COMPLETADA': { label: 'Completada', bg: 'rgba(26,74,58,0.10)',    color: '#1A4A3A'  },
    'RECHAZADA':  { label: 'Rechazada',  bg: 'rgba(239,68,68,0.10)',   color: '#EF4444'  },
};

/* ── Helpers ─────────────────────────────────────────────── */
function formatDate(str) {
    if (!str) return '—';
    const [y, m, d] = str.split('-');
    return `${d}/${m}/${y}`;
}

/** Normaliza un monto que puede venir como "0", "null", null o número */
function parseMonto(val) {
    if (val === null || val === undefined || val === 'null' || val === '0' || val === 0)
        return null;
    // Si ya trae formato "$1,000" lo dejamos; si es número lo formateamos
    if (typeof val === 'string' && val.startsWith('$')) return val;
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Number(val));
}

/** Mapea un objeto del backend al shape que usa la UI */
function mapSolicitud(s) {
    return {
        id:             s.id,
        rawId:          s.id,
        propietario:    s.propietario.nombre_completo,
        fotoPropietario: s.propietario.foto,
        terreno:        s.terreno.nombre_terreno,
        status:         s.status,
        montoAvaluo:    parseMonto(s.monto_avaluo),
        montoIA:        parseMonto(s.monto_avaluo_ia),
        fechaSolicitud: s.fecha_solicitud,
        fechaEntrega:   s.fecha_entrega,
        archivo:        s.archivo_valuacion
                            ? s.archivo_valuacion.split('/').pop()   // solo el nombre del archivo
                            : null,
        archivoUrl:     s.archivo_valuacion
                            ? `${API_BASE}${s.archivo_valuacion}`
                            : null,
    };
}

/* ── Stats derivadas de los datos reales ─────────────────── */
function buildStats(solicitudes) {
    return [
        {
            label: 'Valuaciones Hechas',
            value: String(solicitudes.filter(r => r.status === 'COMPLETADA').length),
            sub: 'Total completadas',
            Icon: CheckCircleRounded,
            color: '#1A4A3A',
            light: 'rgba(26,74,58,0.08)',
        },
        {
            label: 'Valuaciones Pendientes',
            value: String(solicitudes.filter(r => r.status === 'PENDIENTE').length),
            sub: 'En espera de atención',
            Icon: HourglassTopRounded,
            color: '#F5A623',
            light: 'rgba(245,166,35,0.10)',
        },
        {
            label: 'En Proceso',
            value: String(solicitudes.filter(r => r.status === 'EN PROCESO').length),
            sub: 'Asignadas actualmente',
            Icon: AssessmentRounded,
            color: '#2D6B52',
            light: 'rgba(45,107,82,0.08)',
        },
        {
            label: 'Rechazadas / Canceladas',
            value: String(solicitudes.filter(r => r.status === 'RECHAZADA').length),
            sub: 'Requieren revisión',
            Icon: CancelRounded,
            color: '#EF4444',
            light: 'rgba(239,68,68,0.08)',
        },
    ];
}

/* ── Row menu ─────────────────────────────────────────────── */
function RowMenu({ row, onUpload }) {
    const navigate = useNavigate();
    const [anchor, setAnchor] = useState(null);

    const open = Boolean(anchor);

    return (
        <>
            <IconButton
                size="small"
                onClick={(e) => setAnchor(e.currentTarget)}
                sx={{
                    borderRadius: 2,
                    transition: "all 0.2s",
                    bgcolor: open ? "rgba(26,74,58,0.08)" : "transparent",
                    "&:hover": {
                        bgcolor: "rgba(26,74,58,0.12)",
                        transform: "scale(1.05)"
                    }
                }}
            >
                <MoreVertRounded fontSize="small" />
            </IconButton>

            <Menu
                anchorEl={anchor}
                open={open}
                onClose={() => setAnchor(null)}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                PaperProps={{
                    elevation: 4,
                    sx: {
                        borderRadius: 3,
                        minWidth: 200,
                        mt: 1,
                        border: "1px solid rgba(0,0,0,0.05)",
                        boxShadow: "0px 8px 20px rgba(0,0,0,0.08)"
                    }
                }}
            >
                {row.status === "PENDIENTE" && (
                    <MenuItem
                        onClick={() => navigate(`/valuador/valuacion/${row.rawId}`)}
                        sx={{
                            borderRadius: 2,
                            mx: 1,
                            my: 0.5,
                            "&:hover": {
                                bgcolor: "rgba(25, 118, 210, 0.08)"
                            }
                        }}
                    >
                        <ListItemIcon>
                            <PlayArrowRounded fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary="Iniciar proceso" />
                    </MenuItem>
                )}

                {row.status === 'EN PROCESO' && (
                    <MenuItem
                        onClick={() => navigate(`/valuador/valuacion/${row.rawId}`)}
                        sx={{
                            borderRadius: 2,
                            mx: 1,
                            my: 0.5,
                            "&:hover": {
                                bgcolor: "rgba(25, 118, 210, 0.08)"
                            }
                        }}
                    >
                        <ListItemIcon>
                            <TimelineOutlined fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary="Seguir evaluando" />
                    </MenuItem>
                )}

                {row.status !== "PENDIENTE" && row.status !== "EN PROCESO" && (
                    <MenuItem
                        onClick={() => navigate(`/valuador/valuacion/${row.rawId}`)}
                        sx={{
                            borderRadius: 2,
                            mx: 1,
                            my: 0.5,
                            "&:hover": {
                                bgcolor: "rgba(25, 118, 210, 0.08)"
                            }
                        }}
                    >
                        <ListItemIcon>
                            <VisibilityOutlined fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary="Ver detalle" />
                    </MenuItem>
                )}
            </Menu>
        </>
    );
}

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════════ */
export default function ValuadorDashboard() {
    const user = useAuthStore(state => state.user);
    const token = useAuthStore(state => state.token);

    const [solicitudes, setSolicitudes]        = useState([]);
    const [loading, setLoading]         = useState(true);
    const [error, setError]             = useState(null);
    const [search, setSearch]           = useState('');
    const [filterStatus, setFilterStatus] = useState('TODOS');

    const fileInputRef   = React.useRef(null);
    const [uploadTargetId, setUploadTargetId] = useState(null);

    /* ── Fetch solicitudes ── */
    useEffect(() => {
        const fetchSolicitudes = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // Pasar el token a la función de API (si tu API lo requiere)
                const res = await obtenerSolicitudesValuacionValuador(user.id);

                if (!res.success) {
                    setError(res.mensaje || 'No se pudieron cargar las solicitudes');
                    setSolicitudes([]); // Vaciar solicitudes en caso de error
                    return;
                }

                // Asegurarse de que res.data existe y es un array
                if (res.data && Array.isArray(res.data)) {
                    // Mapear cada solicitud usando tu función mapSolicitud
                    const mappedSolicitudes = res.data.map(mapSolicitud);
                    setSolicitudes(mappedSolicitudes);
                } else {
                    setSolicitudes([]);
                    setError('Formato de datos inválido');
                }
                
            } catch (err) {
                console.error('Error fetching solicitudes:', err);
                setError(err.message || 'No se pudieron cargar las solicitudes. Intenta de nuevo.');
                setSolicitudes([]);
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) {
            fetchSolicitudes();
        } else {
            setError('Usuario no identificado');
            setLoading(false);
        }
    }, [user?.id]); 

    /* ── Upload handler ── */
    const handleUpload = (id) => {
        setUploadTargetId(id);
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file || !uploadTargetId) return;
        // TODO: hacer PUT/PATCH al backend con el archivo
        setSolicitudes(prev =>
            prev.map(r =>
                r.id === uploadTargetId
                    ? { ...r, archivo: file.name, status: 'COMPLETADA', fechaEntrega: new Date().toISOString().split('T')[0] }
                    : r
            )
        );
        setUploadTargetId(null);
        e.target.value = '';
    };

    /* ── Filters ── */
    const filtered = solicitudes?.filter(r => {
        const q = search.toLowerCase();
        const matchSearch =
            r?.propietario.toLowerCase().includes(q) ||
            r?.terreno.toLowerCase().includes(q) ||
            r?.id.toLowerCase().includes(q);
        const matchStatus = filterStatus === 'TODOS' || r?.status === filterStatus;
        return matchSearch && matchStatus;
    });

    const stats = buildStats(solicitudes);

    /* ── Render ── */
    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Navbar />

            <Container maxWidth="xl" sx={{ py: 5 }}>

                {/* ── User hero banner ── */}
                <Box sx={{
                    bgcolor: 'primary.main',
                    borderRadius: 3, px: { xs: 3, md: 4 }, py: 3, mb: 3,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', flexWrap: 'wrap', gap: 2,
                    backgroundImage: 'radial-gradient(circle at 85% 50%, rgba(45,107,82,0.45) 0%, transparent 60%)',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{
                            bgcolor: 'secondary.main', color: '#1A1A1A',
                            fontWeight: 700, width: 52, height: 52, fontSize: '1.1rem',
                        }}>
                            {getInitials(user.nombre_completo)}
                        </Avatar>
                        <Box>
                            <Typography sx={{
                                fontFamily: 'Fraunces, Georgia, serif',
                                fontSize: '1.3rem', fontWeight: 700, color: '#FAFAF0', lineHeight: 1.2,
                            }}>
                                Panel de Control Técnico · Valuador {user.nombre_completo}
                            </Typography>
                            <Typography sx={{ fontSize: '0.82rem', color: 'rgba(250,250,240,0.65)' }}>
                                Supervisión de modelos y validación de comparables
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <Box sx={{ textAlign: 'right' }}>
                            <Typography sx={{
                                fontFamily: 'Fraunces, Georgia, serif',
                                fontSize: '2rem', fontWeight: 700, color: 'secondary.main', lineHeight: 1,
                            }}>
                                {solicitudes.filter(r => r.status === 'COMPLETADA').length}
                            </Typography>
                            <Typography sx={{ fontSize: '0.7rem', color: 'rgba(250,250,240,0.5)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                Completadas
                            </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                            <Typography sx={{
                                fontFamily: 'Fraunces, Georgia, serif',
                                fontSize: '2rem', fontWeight: 700, color: '#FAFAF0', lineHeight: 1,
                            }}>
                                {solicitudes.filter(r => r.status === 'PENDIENTE').length}
                            </Typography>
                            <Typography sx={{ fontSize: '0.7rem', color: 'rgba(250,250,240,0.5)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                Pendientes
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* ── Stats cards ── */}
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                    gap: 2, mb: 5,
                }}>
                    {stats.map(({ label, value, sub, Icon, color, light }) => (
                        <Card key={label} elevation={0} sx={{
                            borderRadius: 3, border: '1px solid', borderColor: 'divider',
                            p: 2.5, position: 'relative', overflow: 'hidden',
                            transition: 'box-shadow 0.22s',
                            '&:hover': { boxShadow: 3 },
                        }}>
                            <Box sx={{
                                position: 'absolute', top: 16, right: 16,
                                width: 38, height: 38, borderRadius: 2, bgcolor: light,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Icon sx={{ fontSize: '1.15rem', color }} />
                            </Box>
                            <Typography variant="subtitle2" sx={{
                                color: 'text.secondary', fontSize: '0.7rem',
                                letterSpacing: '0.07em', mb: 1, textTransform: 'uppercase',
                            }}>
                                {label}
                            </Typography>
                            <Typography sx={{
                                fontFamily: 'Fraunces, Georgia, serif',
                                fontSize: '2.2rem', fontWeight: 700, color, lineHeight: 1, mb: 0.5,
                            }}>
                                {loading ? '—' : value}
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                                {sub}
                            </Typography>
                        </Card>
                    ))}
                </Box>

                {/* ── Tabla ── */}
                <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>

                    {/* Header */}
                    <Box sx={{
                        bgcolor: 'primary.main', px: 3, py: 2.5,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        flexWrap: 'wrap', gap: 2,
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <DescriptionRounded sx={{ color: 'secondary.main', fontSize: '1.1rem' }} />
                            <Typography sx={{ fontWeight: 700, color: '#FAFAF0', fontSize: '1rem' }}>
                                Valuaciones Asignadas
                            </Typography>
                        </Box>
                        <Chip
                            label={`Total: ${solicitudes.length}`}
                            size="small"
                            sx={{ bgcolor: 'rgba(250,250,240,0.1)', color: 'rgba(250,250,240,0.7)', fontWeight: 600, fontSize: '0.72rem' }}
                        />
                    </Box>

                    {/* Filters */}
                    <Box sx={{
                        px: 3, py: 2,
                        display: 'flex', alignItems: 'center', gap: 2,
                        borderBottom: '1px solid', borderColor: 'divider',
                        flexWrap: 'wrap',
                    }}>
                        <TextField
                            size="small"
                            placeholder="Buscar propietario, terreno o ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            sx={{ flex: 1, minWidth: 220 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <FormControl size="small" sx={{ minWidth: 160 }}>
                            <InputLabel>Estatus</InputLabel>
                            <Select
                                label="Estatus"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <MenuItem value="TODOS">Todos</MenuItem>
                                <MenuItem value="PENDIENTE">Pendiente</MenuItem>
                                <MenuItem value="EN PROCESO">En Proceso</MenuItem>
                                <MenuItem value="COMPLETADA">Completada</MenuItem>
                                <MenuItem value="RECHAZADA">Rechazada</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Loading / Error / Table */}
                    {loading ? (
                        <Box sx={{ py: 8, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
                            <CircularProgress size={24} color="primary" />
                            <Typography variant="body2" color="text.secondary">Cargando solicitudes…</Typography>
                        </Box>
                    ) : error ? (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography variant="body2" color="error">{error}</Typography>
                            <Button size="small" sx={{ mt: 1 }} onClick={() => window.location.reload()}>
                                Reintentar
                            </Button>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table sx={{ minWidth: 900 }}>
                                <TableHead>
                                    <TableRow sx={{ bgcolor: 'rgba(26,74,58,0.03)' }}>
                                        {[
                                            { icon: null, label: 'ID' },
                                            { icon: null, label: 'Propietario' },
                                            { icon: null, label: 'Terreno' },
                                            { icon: null, label: 'Status' },
                                            { icon: null, label: 'Monto Avalúo' },
                                            { icon: null, label: 'Monto IA' },
                                            { icon: null, label: 'F. Solicitud' },
                                            { icon: null, label: 'Archivo' },
                                            { icon: null, label: 'F. Entrega' },
                                            { icon: null, label: 'Acciones' },
                                        ].map(({ icon, label }) => (
                                            <TableCell key={label} sx={{
                                                py: 1.5, px: 2,
                                                fontSize: '0.68rem', fontWeight: 700,
                                                letterSpacing: '0.08em', textTransform: 'uppercase',
                                                color: 'text.secondary', whiteSpace: 'nowrap',
                                            }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    {icon}{label}
                                                </Box>
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {filtered.map((row) => {
                                        const st = STATUS_CONFIG[row.status] ?? STATUS_CONFIG['PENDIENTE'];
                                        return (
                                            <TableRow
                                                key={row.id}
                                                sx={{
                                                    '&:hover': { bgcolor: 'rgba(26,74,58,0.025)' },
                                                    transition: 'background-color 0.15s',
                                                }}
                                            >
                                                {/* ID */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'primary.main' }}>
                                                        {row.id}
                                                    </Typography>
                                                </TableCell>

                                                {/* Propietario */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                                        <Avatar
                                                            src={row.fotoPropietario ? `${API_BASE}${row.fotoPropietario}` : undefined}
                                                            sx={{
                                                                width: 28, height: 28, fontSize: '0.7rem',
                                                                bgcolor: 'rgba(26,74,58,0.1)', color: 'primary.main', fontWeight: 700,
                                                            }}
                                                        >
                                                            {row.propietario.split(' ').map(w => w[0]).join('').slice(0, 2)}
                                                        </Avatar>
                                                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                                                            {row.propietario}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>

                                                {/* Terreno */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, maxWidth: 180 }}>
                                                        {row.terreno}
                                                    </Typography>
                                                </TableCell>

                                                {/* Status */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Chip
                                                        label={st.label}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: st.bg, color: st.color,
                                                            fontWeight: 700, fontSize: '0.72rem',
                                                            border: `1px solid ${st.color}30`,
                                                        }}
                                                    />
                                                </TableCell>

                                                {/* Monto Avalúo */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Typography sx={{
                                                        fontSize: '0.85rem',
                                                        fontWeight: row.montoAvaluo ? 700 : 400,
                                                        color: row.montoAvaluo ? 'text.primary' : 'text.secondary',
                                                        textAlign: 'right',
                                                    }}>
                                                        {row.montoAvaluo ?? '—'}
                                                    </Typography>
                                                </TableCell>

                                                {/* Monto IA */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Typography sx={{ fontSize: '0.85rem', color: 'primary.light', fontWeight: 500, textAlign: 'right' }}>
                                                        {row.montoIA ?? '—'}
                                                    </Typography>
                                                </TableCell>

                                                {/* Fecha solicitud */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                                        {getFullDateFormat(row.fechaSolicitud)}
                                                    </Typography>
                                                </TableCell>

                                                {/* Archivo */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    {row.archivo ? (
                                                        <Chip
                                                            icon={<FolderRounded sx={{ fontSize: '0.75rem !important' }} />}
                                                            label={row.archivo.length > 18 ? row.archivo.slice(0, 18) + '…' : row.archivo}
                                                            size="small"
                                                            component="a"
                                                            href={row.archivoUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            clickable
                                                            sx={{
                                                                bgcolor: 'rgba(26,74,58,0.08)', color: 'primary.main',
                                                                fontWeight: 600, fontSize: '0.7rem',
                                                                '&:hover': { bgcolor: 'rgba(26,74,58,0.14)' },
                                                            }}
                                                        />
                                                    ) : (
                                                        '—'
                                                    )}
                                                </TableCell>

                                                {/* Fecha entrega */}
                                                <TableCell sx={{ px: 2, py: 2 }}>
                                                    <Typography sx={{
                                                        fontSize: '0.82rem', whiteSpace: 'nowrap',
                                                        color: row.fechaEntrega ? 'text.primary' : 'text.secondary',
                                                        fontWeight: row.fechaEntrega ? 500 : 400,
                                                    }}>
                                                        {row.fechaEntrega ? getFullDateFormat(row.fechaEntrega) : '-'}
                                                    </Typography>
                                                </TableCell>

                                                {/* Acciones */}
                                                <TableCell sx={{ px: 1, py: 2, textAlign: 'center' }}>
                                                    <RowMenu row={row} onUpload={handleUpload} />
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}

                                    {filtered.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={10} sx={{ py: 5, textAlign: 'center' }}>
                                                <Typography variant="body2" color="text.secondary">
                                                    No se encontraron valuaciones con los filtros aplicados.
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {/* Footer */}
                    {!loading && !error && (
                        <Box sx={{
                            px: 3, py: 1.8,
                            borderTop: '1px solid', borderColor: 'divider',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        }}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.78rem' }}>
                                Mostrando {filtered.length} de {solicitudes.length} valuaciones
                            </Typography>
                            <Button
                                variant="text" color="primary" size="small"
                                endIcon={<ArrowForwardRounded />}
                                sx={{ fontWeight: 700, fontSize: '0.78rem' }}
                            >
                                Ver todas
                            </Button>
                        </Box>
                    )}
                </Card>

            </Container>

            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                hidden
                onChange={handleFileChange}
            />
        </Box>
    );
}