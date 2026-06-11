import { useState, useEffect } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
    Grid, TextField, Button, Typography, Link,
    Box, FormControlLabel, Checkbox, Divider,
    MenuItem, Alert,
} from '@mui/material'
import { PersonAddRounded, HandymanRounded } from '@mui/icons-material'
import { enqueueSnackbar } from 'notistack'

import { PasswordField } from './shared/CamposComunes'
import { validarCampos } from './shared/validaciones'

// Importa cuando tengas la API lista:
import { obtenerCategorias, registrarProveedor } from '../../../api/concierge'

// ─── Estado inicial ───────────────────────────────────────────────────────────

const INITIAL_FORM = {
    nombre_completo:    '',
    correo:             '',
    telefono:           '',
    categoria_principal:'',
    subtitulo:          '',
    bio:                '',
    password:           '',
    confirmPassword:    '',
    aceptaTerminos:     false,
}

const INITIAL_ERRORS = {
    nombre_completo:     '',
    correo:              '',
    telefono:            '',
    categoria_principal: '',
    password:            '',
    confirmPassword:     '',
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function FormProveedor({ onVolver, onCompletado, onCargando }) {
    const [form, setForm] = useState(INITIAL_FORM)
    const [categorias, setCategorias] = useState([])
    const [errores, setErrores] = useState(INITIAL_ERRORS)
    const [showPassword, setShowPassword] = useState(false)
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)
    const [isRegistering, setIsRegistering] = useState(false)

    useEffect(() => {
        const getCategorias = async () => {
            const result = await obtenerCategorias();
            if (result?.ok) {
                setCategorias(result.categorias);
            }
        };

        getCategorias();
    }, [])

    // ── Handlers ──────────────────────────────────────────────────────────────

    const limpiarError = (campo) => {
        if (errores[campo]) setErrores(prev => ({ ...prev, [campo]: '' }))
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
        limpiarError(name)
        if (name === 'password' && form.confirmPassword) {
            setErrores(prev => ({
                ...prev,
                confirmPassword: value !== form.confirmPassword ? '* Las contraseñas no coinciden' : '',
            }))
        }
    }

    const handleTelefono = (e) => {
        const solo = e.target.value.replace(/\D/g, '')
        setForm(prev => ({ ...prev, telefono: solo }))
        limpiarError('telefono')
    }

    // ── Submit ────────────────────────────────────────────────────────────────

    const handleSubmit = async () => {
        const erroresNuevos = validarCampos(
            {
                nombre_completo:     form.nombre_completo,
                correo:              form.correo,
                telefono:            form.telefono,
                categoria_principal: form.categoria_principal,
                password:            form.password,
                confirmPassword:     form.confirmPassword,
            },
            { password: form.password }
        )

        if (Object.keys(erroresNuevos).length > 0) {
            setErrores(prev => ({ ...prev, ...erroresNuevos }))
            return
        }

        if (!form.aceptaTerminos) {
            enqueueSnackbar('Por favor acepta el aviso de privacidad', { variant: 'warning' })
            return
        }

        try {
            setIsRegistering(true)
            onCargando?.(true)

            const payload = {
                nombre_completo:     form.nombre_completo.trim(),
                correo:              form.correo.trim(),
                telefono:            form.telefono,
                categoria_principal: form.categoria_principal,
                subtitulo:           form.subtitulo.trim(),
                bio:                 form.bio.trim(),
                password:            form.password,
            }

            // ── Cuando tengas la API lista, descomenta: ──────────────────────
            const result = await registrarProveedor(payload)
            if (!result?.ok) {
                onCompletado({ success: false, mensaje: result?.mensaje ?? 'Error al crear la cuenta' })
                return
            }
            
            onCompletado({ success: true, mensaje: result.mensaje })
        } catch (err) {
            const msg = err?.response?.data?.message ?? 'Ocurrió un error al crear la cuenta'
            onCompletado({ success: false, mensaje: msg })
        } finally {
            setIsRegistering(false)
        }
    }

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <Box>
            {/* Banner informativo */}
            <Alert severity="info" icon={<HandymanRounded />} sx={{ mb: 3 }}>
                Registra tu perfil como proveedor. Podrás completar tu foto y descripción desde tu perfil una vez que ingreses.
            </Alert>

            {/* Nombre */}
            <TextField
                fullWidth label="Nombre completo *"
                name="nombre_completo" value={form.nombre_completo}
                onChange={handleChange}
                error={!!errores.nombre_completo} helperText={errores.nombre_completo}
                sx={{ mb: 2 }}
            />

            {/* Correo + Teléfono */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        fullWidth label="Correo electrónico *" name="correo"
                        type="email" value={form.correo} onChange={handleChange}
                        error={!!errores.correo} helperText={errores.correo}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        fullWidth label="Teléfono *" name="telefono"
                        value={form.telefono} onChange={handleTelefono}
                        error={!!errores.telefono} helperText={errores.telefono}
                        inputProps={{ maxLength: 10, inputMode: 'numeric', pattern: '[0-9]*' }}
                    />
                </Grid>
            </Grid>

            {/* Categoría principal */}
            <TextField
                fullWidth select
                label="Categoría principal *"
                name="categoria_principal"
                value={form.categoria_principal}
                onChange={handleChange}
                error={!!errores.categoria_principal}
                helperText={errores.categoria_principal || 'El área en la que ofreces tus servicios principalmente'}
                sx={{ mb: 2, textAlign: 'left' }}
            >
                {categorias.map((cat) => (
                    <MenuItem key={cat.codigo} value={cat.codigo}>
                        {cat.nombre}
                    </MenuItem>
                ))}
            </TextField>

            {/* Subtítulo (opcional) */}
            <TextField
                fullWidth
                label="Subtítulo o especialidad"
                name="subtitulo"
                value={form.subtitulo}
                onChange={handleChange}
                placeholder="Ej: Gestor catastral · Tramitología"
                helperText="Breve descripción que aparecerá en tu tarjeta de proveedor (opcional)"
                sx={{ mb: 2 }}
                inputProps={{ maxLength: 200 }}
            />

            {/* Bio (opcional) */}
            <TextField
                fullWidth multiline rows={3}
                label="Descripción / Bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Cuéntanos sobre tu experiencia y los servicios que ofreces..."
                helperText="Opcional — puedes editarla después desde tu perfil"
                sx={{ mb: 2 }}
            />

            {/* Contraseñas */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <PasswordField
                        label="Contraseña *" name="password" value={form.password}
                        show={showPassword} onToggle={() => setShowPassword(v => !v)}
                        onChange={handleChange}
                        error={!!errores.password} helperText={errores.password}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <PasswordField
                        label="Confirmar contraseña *" name="confirmPassword" value={form.confirmPassword}
                        show={showPasswordConfirm} onToggle={() => setShowPasswordConfirm(v => !v)}
                        onChange={handleChange}
                        error={!!errores.confirmPassword} helperText={errores.confirmPassword}
                    />
                </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Aviso de privacidad */}
            <FormControlLabel
                control={
                    <Checkbox
                        checked={form.aceptaTerminos}
                        onChange={(e) => setForm(prev => ({ ...prev, aceptaTerminos: e.target.checked }))}
                    />
                }
                label={
                    <span>
                        He leído el{' '}
                        <Link component={RouterLink} to="/terminos-y-condiciones" target="_blank" rel="noopener noreferrer">
                            aviso de privacidad
                        </Link>
                    </span>
                }
                sx={{ mb: 3 }}
            />

            {/* Botones */}
            <Button
                fullWidth variant="contained" size="large"
                startIcon={<PersonAddRounded />}
                onClick={handleSubmit}
                disabled={isRegistering}
                sx={{ mb: 2 }}
            >
                {isRegistering ? 'Creando cuenta...' : 'Registrarme como proveedor'}
            </Button>

            <Button fullWidth variant="text" size="small" onClick={onVolver} color="inherit">
                ← Cambiar tipo de cuenta
            </Button>

            <Typography variant="body2" textAlign="center" mt={2}>
                ¿Ya tienes cuenta?{' '}
                <Link component={RouterLink} to="/login" fontWeight={600}>
                    Ingresar
                </Link>
            </Typography>
        </Box>
    )
}