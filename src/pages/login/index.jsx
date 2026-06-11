import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
    Container, Card, CardContent, TextField, Button, Typography,
    Link, Box, InputAdornment, IconButton, Alert,
} from '@mui/material'
import { Visibility, VisibilityOff, LoginRounded } from '@mui/icons-material'
import { enqueueSnackbar } from 'notistack';

import Layout from '../../layouts/layout';
import LandoraFooter from '../../components/footer';

import { useAuthStore } from '@/store/authStore';
import { loginPropietario } from '../../api/login/index';

// ─── Constantes ──────────────────────────────────────────────────────────────

const INITIAL_FORM = {
    email: '',
    password: '',
}

const INITIAL_ERRORS = {
    email: '',
    password: '',
}

// ─── Reglas de validación ─────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getFieldError(field, value) {
    switch (field) {
        case 'email':
            if (!value?.trim()) return '* El correo es requerido'
            if (!EMAIL_REGEX.test(value)) return '* Formato de correo inválido'
            return ''

        case 'password':
            if (!value) return '* La contraseña es requerida'
            return ''

        default:
            return ''
    }
}

function validateAll(form) {
    const fields = ['email', 'password']
    const errors = {}

    for (const field of fields) {
        const error = getFieldError(field, form[field])
        if (error) errors[field] = error
    }

    return errors // objeto vacío = sin errores
}

function LoginPage() {
    const { setSession } = useAuthStore()
    const navigate = useNavigate();
    const [form, setForm] = useState(INITIAL_FORM)
    const [errores, setErrores] = useState(INITIAL_ERRORS)
    const [showPassword, setShowPassword] = useState(false)
    
    const [isLoggingIn, setIsLoggingIn] = useState(false)
    const [loginError, setLoginError] = useState(null)


    const clearFieldError = (name) => {
        if (errores[name]) {
            setErrores(prev => ({ ...prev, [name]: '' }))
        }
    }

    const handleChange = (e) =>{
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
        clearFieldError(e.target.name);
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
    
        // Validar campos
        const errors = validateAll(form)
        if (Object.keys(errors).length > 0) {
            setErrores(prev => ({ ...prev, ...errors }))
            return
        }

        const payload = {
            correo: form.email.trim(),
            password: form.password
        }

        try {
            setIsLoggingIn(true)

            const result = await loginPropietario(payload);

            if (!result.success) {
                setIsLoggingIn(false)
                setLoginError(result?.mensaje)
                return;
            }
            
            if (result.tipoUsuario === 'valuador' && result.usuario?.activo === false) {
                setIsLoggingIn(false)
                setLoginError('Tu cuenta se encuentra inactiva espera por lo menos 48hr para que se active tu cuenta. Contacta al administrador para activarla.')
                return;
            }

            setSession({
                user: result.usuario,
                typeUser: result.tipoUsuario,
                token: result.token,
            })
            setForm(INITIAL_FORM);

            // Ver si se hizo una valuación del terreno desde el Landing Page
            const getLead = () => {
                try { return JSON.parse(localStorage.getItem('landora_lead')); } 
                catch { return null; }
            }

            const lead = getLead();
            const redirectMap = {
                propietario: lead ? '/propietario/registro-terreno' : '/propietario',
                valuador: '/valuador',
                administrador: '/administrador',
                proveedor: '/proveedor',
            }

            const destination = redirectMap[result.tipoUsuario] ?? '/'

            enqueueSnackbar(result.mensaje, { variant: 'success', autoHideDuration: 300 })
            setSession({
                user: result.usuario,
                typeUser: result.tipoUsuario,
                token: result.token,
            })
            setForm(INITIAL_FORM)

            setTimeout(() => {
                navigate(destination)
            }, 2000)
        } catch (err) {
            const msg = err?.response?.data?.message ?? 'Ocurrió un error al crear la cuenta'
            setLoginError(msg)
            enqueueSnackbar(msg, { variant: 'error' })
        } finally {
            setIsLoggingIn(false)
        }
    }

    return (
        <>
            <Layout />

            <Container maxWidth="sm" sx={{ mt: 8, mb: 8 }}>
                <Card>
                    <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                        {/* Header */}
                        <Box textAlign="center" mb={3}>
                            <Typography variant="h4" fontWeight={700} gutterBottom>
                                Bienvenido
                            </Typography>
                            <Typography variant="body2" color="secondary.main">
                                PARA VALUAR UN TERRENO REGÍSTRATE O INGRESA A TU CUENTA.
                            </Typography>
                        </Box>

                        {/* Error */}
                        {loginError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {loginError}
                            </Alert>
                        )}

                        {/* Formulario */}
                        <Box component="form" onSubmit={handleSubmit} noValidate>
                            <TextField
                                fullWidth
                                label="Correo electrónico"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                autoComplete="email"
                                sx={{ mb: 2 }}
                                error={!!errores.email}
                                helperText={errores.email}
                            />

                            <TextField
                                fullWidth
                                label="Contraseña"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                value={form.password}
                                onChange={handleChange}
                                required
                                autoComplete="current-password"
                                sx={{ mb: 3 }}
                                error={!!errores.password}
                                helperText={errores.password}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setShowPassword((v) => !v)} edge="end">
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                disabled={isLoggingIn}
                                startIcon={<LoginRounded />}
                                sx={{ mb: 2 }}
                            >
                                {isLoggingIn ? 'Ingresando...' : 'Ingresar'}
                            </Button>
                        </Box>

                        {/* Footer */}
                        <Typography variant="body2" textAlign="center">
                            ¿No tienes cuenta?{' '}
                            <Link component={RouterLink} to="/registro" fontWeight={600}>
                                Regístrate
                            </Link>
                        </Typography>
                    </CardContent>
                </Card>
            </Container>

            <LandoraFooter />
        </>
    )
}

export default LoginPage