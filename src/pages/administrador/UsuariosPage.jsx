import { useState, useEffect } from "react";
import {
	Box,
	Typography,
	TextField,
	InputAdornment,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Chip,
	IconButton,
	Avatar,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Button,
	CircularProgress,
	Alert,
	Divider,
	TablePagination,
} from "@mui/material";
import {
	Search,
	DeleteOutlined,
	PersonOutlined,
	Close,
	WarningAmberOutlined,
} from "@mui/icons-material";

import { obtenerPropietarios, eliminarPropietario } from "../../api/administrador/dashboardApi";
import { getFullDateFormat, formatPhoneNumber } from '../../utils'

// ── Dialogo de confirmación de eliminación ────────────────────────────────────
function ConfirmDeleteDialog({ open, usuario, onClose, onConfirm, loading }) {
	return (
		<Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
			<DialogTitle
				sx={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					fontSize: "1rem",
					fontWeight: 700,
					fontFamily: '"DM Sans", sans-serif',
					color: "#1A1A1A",
				}}
			>
				Eliminar usuario
				<IconButton onClick={onClose} size="small">
					<Close fontSize="small" />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 1 }}>
					<Box
						sx={{
							width: 52,
							height: 52,
							borderRadius: "50%",
							bgcolor: "rgba(220,38,38,0.08)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<WarningAmberOutlined sx={{ color: "#DC2626", fontSize: 26 }} />
					</Box>
					<Typography
						sx={{
							fontSize: "0.9rem",
							color: "#4A5568",
							fontFamily: '"DM Sans", sans-serif',
							textAlign: "center",
						}}
					>
						¿Estás seguro que deseas eliminar a{" "}
						<strong style={{ color: "#1A1A1A" }}>{usuario?.nombre_completo}</strong>?
						Esta acción no se puede deshacer.
					</Typography>
				</Box>
			</DialogContent>
			<DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
				<Button
					variant="outlined"
					onClick={onClose}
					fullWidth
					sx={{
						borderColor: "#1A4A3A",
						color: "#1A4A3A",
						borderRadius: "50px",
						textTransform: "none",
						fontFamily: '"DM Sans", sans-serif',
						fontWeight: 600,
					}}
				>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={onConfirm}
					disabled={loading}
					fullWidth
					sx={{
						bgcolor: "#DC2626",
						"&:hover": { bgcolor: "#B91C1C" },
						borderRadius: "50px",
						textTransform: "none",
						fontFamily: '"DM Sans", sans-serif',
						fontWeight: 600,
						boxShadow: "none",
					}}
				>
					{loading ? "Eliminando..." : "Sí, eliminar"}
				</Button>
			</DialogActions>
		</Dialog>
	);
}

// ── UsuariosPage ──────────────────────────────────────────────────────────────
export default function UsuariosPage() {
	const [usuarios, setUsuarios] = useState([]);
	const [filtrados, setFiltrados] = useState([]);
	const [busqueda, setBusqueda] = useState("");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [page, setPage] = useState(0);
	const rowsPerPage = 10;

	// Eliminación
	const [deleteDialog, setDeleteDialog] = useState({ open: false, usuario: null });
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [deleteError, setDeleteError] = useState("");

	const cargarUsuarios = async () => {
		setLoading(true);
		setError("");
		const result = await obtenerPropietarios();
		if (!result.success) {
			setError("No se pudieron cargar los usuarios");
		} else {
			setUsuarios(result.data);
			setFiltrados(result.data);
		}
		setLoading(false);
	};

	useEffect(() => { cargarUsuarios(); }, []);

	// Filtro por búsqueda
	useEffect(() => {
		const q = busqueda.toLowerCase();
		setFiltrados(
			usuarios.filter(
				(u) =>
					u.nombre_completo.toLowerCase().includes(q) ||
					u.correo.toLowerCase().includes(q)
			)
		);
	}, [busqueda, usuarios]);

	const handleDeleteConfirm = async () => {
		setDeleteLoading(true);
		setDeleteError("");
		const result = await eliminarPropietario(deleteDialog.usuario.id);
		setDeleteLoading(false);
		if (!result.success) {
			setDeleteError(result.mensaje);
			return;
		}
		setDeleteDialog({ open: false, usuario: null });
		cargarUsuarios();
	};

	return (
		<Box sx={{ width: "100%", fontFamily: '"DM Sans", sans-serif', p: 2 }}>
			{/* Header */}
			<Box
				sx={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					mb: 3,
				}}
			>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
					<PersonOutlined sx={{ fontSize: 20, color: "#4A5568" }} />
					<Typography
						sx={{
							fontSize: "1.2rem",
							fontWeight: 700,
							fontFamily: '"DM Sans", sans-serif',
							color: "#1A1A1A",
						}}
					>
						Usuarios
					</Typography>
				</Box>
			</Box>

			{/* Buscador */}
			<TextField
				fullWidth
				placeholder="Buscar por nombre o correo..."
				value={busqueda}
				onChange={(e) => {
					setBusqueda(e.target.value);
					setPage(0);
				}}
				size="small"
				sx={{
					mb: 3,
					"& .MuiOutlinedInput-root": {
						borderRadius: 3,
						bgcolor: "#FFFFFF",
						fontSize: "0.875rem",
						fontFamily: '"DM Sans", sans-serif',
						"& fieldset": { borderColor: "rgba(26,74,58,0.15)" },
						"&:hover fieldset": { borderColor: "rgba(26,74,58,0.30)" },
						"&.Mui-focused fieldset": { borderColor: "#1A4A3A" },
					},
				}}
				InputProps={{
					startAdornment: (
						<InputAdornment position="start">
							<Search sx={{ fontSize: 18, color: "#9CA3AF" }} />
						</InputAdornment>
					),
				}}
			/>

			{/* Estados de carga / error */}
			{loading ? (
				<Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
					<CircularProgress sx={{ color: "#1A4A3A" }} />
				</Box>
			) : error ? (
				<Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>
			) : (
				<>
					{/* Tabla */}
					<TableContainer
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
									{["Nombre", "Correo", "Teléfono", "Estado", "Fecha de registro", "Acciones"].map((col) => (
										<TableCell
											key={col}
											sx={{
												fontWeight: 700,
												fontSize: "0.78rem",
												color: "#4A5568",
												fontFamily: '"DM Sans", sans-serif',
												borderBottom: "1px solid rgba(26,74,58,0.10)",
												py: 1.75,
												letterSpacing: "0.02em",
											}}
										>
											{col}
										</TableCell>
									))}
								</TableRow>
							</TableHead>
							<TableBody>
								{filtrados.length === 0 ? (
									<TableRow>
										<TableCell colSpan={6} align="center" sx={{ py: 5, color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
											No se encontraron usuarios
										</TableCell>
									</TableRow>
								) : (
									filtrados
									.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
									.map((u, i) => (
										<TableRow
											key={u.id}
											sx={{
												"&:hover": { bgcolor: "rgba(45,107,82,0.03)" },
												borderBottom: i === filtrados.length - 1 ? "none" : "1px solid rgba(26,74,58,0.07)",
											}}
										>
											{/* Nombre + avatar */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
													<Avatar
														src={u?.foto}
														alt={u.nombre_completo}
														sx={{
															width: 34,
															height: 34,
															bgcolor: "rgba(45,107,82,0.15)",
															color: "#1A4A3A",
															fontSize: "0.8rem",
															fontWeight: 700,
															fontFamily: '"DM Sans", sans-serif',
														}}
													>
														{u.nombre_completo.charAt(0).toUpperCase()}
													</Avatar>
													<Typography
														sx={{
															fontSize: "0.875rem",
															fontWeight: 500,
															color: "#1A1A1A",
															fontFamily: '"DM Sans", sans-serif',
														}}
													>
														{u.nombre_completo}
													</Typography>
												</Box>
											</TableCell>

											{/* Correo */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>
													{u.correo}
												</Typography>
											</TableCell>

											{/* Teléfono */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>
													{formatPhoneNumber(u.telefono) ?? "—"}
												</Typography>
											</TableCell>

											{/* Estado */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Chip
													label={u.activo ? "Activo" : "Inactivo"}
													size="small"
													sx={{
														bgcolor: u.activo ? "rgba(45,107,82,0.10)" : "rgba(156,163,175,0.15)",
														color: u.activo ? "#1A4A3A" : "#6B7280",
														fontWeight: 600,
														fontSize: "0.72rem",
														fontFamily: '"DM Sans", sans-serif',
														borderRadius: "50px",
														height: 24,
													}}
												/>
											</TableCell>

											{/* Fecha */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<Typography sx={{ fontSize: "0.85rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif' }}>
													{getFullDateFormat(u.fecha_creacion)}
												</Typography>
											</TableCell>

											{/* Acciones */}
											<TableCell sx={{ py: 1.5, borderBottom: "none" }}>
												<IconButton
													size="small"
													onClick={() => setDeleteDialog({ open: true, usuario: u })}
													sx={{
														color: "#9CA3AF",
														"&:hover": { color: "#DC2626", bgcolor: "rgba(220,38,38,0.08)" },
														borderRadius: 2,
														transition: "all 0.15s",
													}}
												>
													<DeleteOutlined fontSize="small" />
												</IconButton>
											</TableCell>
										</TableRow>
									))
								)}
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

					{/* Contador */}
					<Typography
						sx={{
							fontSize: "0.8rem",
							color: "#9CA3AF",
							fontFamily: '"DM Sans", sans-serif',
						}}
					>
						Mostrando {filtrados.length} de {usuarios.length} usuarios
					</Typography>
				</>
			)}

			{/* Dialog eliminar */}
			<ConfirmDeleteDialog
				open={deleteDialog.open}
				usuario={deleteDialog.usuario}
				onClose={() => { setDeleteDialog({ open: false, usuario: null }); setDeleteError(""); }}
				onConfirm={handleDeleteConfirm}
				loading={deleteLoading}
			/>
			{deleteError && (
				<Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>{deleteError}</Alert>
			)}
		</Box>
	);
}
