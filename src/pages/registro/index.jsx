import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
    Container, Card, CardContent, Typography,
    Link, Box, LinearProgress, Chip,
} from '@mui/material'
import { Helmet } from 'react-helmet'

import Layout from '../../layouts/layout'
import LandoraFooter from '../../components/footer'

import RolSelector from './components/RolSelector'
import FormPropietario from './components/FormPropietario'
import FormValuador from './components/FormValuador'
import FormProveedor from './components/FormProveedor'
import ResultadoRegistro from './components/ResultadoRegistro'

// ─── Config de pasos ──────────────────────────────────────────────────────────

const ROL_LABELS = {
    propietario: 'Propietario',
    valuador:    'Valuador',
    proveedor:   'Proveedor / Técnico',
}

const ROL_COLORS = {
    propietario: '#2d5a27',
    valuador:    '#c4882b',
    proveedor:   '#1e3a5f',
}

// Valor del LinearProgress según el paso y el estado de carga
const getProgreso = (paso, cargando, completado) => {
    if (paso === 1)   return 30
    if (cargando)     return 95
    if (completado)   return 100
    return 65
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function RegisterPage() {
    const [paso, setPaso]           = useState(1)
    const [rol, setRol]             = useState(null)
    const [resultado, setResultado] = useState(null)
    const [cargando, setCargando]   = useState(false)

    // ── Handlers del wizard ───────────────────────────────────────────────────

    const handleSeleccionarRol = (rolElegido) => setRol(rolElegido)

    const handleContinuar = () => {
        if (rol) setPaso(2)
    }

    const handleVolver = () => {
        setPaso(1)
        setResultado(null)
        setCargando(false)
    }

    // Callback que reciben todos los formularios:
    // lo llaman con { success, mensaje } cuando termina el submit
    const handleRegistroCompletado = (resultadoServidor) => {
        setCargando(false)
        setResultado(resultadoServidor)
        setPaso(3)
    }

    // Callback que los formularios llaman cuando INICIAN el submit
    const handleCargandoChange = (valor) => setCargando(valor)

    // Desde la pantalla de error: volver al formulario (no al selector de rol)
    const handleReintentar = () => {
        setResultado(null)
        setPaso(2)
    }

    // ── Progreso de la barra ──────────────────────────────────────────────────

    const progreso = getProgreso(paso, cargando, paso === 3)

    // ── Formulario según rol ──────────────────────────────────────────────────

    const renderFormulario = () => {
        const props = {
            onVolver:    handleVolver,
            onCompletado: handleRegistroCompletado,
            onCargando:  handleCargandoChange,
        }
        switch (rol) {
            case 'propietario': return <FormPropietario {...props} />
            case 'valuador':    return <FormValuador    {...props} />
            case 'proveedor':   return <FormProveedor   {...props} />
            default:            return null
        }
    }

    // ── Encabezado del paso 2 ─────────────────────────────────────────────────

    const renderEncabezadoPaso2 = () => {
        const subtitulos = {
            propietario: 'ÚNETE Y EMPIEZA A VALUAR',
            valuador:    'REGISTRO DE VALUADOR PROFESIONAL',
            proveedor:   'ÚNETE A LA RED DE PROVEEDORES',
        }
        return (
            <Box textAlign="center" mb={3}>
                <Chip
                    label={ROL_LABELS[rol]}
                    size="small"
                    sx={{
                        mb: 1.5,
                        bgcolor: `${ROL_COLORS[rol]}18`,
                        color: ROL_COLORS[rol],
                        fontWeight: 700,
                        border: `1px solid ${ROL_COLORS[rol]}44`,
                    }}
                />
                <Typography variant="h5" fontWeight={700} gutterBottom>
                    Crear cuenta
                </Typography>
                <Typography variant="body2" color="secondary.main" fontWeight={600} letterSpacing={1}>
                    {subtitulos[rol]}
                </Typography>
            </Box>
        )
    }

    // ─────────────────────────────────────────────────────────────────────────

    return (
        <>
            <Helmet>
                <title>Registro — Landora</title>
            </Helmet>
            <Layout />

            <Container maxWidth="md" sx={{ mt: 8, mb: 8 }}>
                <Card>
                    {/* Barra de progreso */}
                    <LinearProgress
                        variant="determinate"
                        value={progreso}
                        sx={{
                            height: 4,
                            borderRadius: '4px 4px 0 0',
                            bgcolor: 'divider',
                            transition: 'all 0.6s ease',
                            '& .MuiLinearProgress-bar': {
                                bgcolor: rol ? ROL_COLORS[rol] : 'primary.main',
                                transition: 'background-color 0.3s ease, transform 0.6s ease',
                            },
                        }}
                    />

                    <CardContent sx={{ p: { xs: 3, sm: 4 } }}>

                        {/* Indicador de paso — oculto en paso 3 */}
                        {paso !== 3 && (
                            <Box display="flex" justifyContent="flex-end" mb={2}>
                                <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                    Paso {paso} de 2
                                </Typography>
                            </Box>
                        )}

                        {/* ── PASO 1: Selección de rol ── */}
                        {paso === 1 && (
                            <>
                                <RolSelector
                                    rolSeleccionado={rol}
                                    onSeleccionar={handleSeleccionarRol}
                                />

                                <Box mt={3}>
                                    <Box
                                        component="button"
                                        onClick={handleContinuar}
                                        disabled={!rol}
                                        sx={{
                                            width: '100%',
                                            py: 1.5,
                                            px: 3,
                                            border: 'none',
                                            borderRadius: 2,
                                            cursor: rol ? 'pointer' : 'not-allowed',
                                            bgcolor: rol ? ROL_COLORS[rol] : 'action.disabledBackground',
                                            color: rol ? '#fff' : 'text.disabled',
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            fontFamily: 'inherit',
                                            transition: 'all 0.2s ease',
                                            '&:hover': rol ? {
                                                filter: 'brightness(1.1)',
                                                transform: 'translateY(-1px)',
                                                boxShadow: `0 4px 16px ${ROL_COLORS[rol]}44`,
                                            } : {},
                                        }}
                                    >
                                        {rol ? `Continuar como ${ROL_LABELS[rol]} →` : 'Selecciona un perfil para continuar'}
                                    </Box>
                                </Box>

                                <Typography variant="body2" textAlign="center" mt={3}>
                                    ¿Ya tienes cuenta?{' '}
                                    <Link component={RouterLink} to="/login" fontWeight={600}>
                                        Ingresar
                                    </Link>
                                </Typography>
                            </>
                        )}

                        {/* ── PASO 2: Formulario del rol ── */}
                        {paso === 2 && (
                            <>
                                {renderEncabezadoPaso2()}
                                {renderFormulario()}
                            </>
                        )}

                        {/* ── PASO 3: Resultado del registro ── */}
                        {paso === 3 && (
                            <ResultadoRegistro
                                resultado={resultado}
                                rolColor={rol ? ROL_COLORS[rol] : undefined}
                                onReintentar={handleReintentar}
                            />
                        )}

                    </CardContent>
                </Card>
            </Container>

            <LandoraFooter />
        </>
    )
}