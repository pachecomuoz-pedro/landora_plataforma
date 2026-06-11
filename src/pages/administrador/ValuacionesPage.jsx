import { useState, useEffect } from "react";
import {
	Box, Typography, TextField, InputAdornment, Table, TableBody,
	TableCell, TableContainer, TableHead, TableRow, Chip, IconButton,
	CircularProgress, Alert, TablePagination
} from "@mui/material";
import { Search, DeleteOutlined, DescriptionOutlined } from "@mui/icons-material";
import { obtenerSolicitudesValuacion, eliminarValuacion } from "../../api/administrador/dashboardApi";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";
import { getFullDateFormat } from '../../utils'

const STATUS_COLORS = {
	Solicitado: { bg: "rgba(59,130,246,0.10)", color: "#1D4ED8" },
	Proceso: { bg: "rgba(234,179,8,0.12)", color: "#92400E" },
	Completado: { bg: "rgba(45,107,82,0.10)", color: "#1A4A3A" },
	Cancelado: { bg: "rgba(220,38,38,0.08)", color: "#DC2626" },
};

const getStatusStyle = (status) =>
	STATUS_COLORS[status] ?? { bg: "rgba(156,163,175,0.15)", color: "#6B7280" };

export default function ValuacionesPage() {
	const [valuaciones, setValuaciones] = useState([]);
	const [filtrados, setFiltrados] = useState([]);
	const [busqueda, setBusqueda] = useState("");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [deleteError, setDeleteError] = useState("");

	const [page, setPage] = useState(0);
	const rowsPerPage = 10;

	const cargar = async () => {
		setLoading(true); setError("");
		const result = await obtenerSolicitudesValuacion();
		if (!result.success) setError("No se pudieron cargar las valuaciones");
		else { setValuaciones(result.data); setFiltrados(result.data); }
		setLoading(false);
	};

	useEffect(() => { cargar(); }, []);

	useEffect(() => {
		const q = busqueda.toLowerCase();
		setFiltrados(valuaciones.filter(v =>
			String(v.id_terreno).includes(q) ||
			String(v.id_valuador).includes(q) ||
			v.status.toLowerCase().includes(q)
		));
	}, [busqueda, valuaciones]);

	const handleDelete = async () => {
		setDeleteLoading(true); setDeleteError("");
		const result = await eliminarValuacion(deleteDialog.item.id);
		setDeleteLoading(false);
		if (!result.success) { setDeleteError(result.mensaje); return; }
		setDeleteDialog({ open: false, item: null });
		cargar();
	};

	const cols = ["ID", "Terreno", "Valuador", "Status", "Monto Valuador", "Monto Landora Value", "Fecha solicitud", "Fecha entrega", "Acciones"];

	return (
		<Box sx={{ width: "100%", p: 2 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
				<DescriptionOutlined sx={{ fontSize: 20, color: "#4A5568" }} />
				<Typography sx={{ fontSize: "1.2rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif', color: "#1A1A1A" }}>
					Valuaciones
				</Typography>
			</Box>

			<TextField
				fullWidth placeholder="Buscar por status, terreno o valuador..." value={busqueda}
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
					<TableContainer sx={{ bgcolor: "#FFFFFF", borderRadius: 4, border: "1px solid rgba(26,74,58,0.10)", boxShadow: "0 2px 8px rgba(26,74,58,0.06)", overflow: "hidden" }}>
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
											No se encontraron valuaciones
										</TableCell>
									</TableRow>
								) : filtrados
									.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
									.map((v, i) => {
									const statusStyle = getStatusStyle(v.status);
									return (
										<TableRow key={v.id} sx={{ "&:hover": { bgcolor: "rgba(45,107,82,0.03)" }, borderBottom: i === filtrados.length - 1 ? "none" : "1px solid rgba(26,74,58,0.07)" }}>
											{/* ID */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: "#1A4A3A", fontFamily: '"DM Sans", sans-serif' }}>#{v.id}</Typography>
											</TableCell>
											{/* Terreno */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>ID: {v.id_terreno}</Typography>
											</TableCell>
											{/* Valuador */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>ID: {v.id_valuador}</Typography>
											</TableCell>
											{/* Status */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Chip label={v.status} size="small"
													sx={{ bgcolor: statusStyle.bg, color: statusStyle.color, fontWeight: 600, fontSize: "0.72rem", fontFamily: '"DM Sans", sans-serif', borderRadius: "50px", height: 24 }} />
											</TableCell>
											{/* Monto avalúo */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif', textAlign: 'right' }}>
													{v.monto_avaluo !== "0" ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(v.monto_avaluo) : "—"}
												</Typography>
											</TableCell>
											{/* Monto IA */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif', textAlign: 'right' }}>
													{v.monto_avaluo_ia !== "0" ? new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(v.monto_avaluo_ia) : "—"}
												</Typography>
											</TableCell>
											{/* Fecha solicitud */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{getFullDateFormat(v.fecha_solicitud)}</Typography>
											</TableCell>
											{/* Fecha entrega */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{getFullDateFormat(v.fecha_entrega) ?? "—"}</Typography>
											</TableCell>
											{/* Acciones */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<IconButton size="small" onClick={() => setDeleteDialog({ open: true, item: v })}
													sx={{ color: "#9CA3AF", "&:hover": { color: "#DC2626", bgcolor: "rgba(220,38,38,0.08)" }, borderRadius: 2, transition: "all 0.15s" }}>
													<DeleteOutlined fontSize="small" />
												</IconButton>
											</TableCell>
										</TableRow>
									);
								})}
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
					<Typography sx={{ mt: 2, fontSize: "0.8rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
						Mostrando {filtrados.length} de {valuaciones.length} valuaciones
					</Typography>
				</>
			)}

			<ConfirmDeleteDialog
				open={deleteDialog.open}
				nombre={`Valuación #${deleteDialog.item?.id}`}
				onClose={() => { setDeleteDialog({ open: false, item: null }); setDeleteError(""); }}
				onConfirm={handleDelete}
				loading={deleteLoading}
			/>
			{deleteError && <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>{deleteError}</Alert>}
		</Box>
	);
}
