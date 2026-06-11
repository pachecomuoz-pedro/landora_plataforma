import { useState, useEffect } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
    Grid, TextField, Button, Typography, Link,
    Box, FormControlLabel, Checkbox, Autocomplete,
    Divider, Paper, Alert,
} from '@mui/material'
import { PersonAddRounded, AssignmentIndRounded } from '@mui/icons-material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { GetCountries, GetState } from 'react-country-state-city'
import { enqueueSnackbar } from 'notistack'
import dayjs from 'dayjs'
import 'dayjs/locale/es'

import { PasswordField, DocumentUploadField } from './shared/CamposComunes'
import { validarCampos } from './shared/validaciones'
import { registrarValuador } from '../../../api/valuadores/registroApi';

// ─── Configuración de documentos ─────────────────────────────────────────────

const DOCS_CONFIG = [
    { key: 'ine',                   label: 'INE',                         accept: '.pdf,.jpg,.jpeg,.png' },
    { key: 'cedula',                label: 'Cédula profesional',          accept: '.pdf,.jpg,.jpeg,.png' },
    { key: 'constancia_fiscal',     label: 'Constancia situación fiscal', accept: '.pdf,.jpg,.jpeg,.png' },
    { key: 'comprobante_domicilio', label: 'Comprobante de domicilio',    accept: '.pdf,.jpg,.jpeg,.png' },
]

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
    ine: '', cedula: '', constancia_fiscal: '', comprobante_domicilio: '',
}

const INITIAL_DOCS = {
    ine: null, cedula: null,
    constancia_fiscal: null, comprobante_domicilio: null,
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function FormValuador({ onVolver, onCompletado, onCargando }) {
    const [form, setForm] = useState(INITIAL_FORM)
    const [errores, setErrores] = useState(INITIAL_ERRORS)
    const [docs, setDocs] = useState(INITIAL_DOCS)
    const [showPassword, setShowPassword] = useState(false)
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)

    const [country, setCountry] = useState(null)
    const [currentState, setCurrentState] = useState(null)
    const [countriesList, setCountriesList] = useState([])
    const [stateList, setStateList] = useState([])

    const [isRegistering, setIsRegistering] = useState(false)

    useEffect(() => {
        GetCountries().then(setCountriesList)
        setCountry(142)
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

    const handleDocChange = (docKey, file) => {
        setDocs(prev => ({ ...prev, [docKey]: file }))
        limpiarError(docKey)
    }

    const handleDocRemove = (docKey) => {
        setDocs(prev => ({ ...prev, [docKey]: null }))
    }

    // ── Submit ────────────────────────────────────────────────────────────────

    const handleSubmit = async () => {
        const erroresNuevos = validarCampos(
            {
                nombre_completo:        form.nombre_completo,
                correo:                 form.correo,
                telefono:               form.telefono,
                pais:                   country,
                estado:                 currentState,
                fecha_nacimiento:       form.fecha_nacimiento,
                password:               form.password,
                confirmPassword:        form.confirmPassword,
                // documentos
                ine:                    docs.ine,
                cedula:                 docs.cedula,
                constancia_fiscal:      docs.constancia_fiscal,
                comprobante_domicilio:  docs.comprobante_domicilio,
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
                nombre_completo:       form.nombre_completo.trim(),
                correo:                form.correo.trim(),
                telefono:              form.telefono,
                password:              form.password,
                fecha_nacimiento:      dayjs(form.fecha_nacimiento).format('YYYY-MM-DD'),
                pais:                  selectedCountry?.name ?? '',
                estado:                selectedState?.name  ?? '',
                id_pais:               country,
                id_estado:             currentState,
                activo:                false,
                ine:                   docs.ine,
                cedula:                docs.cedula,
                constancia_fiscal:     docs.constancia_fiscal,
                comprobante_domicilio: docs.comprobante_domicilio,
            }

            const result = await registrarValuador(payload)

            if (!result?.success) {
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
            <Alert severity="info" icon={<AssignmentIndRounded />} sx={{ mb: 3 }}>
                Tu cuenta quedará <strong>pendiente de aprobación</strong> hasta que el equipo de Landora valide tus documentos.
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

            {/* País + Estado */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Autocomplete
                        options={countriesList} getOptionLabel={(o) => o.name}
                        value={countriesList.find(c => c.id === country) || null}
                        onChange={handleCountry}
                        renderInput={(params) => (
                            <TextField {...params} label="País *" error={!!errores.pais} helperText={errores.pais} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Autocomplete
                        options={stateList} getOptionLabel={(o) => o.name}
                        value={stateList.find(s => s.id === currentState) || null}
                        onChange={handleState} disabled={!country}
                        renderInput={(params) => (
                            <TextField {...params} label="Estado *" error={!!errores.estado} helperText={errores.estado} />
                        )}
                    />
                </Grid>
            </Grid>

            {/* Fecha de nacimiento */}
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                <DatePicker
                    label="Fecha de nacimiento *" format="DD/MM/YYYY"
                    value={form.fecha_nacimiento} onChange={handleFecha}
                    maxDate={dayjs().subtract(18, 'year')}
                    slotProps={{
                        textField: {
                            fullWidth: true, sx: { mb: 2 },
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

            {/* Documentos requeridos */}
            <Paper variant="outlined" sx={{ p: 2.5, mb: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Typography variant="subtitle2" fontWeight={700} mb={2}>
                    Documentos requeridos
                </Typography>
                <Grid container spacing={2}>
                    {DOCS_CONFIG.map(({ key, label, accept }) => (
                        <Grid size={{ xs: 12, sm: 6 }} key={key}>
                            <DocumentUploadField
                                docKey={key} label={label} accept={accept}
                                file={docs[key]} error={errores[key]}
                                onChange={handleDocChange}
                                onRemove={() => handleDocRemove(key)}
                            />
                        </Grid>
                    ))}
                </Grid>
            </Paper>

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
                {isRegistering ? 'Creando cuenta...' : 'Crear cuenta como valuador'}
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