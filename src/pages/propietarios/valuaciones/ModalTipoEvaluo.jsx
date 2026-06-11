import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    Typography,
    Box,
    IconButton,
    Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import BoltIcon from '@mui/icons-material/Bolt';
import './evaluo.css';

/**
 * ModalTipoEvaluo
 * Props:
 *   open        {bool}     - controla visibilidad
 *   onClose     {func}     - cierra el modal
 *   onSelectCertificado {func} - usuario eligió valuador certificado
 *   onSelectRapida      {func} - usuario eligió valuación rápida
 *   idTerreno   {number}   - id del terreno a evaluar
 */
const ModalTipoEvaluo = ({ open, onClose, onSelectCertificado, onSelectRapida, idTerreno }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{ className: 'evaluo-dialog' }}
        >
            <DialogTitle className="evaluo-dialog-title">
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Typography variant="h6" className="evaluo-title-text">
                        Solicitar Evalúo
                    </Typography>
                    <IconButton onClick={onClose} size="small" className="evaluo-close-btn">
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>
                <Typography variant="body2" className="evaluo-subtitle">
                    ¿Cómo deseas obtener tu avalúo?
                </Typography>
            </DialogTitle>

            <Divider sx={{ borderColor: '#C8E6C9' }} />

            <DialogContent className="evaluo-dialog-content">
                <Box className="evaluo-opciones-grid">

                    {/* Opción 1 — Valuador Certificado */}
                    <Box
                        className="evaluo-opcion-card evaluo-opcion-certificado"
                        onClick={() => onSelectCertificado(idTerreno)}
                        role="button"
                        tabIndex={0}
                        onKeyPress={(e) => e.key === 'Enter' && onSelectCertificado(idTerreno)}
                    >
                        <Box className="evaluo-opcion-icon-wrap evaluo-icon-verde">
                            <VerifiedUserIcon className="evaluo-opcion-icon" />
                        </Box>
                        <Typography variant="subtitle1" className="evaluo-opcion-titulo">
                            Valuador Certificado
                        </Typography>
                        <Typography variant="body2" className="evaluo-opcion-descripcion">
                            Elige a un valuador profesional certificado que realizará una valoración detallada y oficial de tu terreno.
                        </Typography>
                        <Box className="evaluo-opcion-badge evaluo-badge-verde">Recomendado</Box>
                    </Box>

                    {/* Opción 2 — Valuación Rápida */}
                    <Box
                        className="evaluo-opcion-card evaluo-opcion-rapida"
                        onClick={() => onSelectRapida(idTerreno)}
                        role="button"
                        tabIndex={0}
                        onKeyPress={(e) => e.key === 'Enter' && onSelectRapida(idTerreno)}
                    >
                        <Box className="evaluo-opcion-icon-wrap evaluo-icon-dorado">
                            <BoltIcon className="evaluo-opcion-icon" />
                        </Box>
                        <Typography variant="subtitle1" className="evaluo-opcion-titulo">
                            Valuación Rápida
                        </Typography>
                        <Typography variant="body2" className="evaluo-opcion-descripcion">
                            Obtén una estimación inmediata del valor de tu terreno basada en datos del mercado y características del inmueble.
                        </Typography>
                        <Box className="evaluo-opcion-badge evaluo-badge-dorado">Instantáneo</Box>
                    </Box>

                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default ModalTipoEvaluo;