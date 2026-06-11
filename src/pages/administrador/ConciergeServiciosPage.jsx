import { useState, useEffect } from "react";
import {
    Box, Typography, TextField, InputAdornment, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, IconButton,
    Avatar, CircularProgress, Alert, Divider, Switch,
    Tooltip, Stack, Paper, Dialog, DialogContent, DialogActions,
    TablePagination, Tabs, Tab, Button, MenuItem, Select, FormControl,
    InputLabel, OutlinedInput,
} from "@mui/material";
import {
    Search, DeleteOutlined, VisibilityOutlined,
    CloseRounded, MiscellaneousServicesOutlined, PersonOutlined,
    CategoryOutlined, AttachMoneyOutlined, LabelOutlined,
    StarOutlined, EditOutlined, SaveOutlined, CancelOutlined,
    CheckCircleOutlineOutlined, TuneOutlined,
} from "@mui/icons-material";
import {
    obtenerServicios,
    editarServicio,
    eliminarServicio,
} from "../../api/administrador/conciergeServicios"; // ajusta la ruta
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";
import { getFullDateFormat } from "../../utils"; // ajusta si tienes este helper

// ─── helpers ──────────────────────────────────────────────────────────────────

const TIPO_PRECIO_LABELS = {
    fijo: "Precio fijo",
    por_hectarea: "Por hectárea",
    a_cotizar: "A cotizar",
};

const TIPO_SOLICITUD_LABELS = {
    puntual: "Puntual",
    recurrente: "Recurrente",
    a_cotizar: "A cotizar",
};

function formatPrecio(servicio) {
    if (!servicio.precio_base) return "—";
    const desde = servicio.es_precio_desde ? "Desde " : "";
    const unidad = servicio.unidad_precio ? ` / ${servicio.unidad_precio}` : "";
    return `${desde}$${Number(servicio.precio_base).toLocaleString("es-MX")}${unidad}`;
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, value }) {
    return (
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, py: 1 }}>
            <Icon sx={{ fontSize: 17, color: "#1A4A3A", mt: "2px", flexShrink: 0 }} />
            <Box>
                <Typography sx={{ fontSize: "0.7rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', letterSpacing: "0.04em", textTransform: "uppercase", fontWeight: 600 }}>
                    {label}
                </Typography>
                <Typography sx={{ fontSize: "0.875rem", color: "#1A1A1A", fontFamily: '"DM Sans", sans-serif', fontWeight: 500, mt: 0.15 }}>
                    {value || "—"}
                </Typography>
            </Box>
        </Box>
    );
}

// ─── Campo editable ───────────────────────────────────────────────────────────

function EditableField({ label, value, onChange, multiline = false, type = "text", selectOptions }) {
    if (selectOptions) {
        return (
            <FormControl fullWidth size="small">
                <InputLabel sx={{ fontFamily: '"DM Sans", sans-serif', fontSize: "0.8rem" }}>{label}</InputLabel>
                <Select
                    value={value ?? ""}
                    onChange={(e) => onChange(e.target.value)}
                    input={<OutlinedInput label={label} />}
                    sx={{
                        fontFamily: '"DM Sans", sans-serif', fontSize: "0.875rem",
                        "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(26,74,58,0.25)" },
                        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(26,74,58,0.5)" },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#1A4A3A" },
                    }}
                >
                    {selectOptions.map(opt => (
                        <MenuItem key={opt.value} value={opt.value} sx={{ fontFamily: '"DM Sans", sans-serif', fontSize: "0.875rem" }}>
                            {opt.label}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        );
    }

    return (
        <TextField
            label={label}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            fullWidth
            size="small"
            multiline={multiline}
            rows={multiline ? 3 : 1}
            type={type}
            sx={{
                "& .MuiOutlinedInput-root": {
                    fontFamily: '"DM Sans", sans-serif', fontSize: "0.875rem", borderRadius: 2,
                    "& fieldset": { borderColor: "rgba(26,74,58,0.25)" },
                    "&:hover fieldset": { borderColor: "rgba(26,74,58,0.5)" },
                    "&.Mui-focused fieldset": { borderColor: "#1A4A3A" },
                },
                "& .MuiInputLabel-root": { fontFamily: '"DM Sans", sans-serif', fontSize: "0.8rem" },
                "& .MuiInputLabel-root.Mui-focused": { color: "#1A4A3A" },
            }}
        />
    );
}

// ─── Modal de detalle / edición ───────────────────────────────────────────────

function ServicioModal({ servicio, open, onClose, onToggleActivo, onSave }) {
    const [toggling, setToggling] = useState(false);
    const [localActivo, setLocalActivo] = useState(servicio?.activo ?? false);
    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [form, setForm] = useState({});

    useEffect(() => {
        if (servicio) {
            setLocalActivo(servicio.activo ?? false);
            setForm({
                nombre: servicio.nombre,
                descripcion: servicio.descripcion,
                subtitulo: servicio.subtitulo,
                tipo_precio: servicio.tipo_precio,
                precio_base: servicio.precio_base,
                unidad_precio: servicio.unidad_precio,
                tipo_solicitud: servicio.tipo_solicitud,
                tags: servicio.tags,
                es_precio_desde: servicio.es_precio_desde,
                destacado: servicio.destacado,
                pct_proveedor: servicio.pct_proveedor,
                pct_landora: servicio.pct_landora,
                orden: servicio.orden,
            });
        }
        setEditMode(false);
        setSaveError("");
    }, [servicio]);

    if (!servicio) return null;

    const handleSwitch = async () => {
        setToggling(true);
        const nuevo = !localActivo;
        setLocalActivo(nuevo);
        const ok = await onToggleActivo(servicio.id, nuevo);
        if (!ok) setLocalActivo(!nuevo);
        setToggling(false);
    };

    const handleSave = async () => {
        setSaving(true);
        setSaveError("");
        const ok = await onSave(servicio.id, form);
        setSaving(false);
        if (!ok) {
            setSaveError("No se pudieron guardar los cambios. Intenta de nuevo.");
            return;
        }
        setEditMode(false);
    };

    const handleCancelEdit = () => {
        setEditMode(false);
        setSaveError("");
        setForm({
            nombre: servicio.nombre,
            descripcion: servicio.descripcion,
            subtitulo: servicio.subtitulo,
            tipo_precio: servicio.tipo_precio,
            precio_base: servicio.precio_base,
            unidad_precio: servicio.unidad_precio,
            tipo_solicitud: servicio.tipo_solicitud,
            tags: servicio.tags,
            es_precio_desde: servicio.es_precio_desde,
            destacado: servicio.destacado,
            pct_proveedor: servicio.pct_proveedor,
            pct_landora: servicio.pct_landora,
            orden: servicio.orden,
        });
    };

    const set = (key) => (val) => setForm(prev => ({ ...prev, [key]: val }));

    return (
        <Dialog
            open={open}
            onClose={() => { if (!editMode) onClose(); }}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    overflow: "hidden",
                    boxShadow: "0 24px 64px rgba(26,74,58,0.18)",
                },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: 3, pt: 3, pb: 2.5,
                    background: "linear-gradient(135deg, #1A4A3A 0%, #2D6B52 100%)",
                    position: "relative",
                }}
            >
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{
                        position: "absolute", top: 14, right: 14,
                        color: "rgba(255,255,255,0.7)",
                        "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.10)" },
                    }}
                >
                    <CloseRounded fontSize="small" />
                </IconButton>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar
                        sx={{
                            width: 52, height: 52,
                            bgcolor: "rgba(255,255,255,0.15)",
                            color: "#fff",
                            fontSize: "1.3rem",
                            fontWeight: 700,
                            fontFamily: '"DM Sans", sans-serif',
                            border: "2px solid rgba(255,255,255,0.25)",
                        }}
                    >
                        {servicio.nombre?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                        <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#fff", fontFamily: '"DM Sans", sans-serif', lineHeight: 1.2 }}>
                            {servicio.nombre}
                        </Typography>
                        <Box sx={{ display: "flex", gap: 0.75, mt: 0.6, flexWrap: "wrap" }}>
                            <Chip
                                label={localActivo ? "Activo" : "Inactivo"}
                                size="small"
                                sx={{
                                    bgcolor: localActivo ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.25)",
                                    color: "#fff", fontWeight: 600, fontSize: "0.8rem",
                                    fontFamily: '"DM Sans", sans-serif', height: 20, borderRadius: "50px",
                                }}
                            />
                            <Chip
                                label={`${servicio.categoria_codigo} - ${servicio.categoria_nombre}`}
                                size="small"
                                sx={{
                                    bgcolor: "rgba(219, 182, 59, 0.86)", color: "#fff",
                                    fontWeight: 500, fontSize: "0.9rem",
                                    fontFamily: '"DM Sans", sans-serif', height: 20, borderRadius: "50px",
                                }}
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Body */}
            <DialogContent sx={{ px: 3, py: 2.5, bgcolor: "#FAFAFA" }}>

                {/* Switch + editar */}
                <Paper
                    variant="outlined"
                    sx={{ p: 2, borderRadius: 2.5, mb: 3, borderColor: "rgba(26,74,58,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                >
                    <Box>
                        <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: "#1A1A1A", fontFamily: '"DM Sans", sans-serif' }}>
                            Estado del servicio
                        </Typography>
                        <Typography sx={{ fontSize: "0.75rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', mt: 0.25 }}>
                            {localActivo ? "Publicado y visible para propietarios" : "Pendiente de activación"}
                        </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {!editMode ? (
                            <Tooltip title="Editar servicio">
                                <IconButton
                                    size="small"
                                    onClick={() => setEditMode(true)}
                                    sx={{
                                        color: "#1A4A3A",
                                        bgcolor: "rgba(26,74,58,0.07)",
                                        "&:hover": { bgcolor: "rgba(26,74,58,0.14)" },
                                        borderRadius: 1.5,
                                    }}
                                >
                                    <EditOutlined fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        ) : null}
                        <Switch
                            checked={localActivo}
                            onChange={handleSwitch}
                            disabled={toggling}
                            sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": { color: "#1A4A3A" },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#2D6B52" },
                            }}
                        />
                    </Box>
                </Paper>

                {/* Proveedor (solo lectura siempre) */}
                <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', letterSpacing: "0.06em", textTransform: "uppercase", mb: 1 }}>
                    Proveedor
                </Typography>
                <Paper variant="outlined" sx={{ borderRadius: 2.5, px: 2, py: 0.5, mb: 3, borderColor: "rgba(26,74,58,0.12)" }}>
                    <InfoRow icon={PersonOutlined} label="Nombre completo" value={servicio.proveedor_nombre_completo} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={StarOutlined} label="Rating" value={servicio.proveedor_rating ? `${servicio.proveedor_rating} ★` : null} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={LabelOutlined} label="Subtítulo" value={servicio.proveedor_subtitulo} />
                </Paper>

                {/* Datos del servicio */}
                <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', letterSpacing: "0.06em", textTransform: "uppercase", mb: 1.5 }}>
                    Datos del servicio
                </Typography>

                {!editMode ? (
                    <Paper variant="outlined" sx={{ borderRadius: 2.5, px: 2, py: 0.5, mb: 3, borderColor: "rgba(26,74,58,0.12)" }}>
                        <InfoRow icon={MiscellaneousServicesOutlined} label="Nombre" value={servicio.nombre} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={LabelOutlined} label="Subtítulo" value={servicio.subtitulo} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={CategoryOutlined} label="Descripción" value={servicio.descripcion} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={AttachMoneyOutlined} label="Precio" value={formatPrecio(servicio)} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={AttachMoneyOutlined} label="Tipo de precio" value={TIPO_PRECIO_LABELS[servicio.tipo_precio] ?? servicio.tipo_precio} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={CheckCircleOutlineOutlined} label="Tipo de solicitud" value={TIPO_SOLICITUD_LABELS[servicio.tipo_solicitud] ?? servicio.tipo_solicitud} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={LabelOutlined} label="Tags" value={Array.isArray(servicio.tags) ? servicio.tags.join(", ") : servicio.tags} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={TuneOutlined} label="% Proveedor / % Landora" value={`${servicio.pct_proveedor ?? "—"}% / ${servicio.pct_landora ?? "—"}%`} />
                        <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                        <InfoRow icon={TuneOutlined} label="Orden" value={servicio.orden} />
                    </Paper>
                ) : (
                    <Stack spacing={2} sx={{ mb: 3 }}>
                        <EditableField label="Nombre" value={form.nombre} onChange={set("nombre")} />
                        <EditableField label="Subtítulo" value={form.subtitulo} onChange={set("subtitulo")} />
                        <EditableField label="Descripción" value={form.descripcion} onChange={set("descripcion")} multiline />
                        <EditableField
                            label="Tipo de precio"
                            value={form.tipo_precio}
                            onChange={set("tipo_precio")}
                            selectOptions={[
                                { value: "fijo", label: "Precio fijo" },
                                { value: "por_hectarea", label: "Por hectárea" },
                                { value: "a_cotizar", label: "A cotizar" },
                            ]}
                        />
                        <EditableField label="Precio base" value={form.precio_base} onChange={set("precio_base")} type="number" />
                        <EditableField label="Unidad de precio (ej: hectárea, proyecto, mes, visita)" value={form.unidad_precio} onChange={set("unidad_precio")} />
                        <EditableField
                            label="Tipo de solicitud"
                            value={form.tipo_solicitud}
                            onChange={set("tipo_solicitud")}
                            selectOptions={[
                                { value: "puntual", label: "Puntual" },
                                { value: "recurrente", label: "Recurrente" },
                                { value: "a_cotizar", label: "A cotizar" },
                            ]}
                        />
                        <EditableField label="Tags (separados por coma)" value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags} onChange={set("tags")} />
                        <EditableField label="% Proveedor" value={form.pct_proveedor} onChange={set("pct_proveedor")} type="number" />
                        <EditableField label="% Landora" value={form.pct_landora} onChange={set("pct_landora")} type="number" />
                        <EditableField label="Orden" value={form.orden} onChange={set("orden")} type="number" />

                        {/* Toggles booleanos */}
                        <Paper variant="outlined" sx={{ px: 2, py: 1.25, borderRadius: 2, borderColor: "rgba(26,74,58,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Typography sx={{ fontSize: "0.85rem", fontFamily: '"DM Sans", sans-serif', fontWeight: 500, color: "#1A1A1A" }}>
                                Precio "desde"
                            </Typography>
                            <Switch
                                checked={!!form.es_precio_desde}
                                onChange={(e) => set("es_precio_desde")(e.target.checked)}
                                sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: "#1A4A3A" }, "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#2D6B52" } }}
                            />
                        </Paper>
                        <Paper variant="outlined" sx={{ px: 2, py: 1.25, borderRadius: 2, borderColor: "rgba(26,74,58,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Typography sx={{ fontSize: "0.85rem", fontFamily: '"DM Sans", sans-serif', fontWeight: 500, color: "#1A1A1A" }}>
                                Destacado
                            </Typography>
                            <Switch
                                checked={!!form.destacado}
                                onChange={(e) => set("destacado")(e.target.checked)}
                                sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: "#1A4A3A" }, "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#2D6B52" } }}
                            />
                        </Paper>

                        {saveError && (
                            <Alert severity="error" sx={{ borderRadius: 2, fontFamily: '"DM Sans", sans-serif' }}>{saveError}</Alert>
                        )}
                    </Stack>
                )}

            </DialogContent>

            {editMode && (
                <DialogActions sx={{ px: 3, pb: 2.5, pt: 0, bgcolor: "#FAFAFA", gap: 1 }}>
                    <Button
                        onClick={handleCancelEdit}
                        disabled={saving}
                        startIcon={<CancelOutlined />}
                        sx={{
                            fontFamily: '"DM Sans", sans-serif', textTransform: "none", fontWeight: 600, fontSize: "0.85rem",
                            color: "#6B7280", borderColor: "rgba(0,0,0,0.12)",
                            "&:hover": { bgcolor: "rgba(0,0,0,0.04)" },
                        }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        variant="contained"
                        startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlined />}
                        sx={{
                            fontFamily: '"DM Sans", sans-serif', textTransform: "none", fontWeight: 600, fontSize: "0.85rem",
                            bgcolor: "#1A4A3A", "&:hover": { bgcolor: "#2D6B52" },
                            borderRadius: 2, boxShadow: "none",
                        }}
                    >
                        {saving ? "Guardando…" : "Guardar cambios"}
                    </Button>
                </DialogActions>
            )}
        </Dialog>
    );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function ConciergeServiciosPage() {
    const [servicios, setServicios] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [tab, setTab] = useState(0); // 0 = Todos, 1 = Activos, 2 = Inactivos
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [modal, setModal] = useState({ open: false, servicio: null });
    const [page, setPage] = useState(0);
    const rowsPerPage = 10;

    const cargar = async () => {
        setLoading(true);
        setError("");
        const result = await obtenerServicios();
        if (!result.success) setError("No se pudieron cargar los servicios.");
        else setServicios(result.data.servicios || []);
        setLoading(false);
    };

    useEffect(() => { cargar(); }, []);

    // Filtrado combinado: tabs + búsqueda
    const filtrados = servicios.filter(s => {
        const q = busqueda.toLowerCase();
        const coincideBusqueda =
            s.nombre?.toLowerCase().includes(q) ||
            s.proveedor_nombre_completo?.toLowerCase().includes(q) ||
            s.categoria_nombre?.toLowerCase().includes(q);

        const coincideTab =
            tab === 0 ? true :
            tab === 1 ? s.activo :
            !s.activo;

        return coincideBusqueda && coincideTab;
    });

    const counts = {
        todos: servicios.length,
        activos: servicios.filter(s => s.activo).length,
        inactivos: servicios.filter(s => !s.activo).length,
    };

    const handleDelete = async () => {
        setDeleteLoading(true);
        setDeleteError("");
        const result = await eliminarServicio(deleteDialog.item.id);
        setDeleteLoading(false);
        if (!result.success) { setDeleteError(result.mensaje); return; }
        setDeleteDialog({ open: false, item: null });
        if (modal.servicio?.id === deleteDialog.item.id) setModal({ open: false, servicio: null });
        cargar();
    };

    const handleToggleActivo = async (id, nuevoEstado) => {
        try {
            const result = await editarServicio(id, { activo: nuevoEstado });
            if (!result.success) return false;
            setServicios(prev => prev.map(s => s.id === id ? { ...s, activo: nuevoEstado } : s));
            setModal(prev => prev.servicio?.id === id
                ? { ...prev, servicio: { ...prev.servicio, activo: nuevoEstado } }
                : prev
            );
            return true;
        } catch { return false; }
    };

    const handleSave = async (id, form) => {
        const result = await editarServicio(id, form);
        if (!result.success) return false;
        setServicios(prev => prev.map(s => s.id === id ? { ...s, ...form } : s));
        setModal(prev => prev.servicio?.id === id
            ? { ...prev, servicio: { ...prev.servicio, ...form } }
            : prev
        );
        return true;
    };

    const cols = ["Servicio", "Proveedor", "Categoría", "Precio", "Estado", "Destacado", "Acciones"];

    const tabSx = {
        fontFamily: '"DM Sans", sans-serif',
        textTransform: "none",
        fontWeight: 600,
        fontSize: "0.82rem",
        minHeight: 38,
        "&.Mui-selected": { color: "#1A4A3A" },
    };

    return (
        <Box sx={{ width: "100%", p: 2 }}>
            {/* Título */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                <MiscellaneousServicesOutlined sx={{ fontSize: 20, color: "#4A5568" }} />
                <Typography sx={{ fontSize: "1.2rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif', color: "#1A1A1A" }}>
                    Servicios de Concierge
                </Typography>
            </Box>

            {/* Buscador */}
            <TextField
                fullWidth
                placeholder="Buscar por nombre, proveedor o categoría..."
                value={busqueda}
                onChange={(e) => { setBusqueda(e.target.value); setPage(0); }}
                size="small"
                sx={{
                    mb: 2,
                    "& .MuiOutlinedInput-root": {
                        borderRadius: 2, bgcolor: "#FFFFFF", fontSize: "0.875rem", fontFamily: '"DM Sans", sans-serif',
                        "& fieldset": { borderColor: "rgba(26,74,58,0.15)" },
                        "&:hover fieldset": { borderColor: "rgba(26,74,58,0.30)" },
                        "&.Mui-focused fieldset": { borderColor: "#1A4A3A" },
                    },
                }}
                InputProps={{
                    startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: "#9CA3AF" }} /></InputAdornment>,
                }}
            />

            {/* Tabs filtro */}
            <Box sx={{ mb: 2, borderBottom: "1px solid rgba(26,74,58,0.10)" }}>
                <Tabs
                    value={tab}
                    onChange={(_, v) => { setTab(v); setPage(0); }}
                    sx={{
                        minHeight: 38,
                        "& .MuiTabs-indicator": { bgcolor: "#1A4A3A", height: 2, borderRadius: 1 },
                    }}
                >
                    <Tab label={`Todos (${counts.todos})`} sx={tabSx} />
                    <Tab label={`Activos (${counts.activos})`} sx={tabSx} />
                    <Tab label={`Inactivos (${counts.inactivos})`} sx={tabSx} />
                </Tabs>
            </Box>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                    <CircularProgress sx={{ color: "#1A4A3A" }} />
                </Box>
            ) : error ? (
                <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>
            ) : (
                <>
                    <TableContainer sx={{ bgcolor: "#FFFFFF", borderRadius: 2, border: "1px solid rgba(26,74,58,0.10)", boxShadow: "0 2px 8px rgba(26,74,58,0.06)", overflow: "hidden" }}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: "rgba(244,245,232,0.6)" }}>
                                    {cols.map(col => (
                                        <TableCell key={col} sx={{ fontWeight: 700, fontSize: "0.78rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif', borderBottom: "1px solid rgba(26,74,58,0.10)", py: 1.75, letterSpacing: "0.02em" }}>
                                            {col}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filtrados.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={cols.length} align="center" sx={{ py: 5, color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
                                            No se encontraron servicios
                                        </TableCell>
                                    </TableRow>
                                ) : filtrados
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((s, i) => (
                                        <TableRow
                                            key={s.id}
                                            sx={{
                                                "&:hover": { bgcolor: "rgba(45,107,82,0.03)" },
                                                borderBottom: i === filtrados.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).length - 1 ? "none" : "1px solid rgba(26,74,58,0.07)",
                                                ...(modal.servicio?.id === s.id && modal.open && { bgcolor: "rgba(45,107,82,0.05)" }),
                                            }}
                                        >
                                            {/* Servicio */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                                    <Avatar sx={{ width: 34, height: 34, bgcolor: "rgba(45,107,82,0.15)", color: "#1A4A3A", fontSize: "0.8rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif' }}>
                                                        {s.nombre?.charAt(0).toUpperCase()}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: "#1A1A1A", fontFamily: '"DM Sans", sans-serif' }}>
                                                            {s.nombre}
                                                        </Typography>
                                                        {s.subtitulo && (
                                                            <Typography sx={{ fontSize: "0.75rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
                                                                {s.subtitulo}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </Box>
                                            </TableCell>

                                            {/* Proveedor */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                <Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>
                                                    {s.proveedor_nombre_completo}
                                                </Typography>
                                            </TableCell>

                                            {/* Categoría */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                <Chip
                                                    label={s.categoria_nombre}
                                                    size="small"
                                                    sx={{ bgcolor: "rgba(26,74,58,0.07)", color: "#1A4A3A", fontWeight: 600, fontSize: "0.72rem", fontFamily: '"DM Sans", sans-serif', borderRadius: "50px", height: 22 }}
                                                />
                                            </TableCell>

                                            {/* Precio */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                <Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>
                                                    {formatPrecio(s)}
                                                </Typography>
                                            </TableCell>

                                            {/* Estado */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                <Chip
                                                    label={s.activo ? "Activo" : "Inactivo"}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: s.activo ? "rgba(45,107,82,0.10)" : "rgba(156,163,175,0.15)",
                                                        color: s.activo ? "#1A4A3A" : "#6B7280",
                                                        fontWeight: 600, fontSize: "0.72rem",
                                                        fontFamily: '"DM Sans", sans-serif', borderRadius: "50px", height: 24,
                                                    }}
                                                />
                                            </TableCell>

                                            {/* Destacado */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                {s.destacado ? (
                                                    <Chip label="Destacado" size="small" sx={{ bgcolor: "rgba(234,179,8,0.12)", color: "#854D0E", fontWeight: 600, fontSize: "0.72rem", fontFamily: '"DM Sans", sans-serif', borderRadius: "50px", height: 24 }} />
                                                ) : (
                                                    <Typography sx={{ fontSize: "0.82rem", color: "#D1D5DB", fontFamily: '"DM Sans", sans-serif' }}>—</Typography>
                                                )}
                                            </TableCell>

                                            {/* Acciones */}
                                            <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                                <Box sx={{ display: "flex", gap: 0.5 }}>
                                                    <Tooltip title="Ver detalle">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => setModal({ open: true, servicio: s })}
                                                            sx={{ color: "#9CA3AF", "&:hover": { color: "#1A4A3A", bgcolor: "rgba(26,74,58,0.08)" }, borderRadius: 2, transition: "all 0.15s" }}
                                                        >
                                                            <VisibilityOutlined fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    {/* <Tooltip title="Eliminar">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => setDeleteDialog({ open: true, item: s })}
                                                            sx={{ color: "#9CA3AF", "&:hover": { color: "#DC2626", bgcolor: "rgba(220,38,38,0.08)" }, borderRadius: 2, transition: "all 0.15s" }}
                                                        >
                                                            <DeleteOutlined fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip> */}
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <TablePagination
                        component="div"
                        count={filtrados.length}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        rowsPerPageOptions={[10]}
                        sx={{ borderTop: "1px solid rgba(26,74,58,0.08)", "& .MuiTablePagination-toolbar": { fontFamily: '"DM Sans", sans-serif' } }}
                    />

                    <Typography sx={{ fontSize: "0.8rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
                        Mostrando {filtrados.length} de {servicios.length} servicios
                    </Typography>
                </>
            )}

            <ServicioModal
                open={modal.open}
                servicio={modal.servicio}
                onClose={() => setModal({ open: false, servicio: null })}
                onToggleActivo={handleToggleActivo}
                onSave={handleSave}
            />

            <ConfirmDeleteDialog
                open={deleteDialog.open}
                nombre={deleteDialog.item?.nombre}
                onClose={() => { setDeleteDialog({ open: false, item: null }); setDeleteError(""); }}
                onConfirm={handleDelete}
                loading={deleteLoading}
            />
            {deleteError && <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>{deleteError}</Alert>}
        </Box>
    );
}