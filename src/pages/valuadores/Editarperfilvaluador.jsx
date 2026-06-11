import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Container, Typography, Button, Avatar, Card, CardContent,
    TextField, IconButton, Alert, InputAdornment
} from '@mui/material';
import {
    ArrowBackRounded, SaveRounded,
    Visibility, VisibilityOff,
    PersonRounded, EmailRounded, PhoneRounded, LockRounded,
    CheckCircleRounded
} from '@mui/icons-material';

import { useAuthStore } from '@store/authStore';
import { editarValuador } from '../../api/valuadores/index';

/* ── Sección wrapper ─────────────────────────────────────── */
function Section({ title, icon: Icon, children }) {
    return (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 3 }}>
                    <Box sx={{
                        width: 34, height: 34, borderRadius: 2,
                        bgcolor: 'rgba(26,74,58,0.08)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Icon sx={{ fontSize: '1.05rem', color: 'primary.main' }} />
                    </Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {title}
                    </Typography>
                </Box>
                {children}
            </CardContent>
        </Card>
    );
}

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════════ */
export default function EditarPerfilValuador() {
    const navigate = useNavigate();
    const fileInputRef = React.useRef(null);
    const user = useAuthStore(state => state.user);
    const { setUser } = useAuthStore()

    const [form, setForm] = useState(user);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        setError('');
        setSuccess(false);
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoFile(file);
        const reader = new FileReader();
        reader.onload = (ev) => setPhotoPreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (form.password && form.password !== form.confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        if (form.password && form.password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        const { confirmPassword, ...payload } = form;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        try {
            const data = new FormData();
            Object.keys(payload).forEach(function(key) {
                data.append(key, payload[key]);
            });

            const result = await editarValuador(data, payload.id);

            if (!result.success) {
                setError(result?.mensaje)
                return;
            }

            setSuccess(true);
            setUser(result.valuador)
            setForm(result.valuador)
        } catch (err) {
            const msg = err?.response?.data?.message ?? 'Ocurrió un error al editar la cuenta'
            setError(msg)
        } finally {
            setError(false)
        }
    };

    const initials = form.nombre_completo
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0] ?? '')
        .join('')
        .toUpperCase();

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>

            {/* ══ NAVBAR ════════════════════════════════════════════ */}
            <Box component="header" sx={{
                bgcolor: 'primary.main', px: { xs: 2, md: 12 }, height: 60,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                position: 'sticky', top: 0, zIndex: 100,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <a href="/valuador">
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
                        color: 'rgba(250,250,240,0.8)', fontWeight: 600, fontSize: '0.82rem',
                        '&:hover': { color: '#FAFAF0', bgcolor: 'rgba(250,250,240,0.08)' },
                    }}
                >
                    Volver al Dashboard
                </Button>
            </Box>

            <Container maxWidth="sm" sx={{ py: 5 }}>

                {/* Page header */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        Editar Perfil
                    </Typography>
                </Box>

                {/* Alerts */}
                {success && (
                    <Alert severity="success" icon={<CheckCircleRounded />} sx={{ mb: 3, borderRadius: 2 }}>
                        Perfil actualizado correctamente.
                    </Alert>
                )}
                {error && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} noValidate>

                    {/* ── FOTO ─────────────────────────────────────────── */}
                    <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
                        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                                <Box sx={{ position: 'relative' }}>
                                    <Avatar
                                        src={photoPreview}
                                        sx={{
                                            width: 88, height: 88,
                                            bgcolor: 'primary.main',
                                            fontFamily: 'Fraunces, Georgia, serif',
                                            fontSize: '1.8rem', fontWeight: 700, color: '#FAFAF0',
                                            border: '3px solid', borderColor: 'divider',
                                        }}
                                    >
                                        {!photoPreview && initials}
                                    </Avatar>
                                    {/* <IconButton
                                        size="small"
                                        onClick={() => fileInputRef.current?.click()}
                                        sx={{
                                            position: 'absolute', bottom: -4, right: -4,
                                            bgcolor: 'secondary.main', width: 28, height: 28,
                                            '&:hover': { bgcolor: 'secondary.dark' }, boxShadow: 2,
                                        }}
                                    >
                                        <PhotoCameraRounded sx={{ fontSize: '0.85rem', color: '#1A1A1A' }} />
                                    </IconButton> */}
                                    <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
                                </Box>

                                <Box sx={{ flex: 1, minWidth: 160 }}>
                                    <Typography sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.3 }}>
                                        {form.nombre_completo || 'Tu nombre'}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                                        Valuador · Landora
                                    </Typography>
                                    {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                                        <Button
                                            variant="outlined" color="primary" size="small"
                                            startIcon={<PhotoCameraRounded />}
                                            onClick={() => fileInputRef.current?.click()}
                                            sx={{ borderRadius: 50, fontSize: '0.78rem' }}
                                        >
                                            Subir foto
                                        </Button>
                                        {photoFile && (
                                            <Chip label={photoFile.name} size="small" sx={{ fontSize: '0.72rem', maxWidth: 150 }} />
                                        )}
                                    </Box> */}
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* ── INFORMACIÓN PERSONAL ─────────────────────────── */}
                    <Section title="Información personal" icon={PersonRounded}>
                        <TextField
                            fullWidth required
                            label="Nombre completo"
                            name="nombre_completo"
                            value={form.nombre_completo}
                            onChange={handleChange}
                            autoComplete="name"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PersonRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
                        />

                        <TextField
                            fullWidth required
                            label="Correo electrónico"
                            name="correo"
                            type="email"
                            value={form.correo}
                            onChange={handleChange}
                            autoComplete="email"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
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
                    </Section>

                    {/* ── SEGURIDAD ─────────────────────────────────────── */}
                    <Section title="Seguridad" icon={LockRounded}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: '0.85rem' }}>
                            Deja los campos vacíos si no deseas cambiar tu contraseña.
                        </Typography>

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
                                        <IconButton onClick={() => setShowPassword((v) => !v)} edge="end" size="small">
                                            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
                        />

                        <TextField
                            fullWidth
                            label="Confirmar contraseña"
                            name="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            value={form.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            error={Boolean(error && error.includes('contraseña'))}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockRounded sx={{ fontSize: '1rem', color: 'text.secondary' }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowConfirm((v) => !v)} edge="end" size="small">
                                            {showConfirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Section>

                    {/* ── ACTIONS ──────────────────────────────────────── */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 1, flexWrap: 'wrap' }}>
                        <Button
                            variant="outlined" color="primary" size="large"
                            onClick={() => navigate(-1)}
                            sx={{ borderRadius: 50, px: 3 }}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit" variant="contained" color="primary" size="large"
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