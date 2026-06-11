import { useState, useEffect } from "react";
import {
    Box, Typography, TextField, InputAdornment, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, IconButton,
    Avatar, CircularProgress, Alert, Divider, Switch,
    Tooltip, Stack, Paper, Dialog, DialogContent, TablePagination,
} from "@mui/material";
import {
    Search, DeleteOutlined, WorkOutlined, VisibilityOutlined,
    CloseRounded, DownloadRounded, BadgeOutlined, HomeOutlined,
    ReceiptLongOutlined, SchoolOutlined, PersonOutlined,
    EmailOutlined, PhoneOutlined, CalendarTodayOutlined, PublicOutlined, LocationOnOutlined,
} from "@mui/icons-material";
import {
    obtenerProveedoresTecnicos,
    eliminarProveedoresTecnicos,
    toggleActivoProveedoresTecnicos,
} from "../../api/administrador/conciergeProveedores";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";
import { getFullDateFormat, formatPhoneNumber } from '../../utils'

// ─── helpers ─────────────────────────────────────────────────────────────────

// const DOCS = [
//     { key: "ine", label: "INE", Icon: BadgeOutlined },
//     { key: "cedula", label: "Cédula profesional", Icon: SchoolOutlined },
//     { key: "constancia_fiscal", label: "Constancia situación fiscal", Icon: ReceiptLongOutlined },
//     { key: "comprobante_domicilio", label: "Comprobante de domicilio", Icon: HomeOutlined },
// ];

function getFileName(url) {
    if (!url) return "—";
    return decodeURIComponent(url.split("/").pop().split("?")[0]);
}

// ─── Sub-componente: fila de dato ─────────────────────────────────────────────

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

// ─── Sub-componente: tarjeta de documento ────────────────────────────────────

function DocCard({ label, Icon, url }) {
    const hasFile = !!url;

    return (
        <Paper
            variant="outlined"
            sx={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                px: 1.75, py: 1.25, borderRadius: 2,
                borderColor: hasFile ? "rgba(26,74,58,0.20)" : "rgba(0,0,0,0.09)",
                bgcolor: hasFile ? "rgba(244,245,232,0.5)" : "rgba(0,0,0,0.02)",
                transition: "box-shadow 0.15s",
                ...(hasFile && { "&:hover": { boxShadow: "0 2px 8px rgba(26,74,58,0.12)" } }),
            }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
                <Icon sx={{ fontSize: 18, color: hasFile ? "#1A4A3A" : "#9CA3AF", flexShrink: 0 }} />
                <Box minWidth={0}>
                    <Typography sx={{ fontSize: "0.72rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        {label}
                    </Typography>
                    <Typography noWrap sx={{ fontSize: "0.8rem", color: hasFile ? "#1A1A1A" : "#9CA3AF", fontFamily: '"DM Sans", sans-serif', maxWidth: 200 }}>
                        {hasFile ? getFileName(url) : "Sin archivo"}
                    </Typography>
                </Box>
            </Box>

            {hasFile && (
                <Tooltip title="Descargar">
                    <IconButton
                        size="small"
                        component="a"
                        href={url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ color: "#1A4A3A", "&:hover": { bgcolor: "rgba(26,74,58,0.10)" }, borderRadius: 1.5, ml: 1, flexShrink: 0 }}
                    >
                        <DownloadRounded fontSize="small" />
                    </IconButton>
                </Tooltip>
            )}
        </Paper>
    );
}

// ─── Modal de detalle ─────────────────────────────────────────────────────────

function ProveedorTecnicoModal({ proveedor, open, onClose, onToggleActivo }) {
    const [toggling, setToggling] = useState(false);
    const [localActivo, setLocalActivo] = useState(proveedor?.activo ?? true);

    useEffect(() => {
        setLocalActivo(proveedor?.activo ?? true);
    }, [proveedor]);

    if (!proveedor) return null;

    const handleSwitch = async () => {
        setToggling(true);
        const nuevo = !localActivo;
        setLocalActivo(nuevo);
        const ok = await onToggleActivo(proveedor.id, nuevo);
        if (!ok) setLocalActivo(!nuevo);
        setToggling(false);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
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
                        {proveedor.nombre_completo.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                        <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#fff", fontFamily: '"DM Sans", sans-serif', lineHeight: 1.2 }}>
                            {proveedor.nombre_completo}
                        </Typography>
                        <Chip
                            label={localActivo ? "Activo" : "Inactivo"}
                            size="small"
                            sx={{
                                mt: 0.6,
                                bgcolor: localActivo ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.25)",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: "0.68rem",
                                fontFamily: '"DM Sans", sans-serif',
                                height: 20,
                                borderRadius: "50px",
                            }}
                        />
                    </Box>
                </Box>
            </Box>

            {/* Body */}
            <DialogContent sx={{ px: 3, py: 2.5, bgcolor: "#FAFAFA" }}>

                {/* Switch activar / desactivar */}
                <Paper
                    variant="outlined"
                    sx={{ p: 2, borderRadius: 2.5, mb: 3, borderColor: "rgba(26,74,58,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                >
                    <Box>
                        <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: "#1A1A1A", fontFamily: '"DM Sans", sans-serif' }}>
                            Estado de la cuenta
                        </Typography>
                        <Typography sx={{ fontSize: "0.75rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', mt: 0.25 }}>
                            {localActivo ? "El proveedor/técnico puede operar" : "Cuenta desactivada"}
                        </Typography>
                    </Box>
                    <Switch
                        checked={localActivo}
                        onChange={handleSwitch}
                        disabled={toggling}
                        sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": { color: "#1A4A3A" },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#2D6B52" },
                        }}
                    />
                </Paper>

                {/* Información personal */}
                <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', letterSpacing: "0.06em", textTransform: "uppercase", mb: 1 }}>
                    Información personal
                </Typography>

                <Paper variant="outlined" sx={{ borderRadius: 2.5, px: 2, py: 0.5, mb: 3, borderColor: "rgba(26,74,58,0.12)" }}>
                    <InfoRow icon={PersonOutlined} label="Nombre completo" value={proveedor.nombre_completo} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={EmailOutlined} label="Correo electrónico" value={proveedor.correo} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={PhoneOutlined} label="Teléfono" value={formatPhoneNumber(proveedor.telefono)} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={PublicOutlined} label="Subtitulo" value={proveedor.subtitulo} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={LocationOnOutlined} label="Biografía" value={proveedor.bio} />
                    <Divider sx={{ borderColor: "rgba(26,74,58,0.07)" }} />
                    <InfoRow icon={CalendarTodayOutlined} label="Fecha de registro" value={getFullDateFormat(proveedor.fecha_creacion)} />
                </Paper>

                {/* Documentos */}
                {/* <Typography sx={{ fontSize: "0.72rem", fontWeight: 700, color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', letterSpacing: "0.06em", textTransform: "uppercase", mb: 1 }}>
                    Documentos
                </Typography>

                <Stack spacing={1.25}>
                    {DOCS.map(({ key, label, Icon }) => (
                        <DocCard key={key} label={label} Icon={Icon} url={proveedor[key]} />
                    ))}
                </Stack> */}

            </DialogContent>
        </Dialog>
    );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function ConciergeProveedoresTecnicosPage() {
    const [proveedores, setProveedores] = useState([]);
    const [filtrados, setFiltrados] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [modal, setModal] = useState({ open: false, proveedor: null });

    const [page, setPage] = useState(0);
    const rowsPerPage = 10;

    const cargar = async () => {
        setLoading(true); setError("");
        const result = await obtenerProveedoresTecnicos();
        if (!result.success) setError("No se pudieron cargar los proveedores técnicos");
        else { setProveedores(result.data); setFiltrados(result.data); }
        setLoading(false);
    };

    useEffect(() => { cargar(); }, []);

    useEffect(() => {
        const q = busqueda.toLowerCase();
        setFiltrados(proveedores.filter(p =>
            p.nombre_completo.toLowerCase().includes(q) ||
            p.correo.toLowerCase().includes(q)
        ));
    }, [busqueda, proveedores]);

    const handleDelete = async () => {
        setDeleteLoading(true); setDeleteError("");
        const result = await eliminarProveedoresTecnicos(deleteDialog.item.id);
        setDeleteLoading(false);
        if (!result.ok) { setDeleteError(result.mensaje); return; }
        setDeleteDialog({ open: false, item: null });
        if (modal.proveedor?.id === deleteDialog.item.id) setModal({ open: false, proveedor: null });
        cargar();
    };

    const handleToggleActivo = async (id, nuevoEstado) => {
        try {
            const result = await toggleActivoProveedoresTecnicos(id, nuevoEstado);
            if (!result.ok) return false;
            setProveedores(prev => prev.map(p => p.id === id ? { ...p, activo: nuevoEstado } : p));
            setModal(prev => prev.proveedor?.id === id
                ? { ...prev, proveedor: { ...prev.proveedor, activo: nuevoEstado } }
                : prev
            );
            return true;
        } catch {
            return false;
        }
    };

    const cols = ["Nombre", "Correo", "Teléfono", "Estado", "Fecha de registro", "Acciones"];

    return (
        <Box sx={{ width: "100%", p: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                <WorkOutlined sx={{ fontSize: 20, color: "#4A5568" }} />
                <Typography sx={{ fontSize: "1.2rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif', color: "#1A1A1A" }}>
                    Proveedores técnicos
                </Typography>
            </Box>

            <TextField
                fullWidth placeholder="Buscar por nombre o correo..." value={busqueda}
                onChange={(e) => {
                    setBusqueda(e.target.value);
                    setPage(0);
                }}
                size="small"
                sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: 2, bgcolor: "#FFFFFF", fontSize: "0.875rem", fontFamily: '"DM Sans", sans-serif', "& fieldset": { borderColor: "rgba(26,74,58,0.15)" }, "&:hover fieldset": { borderColor: "rgba(26,74,58,0.30)" }, "&.Mui-focused fieldset": { borderColor: "#1A4A3A" } } }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: "#9CA3AF" }} /></InputAdornment> }}
            />

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress sx={{ color: "#1A4A3A" }} /></Box>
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
                                            No se encontraron proveedores técnicos
                                        </TableCell>
                                    </TableRow>
                                ) : filtrados
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((p, i) => (
                                    <TableRow
                                        key={p.id}
                                        sx={{
                                            "&:hover": { bgcolor: "rgba(45,107,82,0.03)" },
                                            borderBottom: i === filtrados.length - 1 ? "none" : "1px solid rgba(26,74,58,0.07)",
                                            ...(modal.proveedor?.id === p.id && modal.open && { bgcolor: "rgba(45,107,82,0.05)" }),
                                        }}
                                    >
                                        <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                                <Avatar sx={{ width: 34, height: 34, bgcolor: "rgba(45,107,82,0.15)", color: "#1A4A3A", fontSize: "0.8rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif' }}>
                                                    {p.nombre_completo.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: "#1A1A1A", fontFamily: '"DM Sans", sans-serif' }}>
                                                    {p.nombre_completo}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                            <Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{p.correo}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                            <Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{formatPhoneNumber(p.telefono) ?? "—"}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                            <Chip
                                                label={p.activo ? "Activo" : "Inactivo"} size="small"
                                                sx={{ bgcolor: p.activo ? "rgba(45,107,82,0.10)" : "rgba(156,163,175,0.15)", color: p.activo ? "#1A4A3A" : "#6B7280", fontWeight: 600, fontSize: "0.72rem", fontFamily: '"DM Sans", sans-serif', borderRadius: "50px", height: 24 }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                            <Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{getFullDateFormat(p.fecha_creacion)}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ py: 1.5, borderBottom: "none" }}>
                                            <Box sx={{ display: "flex", gap: 0.5 }}>
                                                <Tooltip title="Ver detalle">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => setModal({ open: true, proveedor: p })}
                                                        sx={{ color: "#9CA3AF", "&:hover": { color: "#1A4A3A", bgcolor: "rgba(26,74,58,0.08)" }, borderRadius: 2, transition: "all 0.15s" }}
                                                    >
                                                        <VisibilityOutlined fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                {/* <Tooltip title="Eliminar">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => setDeleteDialog({ open: true, item: p })}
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
                        onPageChange={(event, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        rowsPerPageOptions={[10]}
                        sx={{
                            borderTop: "1px solid rgba(26,74,58,0.08)",
                            "& .MuiTablePagination-toolbar": {
                                fontFamily: '"DM Sans", sans-serif'
                            }
                        }}
                    />

                    <Typography sx={{ fontSize: "0.8rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
                        Mostrando {filtrados.length} de {proveedores.length} proveedores técnicos
                    </Typography>
                </>
            )}

            <ProveedorTecnicoModal
                open={modal.open}
                proveedor={modal.proveedor}
                onClose={() => setModal({ open: false, proveedor: null })}
                onToggleActivo={handleToggleActivo}
            />

            <ConfirmDeleteDialog
                open={deleteDialog.open}
                nombre={deleteDialog.item?.nombre_completo}
                onClose={() => { setDeleteDialog({ open: false, item: null }); setDeleteError(""); }}
                onConfirm={handleDelete}
                loading={deleteLoading}
            />
            {deleteError && <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>{deleteError}</Alert>}
        </Box>
    );
}