import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    Typography,
    Box,
    IconButton,
    Avatar,
    Divider,
    Button,
    Chip,
    Snackbar,
    Alert,
    CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import VerifiedIcon from '@mui/icons-material/Verified';
import StarIcon from '@mui/icons-material/Star';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LockIcon from '@mui/icons-material/Lock';

/**
 * ValuadorDetailModal
 * Props:
 *   open        {bool}
 *   onClose     {func}
 *   valuador    {object}  - datos completos del valuador
 *   idTerreno   {number}
 *   onSolicitar {func}    - fn async(idTerreno, idValuador) => void
 *   solicitudPendiente {boolean} - indica si ya hay una solicitud pendiente
 */
const ValuadorDetailModal = ({ open, onClose, valuador, idTerreno, onSolicitar, solicitudPendiente }) => {
    const [loading, setLoading] = useState(false);
    const [enviado, setEnviado] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        if (open) setEnviado(solicitudPendiente);
    }, [open, solicitudPendiente]);

    if (!valuador) return null;

    const initials = valuador.nombre_completo
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    const avatarColors = ['#1B4332', '#2D6A4F', '#40916C', '#52B788', '#1565C0', '#6A1B9A', '#B71C1C'];
    const colorIndex = valuador.nombre_completo.charCodeAt(0) % avatarColors.length;

    const handleSolicitar = async () => {
        setLoading(true);
        try {
            await onSolicitar(idTerreno, valuador.id);
            setEnviado(true);
            setSnackbar({
                open: true,
                message: '¡Solicitud enviada exitosamente! El valuador se pondrá en contacto contigo pronto.',
                severity: 'success',
            });
        } catch (err) {
            setSnackbar({
                open: true,
                message: 'Ocurrió un error al enviar la solicitud. Intenta nuevamente.',
                severity: 'error',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setEnviado(false);
        onClose();
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="xs"
                fullWidth
                PaperProps={{ className: 'valuador-detail-dialog' }}
            >
                <DialogTitle className="evaluo-dialog-title" sx={{ pb: 1 }}>
                    <Box display="flex" justifyContent="flex-end">
                        <IconButton onClick={handleClose} size="small" className="evaluo-close-btn">
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </DialogTitle>

                <DialogContent className="valuador-detail-content">

                    {/* Avatar + nombre */}
                    <Box className="valuador-detail-header">
                        <Avatar
                            className="valuador-detail-avatar"
                            sx={{ bgcolor: avatarColors[colorIndex] }}
                        >
                            {initials}
                        </Avatar>
                        <Box display="flex" alignItems="center" gap={0.5} mt={1.5}>
                            <Typography variant="h6" className="valuador-detail-nombre">
                                {valuador.nombre_completo}
                            </Typography>
                            <VerifiedIcon sx={{ color: '#1B4332', fontSize: 20 }} />
                        </Box>
                        <Typography variant="body2" className="valuador-detail-especialidad">
                            {valuador.especialidad || 'Valuador Certificado'}
                        </Typography>

                        {/* Rating */}
                        {/* <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <StarIcon
                                    key={star}
                                    sx={{
                                        fontSize: 16,
                                        color: star <= (valuador.rating || 4) ? '#F9A825' : '#E0E0E0',
                                    }}
                                />
                            ))}
                            <Typography variant="caption" color="text.secondary">
                                {valuador.rating || 4.0} / 5.0
                            </Typography>
                        </Box> */}
                    </Box>

                    <Divider sx={{ my: 2, borderColor: '#C8E6C9' }} />

                    {/* Contacto — visible solo si el valuador ya aceptó la solicitud */}
                    {valuador.solicitud_aceptada ? (
                        <Box className="valuador-detail-contacto">
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <EmailIcon sx={{ fontSize: 18, color: '#2D6A4F' }} />
                                <Typography variant="body2">{valuador.correo}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={1}>
                                <PhoneIcon sx={{ fontSize: 18, color: '#2D6A4F' }} />
                                <Typography variant="body2">{valuador.telefono}</Typography>
                            </Box>
                        </Box>
                    ) : (
                        <Box className="valuador-contacto-bloqueado">
                            <LockIcon sx={{ fontSize: 18, color: '#888', flexShrink: 0, mt: '1px' }} />
                            <Typography variant="caption" className="valuador-contacto-disclaimer">
                                Los datos de contacto estarán disponibles una vez que el valuador <strong>acepte tu solicitud</strong>.
                            </Typography>
                        </Box>
                    )}

                    <Divider sx={{ my: 2, borderColor: '#C8E6C9' }} />

                    {/* Estadísticas */}
                    {/* <Box className="valuador-detail-stats">
                        <Box className="valuador-stat-item">
                            <Typography variant="h6" className="valuador-stat-numero">
                                {valuador.num_avaluos || 28}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Avalúos
                            </Typography>
                        </Box>
                        <Box className="valuador-stat-item">
                            <Typography variant="h6" className="valuador-stat-numero">
                                {valuador.anios_exp || 5}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Años exp.
                            </Typography>
                        </Box>
                        <Box className="valuador-stat-item">
                            <Typography variant="h6" className="valuador-stat-numero">
                                {valuador.tiempo_entrega || '7'}d
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Entrega
                            </Typography>
                        </Box>
                    </Box> */}

                    {/* Zonas */}
                    {/* {valuador.zonas && (
                        <Box mt={2}>
                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                Zonas de cobertura
                            </Typography>
                            <Box display="flex" flexWrap="wrap" gap={0.5}>
                                {valuador.zonas.map((zona) => (
                                    <Chip key={zona} label={zona} size="small" className="valuador-chip" />
                                ))}
                            </Box>
                        </Box>
                    )} */}

                    {/* Botón de acción */}
                    <Box mt={3}>
                        {!enviado ? (
                            <Button
                                fullWidth
                                variant="contained"
                                className="evaluo-btn-solicitar"
                                onClick={handleSolicitar}
                                disabled={loading}
                                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
                            >
                                {loading ? 'Enviando solicitud...' : 'Solicitar Avalúo'}
                            </Button>
                        ) : (
                            <Box className="evaluo-solicitud-enviada">
                                <CheckCircleOutlineIcon sx={{ color: '#1B4332', fontSize: 32 }} />
                                <Typography variant="subtitle2" className="evaluo-enviada-text">
                                    Solicitud enviada. El valuador revisará tu solicitud y se pondrá en contacto contigo pronto.
                                </Typography>
                                <Typography variant="caption" color="text.secondary" textAlign="center">
                                    Espera a que el valuador acepte o rechace tu solicitud antes de enviar otra.
                                </Typography>
                                <Button variant="outlined" size="small" onClick={handleClose} sx={{ mt: 1 }}>
                                    Entendido
                                </Button>
                            </Box>
                        )}
                    </Box>

                </DialogContent>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default ValuadorDetailModal;