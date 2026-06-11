import { useState, useEffect } from "react";
import {
	Box,
	Drawer,
	List,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Typography,
	Grid,
	Card,
	CardContent,
	Button,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	MenuItem,
	IconButton,
	Chip,
	Divider,
	Alert,
	useTheme,
	useMediaQuery,
	CircularProgress,
} from "@mui/material";
import {
	HomeOutlined,
	PeopleOutlined,
	LocationOnOutlined,
	WorkOutlined,
	DescriptionOutlined,
	Close,
	GridViewOutlined,
	Menu as MenuIcon,
	PersonAddOutlined,
	CheckCircleOutlined,
	ArticleOutlined,
	FolderOutlined,
	UploadFileOutlined,
	MapOutlined,
} from "@mui/icons-material";
import WorkIcon from '@mui/icons-material/Work';

// ── Page imports ─────────────────────────────────────────────────────────────
import AdminNavbar from "./AdminNavbar";
import UsuariosPage from "./UsuariosPage";
import TerrenosPage from "./TerrenosPage";
import ValuadoresPage from "./ValuadoresPage";
import ValuacionesPage from "./ValuacionesPage";
import NoticiasPage from './NoticiasPage';
import SubirPropiedadesPage from './SubirPropiedadesPage';
import TerrenosMapaPage from "./TerrenosMapaPage";
import MapaPropiedadesPage from './PropiedadesMapaPage';
import TeamAdmin from './TeamAdmin';
import ConciergeCategoriasPage from "./ConciergeCategoriasPage";
import ConciergeProveedoresTecnicosPage from "./ConciergeProveedoresTecnicosPage";
import ConciergeServiciosPage from "./ConciergeServiciosPage";

// ── API imports ──────────────────────────────────────────────────────────────
import {
	obtenerPropietarios,
	obtenerValuadores,
	obtenerTerrenos,
	obtenerSolicitudesValuacion,
} from "../../api/administrador/dashboardApi";
import { registrarAdministrador, registrarValuador } from "../../api/administrador/registrosApi";

const DRAWER_WIDTH = 250;

// ── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, loading }) {
	return (
		<Card
			variant="outlined"
			sx={{
				height: "100%",
				borderRadius: 4,
				border: "1px solid rgba(26,74,58,0.10)",
				boxShadow: "0 2px 8px rgba(26,74,58,0.06)",
			}}
		>
			<CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
				<Box
					sx={{
						width: 56,
						height: 56,
						borderRadius: "50%",
						bgcolor: "rgba(45,107,82,0.12)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						mb: 2,
					}}
				>
					{icon}
				</Box>
				<Typography
					sx={{
						color: "#6B7280",
						fontWeight: 600,
						letterSpacing: "0.08em",
						fontSize: "0.7rem",
						display: "block",
						mb: 0.75,
						fontFamily: '"DM Sans", sans-serif',
						textTransform: "uppercase",
					}}
				>
					{label}
				</Typography>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1, minHeight: 36 }}>
					{loading ? (
						<CircularProgress size={24} sx={{ color: "#2D6B52" }} />
					) : (
						<Typography
							sx={{
								fontSize: "2.2rem",
								fontWeight: 700,
								lineHeight: 1,
								color: "#1A1A1A",
								fontFamily: '"DM Sans", sans-serif',
							}}
						>
							{value}
						</Typography>
					)}
				</Box>
			</CardContent>
		</Card>
	);
}

// ── ModalUsuario ──────────────────────────────────────────────────────────────
function ModalUsuario({ open, onClose }) {
	const initial = {
		nombre_completo: "",
		correo: "",
		password: "",
		rol: "cliente",
		fecha_creacion: new Date().toISOString().split("T")[0],
	};
	const [form, setForm] = useState(initial);
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [apiError, setApiError] = useState("");

	const validate = () => {
		const e = {};
		if (!form.nombre_completo.trim()) e.nombre_completo = "El nombre es requerido";
		if (!form.correo.trim()) e.correo = "El correo es requerido";
		else if (!validarCorreo(form.correo)) e.correo = "Ingresa un correo válido";
		if (!form.password) e.password = "La contraseña es requerida";
		else if (!validarPassword(form.password))
			e.password = "Mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial";
		if (!form.rol) e.rol = "El rol es requerido";
		if (!form.fecha_creacion) e.fecha_creacion = "La fecha es requerida";
		return e;
	};

	const handleChange = (e) => {
		setApiError("");
		setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	const handleClose = () => {
		setForm(initial);
		setErrors({});
		setSuccess(false);
		setApiError("");
		onClose();
	};

	const handleSubmit = async () => {
		const e = validate();
		if (Object.keys(e).length > 0) { setErrors(e); return; }
		setLoading(true);
		setApiError("");
		const result = await registrarAdministrador(form);
		setLoading(false);
		if (!result.success) { setApiError(result.mensaje); return; }
		setSuccess(true);
		setTimeout(() => { setSuccess(false); setForm(initial); onClose(); }, 1500);
	};

	const fieldSx = { "& .MuiOutlinedInput-root": { borderRadius: 2 } };

	return (
		<Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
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
				Agregar Usuario
				<IconButton onClick={handleClose} size="small">
					<Close fontSize="small" />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				{success ? (
					<Alert severity="success" sx={{ mt: 1 }}>
						Usuario registrado correctamente
					</Alert>
				) : (
					<Grid container spacing={2} sx={{ mt: 0.5 }}>
						{apiError && (
							<Grid item xs={12}>
								<Alert severity="error">{apiError}</Alert>
							</Grid>
						)}

						{/* Nombre completo */}
						<Grid item xs={12}>
							<TextField
								fullWidth size="small" label="Nombre completo"
								name="nombre_completo" value={form.nombre_completo}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.nombre_completo} helperText={errors.nombre_completo}
							/>
						</Grid>

						{/* Correo */}
						<Grid item xs={12}>
							<TextField
								fullWidth size="small" label="Correo electrónico"
								name="correo" type="email" value={form.correo}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.correo} helperText={errors.correo}
							/>
						</Grid>

						{/* Password */}
						<Grid item xs={12}>
							<TextField
								fullWidth size="small" label="Contraseña"
								name="password" type="password" value={form.password}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.password} helperText={errors.password}
							/>
						</Grid>

						{/* Rol */}
						<Grid item xs={12} sm={6}>
							<TextField
								fullWidth select size="small" label="Rol"
								name="rol" value={form.rol}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.rol} helperText={errors.rol}
							>
								<MenuItem value="admin">Administrador</MenuItem>
							</TextField>
						</Grid>

						{/* Fecha creación */}
						<Grid item xs={12} sm={6}>
							<TextField
								fullWidth size="small" label="Fecha de creación"
								name="fecha_creacion" type="date" value={form.fecha_creacion}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.fecha_creacion} helperText={errors.fecha_creacion}
								InputLabelProps={{ shrink: true }}
							/>
						</Grid>
					</Grid>
				)}
			</DialogContent>
			{!success && (
				<DialogActions sx={{ px: 3, pb: 2 }}>
					<Button
						variant="outlined" onClick={handleClose}
						sx={{ borderColor: "#1A4A3A", color: "#1A4A3A", borderRadius: "50px", textTransform: "none" }}
					>
						Cancelar
					</Button>
					<Button
						variant="contained" onClick={handleSubmit} disabled={loading}
						sx={{ bgcolor: "#1A4A3A", "&:hover": { bgcolor: "#0F2D22" }, borderRadius: "50px", textTransform: "none" }}
					>
						{loading ? "Guardando..." : "Guardar Usuario"}
					</Button>
				</DialogActions>
			)}
		</Dialog>
	);
}

// ── Validaciones ─────────────────────────────────────────────────────────────
const validarCorreo = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
const validarPassword = (pw) =>
	/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/.test(pw);

// ── ModalValuador ─────────────────────────────────────────────────────────────
function ModalValuador({ open, onClose }) {
	const initial = {
		nombre_completo: "",
		correo: "",
		password: "",
		telefono: "",
		activo: true,
		fecha_creacion: new Date().toISOString().split("T")[0],
	};
	const [form, setForm] = useState(initial);
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [apiError, setApiError] = useState("");

	const validate = () => {
		const e = {};
		if (!form.nombre_completo.trim()) e.nombre_completo = "El nombre es requerido";
		if (!form.correo.trim()) e.correo = "El correo es requerido";
		else if (!validarCorreo(form.correo)) e.correo = "Ingresa un correo válido";
		if (!form.password) e.password = "La contraseña es requerida";
		else if (!validarPassword(form.password))
			e.password = "Mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial";
		if (!form.telefono.trim()) e.telefono = "El teléfono es requerido";
		if (!form.fecha_creacion) e.fecha_creacion = "La fecha es requerida";
		return e;
	};

	const handleChange = (e) => {
		setApiError("");
		setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	const handleClose = () => {
		setForm(initial);
		setErrors({});
		setSuccess(false);
		setApiError("");
		onClose();
	};

	const handleSubmit = async () => {
		const e = validate();
		if (Object.keys(e).length > 0) { setErrors(e); return; }
		setLoading(true);
		setApiError("");
		const result = await registrarValuador(form);
		setLoading(false);
		if (!result.success) { setApiError(result.mensaje); return; }
		setSuccess(true);
		setTimeout(() => { setSuccess(false); setForm(initial); onClose(); }, 1500);
	};

	const fieldSx = { "& .MuiOutlinedInput-root": { borderRadius: 2 } };

	return (
		<Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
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
				Registrar Valuador
				<IconButton onClick={handleClose} size="small">
					<Close fontSize="small" />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				{success ? (
					<Alert severity="success" sx={{ mt: 1 }}>
						Valuador registrado correctamente
					</Alert>
				) : (
					<Grid container spacing={2} sx={{ mt: 0.5 }}>
						{apiError && (
							<Grid item xs={12}>
								<Alert severity="error">{apiError}</Alert>
							</Grid>
						)}

						{/* Nombre completo */}
						<Grid item xs={12}>
							<TextField
								fullWidth size="small" label="Nombre completo"
								name="nombre_completo" value={form.nombre_completo}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.nombre_completo}
								helperText={errors.nombre_completo}
							/>
						</Grid>

						{/* Correo */}
						<Grid item xs={12}>
							<TextField
								fullWidth size="small" label="Correo electrónico"
								name="correo" type="email" value={form.correo}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.correo} helperText={errors.correo}
							/>
						</Grid>

						{/* Password */}
						<Grid item xs={12}>
							<TextField
								fullWidth size="small" label="Contraseña"
								name="password" type="password" value={form.password}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.password} helperText={errors.password}
							/>
						</Grid>

						{/* Teléfono */}
						<Grid item xs={12} sm={6}>
							<TextField
								fullWidth size="small" label="Teléfono"
								name="telefono" value={form.telefono}
								onChange={(e) => {
									const val = e.target.value.replace(/\D/g, "").slice(0, 10);
									setErrors((prev) => ({ ...prev, telefono: "" }));
									setApiError("");
									setForm({ ...form, telefono: val });
								}}
								sx={fieldSx}
								error={!!errors.telefono} helperText={errors.telefono}
								inputProps={{ maxLength: 10, inputMode: "numeric" }}
							/>
						</Grid>

						{/* Fecha creación */}
						<Grid item xs={12} sm={6}>
							<TextField
								fullWidth size="small" label="Fecha de creación"
								name="fecha_creacion" type="date" value={form.fecha_creacion}
								onChange={handleChange} sx={fieldSx}
								error={!!errors.fecha_creacion} helperText={errors.fecha_creacion}
								InputLabelProps={{ shrink: true }}
							/>
						</Grid>

						{/* Activo */}
						<Grid item xs={12}>
							<TextField
								fullWidth select size="small" label="Estado"
								name="activo" value={form.activo}
								onChange={(e) => setForm({ ...form, activo: e.target.value === "true" })}
								sx={fieldSx}
							>
								<MenuItem value="true">Activo</MenuItem>
								<MenuItem value="false">Inactivo</MenuItem>
							</TextField>
						</Grid>
					</Grid>
				)}
			</DialogContent>
			{!success && (
				<DialogActions sx={{ px: 3, pb: 2 }}>
					<Button
						variant="outlined" onClick={handleClose}
						sx={{ borderColor: "#1A4A3A", color: "#1A4A3A", borderRadius: "50px", textTransform: "none" }}
					>
						Cancelar
					</Button>
					<Button
						variant="contained" onClick={handleSubmit} disabled={loading}
						sx={{ bgcolor: "#1A4A3A", "&:hover": { bgcolor: "#0F2D22" }, borderRadius: "50px", textTransform: "none" }}
					>
						{loading ? "Guardando..." : "Registrar Valuador"}
					</Button>
				</DialogActions>
			)}
		</Dialog>
	);
}

// ── AdminDashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
	const [modal, setModal] = useState(null);
	const [activePage, setActivePage] = useState("inicio");
	const [mobileOpen, setMobileOpen] = useState(false);
	const [openMenus, setOpenMenus] = useState({
		concierge: false,
		gestor: false,
	});
	// Stats state
	const [stats, setStats] = useState({
		usuarios: null,
		terrenos: null,
		valuadores: null,
		valuaciones: null,
	});
	const [statsLoading, setStatsLoading] = useState(true);

	// Fetch all stats on mount
	useEffect(() => {
		async function fetchStats() {
			setStatsLoading(true);
			const [propietarios, valuadores, terrenos, valuaciones] = await Promise.all([
				obtenerPropietarios(),
				obtenerValuadores(),
				obtenerTerrenos(),
				obtenerSolicitudesValuacion(),
			]);

			setStats({
				usuarios: propietarios.success ? propietarios.data.length : "—",
				valuadores: valuadores.success ? valuadores.data.length : "—",
				terrenos: terrenos.success ? terrenos.data.length : "—",
				valuaciones: valuaciones.success ? valuaciones.data.length : "—",
			});
			setStatsLoading(false);
		}

		fetchStats();
	}, []);

	// Fix global index.css styles that break the dashboard layout
	useEffect(() => {
		const root = document.getElementById("root");
		const prev = {
			textAlign: root.style.textAlign,
			flexDirection: root.style.flexDirection,
			borderInline: root.style.borderInline,
			maxWidth: root.style.maxWidth,
			width: root.style.width,
		};
		root.style.textAlign = "left";
		root.style.flexDirection = "row";
		root.style.borderInline = "none";
		root.style.maxWidth = "100%";
		root.style.width = "100%";
		return () => {
			root.style.textAlign = prev.textAlign;
			root.style.flexDirection = prev.flexDirection;
			root.style.borderInline = prev.borderInline;
			root.style.maxWidth = prev.maxWidth;
			root.style.width = prev.width;
		};
	}, []);

	const toggleMenu = (menuId) => {
		setOpenMenus(prev => ({
			...prev,
			[menuId]: !prev[menuId]
		}));
	};

	const theme = useTheme();
	const isMobile = useMediaQuery(theme.breakpoints.down("md"));

	const navItems = [
		{ id: 'inicio', label: 'Inicio', icon: <HomeOutlined sx={{ fontSize: 18 }} /> },
		{ id: 'usuarios', label: 'Usuarios', icon: <PeopleOutlined sx={{ fontSize: 18 }} /> },
		{ id: 'terrenos', label: 'Terrenos', icon: <LocationOnOutlined sx={{ fontSize: 18 }} /> },
		{ id: 'valuadores', label: 'Valuadores', icon: <WorkOutlined sx={{ fontSize: 18 }} /> },
		{ id: 'valuaciones', label: 'Valuaciones', icon: <DescriptionOutlined sx={{ fontSize: 18 }} /> },
		{
			id: 'concierge',
			label: 'Concierge',
			icon: <WorkIcon sx={{ fontSize: 18 }} />,
			menuId: 'concierge',
			children: [
				{ id: 'concierge-categorias', label: 'Categorias', icon: <ArticleOutlined sx={{ fontSize: 16 }} /> },
				{ id: 'concierge-proveedores-tecnicos', label: 'Proveedores/Técnicos', icon: <PeopleOutlined sx={{ fontSize: 16 }} /> },
				{ id: 'concierge-servicios', label: 'Servicios', icon: <WorkOutlined sx={{ fontSize: 16 }} /> },
			],
		},
		{
			id: 'gestor',
			label: 'Gestor de Contenidos',
			icon: <FolderOutlined sx={{ fontSize: 18 }} />,
			menuId: 'gestor',
			children: [
				{ id: 'noticias', label: 'Noticias', icon: <ArticleOutlined sx={{ fontSize: 16 }} /> },
				{ id: 'team', label: 'Equipo (Team)', icon: <PeopleOutlined sx={{ fontSize: 16 }} /> },
			],
		},
		{ id: 'subir-propiedades', label: 'Subir Propiedades', icon: <UploadFileOutlined sx={{ fontSize: 18 }} /> },
		{ id: 'mapa-terrenos-landora', label: 'Mapa de Terrenos', icon: <MapOutlined sx={{ fontSize: 18 }} /> },
		{ id: 'mapa-propiedades', label: 'Mapa de Cobertura', icon: <MapOutlined sx={{ fontSize: 18 }} /> }
	];

	const statItems = [
		{
			label: "USUARIOS",
			value: stats.usuarios,
			loading: statsLoading,
			icon: <PeopleOutlined sx={{ fontSize: 26, color: "#2D6B52" }} />,
		},
		{
			label: "TERRENOS",
			value: stats.terrenos,
			loading: statsLoading,
			icon: <LocationOnOutlined sx={{ fontSize: 26, color: "#2D6B52" }} />,
		},
		{
			label: "VALUADORES",
			value: stats.valuadores,
			loading: statsLoading,
			icon: <WorkOutlined sx={{ fontSize: 26, color: "#2D6B52" }} />,
		},
		{
			label: "VALUACIONES",
			value: stats.valuaciones,
			loading: statsLoading,
			icon: <DescriptionOutlined sx={{ fontSize: 26, color: "#2D6B52" }} />,
		},
	];

	const activityItems = [
		{ text: "Nuevo usuario registrado", time: "Hace 2 horas", icon: <PersonAddOutlined sx={{ fontSize: 17, color: "#2D6B52" }} /> },
		{ text: "Valuación completada", time: "Hace 5 horas", icon: <CheckCircleOutlined sx={{ fontSize: 17, color: "#2D6B52" }} /> },
		{ text: "Nuevo terreno agregado", time: "Hace 1 día", icon: <LocationOnOutlined sx={{ fontSize: 17, color: "#2D6B52" }} /> },
	];

	const drawerContent = (
		<>
			<Box sx={{ px: 2.5, py: 2.5 }}>
				<a href="/administrador">
					<img
						src="images/logo-light.svg"
						alt="Landora Logo"
						style={{ height: '40px', width: 'auto' }}
					/>
				</a>
			</Box>
			<Divider />
			<List sx={{ px: 1, pt: 1 }}>
				{navItems.map((item) =>
					item.children ? (
						// ── Item con submenú colapsable (ahora cada uno es independiente) ──
						<Box key={item.id}>
							<ListItemButton
								onClick={() => toggleMenu(item.menuId)}
								sx={{
									borderRadius: 2, mb: 0.25, py: 0.75,
									bgcolor: item.children.some(c => c.id === activePage)
										? 'rgba(45,107,82,0.10)' : 'transparent',
									'&:hover': { bgcolor: 'rgba(45,107,82,0.06)' },
								}}
							>
								<ListItemIcon sx={{
									minWidth: 32,
									color: item.children.some(c => c.id === activePage) ? '#1A4A3A' : '#6B7280',
								}}>
									{item.icon}
								</ListItemIcon>
								<ListItemText
									primary={item.label}
									primaryTypographyProps={{
										fontSize: '0.875rem',
										fontWeight: item.children.some(c => c.id === activePage) ? 600 : 400,
										fontFamily: '"DM Sans", sans-serif',
										color: item.children.some(c => c.id === activePage) ? '#1A4A3A' : '#4A5568',
									}}
								/>
								<Typography sx={{
									fontSize: '0.65rem',
									color: '#9CA3AF',
									transform: openMenus[item.menuId] ? 'rotate(180deg)' : 'rotate(0deg)',
									transition: 'transform 0.2s ease',
									lineHeight: 1,
									ml: 0.5,
								}}>
									▼
								</Typography>
							</ListItemButton>

							{/* Sub-items — solo visibles si ese menú específico está abierto */}
							{openMenus[item.menuId] && item.children.map((child) => (
								<ListItemButton
									key={child.id}
									selected={activePage === child.id}
									onClick={() => { setActivePage(child.id); setMobileOpen(false); }}
									sx={{
										borderRadius: 2, mb: 0.25, py: 0.6, pl: 4,
										'&.Mui-selected': { bgcolor: 'rgba(45,107,82,0.08)' },
										'&.Mui-selected:hover': { bgcolor: 'rgba(45,107,82,0.12)' },
										'&:hover': { bgcolor: 'rgba(45,107,82,0.05)' },
									}}
								>
									<ListItemIcon sx={{
										minWidth: 28,
										color: activePage === child.id ? '#1A4A3A' : '#9CA3AF',
									}}>
										{child.icon}
									</ListItemIcon>
									<ListItemText
										primary={child.label}
										primaryTypographyProps={{
											fontSize: '0.82rem',
											fontWeight: activePage === child.id ? 600 : 400,
											fontFamily: '"DM Sans", sans-serif',
											color: activePage === child.id ? '#1A4A3A' : '#6B7280',
										}}
									/>
								</ListItemButton>
							))}
						</Box>
					) : (
						// ── Item normal (sin cambios) ──
						<ListItemButton
							key={item.id}
							selected={activePage === item.id}
							onClick={() => { setActivePage(item.id); setMobileOpen(false); }}
							sx={{
								borderRadius: 2, mb: 0.25, py: 0.75,
								'&.Mui-selected': { bgcolor: 'rgba(45,107,82,0.10)' },
								'&.Mui-selected:hover': { bgcolor: 'rgba(45,107,82,0.14)' },
								'&:hover': { bgcolor: 'rgba(45,107,82,0.06)' },
							}}
						>
							<ListItemIcon sx={{
								minWidth: 32,
								color: activePage === item.id ? '#1A4A3A' : '#6B7280',
							}}>
								{item.icon}
							</ListItemIcon>
							<ListItemText
								primary={item.label}
								primaryTypographyProps={{
									fontSize: '0.875rem',
									fontWeight: activePage === item.id ? 600 : 400,
									fontFamily: '"DM Sans", sans-serif',
									color: activePage === item.id ? '#1A4A3A' : '#4A5568',
								}}
							/>
						</ListItemButton>
					)
				)}
			</List>
		</>
	);

	return (
		<Box
			className="page-dashboard"
			sx={{
				display: "flex",
				flexDirection: "column",
				minHeight: "100vh",
				width: "100%",
				bgcolor: "#F4F5E8",
				textAlign: "left",
				boxSizing: "border-box",
			}}
		>
			{/* Navbar */}
			<AdminNavbar />

			{/* Body */}
			<Box sx={{ display: "flex", flex: 1 }}>
				{/* Sidebar */}
				{isMobile ? (
					<Drawer open={mobileOpen} onClose={() => setMobileOpen(false)}>
						<Box sx={{ width: DRAWER_WIDTH }}>{drawerContent}</Box>
					</Drawer>
				) : (
					<Drawer
						variant="permanent"
						sx={{
							width: DRAWER_WIDTH,
							flexShrink: 0,
							"& .MuiDrawer-paper": {
								width: DRAWER_WIDTH,
								boxSizing: "border-box",
								bgcolor: "#FFFFFF",
								borderRight: "1px solid rgba(26,74,58,0.10)",
							},
						}}
					>
						{drawerContent}
					</Drawer>
				)}

				{/* Main */}
				<Box
					component="main"
					sx={{
						flexGrow: 1,
						flexShrink: 1,
						minWidth: 0,
						p: { xs: 2, md: 4 },
						boxSizing: "border-box",
					}}
				>
					{/* Header */}
					<Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
						{isMobile && (
							<IconButton onClick={() => setMobileOpen(true)} size="small">
								<MenuIcon fontSize="small" />
							</IconButton>
						)}
						<GridViewOutlined sx={{ fontSize: 18, color: "#4A5568" }} />
						<Typography
							sx={{
								fontSize: "1.2rem",
								fontWeight: 700,
								fontFamily: '"DM Sans", sans-serif',
								color: "#1A1A1A",
							}}
						>
							Dashboard
						</Typography>
					</Box>

					{/* Páginas */}
					{activePage === "usuarios" ? <UsuariosPage /> :
						activePage === "terrenos" ? <TerrenosPage /> :
							activePage === "valuadores" ? <ValuadoresPage /> :
								activePage === 'valuaciones' ? <ValuacionesPage /> :
									activePage === 'noticias' ? <NoticiasPage /> : 
										activePage === 'team' ? <TeamAdmin /> :
											 activePage === 'subir-propiedades' ? <SubirPropiedadesPage /> :
										  		activePage === 'mapa-terrenos-landora' ? <TerrenosMapaPage /> :
										  			activePage === 'mapa-propiedades' ? <MapaPropiedadesPage /> :
										  				activePage === 'concierge-categorias' ? <ConciergeCategoriasPage /> :
											  				activePage === 'concierge-proveedores-tecnicos' ? <ConciergeProveedoresTecnicosPage /> :
																activePage === 'concierge-servicios' ? <ConciergeServiciosPage /> :
									(
										<>
											{/* Stat cards */}
											<Grid container spacing={2.5} sx={{ mb: 2.5 }}>
												{statItems.map((s) => (
													<Grid item xs={6} md={3} key={s.label}>
														<StatCard {...s} />
													</Grid>
												))}
											</Grid>

											{/* Bottom row */}
											<Grid container spacing={2.5}>
												{/* Acciones Rápidas */}
												<Grid item xs={5}>
													<Card
														variant="outlined"
														sx={{
															borderRadius: 4,
															height: "100%",
															border: "1px solid rgba(26,74,58,0.10)",
															boxShadow: "0 2px 8px rgba(26,74,58,0.06)",
														}}
													>
														<CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
															<Typography
																sx={{
																	fontWeight: 700,
																	fontSize: "1rem",
																	mb: 2.5,
																	fontFamily: '"DM Sans", sans-serif',
																	color: "#1A1A1A",
																}}
															>
																Acciones Rápidas
															</Typography>
															<Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
																<Button
																	fullWidth
																	variant="contained"
																	startIcon={<PersonAddOutlined sx={{ fontSize: 18 }} />}
																	onClick={() => setModal("usuario")}
																	sx={{
																		bgcolor: "#1A4A3A",
																		color: "#FAFAF0",
																		fontFamily: '"DM Sans", sans-serif',
																		fontWeight: 600,
																		fontSize: "0.875rem",
																		borderRadius: "50px",
																		py: 1.3,
																		textTransform: "none",
																		boxShadow: "none",
																		"&:hover": {
																			bgcolor: "#0F2D22",
																			boxShadow: "0 4px 12px rgba(26,74,58,0.25)",
																		},
																	}}
																>
																	Agregar Usuario
																</Button>
																<Button

																	fullWidth
																	variant="outlined"
																	startIcon={<WorkOutlined sx={{ fontSize: 18 }} />}
																	onClick={() => setModal("valuador")}
																	sx={{
																		display: "none",
																		borderColor: "#1A4A3A",
																		borderWidth: "1.5px",
																		color: "#1A4A3A",
																		fontFamily: '"DM Sans", sans-serif',
																		fontWeight: 600,
																		fontSize: "0.875rem",
																		borderRadius: "50px",
																		py: 1.3,
																		textTransform: "none",
																		"&:hover": {
																			borderWidth: "1.5px",
																			bgcolor: "rgba(26,74,58,0.05)",
																		},
																	}}
																>
																	Registrar Valuador
																</Button>
															</Box>
														</CardContent>
													</Card>
												</Grid>

												{/* Actividad Reciente */}
												<Grid item xs={7}>
													<Card
														variant="outlined"
														sx={{
															borderRadius: 4,
															height: "100%",
															border: "1px solid rgba(26,74,58,0.10)",
															boxShadow: "0 2px 8px rgba(26,74,58,0.06)",
														}}
													>
														<CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
															<Typography
																sx={{
																	fontWeight: 700,
																	fontSize: "1rem",
																	mb: 2.5,
																	fontFamily: '"DM Sans", sans-serif',
																	color: "#1A1A1A",
																}}
															>
																Actividad Reciente
															</Typography>
															<Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
																{activityItems.map((item, i) => (
																	<Box
																		key={i}
																		sx={{
																			px: 2,
																			py: 1.5,
																			bgcolor: "rgba(45,107,82,0.07)",
																			borderRadius: 3,
																			display: "flex",
																			alignItems: "center",
																			gap: 1.5,
																		}}
																	>
																		<Box
																			sx={{
																				width: 32,
																				height: 32,
																				borderRadius: "50%",
																				bgcolor: "rgba(45,107,82,0.15)",
																				display: "flex",
																				alignItems: "center",
																				justifyContent: "center",
																				flexShrink: 0,
																			}}
																		>
																			{item.icon}
																		</Box>
																		<Box>
																			<Typography
																				sx={{
																					fontSize: "0.85rem",
																					fontWeight: 500,
																					color: "#1A1A1A",
																					fontFamily: '"DM Sans", sans-serif',
																					lineHeight: 1.3,
																				}}
																			>
																				{item.text}
																			</Typography>
																			<Typography
																				sx={{
																					fontSize: "0.75rem",
																					color: "#9CA3AF",
																					fontFamily: '"DM Sans", sans-serif',
																				}}
																			>
																				{item.time}
																			</Typography>
																		</Box>
																	</Box>
																))}
															</Box>
														</CardContent>
													</Card>
												</Grid>
											</Grid>
										</>
									)}
				</Box>

			</Box> {/* /Body */}

			<ModalUsuario open={modal === "usuario"} onClose={() => setModal(null)} />
			<ModalValuador open={modal === "valuador"} onClose={() => setModal(null)} />
		</Box>
	);
}