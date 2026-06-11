import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    Dialog, DialogContent, Box, Typography, IconButton,
    TextField, Button, CircularProgress,
} from '@mui/material';
import { CloseRounded, CheckRounded } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { es } from 'date-fns/locale';

import { useAuthStore } from '../../../store/authStore';

const API_URL = import.meta.env.VITE_API_BASE_URL;

/* ─── Paleta ─────────────────────────────────────────────── */
const C = {
    green:     '#1f4434',
    greenDeep: '#163528',
    ivory:     '#ebe7d8',
    cream:     '#faf7ec',
    amber:     '#d68b4a',
    ink:       '#1a1a17',
    inkSoft:   '#5a5a55',
    inkMute:   '#8a8a82',
    line:      'rgba(31,68,52,0.12)',
    lineSoft:  'rgba(31,68,52,0.06)',
    error:     '#b91c1c',
    errorBg:   'rgba(185,28,28,0.06)',
};

/* ─── Helpers ────────────────────────────────────────────── */
const fmt = (n) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);

const AVATAR_COLORS = ['#345d8a', '#5e7c3c', '#5e3a8a', '#b87334', '#1f4434', '#7a4f28'];

function getAvatarColor(nombre) {
    if (!nombre) return AVATAR_COLORS[0];
    return AVATAR_COLORS[
        nombre.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length
    ];
}

function getIniciales(nombre) {
    if (!nombre) return '?';
    return nombre.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('');
}

function formatPrecioServicio(servicio) {
    const { tipo_precio, precio_base, unidad_precio } = servicio;
    if (tipo_precio === 'a_cotizar' || !precio_base) return { texto: 'Cotización personalizada', unidad: null };
    const tags = servicio.tags ?? [];
    if (tags.includes('INCLUIDO EN PACK')) return { texto: 'Incluido en Pack Seguridad', unidad: null };
    const unidadMap = {
        servicio: 'por servicio', mes: 'por mes', hectárea: 'por hectárea',
        visita: 'por visita', pieza: 'por pieza', viaje: 'por viaje', semestre: 'por semestre',
    };
    return {
        texto: fmt(parseFloat(precio_base)),
        unidad: `MXN ${unidadMap[unidad_precio] ?? ''}`.trim(),
    };
}

/* ─── Avatar ─────────────────────────────────────────────── */
function ProveedorAvatar({ foto, nombre, size = 44 }) {
    if (foto) {
        return (
            <Box component="img" src={foto} alt={nombre} sx={{
                width: size, height: size, borderRadius: '50%',
                objectFit: 'cover', flexShrink: 0,
                border: `2px solid ${C.line}`,
            }} />
        );
    }
    return (
        <Box sx={{
            width: size, height: size, borderRadius: '50%',
            bgcolor: getAvatarColor(nombre), flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.2)',
        }}>
            <Typography sx={{
                fontFamily: '"Inter", sans-serif',
                fontSize: size * 0.35 + 'px', fontWeight: 700,
                color: '#fff', lineHeight: 1, userSelect: 'none',
            }}>
                {getIniciales(nombre)}
            </Typography>
        </Box>
    );
}

/* ─── Vista de éxito ─────────────────────────────────────── */
function SuccessView({ onClose }) {
    return (
        <Box sx={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', textAlign: 'center',
            py: 5, px: 3,
        }}>
            <Box sx={{
                width: 72, height: 72, borderRadius: '50%',
                bgcolor: C.greenDeep,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                mb: 3,
            }}>
                <CheckRounded sx={{ fontSize: '2rem', color: C.amber }} />
            </Box>
            <Typography sx={{
                fontFamily: '"Fraunces", Georgia, serif',
                fontWeight: 600, fontSize: '1.5rem',
                color: C.ink, mb: 1.5,
            }}>
                Solicitud enviada con éxito
            </Typography>
            <Typography sx={{
                fontSize: '15px', color: C.inkSoft,
                lineHeight: 1.6, maxWidth: 340, mb: 4,
            }}>
                Te contactaremos en menos de 24 horas con la confirmación y los siguientes pasos.
            </Typography>
            <Button
                onClick={onClose}
                sx={{
                    bgcolor: C.greenDeep, color: '#fff',
                    px: 4, py: 1.5, borderRadius: 99,
                    fontWeight: 600, fontSize: '14px',
                    textTransform: 'none', boxShadow: 'none',
                    '&:hover': { bgcolor: C.green, boxShadow: 'none' },
                }}
            >
                Volver al catálogo
            </Button>
        </Box>
    );
}

/* ════════════════════════════════════════════════════════════
   MODAL PRINCIPAL
   ════════════════════════════════════════════════════════════ */
export default function ConciergeModal({ open, onClose, servicio }) {
    const { id: idTerreno } = useParams();
    const propietario = useAuthStore((s) => s.user); // ajusta el selector según tu store

    const [fechaPreferida, setFechaPreferida] = useState(null);
    const [notas, setNotas] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [serverError, setServerError] = useState('');

    if (!servicio) return null;

    const precio = formatPrecioServicio(servicio);
    const nombreProveedor = servicio.proveedor_nombre_completo ?? '';
    const fotoProveedor = servicio.proveedor_foto ?? '';
    const ratingProveedor = servicio.proveedor_rating ?? null;

    const handleClose = () => {
        if (loading) return;
        // Reset al cerrar
        setFechaPreferida(null);
        setNotas('');
        setSuccess(false);
        setServerError('');
        onClose();
    };

    const handleSubmit = async () => {
        if (!fechaPreferida) {
            setServerError('Por favor selecciona una fecha preferida.');
            return;
        }
        setLoading(true);
        setServerError('');
        // Formatear la fecha para el backend (YYYY-MM-DD)
        const fechaFormateada = fechaPreferida.toISOString().split('T')[0];

        try {
            const res = await fetch(`${API_URL}/concierge/solicitudes/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': useAuthStore.getState().getToken(),
                },
                body: JSON.stringify({
                    id_proveedor:    servicio.id_proveedor,
                    id_servicio:     servicio.id,
                    id_propietario:  propietario?.id,
                    id_terreno:      Number(idTerreno),
                    fecha_preferida: fechaFormateada,
                    notas_cliente:   notas || null,
                    precio_cliente:  Number(servicio.precio_base) || null,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                setSuccess(true);
            } else {
                setServerError(
                    data?.detail ||
                    data?.non_field_errors?.[0] ||
                    'Ocurrió un error al enviar la solicitud. Inténtalo de nuevo.'
                );
            }
        } catch {
            setServerError('No se pudo conectar con el servidor. Revisa tu conexión.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: C.cream,
                        borderRadius: '20px',
                        boxShadow: '0 24px 80px rgba(0,0,0,0.18)',
                        overflow: 'hidden',
                        m: { xs: 2, sm: 3 },
                    },
                }}
            >
                {/* Botón cerrar */}
                <IconButton
                    onClick={handleClose}
                    size="small"
                    sx={{
                        position: 'absolute', top: 16, right: 16, zIndex: 10,
                        bgcolor: C.ivory, border: `1px solid ${C.line}`,
                        width: 32, height: 32,
                        '&:hover': { bgcolor: C.ivory, opacity: 0.8 },
                    }}
                >
                    <CloseRounded sx={{ fontSize: '1rem', color: C.inkMute }} />
                </IconButton>

                <DialogContent sx={{ p: 0 }}>
                    {success ? (
                        <SuccessView onClose={handleClose} />
                    ) : (
                        <Box sx={{ p: { xs: 3, sm: 4 } }}>

                            {/* ── Eyebrow ── */}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: C.amber }} />
                                <Typography sx={{
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: '11px', fontWeight: 700,
                                    color: C.amber, letterSpacing: '0.14em', textTransform: 'uppercase',
                                }}>
                                    Solicitar servicio
                                </Typography>
                            </Box>

                            {/* ── Título + subtítulo del servicio ── */}
                            <Typography sx={{
                                fontFamily: '"Fraunces", Georgia, serif',
                                fontWeight: 600, fontSize: { xs: '1.4rem', sm: '1.7rem' },
                                color: C.ink, lineHeight: 1.2, mb: 0.75,
                            }}>
                                {servicio.nombre}
                            </Typography>
                            {(servicio.descripcion || servicio.subtitulo) && (
                                <Typography sx={{
                                    fontSize: '15px', color: C.inkMute,
                                    lineHeight: 1.5, mb: 2.5,
                                }}>
                                    {servicio.descripcion || servicio.subtitulo}
                                </Typography>
                            )}

                            {/* ── Proveedor ── */}
                            {nombreProveedor && (
                                <Box sx={{
                                    display: 'flex', alignItems: 'center', gap: 1.5,
                                    bgcolor: C.ivory, border: `1px solid ${C.line}`,
                                    borderRadius: 3, px: 2, py: 1.5, mb: 2.5,
                                }}>
                                    <ProveedorAvatar foto={fotoProveedor} nombre={nombreProveedor} size={45} />
                                    <Box>
                                        <Typography sx={{
                                            fontFamily: '"Inter", sans-serif',
                                            fontSize: '16px', fontWeight: 600, color: C.ink,
                                        }}>
                                            {nombreProveedor}
                                        </Typography>
                                        {servicio.proveedor_subtitulo && (
                                            <Typography sx={{ fontSize: '13px', color: C.inkMute, mt: 0.2 }}>
                                                {servicio.proveedor_subtitulo}
                                            </Typography>
                                        )}
                                    </Box>
                                    {ratingProveedor && (
                                        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.4 }}>
                                            <Box component="span" sx={{ color: C.amber, fontSize: '13px' }}>★</Box>
                                            <Typography sx={{
                                                fontFamily: '"JetBrains Mono", monospace',
                                                fontSize: '16px', fontWeight: 600, color: C.inkSoft,
                                            }}>
                                                {parseFloat(ratingProveedor).toFixed(1)}
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            )}

                            {/* ── Precio ── */}
                            <Box sx={{
                                bgcolor: C.ivory, border: `1px solid ${C.line}`,
                                borderRadius: 3, px: 2.5, py: 2, mb: 3,
                            }}>
                                <Typography sx={{
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: '11px', fontWeight: 700,
                                    color: C.inkMute, letterSpacing: '0.12em',
                                    textTransform: 'uppercase', mb: 1,
                                }}>
                                    Precio
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                                    <Typography sx={{
                                        fontWeight: 600,
                                        fontSize: precio.unidad ? '2rem' : '1.2rem',
                                        fontStyle: precio.unidad ? 'normal' : 'italic',
                                        color: C.greenDeep, lineHeight: 1,
                                        letterSpacing: '-0.02em',
                                    }}>
                                        {precio.texto}
                                    </Typography>
                                    {precio.unidad && (
                                        <Typography sx={{
                                            fontSize: '14px', color: C.inkSoft, fontWeight: 400,
                                        }}>
                                            {precio.unidad}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>

                            {/* ── Campos del formulario ── */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>

                                {/* Fecha preferida */}
                                <Box>
                                    <Typography sx={{
                                        fontSize: '13px', fontWeight: 600,
                                        color: C.ink, mb: 0.75,
                                    }}>
                                        Fecha preferida
                                    </Typography>
                                    <DatePicker
                                        value={fechaPreferida}
                                        onChange={(newValue) => {
                                            setFechaPreferida(newValue);
                                            if (serverError) setServerError('');
                                        }}
                                        minDate={new Date()} // No permitir fechas pasadas
                                        disablePast
                                        localeText={{
                                            cancelButtonLabel: 'Cancelar',
                                            okButtonLabel: 'Aceptar',
                                            clearButtonLabel: 'Limpiar',
                                            todayButtonLabel: 'Hoy',
                                        }}
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                sx: {
                                                    fontFamily: 'Google Sans, Arial, sans-serif',
                                                    backgroundColor: '#fff',
                                                    borderRadius: 1,
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                        bgcolor: '#fff',
                                                        backgroundColor: '#fff',
                                                        fontSize: '14px',
                                                        '& fieldset': { borderColor: C.line },
                                                        '&:hover fieldset': { borderColor: C.green },
                                                        '&.Mui-focused fieldset': { borderColor: C.green, borderWidth: 1.5 },
                                                    },
                                                },
                                            },
                                            popper: {
                                                sx: {
                                                    '& .MuiPickersDay-root.Mui-selected': {
                                                        backgroundColor: C.greenDeep,
                                                        '&:hover': { backgroundColor: C.green },
                                                    },
                                                    '& .MuiButtonBase-root.MuiPickersDay-root.Mui-selected': {
                                                        backgroundColor: C.greenDeep,
                                                    },
                                                },
                                            },
                                        }}
                                    />
                                </Box>

                                {/* Notas adicionales */}
                                <Box>
                                    <Typography sx={{
                                        fontSize: '13px', fontWeight: 600,
                                        color: C.ink, mb: 0.75,
                                    }}>
                                        Notas adicionales{' '}
                                        <Box component="span" sx={{ fontWeight: 400, color: C.inkMute }}>(opcional)</Box>
                                    </Typography>
                                    <TextField
                                        multiline
                                        rows={3}
                                        fullWidth
                                        placeholder="Cualquier detalle que debamos saber..."
                                        value={notas}
                                        onChange={(e) => setNotas(e.target.value)}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: 2,
                                                bgcolor: '#fff',
                                                fontSize: '14px',
                                                alignItems: 'flex-start',
                                                '& fieldset': { borderColor: C.line },
                                                '&:hover fieldset': { borderColor: C.green },
                                                '&.Mui-focused fieldset': { borderColor: C.green, borderWidth: 1.5 },
                                            },
                                            '& .MuiOutlinedInput-input': {
                                                '&::placeholder': { color: C.inkMute, opacity: 1 },
                                            },
                                        }}
                                    />
                                </Box>
                            </Box>

                            {/* ── Error del servidor ── */}
                            {serverError && (
                                <Box sx={{
                                    bgcolor: C.errorBg,
                                    border: `1px solid rgba(185,28,28,0.2)`,
                                    borderRadius: 2, px: 2, py: 1.25, mb: 2,
                                }}>
                                    <Typography sx={{ fontSize: '13px', color: C.error }}>
                                        {serverError}
                                    </Typography>
                                </Box>
                            )}

                            {/* ── Acciones ── */}
                            <Box sx={{ display: 'flex', gap: 1.5 }}>
                                <Button
                                    onClick={handleClose}
                                    disabled={loading}
                                    sx={{
                                        px: 3, py: 1.4, borderRadius: 99,
                                        border: `1px solid ${C.line}`,
                                        color: C.inkSoft, fontWeight: 500,
                                        fontSize: '14px', textTransform: 'none',
                                        '&:hover': { bgcolor: C.ivory, borderColor: C.inkMute },
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    fullWidth
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    sx={{
                                        bgcolor: C.greenDeep, color: '#fff',
                                        py: 1.4, borderRadius: 99,
                                        fontWeight: 600, fontSize: '14px',
                                        textTransform: 'none', boxShadow: 'none',
                                        '&:hover': { bgcolor: C.green, boxShadow: 'none' },
                                        '&.Mui-disabled': { bgcolor: 'rgba(22,53,40,0.4)', color: 'rgba(255,255,255,0.6)' },
                                    }}
                                >
                                    {loading
                                        ? <CircularProgress size={20} sx={{ color: '#fff' }} />
                                        : 'Confirmar solicitud'
                                    }
                                </Button>
                            </Box>

                        </Box>
                    )}
                </DialogContent>
            </Dialog>
        </LocalizationProvider>
    );
}