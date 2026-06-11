import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Typography, Button, CircularProgress } from '@mui/material'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded'

const REDIRECT_DELAY = 4000   // ms antes de redirigir al login en caso de éxito
const COUNTDOWN_INTERVAL = 1000

export default function ResultadoRegistro({ resultado, rolColor, onReintentar }) {
    const navigate = useNavigate()
    const [segundos, setSegundos] = useState(Math.round(REDIRECT_DELAY / 1000))

    // ── Countdown + redirect solo en éxito ───────────────────────────────────
    useEffect(() => {
        if (!resultado?.success) return

        const intervalo = setInterval(() => {
            setSegundos(prev => {
                if (prev <= 1) {
                    clearInterval(intervalo)
                    navigate('/login')
                    return 0
                }
                return prev - 1
            })
        }, COUNTDOWN_INTERVAL)

        return () => clearInterval(intervalo)
    }, [resultado?.success, navigate])

    if (!resultado) return null

    const { success, mensaje } = resultado
    const color = success ? '#2d7a3a' : '#b94040'
    const bgColor = success ? '#f0f9f1' : '#fdf2f2'
    const borderColor = success ? '#a8d5b0' : '#f0b4b4'

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                py: 4,
                px: 2,
            }}
        >
            {/* Ícono animado */}
            <Box
                sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    bgcolor: bgColor,
                    border: `2px solid ${borderColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 3,
                    animation: 'popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    '@keyframes popIn': {
                        from: { transform: 'scale(0.5)', opacity: 0 },
                        to:   { transform: 'scale(1)',   opacity: 1 },
                    },
                }}
            >
                {success
                    ? <CheckCircleRoundedIcon sx={{ fontSize: 44, color }} />
                    : <ErrorRoundedIcon      sx={{ fontSize: 44, color }} />
                }
            </Box>

            {/* Título */}
            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color }}>
                {success ? '¡Cuenta creada exitosamente!' : 'No pudimos crear tu cuenta'}
            </Typography>

            {/* Card con el mensaje del servidor */}
            <Box
                sx={{
                    mt: 1,
                    mb: 3,
                    px: 3,
                    py: 2,
                    borderRadius: 2,
                    bgcolor: bgColor,
                    border: `1px solid ${borderColor}`,
                    maxWidth: 400,
                    width: '100%',
                }}
            >
                <Typography variant="body2" sx={{ color, lineHeight: 1.6 }}>
                    {mensaje}
                </Typography>
            </Box>

            {/* Caso éxito: countdown + spinner */}
            {success && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <CircularProgress size={16} thickness={5} sx={{ color: '#2d7a3a' }} />
                    <Typography variant="body2" color="text.secondary">
                        Redirigiendo al inicio de sesión en{' '}
                        <Box component="span" fontWeight={700} sx={{ color: '#2d7a3a' }}>
                            {segundos}s
                        </Box>
                        …
                    </Typography>
                </Box>
            )}

            {/* Caso error: botón reintentar */}
            {!success && (
                <Button
                    variant="contained"
                    size="large"
                    onClick={onReintentar}
                    sx={{
                        mt: 1,
                        bgcolor: rolColor ?? '#1e3a5f',
                        '&:hover': {
                            bgcolor: rolColor ?? '#1e3a5f',
                            filter: 'brightness(1.12)',
                        },
                    }}
                >
                    Volver a intentarlo
                </Button>
            )}

            {/* Caso éxito: botón de ir ya sin esperar */}
            {success && (
                <Button
                    variant="text"
                    size="small"
                    onClick={() => navigate('/login')}
                    sx={{ color: '#2d7a3a', fontWeight: 600 }}
                >
                    Ir al login ahora →
                </Button>
            )}
        </Box>
    )
}