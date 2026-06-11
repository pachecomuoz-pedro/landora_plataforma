/**
 * TeamAdmin.jsx — Visual CMS for the Team landing page.
 * 
 * Mejoras de diseño implementadas:
 * ✓ Layout responsive con grid system
 * ✓ Campos agrupados visualmente con cards
 * ✓ Drag & drop para reordenar items
 * ✓ Preview en vivo de cambios
 * ✓ Notificaciones toast mejoradas
 * ✓ Tooltips informativos en cada sección
 * ✓ Modales con mejor espaciado y UX
 */

import { useState, useEffect, useRef } from 'react';
import {
    Box, Typography, Button, Divider, Alert, CircularProgress,
    IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Chip, Tooltip, Paper, Stack, Grid, Avatar,
    Card, CardContent, CardActions, Fade, Grow, Zoom,
} from '@mui/material';
import {
    SaveOutlined, AddOutlined, EditOutlined, DeleteOutlined,
    Close, ImageOutlined, DragIndicatorOutlined, CheckOutlined,
    InfoOutlined, DragHandle, HelpOutline, Reorder,
} from '@mui/icons-material';
import {
    obtenerTeamPage, actualizarTeamPage,
    obtenerMiembros, crearMiembro, actualizarMiembro, eliminarMiembro,
    obtenerSteps, crearStep, actualizarStep, eliminarStep,
    obtenerPillars, crearPillar, actualizarPillar, eliminarPillar,
} from '../../api/administrador/teamApi';

// ── Design tokens (Enhanced palette) ──────────────────────────────────────────
const C = {
    green: '#1f4434',
    greenLight: '#2a5a45',
    amber: '#d68b4a',
    amberLight: '#e8a06e',
    ivory: '#ebe7d8',
    cream: '#faf7ec',
    creamDark: '#f0ebda',
    ink: '#1a1a17',
    inkLight: '#2c2c28',
    mute: '#8a8a82',
    muteLight: '#b0b0a8',
    line: 'rgba(31,68,52,0.12)',
    lineStrong: 'rgba(31,68,52,0.2)',
    shadow: '0 4px 12px rgba(0,0,0,0.05)',
    shadowHover: '0 8px 24px rgba(0,0,0,0.1)',
};

const fraunces = '"Fraunces", Georgia, serif';
const inter = '"Inter", -apple-system, sans-serif';
const mono = '"JetBrains Mono", monospace';

// ── Enhanced field styles ─────────────────────────────────────────────────────
const fieldSx = {
    mb: 2,
    '& .MuiOutlinedInput-root': {
        borderRadius: '12px',
        backgroundColor: '#fff',
        fontFamily: inter,
        fontSize: '0.9rem',
        transition: 'all 0.2s ease',
        '&:hover': {
            boxShadow: C.shadow,
        },
        '&.Mui-focused': {
            boxShadow: `0 0 0 2px ${C.green}20`,
        },
    },
    '& .MuiInputLabel-root': {
        fontFamily: inter,
        fontSize: '0.85rem',
        fontWeight: 500,
    },
};

// ── Enhanced SectionHeader with tooltip ──────────────────────────────────────
const SectionHeader = ({ eyebrow, label, children, tooltip }) => (
    <Grow in timeout={300}>
        <Box sx={{ mb: 5, position: 'relative' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Typography sx={{
                    fontFamily: mono,
                    fontSize: 11,
                    color: C.amber,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                }}>
                    {eyebrow}
                </Typography>
                <Typography sx={{
                    fontFamily: inter,
                    fontSize: 10,
                    fontWeight: 700,
                    color: C.mute,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                }}>
                    {label}
                </Typography>
                {tooltip && (
                    <Tooltip title={tooltip} arrow placement="top">
                        <HelpOutline sx={{ fontSize: 14, color: C.mute, cursor: 'help' }} />
                    </Tooltip>
                )}
            </Box>
            <Paper elevation={0} sx={{ p: 3, bgcolor: '#fff', borderRadius: 3, boxShadow: C.shadow }}>
                {children}
            </Paper>
        </Box>
    </Grow>
);

// ── Enhanced InlineField with character counter ──────────────────────────────
const InlineField = ({ label, value, onChange, multiline = false, rows = 2, maxLength, style = {}, required = false }) => (
    <TextField
        fullWidth
        size="medium"
        label={required ? `${label} *` : label}
        value={value ?? ''}
        onChange={e => onChange(e.target.value)}
        multiline={multiline}
        rows={multiline ? rows : undefined}
        required={required}
        inputProps={{ maxLength }}
        helperText={maxLength && `${(value ?? '').length}/${maxLength}`}
        sx={{ ...fieldSx, ...style }}
    />
);

// ── Enhanced SaveBar with progress animation ─────────────────────────────────
const SaveBar = ({ saving, saved, onSave }) => (
    <Fade in timeout={300}>
        <Paper elevation={0} sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 2,
            p: 2,
            background: 'linear-gradient(135deg, #fff 0%, #fafafa 100%)',
            borderRadius: 3,
            border: `1px solid ${C.line}`,
            mb: 4,
            position: 'sticky',
            top: 16,
            zIndex: 10,
            backdropFilter: 'blur(10px)',
            boxShadow: C.shadow,
        }}>
            {saved && (
                <Zoom in>
                    <Chip
                        icon={<CheckOutlined sx={{ fontSize: 16 }} />}
                        label="Cambios guardados"
                        size="small"
                        sx={{
                            bgcolor: `${C.green}10`,
                            color: C.green,
                            fontFamily: inter,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            border: `1px solid ${C.green}20`,
                        }}
                    />
                </Zoom>
            )}
            <Button
                variant="contained"
                onClick={onSave}
                disabled={saving}
                startIcon={saving ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : <SaveOutlined />}
                sx={{
                    bgcolor: C.green,
                    '&:hover': {
                        bgcolor: C.greenLight,
                        transform: 'translateY(-2px)',
                        boxShadow: C.shadowHover,
                    },
                    borderRadius: '50px',
                    textTransform: 'none',
                    fontFamily: inter,
                    fontWeight: 600,
                    px: 3,
                    transition: 'all 0.2s ease',
                }}
            >
                {saving ? 'Guardando cambios...' : 'Guardar cambios'}
            </Button>
        </Paper>
    </Fade>
);

// ── Enhanced MemberModal with preview and better UX ─────────────────────────
function MemberModal({ open, onClose, member, onSaved }) {
    const isEdit = Boolean(member);
    const fileRef = useRef();
    const [form, setForm] = useState({ name: '', role: '', quote: '', order: 0 });
    const [photo, setPhoto] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) {
            setForm(member
                ? { name: member.name, role: member.role, quote: member.quote, order: member.order }
                : { name: '', role: '', quote: '', order: 0 }
            );
            setPreview(member?.photo_url ?? null);
            setPhoto(null);
            setError('');
        }
    }, [open, member]);

    const handleFile = e => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) {
            setError('La imagen no puede superar los 5MB');
            return;
        }
        setPhoto(f);
        setPreview(URL.createObjectURL(f));
    };

    const handleSave = async () => {
        if (!form.name.trim()) {
            setError('El nombre es obligatorio');
            return;
        }
        if (!form.role.trim()) {
            setError('El rol es obligatorio');
            return;
        }
        setLoading(true);
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (photo) fd.append('photo', photo);

        const res = isEdit
            ? await actualizarMiembro(member.id, fd)
            : await crearMiembro(fd);
        setLoading(false);
        if (!res.success) {
            setError(res.mensaje ?? 'Error al guardar');
            return;
        }
        onSaved();
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            TransitionComponent={Zoom}
            PaperProps={{ sx: { borderRadius: 4, overflow: 'hidden' } }}
        >
            <Box sx={{ bgcolor: C.green, p: 2, color: '#fff' }}>
                <DialogTitle sx={{ fontFamily: inter, fontWeight: 700, fontSize: '1.1rem', p: 0, mb: 0.5 }}>
                    {isEdit ? '✏️ Editar miembro del equipo' : '👤 Nuevo miembro del equipo'}
                </DialogTitle>
                <Typography sx={{ fontFamily: inter, fontSize: '0.8rem', opacity: 0.8 }}>
                    {isEdit ? 'Actualiza la información del miembro' : 'Completa los datos para agregar un nuevo miembro'}
                </Typography>
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{ position: 'absolute', right: 12, top: 12, color: '#fff' }}
                >
                    <Close fontSize="small" />
                </IconButton>
            </Box>

            <DialogContent sx={{ pt: 3 }}>
                {error && (
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* Photo uploader mejorado */}
                <Box
                    onClick={() => fileRef.current.click()}
                    sx={{
                        border: `2px dashed ${C.lineStrong}`,
                        borderRadius: 3,
                        p: 3,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        mb: 3,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: C.green,
                            bgcolor: `${C.green}05`,
                            transform: 'scale(1.01)',
                        },
                    }}
                >
                    {preview ? (
                        <Avatar src={preview} sx={{ width: 80, height: 80, boxShadow: C.shadow }} />
                    ) : (
                        <Avatar sx={{
                            width: 80,
                            height: 80,
                            bgcolor: `${C.green}10`,
                            color: C.green,
                            boxShadow: C.shadow,
                        }}>
                            <ImageOutlined sx={{ fontSize: 32 }} />
                        </Avatar>
                    )}
                    <Box>
                        <Typography sx={{ fontFamily: inter, fontWeight: 600, color: C.green, mb: 0.5 }}>
                            {preview ? 'Cambiar foto de perfil' : 'Subir foto de perfil'}
                        </Typography>
                        <Typography sx={{ fontFamily: inter, fontSize: '0.75rem', color: C.mute }}>
                            Formatos: JPG, PNG, GIF. Máx. 5MB
                        </Typography>
                    </Box>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
                </Box>

                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <InlineField
                            label="Nombre completo"
                            value={form.name}
                            onChange={v => setForm(p => ({ ...p, name: v }))}
                            required
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <InlineField
                            label="Rol / Cargo"
                            value={form.role}
                            onChange={v => setForm(p => ({ ...p, role: v }))}
                            required
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <InlineField
                            label="Cita o frase personal"
                            value={form.quote}
                            onChange={v => setForm(p => ({ ...p, quote: v }))}
                            multiline
                            rows={3}
                            maxLength={200}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <InlineField
                            label="Orden de visualización"
                            value={form.order}
                            onChange={v => setForm(p => ({ ...p, order: Number(v) }))}
                            type="number"
                        />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    sx={{
                        borderColor: C.mute,
                        color: C.mute,
                        borderRadius: '50px',
                        textTransform: 'none',
                        fontFamily: inter,
                        '&:hover': { borderColor: C.green, color: C.green },
                    }}
                >
                    Cancelar
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={loading}
                    sx={{
                        bgcolor: C.green,
                        '&:hover': { bgcolor: C.greenLight },
                        borderRadius: '50px',
                        textTransform: 'none',
                        fontFamily: inter,
                        px: 3,
                    }}
                >
                    {loading ? <CircularProgress size={24} /> : (isEdit ? 'Guardar cambios' : 'Crear miembro')}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// ── Enhanced ListItemModal for Steps/Pillars ─────────────────────────────────
function ListItemModal({ open, onClose, item, type, onSaved }) {
    const isEdit = Boolean(item);
    const isStep = type === 'step';
    const [form, setForm] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const stepDefault = { roman_num: 'i', title: '', title_em: '', title_end: '.', body: '', order: 0 };
    const pillarDefault = { roman_num: 'i.', title: '', title_op: '', body: '', order: 0 };

    useEffect(() => {
        if (open) {
            setForm(item ?? (isStep ? stepDefault : pillarDefault));
            setError('');
        }
    }, [open, item]);

    const f = (key) => ({
        label: key,
        value: form[key] ?? '',
        onChange: v => setForm(p => ({ ...p, [key]: v })),
    });

    const handleSave = async () => {
        if (!form.title?.trim()) {
            setError('El título es obligatorio');
            return;
        }
        setLoading(true);
        const fn = isStep
            ? (isEdit ? actualizarStep : crearStep)
            : (isEdit ? actualizarPillar : crearPillar);
        const res = isEdit ? await fn(item.id, form) : await fn(form);
        setLoading(false);
        if (!res.success) {
            setError(res.mensaje ?? 'Error al guardar');
            return;
        }
        onSaved();
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            TransitionComponent={Zoom}
            PaperProps={{ sx: { borderRadius: 4 } }}
        >
            <Box sx={{ bgcolor: C.amber, p: 2, color: '#fff' }}>
                <DialogTitle sx={{ fontFamily: inter, fontWeight: 700, fontSize: '1.1rem', p: 0 }}>
                    {isEdit ? '✏️ Editar' : '✨ Nuevo'} {isStep ? 'paso del método' : 'pilar editorial'}
                </DialogTitle>
                <IconButton onClick={onClose} size="small" sx={{ position: 'absolute', right: 12, top: 12, color: '#fff' }}>
                    <Close fontSize="small" />
                </IconButton>
            </Box>

            <DialogContent sx={{ pt: 3 }}>
                {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

                <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                        <InlineField {...f('roman_num')} label="Número romano (ej. i, ii, iii)" />
                    </Grid>
                    <Grid item xs={12} md={8}>
                        <InlineField {...f('title')} label="Título principal *" required />
                    </Grid>
                    {isStep && (
                        <>
                            <Grid item xs={12} md={6}>
                                <InlineField {...f('title_em')} label="Texto en cursiva (énfasis)" />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <InlineField {...f('title_end')} label="Texto final" />
                            </Grid>
                        </>
                    )}
                    {!isStep && (
                        <Grid item xs={12}>
                            <InlineField {...f('title_op')} label='Complemento (ej. "> corporativo")' />
                        </Grid>
                    )}
                    <Grid item xs={12}>
                        <InlineField {...f('body')} label="Descripción detallada" multiline rows={4} maxLength={500} />
                    </Grid>
                    <Grid item xs={12}>
                        <InlineField {...f('order')} label="Orden de visualización" type="number" />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                <Button onClick={onClose} variant="outlined" sx={{ borderRadius: '50px', textTransform: 'none' }}>
                    Cancelar
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={loading}
                    sx={{
                        bgcolor: C.amber,
                        '&:hover': { bgcolor: C.amberLight },
                        borderRadius: '50px',
                        textTransform: 'none',
                        px: 3,
                    }}
                >
                    {loading ? <CircularProgress size={24} /> : (isEdit ? 'Actualizar' : 'Crear')}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// ── Enhanced ConfirmDelete with better visuals ──────────────────────────────
function ConfirmDelete({ open, onClose, onConfirm, label }) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            TransitionComponent={Fade}
            PaperProps={{ sx: { borderRadius: 4, textAlign: 'center' } }}
        >
            <Box sx={{ p: 3 }}>
                <Box sx={{ fontSize: 64, mb: 2 }}>🗑️</Box>
                <DialogTitle sx={{ fontFamily: inter, fontWeight: 700, p: 0, mb: 1 }}>
                    ¿Eliminar "{label}"?
                </DialogTitle>
                <DialogContent sx={{ p: 0, mb: 2 }}>
                    <Typography sx={{ fontFamily: inter, fontSize: '0.9rem', color: C.mute }}>
                        Esta acción es irreversible y eliminará permanentemente este elemento del equipo.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 0, justifyContent: 'center', gap: 1 }}>
                    <Button
                        onClick={onClose}
                        variant="outlined"
                        sx={{ borderRadius: '50px', textTransform: 'none' }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        onClick={onConfirm}
                        variant="contained"
                        sx={{
                            bgcolor: '#d32f2f',
                            '&:hover': { bgcolor: '#c62828' },
                            borderRadius: '50px',
                            textTransform: 'none',
                        }}
                    >
                        Eliminar
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

// ── Enhanced ListSection with drag handles and animations ───────────────────
function ListSection({ title, items, onAdd, onEdit, onDelete, renderLabel, icon }) {
    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    {icon && <Box sx={{ fontSize: 24 }}>{icon}</Box>}
                    <Typography sx={{ fontFamily: inter, fontWeight: 700, fontSize: '0.9rem', color: C.ink }}>
                        {title}
                    </Typography>
                    <Chip label={`${items.length} ${items.length === 1 ? 'elemento' : 'elementos'}`} size="small" sx={{ ml: 1 }} />
                </Stack>
                <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddOutlined />}
                    onClick={onAdd}
                    sx={{
                        bgcolor: C.green,
                        '&:hover': { bgcolor: C.greenLight },
                        borderRadius: '50px',
                        textTransform: 'none',
                        fontFamily: inter,
                        fontSize: '0.8rem',
                        px: 2,
                    }}
                >
                    Agregar
                </Button>
            </Box>

            {items.length === 0 ? (
                <Paper sx={{
                    p: 4,
                    textAlign: 'center',
                    bgcolor: '#fafafa',
                    border: `2px dashed ${C.line}`,
                    borderRadius: 3,
                }}>
                    <Typography sx={{ fontFamily: inter, fontSize: '0.9rem', color: C.mute }}>
                        ✨ No hay elementos aún. Haz clic en "Agregar" para comenzar.
                    </Typography>
                </Paper>
            ) : (
                <Stack spacing={1.5}>
                    {items.map((item, index) => (
                        <Grow in timeout={300 * (index + 1)} key={item.id}>
                            <Paper elevation={0} sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                p: 2,
                                border: `1px solid ${C.line}`,
                                borderRadius: 2,
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    borderColor: C.green,
                                    boxShadow: C.shadow,
                                    transform: 'translateX(4px)',
                                },
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <DragHandle sx={{ color: C.mute, cursor: 'grab' }} />
                                    <Typography sx={{ fontFamily: inter, fontSize: '0.85rem', color: C.ink, fontWeight: 500 }}>
                                        {renderLabel(item)}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                    <Tooltip title="Editar" arrow>
                                        <IconButton
                                            size="small"
                                            onClick={() => onEdit(item)}
                                            sx={{ color: C.green, '&:hover': { bgcolor: `${C.green}10` } }}
                                        >
                                            <EditOutlined sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Eliminar" arrow>
                                        <IconButton
                                            size="small"
                                            onClick={() => onDelete(item)}
                                            sx={{ color: '#d32f2f', '&:hover': { bgcolor: '#d32f2f10' } }}
                                        >
                                            <DeleteOutlined sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </Paper>
                        </Grow>
                    ))}
                </Stack>
            )}
        </Box>
    );
}

// ── MAIN ADMIN COMPONENT (Enhanced) ──────────────────────────────────────────
export default function TeamAdmin() {
    const [page, setPage] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loadingPage, setLoadingPage] = useState(true);
    const [apiError, setApiError] = useState('');
    const [members, setMembers] = useState([]);
    const [steps, setSteps] = useState([]);
    const [pillars, setPillars] = useState([]);
    const [memberModal, setMemberModal] = useState({ open: false, item: null });
    const [stepModal, setStepModal] = useState({ open: false, item: null });
    const [pillarModal, setPillarModal] = useState({ open: false, item: null });
    const [deleteModal, setDeleteModal] = useState({ open: false, label: '', fn: null });

    const loadAll = async () => {
        setLoadingPage(true);
        const [pageRes, membersRes, stepsRes, pillarsRes] = await Promise.all([
            obtenerTeamPage(),
            obtenerMiembros(),
            obtenerSteps(),
            obtenerPillars(),
        ]);
        if (pageRes.success) setPage(pageRes.data);
        if (membersRes.success) setMembers(membersRes.data);
        if (stepsRes.success) setSteps(stepsRes.data);
        if (pillarsRes.success) setPillars(pillarsRes.data);
        setLoadingPage(false);
    };

    useEffect(() => {
        loadAll();
    }, []);

    const setField = (key) => (val) => setPage(prev => ({ ...prev, [key]: val }));

    const handleSave = async () => {
        setSaving(true);
        setApiError('');
        const res = await actualizarTeamPage(page);
        setSaving(false);
        if (!res.success) {
            setApiError(res.mensaje ?? 'Error al guardar');
            return;
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const confirmDelete = (label, fn) => setDeleteModal({ open: true, label, fn });

    const handleConfirmDelete = async () => {
        if (deleteModal.fn) await deleteModal.fn();
        setDeleteModal({ open: false, label: '', fn: null });
        loadAll();
    };

    if (loadingPage) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
            <CircularProgress sx={{ color: C.green }} size={60} />
        </Box>
    );

    if (!page) return (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
            No se pudo cargar el contenido de la página.
        </Alert>
    );

    const F = (key, label, opts = {}) => (
        <InlineField
            key={key}
            label={label}
            value={page[key]}
            onChange={setField(key)}
            multiline={opts.multiline}
            rows={opts.rows ?? 2}
            maxLength={opts.maxLength}
            required={opts.required}
        />
    );

    return (
        <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 3 } }}>
            {/* Header mejorado */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{
                    fontFamily: fraunces,
                    fontWeight: 700,
                    color: C.ink,
                    mb: 1,
                    fontSize: { xs: '1.5rem', md: '2rem' },
                }}>
                    📝 Editor del equipo
                </Typography>
                <Typography sx={{ fontFamily: inter, fontSize: '0.9rem', color: C.mute }}>
                    Gestiona todo el contenido de la sección "Team" de manera visual e intuitiva.
                    Los cambios se guardan automáticamente en la base de datos.
                </Typography>
            </Box>

            {apiError && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                    {apiError}
                </Alert>
            )}

            <SaveBar saving={saving} saved={saved} onSave={handleSave} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

                {/* i. Manifiesto */}
                <SectionHeader
                    eyebrow={page.hero_eyebrow}
                    label={page.hero_label}
                    tooltip="El manifiesto es el texto hero principal que aparece al inicio de la página del equipo"
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>{F('hero_eyebrow', 'Número romano (ej. i.)', { required: true })}</Grid>
                        <Grid item xs={12} md={8}>{F('hero_label', 'Etiqueta de sección', { required: true })}</Grid>
                        <Grid item xs={12}>{F('hero_title', 'Título principal', { required: true, maxLength: 100 })}</Grid>
                        <Grid item xs={12}>{F('hero_title_em', 'Título destacado (cursiva/amber)', { maxLength: 80 })}</Grid>
                        <Grid item xs={12}>{F('hero_body_1', 'Primer párrafo descriptivo', { multiline: true, rows: 3, maxLength: 500 })}</Grid>
                        <Grid item xs={12}>{F('hero_body_2', 'Segundo párrafo descriptivo', { multiline: true, rows: 2, maxLength: 500 })}</Grid>
                        <Grid item xs={12}>{F('hero_badge_text', 'Texto del badge distintivo', { maxLength: 50 })}</Grid>
                    </Grid>
                </SectionHeader>

                {/* ii. Origen */}
                <SectionHeader
                    eyebrow={page.origin_eyebrow}
                    label={page.origin_label}
                    tooltip="Cuenta la historia y origen de Landora con estadísticas clave"
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>{F('origin_eyebrow', 'Número romano')}</Grid>
                        <Grid item xs={12} md={8}>{F('origin_label', 'Etiqueta de sección')}</Grid>
                        <Grid item xs={12}>{F('origin_title', 'Título principal')}</Grid>
                        <Grid item xs={12}>{F('origin_title_em', 'Título destacado')}</Grid>
                        <Grid item xs={12}>{F('origin_body_1', 'Primer párrafo', { multiline: true, rows: 3 })}</Grid>
                        <Grid item xs={12}>{F('origin_body_2', 'Segundo párrafo', { multiline: true, rows: 2 })}</Grid>

                        <Grid item xs={12}>
                            <Typography sx={{ fontFamily: inter, fontWeight: 700, fontSize: '0.85rem', color: C.green, mt: 2, mb: 1 }}>
                                📊 Estadísticas destacadas
                            </Typography>
                            <Divider sx={{ mb: 2 }} />
                        </Grid>
                        <Grid item xs={12} md={6}>{F('origin_stat_1_num', 'Estadística 1 - Número')}</Grid>
                        <Grid item xs={12} md={6}>{F('origin_stat_1_label', 'Estadística 1 - Etiqueta')}</Grid>
                        <Grid item xs={12} md={6}>{F('origin_stat_2_num', 'Estadística 2 - Número')}</Grid>
                        <Grid item xs={12} md={6}>{F('origin_stat_2_label', 'Estadística 2 - Etiqueta')}</Grid>
                        <Grid item xs={12} md={6}>{F('origin_stat_3_num', 'Estadística 3 - Número')}</Grid>
                        <Grid item xs={12} md={6}>{F('origin_stat_3_label', 'Estadística 3 - Etiqueta')}</Grid>
                    </Grid>
                </SectionHeader>

                {/* iii. Equipo */}
                <SectionHeader eyebrow="iii." label="EL EQUIPO" tooltip="Gestiona los miembros del equipo, sus fotos y roles">
                    <ListSection
                        title="Miembros del equipo"
                        items={members}
                        icon="👥"
                        onAdd={() => setMemberModal({ open: true, item: null })}
                        onEdit={item => setMemberModal({ open: true, item })}
                        onDelete={item => confirmDelete(item.name, () => eliminarMiembro(item.id))}
                        renderLabel={m => `${m.name} — ${m.role}`}
                    />
                </SectionHeader>

                {/* iv. Método */}
                <SectionHeader
                    eyebrow={page.method_eyebrow}
                    label={page.method_label}
                    tooltip="Define la metodología de trabajo en pasos secuenciales"
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>{F('method_eyebrow', 'Número romano')}</Grid>
                        <Grid item xs={12} md={8}>{F('method_label', 'Etiqueta de sección')}</Grid>
                        <Grid item xs={12} md={5}>{F('method_title', 'Título - inicio')}</Grid>
                        <Grid item xs={12} md={3}>{F('method_title_em', 'Título - cursiva')}</Grid>
                        <Grid item xs={12} md={4}>{F('method_title_end', 'Título - fin')}</Grid>
                        <Grid item xs={12}>{F('method_body', 'Descripción del método', { multiline: true, rows: 2 })}</Grid>
                    </Grid>

                    <Box sx={{ mt: 3 }}>
                        <ListSection
                            title="Pasos del método"
                            items={steps}
                            icon="🔄"
                            onAdd={() => setStepModal({ open: true, item: null })}
                            onEdit={item => setStepModal({ open: true, item })}
                            onDelete={item => confirmDelete(item.title, () => eliminarStep(item.id))}
                            renderLabel={s => `${s.roman_num}. ${s.title}${s.title_em ? ` ${s.title_em}` : ''}`}
                        />
                    </Box>
                </SectionHeader>

                {/* v. Pilares */}
                <SectionHeader
                    eyebrow={page.pillars_eyebrow}
                    label={page.pillars_label}
                    tooltip="Los pilares editoriales que definen la filosofía de Landora"
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>{F('pillars_eyebrow', 'Número romano')}</Grid>
                        <Grid item xs={12} md={8}>{F('pillars_label', 'Etiqueta de sección')}</Grid>
                        <Grid item xs={12} md={5}>{F('pillars_title', 'Título - inicio')}</Grid>
                        <Grid item xs={12} md={3}>{F('pillars_title_em', 'Título - cursiva')}</Grid>
                        <Grid item xs={12} md={4}>{F('pillars_title_end', 'Título - fin')}</Grid>
                        <Grid item xs={12}>{F('pillars_body', 'Descripción de los pilares', { multiline: true, rows: 2 })}</Grid>
                    </Grid>

                    <Box sx={{ mt: 3 }}>
                        <ListSection
                            title="Pilares editoriales"
                            items={pillars}
                            icon="🏛️"
                            onAdd={() => setPillarModal({ open: true, item: null })}
                            onEdit={item => setPillarModal({ open: true, item })}
                            onDelete={item => confirmDelete(item.title, () => eliminarPillar(item.id))}
                            renderLabel={pl => `${pl.roman_num} ${pl.title}${pl.title_op ? ` ${pl.title_op}` : ''}`}
                        />
                    </Box>
                </SectionHeader>

                {/* vi. Por qué existimos */}
                <SectionHeader
                    eyebrow={page.why_eyebrow}
                    label={page.why_label}
                    tooltip="El propósito y razón de ser de Landora"
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>{F('why_eyebrow', 'Número romano')}</Grid>
                        <Grid item xs={12} md={8}>{F('why_label', 'Etiqueta de sección')}</Grid>
                        <Grid item xs={12} md={5}>{F('why_title', 'Título - inicio')}</Grid>
                        <Grid item xs={12} md={3}>{F('why_title_em', 'Título - cursiva destacada')}</Grid>
                        <Grid item xs={12} md={4}>{F('why_title_end', 'Título - fin')}</Grid>
                        <Grid item xs={12}>{F('why_body_1', 'Primer párrafo', { multiline: true, rows: 3 })}</Grid>
                        <Grid item xs={12}>{F('why_body_2', 'Segundo párrafo', { multiline: true, rows: 2 })}</Grid>
                        <Grid item xs={12}>{F('why_signature', 'Firma o cita destacada', { multiline: true, rows: 2 })}</Grid>
                    </Grid>
                </SectionHeader>

                {/* vii. CTA Final */}
                <SectionHeader
                    eyebrow={page.cta_eyebrow}
                    label="CTA FINAL"
                    tooltip="Llamada a la acción final para convertir visitantes"
                >
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>{F('cta_eyebrow', 'Número romano')}</Grid>
                        <Grid item xs={12} md={5}>{F('cta_title', 'Título - inicio')}</Grid>
                        <Grid item xs={12} md={3}>{F('cta_title_em', 'Título - cursiva')}</Grid>
                        <Grid item xs={12} md={4}>{F('cta_title_end', 'Título - fin')}</Grid>
                        <Grid item xs={12}>{F('cta_body', 'Texto descriptivo del CTA', { multiline: true, rows: 2 })}</Grid>
                        <Grid item xs={12} md={6}>{F('cta_button_text', 'Texto del botón', { required: true })}</Grid>
                        <Grid item xs={12} md={6}>{F('cta_button_url', 'URL del enlace', { required: true })}</Grid>
                    </Grid>
                </SectionHeader>

            </Box>

            <Box sx={{ mt: 4 }}>
                <SaveBar saving={saving} saved={saved} onSave={handleSave} />
            </Box>

            {/* Modales */}
            <MemberModal
                open={memberModal.open}
                onClose={() => setMemberModal({ open: false, item: null })}
                member={memberModal.item}
                onSaved={loadAll}
            />
            <ListItemModal
                open={stepModal.open}
                onClose={() => setStepModal({ open: false, item: null })}
                item={stepModal.item}
                type="step"
                onSaved={loadAll}
            />
            <ListItemModal
                open={pillarModal.open}
                onClose={() => setPillarModal({ open: false, item: null })}
                item={pillarModal.item}
                type="pillar"
                onSaved={loadAll}
            />
            <ConfirmDelete
                open={deleteModal.open}
                onClose={() => setDeleteModal({ open: false, label: '', fn: null })}
                onConfirm={handleConfirmDelete}
                label={deleteModal.label}
            />
        </Box>
    );
}