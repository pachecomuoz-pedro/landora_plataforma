import { useState, useEffect } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
    Grid, TextField, Button, Typography, Link,
    Box, FormControlLabel, Checkbox, Autocomplete, Divider,
} from '@mui/material'
import { PersonAddRounded } from '@mui/icons-material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { GetCountries, GetState } from 'react-country-state-city'
import { enqueueSnackbar } from 'notistack'
import dayjs from 'dayjs'
import 'dayjs/locale/es'

import { PasswordField } from './shared/CamposComunes'
import { validarCampos } from './shared/validaciones'
import { registrarPropietario } from '../../../api/propietarios/index'

// ─── Estado inicial ───────────────────────────────────────────────────────────

const INITIAL_FORM = {
    nombre_completo: '',
    correo: '',
    telefono: '',
    password: '',
    confirmPassword: '',
    fecha_nacimiento: null,
    aceptaTerminos: false,
}

const INITIAL_ERRORS = {
    nombre_completo: '', correo: '', telefono: '',
    pais: '', estado: '', fecha_nacimiento: '',
    password: '', confirmPassword: '',
}

export default function FormPropietario({ onVolver, onCompletado, onCargando }) {
    const [form, setForm] = useState(INITIAL_FORM)
    const [errores, setErrores] = useState(INITIAL_ERRORS)
    const [showPassword, setShowPassword] = useState(false)
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)

    const [country, setCountry] = useState(null)
    const [currentState, setCurrentState] = useState(null)
    const [countriesList, setCountriesList] = useState([])
    const [stateList, setStateList] = useState([])

    const [isRegistering, setIsRegistering] = useState(false)

    useEffect(() => {
        GetCountries().then(setCountriesList)
        setCountry(142) // México por defecto
    }, [])

    useEffect(() => {
        if (country) {
            GetState(parseInt(country)).then(setStateList)
            setCurrentState(null)
        } else {
            setStateList([])
        }
    }, [country])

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

    const handleFecha = (value) => {
        setForm(prev => ({ ...prev, fecha_nacimiento: value }))
        limpiarError('fecha_nacimiento')
    }

    const handleCountry = (_, newValue) => {
        setCountry(newValue ? newValue.id : null)
        setCurrentState(null)
        limpiarError('pais')
        limpiarError('estado')
    }

    const handleState = (_, newValue) => {
        setCurrentState(newValue ? newValue.id : null)
        limpiarError('estado')
    }

    // ── Submit ────────────────────────────────────────────────────────────────

    const handleSubmit = async () => {
        const erroresNuevos = validarCampos(
            {
                nombre_completo: form.nombre_completo,
                correo: form.correo,
                telefono: form.telefono,
                pais: country,
                estado: currentState,
                fecha_nacimiento: form.fecha_nacimiento,
                password: form.password,
                confirmPassword: form.confirmPassword,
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

        const selectedCountry = countriesList.find(c => c.id === country)
        const selectedState   = stateList.find(s => s.id === currentState)

        try {
            setIsRegistering(true)
            onCargando?.(true)

            const payload = {
                nombre_completo:  form.nombre_completo.trim(),
                correo:           form.correo.trim(),
                telefono:         form.telefono,
                fecha_nacimiento: dayjs(form.fecha_nacimiento).format('YYYY-MM-DD'),
                id_pais:          country,
                pais:             selectedCountry?.name ?? '',
                estado:           selectedState?.name  ?? '',
                id_estado:        currentState,
                password:         form.password,
            }

            const data = new FormData()
            Object.entries(payload).forEach(([k, v]) => data.append(k, v))

            const result = await registrarPropietario(data)

            if (!result.success) {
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
            {/* Nombre */}
            <TextField
                fullWidth
                label="Nombre completo *"
                name="nombre_completo"
                value={form.nombre_completo}
                onChange={handleChange}
                error={!!errores.nombre_completo}
                helperText={errores.nombre_completo}
                sx={{ mb: 2 }}
            />

            {/* Correo + Teléfono */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        fullWidth
                        label="Correo electrónico *"
                        name="correo"
                        type="email"
                        value={form.correo}
                        onChange={handleChange}
                        error={!!errores.correo}
                        helperText={errores.correo}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        fullWidth
                        label="Teléfono *"
                        name="telefono"
                        value={form.telefono}
                        onChange={handleTelefono}
                        error={!!errores.telefono}
                        helperText={errores.telefono}
                        inputProps={{ maxLength: 10, inputMode: 'numeric', pattern: '[0-9]*' }}
                    />
                </Grid>
            </Grid>

            {/* País + Estado */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Autocomplete
                        options={countriesList}
                        getOptionLabel={(o) => o.name}
                        value={countriesList.find(c => c.id === country) || null}
                        onChange={handleCountry}
                        renderInput={(params) => (
                            <TextField {...params} label="País *" error={!!errores.pais} helperText={errores.pais} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Autocomplete
                        options={stateList}
                        getOptionLabel={(o) => o.name}
                        value={stateList.find(s => s.id === currentState) || null}
                        onChange={handleState}
                        disabled={!country}
                        renderInput={(params) => (
                            <TextField {...params} label="Estado *" error={!!errores.estado} helperText={errores.estado} />
                        )}
                    />
                </Grid>
            </Grid>

            {/* Fecha de nacimiento */}
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                <DatePicker
                    label="Fecha de nacimiento *"
                    format="DD/MM/YYYY"
                    value={form.fecha_nacimiento}
                    onChange={handleFecha}
                    maxDate={dayjs().subtract(18, 'year')}
                    slotProps={{
                        textField: {
                            fullWidth: true,
                            sx: { mb: 2 },
                            error: !!errores.fecha_nacimiento,
                            helperText: errores.fecha_nacimiento,
                        },
                    }}
                />
            </LocalizationProvider>

            {/* Contraseñas */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <PasswordField
                        label="Contraseña *"
                        name="password"
                        value={form.password}
                        show={showPassword}
                        onToggle={() => setShowPassword(v => !v)}
                        onChange={handleChange}
                        error={!!errores.password}
                        helperText={errores.password}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <PasswordField
                        label="Confirmar contraseña *"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        show={showPasswordConfirm}
                        onToggle={() => setShowPasswordConfirm(v => !v)}
                        onChange={handleChange}
                        error={!!errores.confirmPassword}
                        helperText={errores.confirmPassword}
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
                {isRegistering ? 'Creando cuenta...' : 'Crear cuenta'}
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