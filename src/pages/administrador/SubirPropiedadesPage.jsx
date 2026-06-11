import { useState, useRef, useCallback } from "react";
import {
	Box,
	Typography,
	Button,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Paper,
	Chip,
	Alert,
	CircularProgress,
	LinearProgress,
	IconButton,
	Tooltip,
} from "@mui/material";
import {
	UploadFileOutlined,
	CheckCircleOutlined,
	ErrorOutlined,
	DeleteOutlined,
	TableViewOutlined,
	CloudUploadOutlined,
	RefreshOutlined,
} from "@mui/icons-material";
import * as XLSX from "xlsx";
import { subirPropiedades } from '../../api/administrador/propiedadesApi';


// ── Constantes ─────────────────────────────────────────────────────────────────
const EXPECTED_COLUMNS = [
	"municipio", "colonia", "calle", "lat", "lon",
	"superficie", "frente", "fondo", "precio", "cp", "Dfecha_Alta",
];

const COLUMN_LABELS = {
	municipio: "Municipio",
	colonia: "Colonia",
	calle: "Calle",
	lat: "Latitud",
	lon: "Longitud",
	superficie: "Superficie",
	frente: "Frente",
	fondo: "Fondo",
	precio: "Precio",
	cp: "CP",
	Dfecha_Alta: "Fecha Alta",
};


// ── Helpers ────────────────────────────────────────────────────────────────────
function formatCurrency(val) {
	if (val === null || val === undefined || val === "") return "—";
	const num = parseFloat(String(val).replace(/[$,]/g, ""));
	if (isNaN(num)) return val;
	return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(num);
}

function formatCell(col, val) {
	if (val === null || val === undefined || val === "") return <span style={{ color: "#9CA3AF" }}>—</span>;
	if (col === "precio") return formatCurrency(val);
	if (col === "estatus")
		return (
			<Chip
				label={String(val)}
				size="small"
				sx={{
					bgcolor: "rgba(45,107,82,0.12)",
					color: "#1A4A3A",
					fontWeight: 600,
					fontSize: "0.7rem",
					fontFamily: '"DM Sans", sans-serif',
				}}
			/>
		);
	return String(val);
}

// ── Componente ─────────────────────────────────────────────────────────────────
export default function SubirPropiedadesPage() {
	const [file, setFile] = useState(null);
	const [preview, setPreview] = useState([]);   // Filas parseadas del Excel
	const [headers, setHeaders] = useState([]);   // Columnas detectadas
	const [dragOver, setDragOver] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [result, setResult] = useState(null);   // Respuesta de la API
	const [parseError, setParseError] = useState("");
	const inputRef = useRef(null);
	const [countdown, setCountdown] = useState(null);
	
	// ── Leer Excel localmente para preview ──────────────────────────────────────
	const readExcel = useCallback((selectedFile) => {
		setParseError("");
		setResult(null);
		setPreview([]);
		setHeaders([]);

		const reader = new FileReader();
		reader.onload = (e) => {
			try {
				const wb = XLSX.read(e.target.result, { type: "array", cellDates: true });
				const ws = wb.Sheets[wb.SheetNames[0]];
				const rows = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });

				if (rows.length === 0) {
					setParseError("El archivo no contiene datos.");
					return;
				}

				// Detectar columnas
				const detectedHeaders = Object.keys(rows[0]).filter((h) =>
					EXPECTED_COLUMNS.some(
						(exp) => exp.toLowerCase() === h.toLowerCase()
					)
				);

				if (detectedHeaders.length === 0) {
					setParseError("No se encontraron columnas reconocidas. Revisa que el archivo tenga las columnas correctas.");
					return;
				}

				setHeaders(detectedHeaders);
				setPreview(rows.slice(0, 50)); // Mostrar máx 50 filas en preview
				setFile(selectedFile);
			} catch {
				setParseError("No se pudo leer el archivo. Asegúrate de que sea un .xlsx o .xls válido.");
			}
		};
		reader.readAsArrayBuffer(selectedFile);
	}, []);

	// ── Drag & Drop ──────────────────────────────────────────────────────────────
	const handleDrop = useCallback(
		(e) => {
			e.preventDefault();
			setDragOver(false);
			const f = e.dataTransfer.files[0];
			if (f) readExcel(f);
		},
		[readExcel]
	);

	const handleFileChange = (e) => {
		const f = e.target.files[0];
		if (f) readExcel(f);
		e.target.value = "";
	};

	// ── Subir al backend ─────────────────────────────────────────────────────────
	const handleUpload = async () => {
		if (!file) return;
		setUploading(true);
		setResult(null);

		const res = await subirPropiedades(file);
		setResult(res);
		setUploading(false);

		if (res.success) {
			setCountdown(10);
			const interval = setInterval(() => {
				setCountdown((prev) => {
					if (prev <= 1) {
						clearInterval(interval);
						handleReset();
						return null;
					}
					return prev - 1;
				});
			}, 1000);
		}
	};

	// ── Resetear ─────────────────────────────────────────────────────────────────
	const handleReset = () => {
		setFile(null);
		setPreview([]);
		setHeaders([]);
		setResult(null);
		setParseError("");
	};

	// ── UI ────────────────────────────────────────────────────────────────────────
	return (
		<Box>
			{/* Título */}
			<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
					<TableViewOutlined sx={{ fontSize: 20, color: "#4A5568" }} />
					<Typography
						sx={{
							fontSize: "1.2rem",
							fontWeight: 700,
							fontFamily: '"DM Sans", sans-serif',
							color: "#1A1A1A",
						}}
					>
						Subir Propiedades
					</Typography>
				</Box>
				{file && (
					<Tooltip title="Reiniciar">
						<IconButton size="small" onClick={handleReset}>
							<RefreshOutlined fontSize="small" />
						</IconButton>
					</Tooltip>
				)}
			</Box>

			{/* Zona de carga */}
			{!file && (
				<Box
					onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
					onDragLeave={() => setDragOver(false)}
					onDrop={handleDrop}
					onClick={() => inputRef.current?.click()}
					sx={{
						border: `2px dashed ${dragOver ? "#1A4A3A" : "rgba(26,74,58,0.25)"}`,
						borderRadius: 4,
						bgcolor: dragOver ? "rgba(45,107,82,0.06)" : "rgba(45,107,82,0.03)",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						gap: 1.5,
						py: 8,
						cursor: "pointer",
						transition: "all 0.2s ease",
						"&:hover": {
							borderColor: "#1A4A3A",
							bgcolor: "rgba(45,107,82,0.06)",
						},
					}}
				>
					<Box
						sx={{
							width: 64,
							height: 64,
							borderRadius: "50%",
							bgcolor: "rgba(45,107,82,0.10)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<UploadFileOutlined sx={{ fontSize: 30, color: "#2D6B52" }} />
					</Box>
					<Typography
						sx={{
							fontWeight: 600,
							fontSize: "1rem",
							color: "#1A1A1A",
							fontFamily: '"DM Sans", sans-serif',
						}}
					>
						Arrastra tu archivo Excel aquí
					</Typography>
					<Typography sx={{ fontSize: "0.82rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif' }}>
						o haz clic para seleccionarlo (.xlsx, .xls)
					</Typography>
					<input
						ref={inputRef}
						type="file"
						accept=".xlsx,.xls"
						style={{ display: "none" }}
						onChange={handleFileChange}
					/>
				</Box>
			)}

			{/* Error de parseo */}
			{parseError && (
				<Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>
					{parseError}
				</Alert>
			)}

			{/* Preview de datos */}
			{file && preview.length > 0 && (
				<Box sx={{ mt: 0 }}>
					{/* Info del archivo */}
					<Box
						sx={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							mb: 2,
							p: 2,
							bgcolor: "rgba(45,107,82,0.06)",
							borderRadius: 3,
							border: "1px solid rgba(45,107,82,0.15)",
						}}
					>
						<Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
							<UploadFileOutlined sx={{ color: "#2D6B52", fontSize: 22 }} />
							<Box>
								<Typography sx={{ fontWeight: 600, fontSize: "0.9rem", fontFamily: '"DM Sans", sans-serif', color: "#1A1A1A" }}>
									{file.name}
								</Typography>
								<Typography sx={{ fontSize: "0.75rem", color: "#6B7280", fontFamily: '"DM Sans", sans-serif' }}>
									{preview.length} filas detectadas · {headers.length} columnas reconocidas
								</Typography>
							</Box>
						</Box>
						<Box sx={{ display: "flex", gap: 1 }}>
							<Button
								variant="outlined"
								size="small"
								startIcon={<DeleteOutlined />}
								onClick={handleReset}
								sx={{
									borderColor: "#D1D5DB",
									color: "#6B7280",
									borderRadius: "50px",
									textTransform: "none",
									fontFamily: '"DM Sans", sans-serif',
									fontSize: "0.8rem",
									"&:hover": { borderColor: "#9CA3AF" },
								}}
							>
								Quitar
							</Button>
							<Button
								variant="contained"
								size="small"
								startIcon={uploading ? null : <CloudUploadOutlined />}
								onClick={handleUpload}
								disabled={uploading}
								sx={{
									bgcolor: "#1A4A3A",
									"&:hover": { bgcolor: "#0F2D22" },
									borderRadius: "50px",
									textTransform: "none",
									fontFamily: '"DM Sans", sans-serif',
									fontWeight: 600,
									fontSize: "0.8rem",
									minWidth: 140,
								}}
							>
								{uploading ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : "Subir Propiedades"}
							</Button>
						</Box>
					</Box>

					{/* Barra de progreso mientras sube */}
					{uploading && <LinearProgress sx={{ mb: 1.5, borderRadius: 2, bgcolor: "rgba(45,107,82,0.15)", "& .MuiLinearProgress-bar": { bgcolor: "#1A4A3A" } }} />}

					{/* Resultado de la API */}
					{result && (
						<Alert
							severity={result.success ? "success" : "error"}
							icon={result.success ? <CheckCircleOutlined /> : <ErrorOutlined />}
							sx={{ mb: 2, borderRadius: 3, fontFamily: '"DM Sans", sans-serif' }}
							>
							{result.success ? (
								<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
									<span>
										<strong>{result.data?.creados} propiedades guardadas</strong> de {result.data?.total} filas procesadas.
										{result.data?.omitidos > 0 && ` ${result.data?.omitidos} omitidas por error.`}
									</span>
									{countdown !== null && (
										<Chip
											label={`Limpiando en ${countdown}s`}
											size="small"
											sx={{
												ml: 2,
												bgcolor: 'rgba(45,107,82,0.15)',
												color: '#1A4A3A',
												fontWeight: 600,
												fontSize: '0.75rem',
												fontFamily: '"DM Sans", sans-serif',
											}}
										/>
									)}
								</Box>
							) : (
								result.mensaje ?? 'Error al subir el archivo'
							)}
						</Alert>
					)}

					{/* Errores de filas individuales */}
					{result?.data?.errores?.length > 0 && (
						<Alert severity="warning" sx={{ mb: 2, borderRadius: 3, fontFamily: '"DM Sans", sans-serif' }}>
							<Typography sx={{ fontWeight: 600, fontSize: "0.82rem", mb: 0.5, fontFamily: '"DM Sans", sans-serif' }}>
								Filas con error:
							</Typography>
							{result.errores.map((e) => (
								<Typography key={e.fila} sx={{ fontSize: "0.78rem", fontFamily: '"DM Sans", sans-serif' }}>
									• Fila {e.fila}: {e.motivo}
								</Typography>
							))}
						</Alert>
					)}

					{/* Tabla de preview */}
					<Typography sx={{ fontSize: "0.78rem", color: "#9CA3AF", fontFamily: '"DM Sans", sans-serif', mb: 1 }}>
						Vista previa (primeras {Math.min(preview.length, 50)} filas)
					</Typography>
					<TableContainer
						component={Paper}
						variant="outlined"
						sx={{
							borderRadius: 3,
							border: "1px solid rgba(26,74,58,0.10)",
							boxShadow: "0 2px 8px rgba(26,74,58,0.06)",
							maxHeight: 420,
							overflow: "auto",
						}}
					>
						<Table size="small" stickyHeader>
							<TableHead>
								<TableRow>
									<TableCell
										sx={{
											fontWeight: 700,
											fontSize: "0.7rem",
											letterSpacing: "0.08em",
											textTransform: "uppercase",
											color: "#6B7280",
											fontFamily: '"DM Sans", sans-serif',
											bgcolor: "#F9FAFB",
											borderBottom: "1px solid rgba(26,74,58,0.10)",
											py: 1,
										}}
									>
										#
									</TableCell>
									{headers.map((h) => (
										<TableCell
											key={h}
											sx={{
												fontWeight: 700,
												fontSize: "0.7rem",
												letterSpacing: "0.08em",
												textTransform: "uppercase",
												color: "#6B7280",
												fontFamily: '"DM Sans", sans-serif',
												bgcolor: "#F9FAFB",
												borderBottom: "1px solid rgba(26,74,58,0.10)",
												whiteSpace: "nowrap",
												py: 1,
											}}
										>
											{COLUMN_LABELS[h] ?? h}
										</TableCell>
									))}
								</TableRow>
							</TableHead>
							<TableBody>
								{preview.map((row, i) => (
									<TableRow
										key={i}
										sx={{
											"&:hover": { bgcolor: "rgba(45,107,82,0.04)" },
											"&:last-child td": { border: 0 },
										}}
									>
										<TableCell sx={{ color: "#9CA3AF", fontSize: "0.78rem", fontFamily: '"DM Sans", sans-serif', py: 1 }}>
											{i + 1}
										</TableCell>
										{headers.map((h) => (
											<TableCell
												key={h}
												sx={{
													fontSize: "0.82rem",
													fontFamily: '"DM Sans", sans-serif',
													color: "#1A1A1A",
													whiteSpace: "nowrap",
													py: 1,
												}}
											>
												{formatCell(h, row[h])}
											</TableCell>
										))}
									</TableRow>
								))}
							</TableBody>
						</Table>
					</TableContainer>
				</Box>
			)}
		</Box>
	);
}
