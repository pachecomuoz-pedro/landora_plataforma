import { useState, useEffect } from "react";
import {
	Box, Typography, TextField, InputAdornment, Table, TableBody,
	TableCell, TableContainer, TableHead, TableRow, Chip, IconButton,
	CircularProgress, Alert, TablePagination,
} from "@mui/material";
import { Search, DeleteOutlined, LocationOnOutlined } from "@mui/icons-material";
import { obtenerTerrenos, eliminarTerreno } from "../../api/administrador/dashboardApi";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";

import { getFullDateFormat } from '../../utils'

export default function TerrenosPage() {
	const [terrenos, setTerrenos] = useState([]);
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
		const result = await obtenerTerrenos();
		if (!result.success) setError("No se pudieron cargar los terrenos");
		else { setTerrenos(result.data); setFiltrados(result.data); }
		setLoading(false);
	};

	useEffect(() => { cargar(); }, []);

	useEffect(() => {
		const q = busqueda.toLowerCase();
		setFiltrados(terrenos.filter(t =>
			t.nombre_terreno.toLowerCase().includes(q) ||
			t.direccion.toLowerCase().includes(q)
		));
	}, [busqueda, terrenos]);

	const handleDelete = async () => {
		setDeleteLoading(true); setDeleteError("");
		const result = await eliminarTerreno(deleteDialog.item.id);
		setDeleteLoading(false);
		if (!result.success) { setDeleteError(result.mensaje); return; }
		setDeleteDialog({ open: false, item: null });
		cargar();
	};

	const cols = ["Imagen", "Nombre", "Dirección", "Tipo", "Uso de suelo", "Área (m²)", "Estado", "Fecha", "Acciones"];

	return (
		<Box sx={{ width: "100%", p: 2 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
				<LocationOnOutlined sx={{ fontSize: 20, color: "#4A5568" }} />
				<Typography sx={{ fontSize: "1.2rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif', color: "#1A1A1A" }}>
					Terrenos
				</Typography>
			</Box>

			<TextField
				fullWidth placeholder="Buscar por nombre o dirección..." value={busqueda}
				onChange={(e) => {
					setBusqueda(e.target.value);
					setPage(0);
				}}
				size="small"
				sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: 1, bgcolor: "#FFFFFF", fontSize: "0.875rem", fontFamily: '"DM Sans", sans-serif', "& fieldset": { borderColor: "rgba(26,74,58,0.15)" }, "&:hover fieldset": { borderColor: "rgba(26,74,58,0.30)" }, "&.Mui-focused fieldset": { borderColor: "#1A4A3A" } } }}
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
											No se encontraron terrenos
										</TableCell>
									</TableRow>
								) : filtrados
									.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
									.map((t, i) => (
									<TableRow key={t.id} sx={{ "&:hover": { bgcolor: "rgba(45,107,82,0.03)" }, borderBottom: i === filtrados.length - 1 ? "none" : "1px solid rgba(26,74,58,0.07)" }}>
										{/* Imagen */}
										<TableCell sx={{ borderBottom: "none", width: 80 }}>
											{t.imagenes?.length > 0 ? (
												<Box component="img" src={`${t.imagenes[0]}`} alt={t.nombre_terreno}
													sx={{ width: 60, height: 60, borderRadius: 2, objectFit: "cover", border: "1px solid rgba(26,74,58,0.10)" }} />
											) : (
												<Box sx={{ width: 60, height: 60, borderRadius: 2, bgcolor: "rgba(45,107,82,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
													<LocationOnOutlined sx={{ fontSize: 20, color: "#2D6B52" }} />
												</Box>
											)}
										</TableCell>
										{/* Nombre */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#1A1A1A", fontFamily: '"DM Sans", sans-serif' }}>{t.nombre_terreno}</Typography>
										</TableCell>
										{/* Dirección */}
										<TableCell sx={{ py: 1.5, borderBottom: "none", maxWidth: 200 }}>
											<Typography sx={{ fontSize: "0.82rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif', overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.direccion}</Typography>
										</TableCell>
										{/* Tipo */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{t.tipo_propiedad ?? "—"}</Typography>
										</TableCell>
										{/* Uso suelo */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{t.uso_suelo ?? "—"}</Typography>
										</TableCell>
										{/* Área */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{t.area_total ?? "—"}</Typography>
										</TableCell>
										{/* Estado */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<Chip label={t.activo ? "Activo" : "Inactivo"} size="small"
												sx={{ bgcolor: t.activo ? "rgba(45,107,82,0.10)" : "rgba(156,163,175,0.15)", color: t.activo ? "#1A4A3A" : "#6B7280", fontWeight: 600, fontSize: "0.72rem", fontFamily: '"DM Sans", sans-serif', borderRadius: "50px", height: 24 }} />
										</TableCell>
										{/* Fecha */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>{getFullDateFormat(t.fecha_creacion)}</Typography>
										</TableCell>
										{/* Acciones */}
										<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
											<IconButton size="small" onClick={() => setDeleteDialog({ open: true, item: t })}
												sx={{ color: "#9CA3AF", "&:hover": { color: "#DC2626", bgcolor: "rgba(220,38,38,0.08)" }, borderRadius: 2, transition: "all 0.15s" }}>
												<DeleteOutlined fontSize="small" />
											</IconButton>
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
						Mostrando {filtrados.length} de {terrenos.length} terrenos
					</Typography>
				</>
			)}

			<ConfirmDeleteDialog
				open={deleteDialog.open}
				nombre={deleteDialog.item?.nombre_terreno}
				onClose={() => { setDeleteDialog({ open: false, item: null }); setDeleteError(""); }}
				onConfirm={handleDelete}
				loading={deleteLoading}
			/>
			{deleteError && <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>{deleteError}</Alert>}
		</Box>
	);
}
