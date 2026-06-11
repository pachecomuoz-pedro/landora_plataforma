// components/RolSelector.jsx
// Paso 1 del wizard: el usuario elige su rol

import { Box, Typography } from '@mui/material'
import HomeWorkRoundedIcon from '@mui/icons-material/HomeWorkRounded'
import AssignmentIndRoundedIcon from '@mui/icons-material/AssignmentIndRounded'
import HandymanRoundedIcon from '@mui/icons-material/HandymanRounded'

// ─── Config de roles ──────────────────────────────────────────────────────────

const ROLES = [
    {
        key: 'propietario',
        icon: HomeWorkRoundedIcon,
        titulo: 'Propietario',
        descripcion: 'Tengo un terreno o propiedad y quiero valuarlo o conectarlo con inversionistas.',
        color: '#2d5a27',
        colorLight: '#f0f4ef',
    },
    {
        key: 'valuador',
        icon: AssignmentIndRoundedIcon,
        titulo: 'Valuador',
        descripcion: 'Soy profesional certificado y quiero recibir solicitudes de avalúo en la plataforma.',
        color: '#c4882b',
        colorLight: '#fdf6eb',
    },
    {
        key: 'proveedor',
        icon: HandymanRoundedIcon,
        titulo: 'Proveedor / Técnico',
        descripcion: 'Ofrezco servicios técnicos o especializados a propietarios dentro de Landora.',
        color: '#1e3a5f',
        colorLight: '#edf2f8',
    },
]

// ─── Componente ───────────────────────────────────────────────────────────────

export default function RolSelector({ rolSeleccionado, onSeleccionar }) {
    return (
        <Box>
            {/* Encabezado */}
            <Box textAlign="center" mb={4}>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                    ¿Cómo quieres participar en Landora?
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Selecciona el perfil que mejor te describe para mostrarte el registro correcto.
                </Typography>
            </Box>

            {/* Tarjetas de rol */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                    gap: 2,
                    mb: 2,
                }}
            >
                {ROLES.map(({ key, icon: Icon, titulo, descripcion, color, colorLight }) => {
                    const seleccionado = rolSeleccionado === key

                    return (
                        <Box
                            key={key}
                            onClick={() => onSeleccionar(key)}
                            sx={{
                                border: '2px solid',
                                borderColor: seleccionado ? color : 'divider',
                                borderRadius: 3,
                                p: 3,
                                cursor: 'pointer',
                                bgcolor: seleccionado ? colorLight : 'background.paper',
                                transition: 'all 0.2s ease',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: 1.5,
                                boxShadow: seleccionado ? `0 0 0 1px ${color}22, 0 4px 16px ${color}18` : 'none',
                                '&:hover': {
                                    borderColor: color,
                                    bgcolor: colorLight,
                                    transform: 'translateY(-2px)',
                                    boxShadow: `0 4px 16px ${color}18`,
                                },
                            }}
                        >
                            {/* Icono */}
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 2,
                                    bgcolor: seleccionado ? color : `${color}18`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <Icon sx={{ color: seleccionado ? '#fff' : color, fontSize: 26 }} />
                            </Box>

                            {/* Texto */}
                            <Box>
                                <Typography
                                    variant="subtitle1"
                                    fontWeight={700}
                                    sx={{ color: seleccionado ? color : 'text.primary', mb: 0.5 }}
                                >
                                    {titulo}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" lineHeight={1.5}>
                                    {descripcion}
                                </Typography>
                            </Box>

                            {/* Indicador seleccionado */}
                            {seleccionado && (
                                <Box
                                    sx={{
                                        alignSelf: 'flex-end',
                                        width: 20,
                                        height: 20,
                                        borderRadius: '50%',
                                        bgcolor: color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mt: 'auto',
                                    }}
                                >
                                    <Box
                                        component="span"
                                        sx={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: '50%',
                                            bgcolor: '#fff',
                                            display: 'block',
                                        }}
                                    />
                                </Box>
                            )}
                        </Box>
                    )
                })}
            </Box>
        </Box>
    )
}