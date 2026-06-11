import React from 'react';
import {
    Card,
    CardContent,
    CardActionArea,
    Typography,
    Box,
    Avatar,
    Chip,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import VerifiedIcon from '@mui/icons-material/Verified';

/**
 * ValuadorCard
 * Props:
 *   valuador  {object}  - datos del valuador
 *   onClick   {func}    - abre el modal de detalle
 *   bloqueado {boolean} - indica si el valuador está bloqueado
 */
const ValuadorCard = ({ valuador, onClick, bloqueado }) => {
    // Genera iniciales para el avatar
    const initials = valuador.nombre_completo
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    // Color de avatar determinístico basado en el nombre
    const avatarColors = ['#1B4332', '#2D6A4F', '#40916C', '#52B788', '#1565C0', '#6A1B9A', '#B71C1C'];
    const colorIndex =
        valuador.nombre_completo.charCodeAt(0) % avatarColors.length;
    const avatarColor = avatarColors[colorIndex];

    return (
        <Card className="valuador-card" elevation={0} sx={{ opacity: bloqueado ? 0.6 : 1 }}>
            <CardActionArea 
                onClick={() => !bloqueado && onClick(valuador)} 
                className="valuador-card-action"
                disabled={bloqueado}
            >
                <CardContent className="valuador-card-content">

                    {/* Header — avatar + nombre */}
                    <Box className="valuador-card-header">
                        <Avatar
                            className="valuador-avatar"
                            sx={{ bgcolor: avatarColor }}
                        >
                            {initials}
                        </Avatar>
                        <Box className="valuador-nombre-wrap">
                            <Box display="flex" alignItems="center" gap={0.5}>
                                <Typography variant="subtitle2" className="valuador-nombre">
                                    {valuador.nombre_completo}
                                </Typography>
                                <VerifiedIcon sx={{ fontSize: 16, color: '#1B4332' }} />
                            </Box>
                            <Typography variant="caption" className="valuador-especialidad">
                                {valuador.especialidad || 'Valuador Certificado'}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Rating simulado */}
                    <Box className="valuador-rating">
                        {/* {[1, 2, 3, 4, 5].map((star) => (
                            <StarIcon
                                key={star}
                                sx={{
                                    fontSize: 14,
                                    color: star <= (valuador.rating || 4) ? '#F9A825' : '#E0E0E0',
                                }}
                            />
                        ))} */}
                        {/* <Typography variant="caption" className="valuador-rating-text">
                            ({valuador.num_avaluos || Math.floor(Math.random() * 40) + 10} avalúos)
                        </Typography> */}
                    </Box>

                    {/* Tags de zonas */}
                    {/* <Box className="valuador-tags">
                        {(valuador.zonas || ['Urbano', 'Rural']).slice(0, 2).map((zona) => (
                            <Chip
                                key={zona}
                                label={zona}
                                size="small"
                                className="valuador-chip"
                            />
                        ))}
                    </Box> */}

                    {/* CTA hint */}
                    <Typography variant="caption" className="valuador-cta-hint">
                        {bloqueado ? 'Solicitud ya enviada' : 'Toca para ver detalles →'}
                    </Typography>
                </CardContent>
            </CardActionArea>
        </Card>
    );
};

export default ValuadorCard;