import { useState, useEffect, useCallback } from "react";
import {
    Box, Button, Chip, CircularProgress, Dialog, DialogActions,
    DialogContent, DialogTitle, IconButton, Paper, Snackbar, Alert,
    Switch, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, TextField, Tooltip, Typography, FormControlLabel,
} from "@mui/material";
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Category as CategoryIcon,
    Close as CloseIcon,
} from "@mui/icons-material";
import InputAdornment from "@mui/material/InputAdornment";
import TablePagination from "@mui/material/TablePagination";
import SearchIcon from "@mui/icons-material/Search";

import { obtenerCategorias, crearCategorias, editarCategorias, eliminarCategorias } from "../../api/administrador/conciergeCategorias";

const LANDORA = {
    dark: "#1a3c34",
    mid: "#2d6a5a",
    light: "#e8f1ee",
    cream: "#f0f0e8",
    white: "#ffffff",
    text: "#1a1a1a",
    muted: "#6b7280",
    border: "#d1d5db",
    danger: "#dc2626",
    dangerLight: "#fef2f2",
};

const API = "/api/concierge/categorias/";

const EMPTY_FORM = {
    codigo: "",
    nombre: "",
    descripcion: "",
    activo: true,
};

function ConfirmDialog({ open, title, message, onConfirm, onCancel, loading }) {
    return (
        <Dialog open={open} maxWidth="xs" fullWidth
            PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
            <DialogTitle sx={{ fontWeight: 600, fontSize: 16, color: LANDORA.text }}>
                {title}
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" sx={{ color: LANDORA.muted }}>
                    {message}
                </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
                <Button onClick={onCancel} disabled={loading}
                    sx={{ color: LANDORA.muted, textTransform: "none", borderRadius: 2 }}>
                    Cancelar
                </Button>
                <Button onClick={onConfirm} disabled={loading} variant="contained"
                    sx={{
                        bgcolor: LANDORA.danger, "&:hover": { bgcolor: "#b91c1c" },
                        textTransform: "none", borderRadius: 2, minWidth: 90,
                    }}>
                    {loading ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : "Eliminar"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

function CategoriaModal({ open, onClose, categoria, onSaved }) {
    const isEdit = Boolean(categoria);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setForm(categoria ? { ...categoria } : { ...EMPTY_FORM });
            setErrors({});
        }
    }, [open, categoria]);

    const validate = () => {
        const e = {};
        if (!form.codigo.trim()) e.codigo = "El código es requerido";
        else if (form.codigo.length > 10) e.codigo = "Máximo 10 caracteres";
        if (!form.nombre.trim()) e.nombre = "El nombre es requerido";
        return e;
    };

    const handleChange = (field) => (e) => {
        const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async () => {
        const e = validate();
        if (Object.keys(e).length) {
            setErrors(e);
            return;
        }
        setSaving(true);

        try {
            const res = isEdit
                ? await editarCategorias(categoria.id, form)
                : await crearCategorias(form);

            if (!res.success) {
                setErrors(res.errores);
                return;
            }

            onSaved(res.data, isEdit);
        } catch (err) {
            console.log("ERROR", err)
            setErrors({
                _global: err.message
            });
        } finally {
            setSaving(false);
        }
    };

    const fieldSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: 2,
            "&:hover fieldset": { borderColor: LANDORA.mid },
            "&.Mui-focused fieldset": { borderColor: LANDORA.dark },
        },
        "& label.Mui-focused": { color: LANDORA.dark },
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
            PaperProps={{ sx: { borderRadius: 3, p: 0.5 } }}>
            <DialogTitle sx={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                pb: 1, fontWeight: 600, color: LANDORA.dark,
            }}>
                {isEdit ? "Editar categoría" : "Agregar categoría"}
                <IconButton onClick={onClose} size="small" sx={{ color: LANDORA.muted }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "12px !important" }}>
                {errors._global && (
                    <Alert severity="error" sx={{ borderRadius: 2 }}>{errors._global}</Alert>
                )}

                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 2 }}>
                    <TextField label="Código *" value={form.codigo}
                        onChange={handleChange("codigo")} error={Boolean(errors.codigo)}
                        helperText={errors.codigo} size="small" sx={fieldSx}
                        inputProps={{ maxLength: 10 }} placeholder="01" />
                    <TextField label="Nombre *" value={form.nombre}
                        onChange={handleChange("nombre")} error={Boolean(errors.nombre)}
                        helperText={errors.nombre} size="small" sx={fieldSx}
                        placeholder="Mediciones" />
                </Box>

                <TextField label="Descripción" value={form.descripcion || ""}
                    onChange={handleChange("descripcion")} size="small" multiline rows={3}
                    sx={fieldSx} placeholder="Describe brevemente esta categoría…" />

                <FormControlLabel
                    control={
                        <Switch checked={form.activo} onChange={handleChange("activo")}
                            sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": { color: LANDORA.dark },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: LANDORA.mid },
                            }} />
                    }
                    label={
                        <Typography variant="body2" sx={{ color: LANDORA.text }}>
                            {form.activo ? "Categoría activa" : "Categoría inactiva"}
                        </Typography>
                    }
                />
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                <Button onClick={onClose} disabled={saving}
                    sx={{ color: LANDORA.muted, textTransform: "none", borderRadius: 2 }}>
                    Cancelar
                </Button>
                <Button onClick={handleSubmit} disabled={saving} variant="contained"
                    sx={{
                        bgcolor: LANDORA.dark, "&:hover": { bgcolor: LANDORA.mid },
                        textTransform: "none", borderRadius: 2, minWidth: 120, fontWeight: 500,
                    }}>
                    {saving
                        ? <CircularProgress size={16} sx={{ color: "#fff" }} />
                        : isEdit ? "Guardar cambios" : "Crear categoría"
                    }
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default function ConciergeCategoriasPage() {
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [toast, setToast] = useState({ open: false, msg: "", severity: "success" });
    const [busqueda, setBusqueda] = useState("");
    const [page, setPage] = useState(0);
    const rowsPerPage = 10;

    const showToast = (msg, severity = "success") =>
        setToast({ open: true, msg, severity });

    const fetchCategorias = useCallback(async () => {
        setLoading(true);
        try {
            const res = await obtenerCategorias();
            if (!res.success) throw new Error();
            setCategorias(Array.isArray(res.data) ? res.data : res.data.results ?? []);
        } catch {
            showToast("No se pudieron cargar las categorías", "error");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchCategorias(); }, [fetchCategorias]);

    const handleSaved = (saved, isEdit) => {
        setCategorias((prev) =>
            isEdit
                ? prev.map((c) => (c.id === saved.id ? saved : c))
                : [...prev, saved]
        );
        setModalOpen(false);
        setEditTarget(null);
        showToast(isEdit ? "Categoría actualizada" : "Categoría creada");
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const res = await eliminarCategorias(deleteTarget.id);
            if (!res.success) throw new Error();
            setCategorias((prev) => prev.filter((c) => c.id !== deleteTarget.id));
            showToast("Categoría eliminada");
        } catch {
            showToast("No se pudo eliminar la categoría", "error");
        } finally {
            setDeleting(false);
            setDeleteTarget(null);
        }
    };

    const openEdit = (cat) => { setEditTarget(cat); setModalOpen(true); };
    const openAdd = () => { setEditTarget(null); setModalOpen(true); };

    const tableHeadSx = {
        fontWeight: 700,
        fontSize: "0.78rem",
        color: "#4A5568",
        borderBottom: "1px solid rgba(26,74,58,0.10)",
        py: 1.75,
        letterSpacing: "0.02em",
    };

    const categoriasFiltradas = categorias.filter((cat) =>
        [
            cat.codigo,
            cat.nombre,
            cat.descripcion,
        ]
            .join(" ")
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    return (
        <Box sx={{ width: "100%", p: 2 }}>

            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                    flexWrap: "wrap",
                    gap: 2,
                }}
            >
                <Box>
                    <Typography
                        sx={{
                            fontSize: "1.25rem",
                            fontWeight: 700,
                            color: LANDORA.text,
                        }}
                    >
                        Categorías Concierge
                    </Typography>

                    <Typography
                        sx={{
                            color: "#9CA3AF",
                            fontSize: "0.85rem",
                        }}
                    >
                        {categoriasFiltradas.length} categorías registradas
                    </Typography>
                </Box>

                <Button
                    onClick={openAdd}
                    variant="contained"
                    startIcon={<AddIcon />}
                    sx={{
                        bgcolor: LANDORA.dark,
                        "&:hover": {
                            bgcolor: LANDORA.mid,
                        },
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                        boxShadow: "none",
                    }}
                >
                    Agregar categoría
                </Button>
            </Box>

            {/* Barra de Búsqueda */}
            <TextField
                fullWidth
                placeholder="Buscar categoría..."
                value={busqueda}
                onChange={(e) => {
                    setBusqueda(e.target.value);
                    setPage(0);
                }}
                size="small"
                sx={{
                    mb: 3,
                    "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        bgcolor: "#fff",

                        "& fieldset": {
                            borderColor: "rgba(26,74,58,0.15)",
                        },

                        "&:hover fieldset": {
                            borderColor: "rgba(26,74,58,0.30)",
                        },

                        "&.Mui-focused fieldset": {
                            borderColor: LANDORA.dark,
                        },
                    },
                }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon
                                sx={{
                                    fontSize: 18,
                                    color: "#9CA3AF",
                                }}
                            />
                        </InputAdornment>
                    ),
                }}
            />

            {/* Table */}
            <TableContainer
                component={Paper}
                sx={{
                    bgcolor: "#FFFFFF",
                    borderRadius: 2,
                    border: "1px solid rgba(26,74,58,0.10)",
                    boxShadow: "0 2px 8px rgba(26,74,58,0.06)",
                    overflow: "hidden",
                }}
            >
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "rgba(244,245,232,0.6)" }}>
                            <TableCell sx={tableHeadSx}>Código</TableCell>
                            <TableCell sx={tableHeadSx}>Nombre</TableCell>
                            <TableCell sx={tableHeadSx}>Descripción</TableCell>
                            <TableCell sx={tableHeadSx}>Estado</TableCell>
                            <TableCell sx={tableHeadSx}>Acciones</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} sx={{ textAlign: "center", py: 6 }}>
                                    <CircularProgress size={32} sx={{ color: LANDORA.dark }} />
                                </TableCell>
                            </TableRow>
                        ) : categorias.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} sx={{ textAlign: "center", py: 6 }}>
                                    <Typography variant="body2" sx={{ color: LANDORA.muted }}>
                                        No hay categorías registradas.{" "}
                                        <Box component="span"
                                            onClick={openAdd}
                                            sx={{ color: LANDORA.dark, fontWeight: 500, cursor: "pointer", textDecoration: "underline" }}>
                                            Agrega la primera
                                        </Box>
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            categoriasFiltradas
                                .slice(
                                    page * rowsPerPage,
                                    page * rowsPerPage + rowsPerPage
                                ).map((cat, idx) => (
                                <TableRow key={cat.id} hover sx={{
                                    "&:hover": { bgcolor: "rgba(45,107,82,0.03)" },
                                    orderBottom: idx === categoriasFiltradas.length - 1 ? "none" : "1px solid rgba(26,74,58,0.07)",
                                    "&:last-child td": { borderBottom: 0 },
                                    transition: "background 0.15s",
                                }}>
                                    <TableCell>
                                        <Box sx={{
                                            display: "inline-block",
                                            bgcolor: LANDORA.light,
                                            color: LANDORA.dark,
                                            fontWeight: 600,
                                            fontSize: 13,
                                            px: 1.5, py: 0.5,
                                            borderRadius: 1.5,
                                            fontFamily: "monospace",
                                        }}>
                                            {cat.codigo}
                                        </Box>
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 500, color: LANDORA.text, fontSize: 14 }}>
                                        {cat.nombre}
                                    </TableCell>

                                    <TableCell sx={{
                                        color: LANDORA.muted, fontSize: 13,
                                        display: { xs: "none", md: "table-cell" },
                                        maxWidth: 280,
                                    }}>
                                        <Typography noWrap variant="body2" sx={{ color: LANDORA.muted }}>
                                            {cat.descripcion || "—"}
                                        </Typography>
                                    </TableCell>

                                    <TableCell sx={{ textAlign: "left" }}>
                                        <Chip
                                            label={cat.activo ? "Activa" : "Inactiva"}
                                            size="small"
                                            sx={{
                                                fontSize: 12, fontWeight: 500, borderRadius: 1.5,
                                                bgcolor: cat.activo ? "#dcfce7" : "#f3f4f6",
                                                color: cat.activo ? "#15803d" : LANDORA.muted,
                                            }}
                                        />
                                    </TableCell>

                                    <TableCell sx={{ textAlign: "left" }}>
                                        <Box sx={{ display: "flex", justifyContent: "left", gap: 0.5 }}>
                                            <Tooltip title="Editar categoría" arrow>
                                                <IconButton size="small" onClick={() => openEdit(cat)}
                                                    sx={{
                                                        color: LANDORA.dark,
                                                        bgcolor: LANDORA.light,
                                                        borderRadius: 1.5,
                                                        width: 32, height: 32,
                                                        "&:hover": { bgcolor: LANDORA.mid, color: "#fff" },
                                                    }}>
                                                    <EditIcon sx={{ fontSize: 16 }} />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Eliminar categoría" arrow>
                                                <IconButton size="small" onClick={() => setDeleteTarget(cat)}
                                                    sx={{
                                                        color: LANDORA.danger,
                                                        bgcolor: LANDORA.dangerLight,
                                                        borderRadius: 1.5,
                                                        width: 32, height: 32,
                                                        "&:hover": { bgcolor: LANDORA.danger, color: "#fff" },
                                                    }}>
                                                    <DeleteIcon sx={{ fontSize: 16 }} />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={categoriasFiltradas.length}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[10]}
                sx={{
                    borderTop: "1px solid rgba(26,74,58,0.08)",
                }}
            />

            {/* Modal agregar / editar */}
            <CategoriaModal
                open={modalOpen}
                onClose={() => { setModalOpen(false); setEditTarget(null); }}
                categoria={editTarget}
                onSaved={handleSaved}
            />

            {/* Confirm eliminar */}
            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Eliminar categoría"
                message={`¿Estás seguro de que quieres eliminar "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
                loading={deleting}
            />

            {/* Toast */}
            <Snackbar
                open={toast.open}
                autoHideDuration={3500}
                onClose={() => setToast((t) => ({ ...t, open: false }))}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={toast.severity}
                    onClose={() => setToast((t) => ({ ...t, open: false }))}
                    sx={{ borderRadius: 2, boxShadow: "0 4px 12px rgba(0,0,0,0.12)" }}
                >
                    {toast.msg}
                </Alert>
            </Snackbar>
        </Box>
    );
}