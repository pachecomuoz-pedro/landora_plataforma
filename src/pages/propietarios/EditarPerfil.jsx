import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Container, Typography, Button, Avatar, Card,
    CardContent, TextField, IconButton, Alert,
    InputAdornment, Autocomplete, Tooltip, Chip,
} from '@mui/material';
import {
    ArrowBackRounded,
    SaveRounded,
    Visibility, VisibilityOff,
    PhotoCameraRounded,
    PersonRounded,
    EmailRounded,
    PhoneRounded,
    PublicRounded,
    LocationOnRounded,
    CakeRounded,
    LockRounded,
    CheckCircleRounded,
} from '@mui/icons-material';
import { GetCountries, GetState } from 'react-country-state-city';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

import { getInitials } from '../../utils/index';

import { useAuthStore } from '@store/authStore';
import { editarPropietario } from '../../api/propietarios/index';

/* ── Sección wrapper ──────────────────────────────────── */
function Section({ title, icon: Icon, children }) {
    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                mb: 3,
                overflow: 'visible',
            }}
        >
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 3 }}>
                    <Box
                        sx={{
                            width: 34, height: 34, borderRadius: 2,
                            bgcolor: 'rgba(26,74,58,0.08)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <Icon sx={{ fontSize: '1.05rem', color: 'primary.main' }} />
                    </Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: 'text.primary' }}>
                        {title}
                    </Typography>
                </Box>
                {children}
            </CardContent>
        </Card>
    );
}

/* ════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════ */
export default function EditarPerfil() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const user = useAuthStore(state => state.user);
    const { setUser } = useAuthStore()

    const [form, setForm] = useState(user);
    const [photoPreview, setPhotoPreview] = useState(user.foto);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [validationError, setValidationError] = useState('');
    const [success, setSuccess] = useState(false);

    const [countriesList, setCountriesList] = useState([]);
    const [stateList, setStateList] = useState([]);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedState, setSelectedState] = useState(null);

    /* Cargar países */
    useEffect(() => {
        GetCountries().then(setCountriesList);
    }, []);

    useEffect(() => {
        const country = countriesList.find(c => c.id === user.id_pais)
        setSelectedCountry(country)
    }, [countriesList]);

    /* Cargar estados cuando cambia el país */
    useEffect(() => {
        if (selectedCountry) {
            GetState(selectedCountry.id).then(setStateList);
            setSelectedState(null);
            setForm((p) => ({ ...p, estado: null }));
        } else {
            setStateList([]);
        }
    }, [selectedCountry]);

    useEffect(() => {
        const state = stateList.find(s => s.id === user.id_estado)
        setSelectedState(state)
    }, [stateList]);

    const handleChange = (e) => {
        setValidationError('');
        setSuccess(false);
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    };

    /* Foto */
    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForm((p) => ({ ...p, foto: file }));
        const reader = new FileReader();
        reader.onload = (ev) => setPhotoPreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleFecha = (value) => {
        setForm(prev => ({ ...prev, fechaNacimiento: value }))
        clearFieldError('fechaNacimiento')
    }

    /* Submit */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');

        if (form.password && form.password !== form.confirmPassword) {
            setValidationError('Las contraseñas no coinciden.');
            return;
        }
        if (form.password && form.password.length < 8) {
            setValidationError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        const { confirmPassword, ...payload } = form;
        payload.pais = selectedCountry?.name ?? null;
        payload.estado = selectedState?.name ?? null;
        payload.id_pais = selectedCountry?.id ?? null;
        payload.id_estado = selectedState?.id ?? null;

        window.scrollTo({ top: 0, behavior: 'smooth' });

        try {
            const data = new FormData();
            Object.keys(payload).forEach(function(key) {
                data.append(key, payload[key]);
            });

            const result = await editarPropietario(data, payload.id);

            if (!result.success) {
                setValidationError(result?.mensaje)
                return;
            }

            setSuccess(true);
            setUser(result.propietario)
            setForm(result.propietario)
        } catch (err) {
            // Axios: err.response?.data?.message suele traer el mensaje del backend
            const msg = err?.response?.data?.message ?? 'Ocurrió un error al editar la cuenta'
            setValidationError(msg)
        } finally {
            setValidationError(false)
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>

            {/* ══ NAVBAR ══════════════════════════════════════════ */}
            <Box
                component="header"
                sx={{
                    bgcolor: 'primary.main',
                    px: { xs: 2, md: 12 },
                    height: 65,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'sticky',
                    top: 0,
                    zIndex: 100,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                        sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <a href="/propietario">
                            <img
                                src="/images/logo-dark.svg"
                                alt="Landora Logo"
                                style={{ height: '40px', width: 'auto' }}
                            />
                        </a>
                    </Box>
                </Box>

                <Button
                    startIcon={<ArrowBackRounded />}
                    onClick={() => navigate(-1)}
                    sx={{
                        color: 'rgba(250,250,240,0.8)',
                        fontWeight: 600, fontSize: '0.82rem',
                        '&:hover': { color: '#FAFAF0', bgcolor: 'rgba(250,250,240,0.08)' },
                    }}
                >
                    Volver
                </Button>
            </Box>

            <Container maxWidth="md" sx={{ py: 5 }}>

                {/* Page header */}
                <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'secondary.main' }} />
                        <Typography variant="subtitle2" sx={{ color: 'text.secondary', letterSpacing: '0.1em' }}>
                            Mi cuenta
                        </Typography>
                    </Box>
                    <Typography variant="h2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        Editar Perfil
                    </Typography>
                </Box>

                {/* Alerts */}
                {success && (
                    <Alert
                        severity="success"
                        icon={<CheckCircleRounded />}
                        sx={{ mb: 3, borderRadius: 2 }}
                    >
                        Perfil actualizado correctamente.
                    </Alert>
                )}
                {validationError && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                        {validationError}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} noValidate>

                    {/* ── FOTO ─────────────────────────────────────── */}
                    <Card
                        elevation={0}
                        sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}
                    >
                        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                                {/* Avatar + upload button */}
                                <Box sx={{ position: 'relative' }}>
                                    <Avatar
                                        src={photoPreview}
                                        sx={{
                                            width: 90, height: 90,
                                            bgcolor: 'primary.main',
                                            fontFamily: 'Fraunces, Georgia, serif',
                                            fontSize: '1.8rem', fontWeight: 700,
                                            color: '#FAFAF0',
                                            border: '3px solid',
                                            borderColor: 'divider',
                                        }}
                                    >
                                        {!photoPreview && getInitials(user.nombre_completo)}
                                    </Avatar>

                                    <Tooltip title="Cambiar foto">
                                        <IconButton
                                            size="small"
                                            onClick={() => fileInputRef.current?.click()}
                                            sx={{
                                                position: 'absolute', bottom: -4, right: -4,
                                                bgcolor: 'secondary.main',
                                                width: 30, height: 30,
                                                '&:hover': { bgcolor: 'secondary.dark' },
                                                boxShadow: 2,
                                            }}
                                        >
                                            <PhotoCameraRounded sx={{ fontSize: '0.9rem', color: '#1A1A1A' }} />
                                        </IconButton>
                                    </Tooltip>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={handlePhotoChange}
                                    />
                                </Box>

                                {/* Info */}
                                <Box sx={{ flex: 1, minWidth: 180 }}>
                                    <Typography sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.3 }}>
                                        {form.nombre_completo || 'Tu nombre'}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.2 }}>
                                        Propietario · Landora
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        size="small"
                                        startIcon={<PhotoCameraRounded />}
                                        onClick={() => fileInputRef.current?.click()}
                                        sx={{ borderRadius: 50, fontSize: '0.78rem' }}
                                    >
                                        Subir foto
                                    </Button>
                                    {form.foto && (
                                        <Chip
                                            label={form.foto.name}
                                            size="small"
                                            sx={{ ml: 1.5, fontSize: '0.72rem', maxWidth: 160 }}
                                        />
                                    )}
                                </Box>

                                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem', maxWidth: 200 }}>
                                    JPG, PNG o WEBP · Máximo 5 MB · Recomendado 400×400 px
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* ── INFORMACIÓN PERSONAL ─────────────────────── */}
                    <Section title="Información personal" icon={PersonRounded}>
                        <TextField
                            fullWidth
                            label="Nombre completo"
                            name="nombre_completo"
                            value={form.nombre_completo}
                            onChange={handleChange}
                            required
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PersonRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
                        />

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
                            <TextField
                                fullWidth
                                label="Correo electrónico"
                                name="correo"
                                type="email"
                                value={form.correo}
                                onChange={handleChange}
                                required
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <EmailRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <TextField
                                fullWidth
                                label="Teléfono"
                                name="telefono"
                                type="tel"
                                value={form.telefono}
                                onChange={handleChange}
                                autoComplete="tel"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PhoneRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>

                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                label="Fecha de nacimiento"
                                value={dayjs(form.fecha_nacimiento)}
                                onChange={(newValue) => {
                                    handleChange(handleFecha);
                                }}
                                slotProps={{
                                textField: {
                                    fullWidth: true,
                                    InputProps: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                        <CakeRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                    },
                                },
                                }}
                            />
                        </LocalizationProvider>
                    </Section>

                    {/* ── UBICACIÓN ────────────────────────────────── */}
                    <Section title="Ubicación" icon={PublicRounded}>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                            <Autocomplete
                                options={countriesList}
                                getOptionLabel={(o) => o.name}
                                value={countriesList.find(c => c.id === selectedCountry?.id) || null}
                                onChange={(_, val) => {
                                    setSelectedCountry(val);
                                    setForm((p) => ({ ...p, pais: val?.name ?? null }));
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="País"
                                        InputProps={{
                                            ...params.InputProps,
                                            startAdornment: (
                                                <>
                                                    <InputAdornment position="start">
                                                        <PublicRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                                    </InputAdornment>
                                                    {params.InputProps.startAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                            />

                            <Autocomplete
                                options={stateList}
                                getOptionLabel={(o) => o.name}
                                value={stateList.find(s => s.id === selectedState?.id) || null}
                                disabled={!selectedCountry}
                                onChange={(_, val) => {
                                    setSelectedState(val);
                                    setForm((p) => ({ ...p, estado: val?.name ?? null }));
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Estado / Provincia"
                                        InputProps={{
                                            ...params.InputProps,
                                            startAdornment: (
                                                <>
                                                    <InputAdornment position="start">
                                                        <LocationOnRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                                    </InputAdornment>
                                                    {params.InputProps.startAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                            />
                        </Box>
                    </Section>

                    {/* ── SEGURIDAD ────────────────────────────────── */}
                    <Section title="Seguridad" icon={LockRounded}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: '0.85rem' }}>
                            Deja los campos vacíos si no deseas cambiar tu contraseña.
                        </Typography>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Nueva contraseña"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LockRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowPassword((v) => !v)}
                                                edge="end" size="small"
                                            >
                                                {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <TextField
                                fullWidth
                                label="Confirmar contraseña"
                                name="confirmPassword"
                                type={showConfirm ? 'text' : 'password'}
                                value={form.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                // error={Boolean(validationError && validationError.includes('contraseña'))}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LockRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowConfirm((v) => !v)}
                                                edge="end" size="small"
                                            >
                                                {showConfirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                    </Section>

                    {/* ── ACTION BUTTONS ───────────────────────────── */}
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                            gap: 2,
                            pt: 1,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Button
                            variant="outlined"
                            color="primary"
                            size="large"
                            onClick={() => navigate(-1)}
                            sx={{ borderRadius: 50, px: 3 }}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            size="large"
                            startIcon={<SaveRounded />}
                            sx={{ borderRadius: 50, px: 4, fontWeight: 700 }}
                        >
                            Guardar cambios
                        </Button>
                    </Box>

                </Box>
            </Container>
        </Box>
    );
}