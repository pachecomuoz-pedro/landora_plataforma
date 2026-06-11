import {
	Box,
	Typography,
	Paper,
	Chip,
	IconButton,
	Tooltip,
} from "@mui/material";
import CheckCircleIcon    from "@mui/icons-material/CheckCircle";
import EditIcon           from "@mui/icons-material/Edit";
import WarningAmberIcon   from "@mui/icons-material/WarningAmber";
import PersonIcon         from "@mui/icons-material/Person";
import MapIcon            from "@mui/icons-material/Map";
import DescriptionIcon    from "@mui/icons-material/Description";
import TerrainIcon        from "@mui/icons-material/Terrain";
import PhotoLibraryIcon   from "@mui/icons-material/PhotoLibrary";
import LocationCityIcon   from "@mui/icons-material/LocationCity";
import GavelIcon          from "@mui/icons-material/Gavel";
import FenceIcon          from "@mui/icons-material/Fence";
import TurnRightIcon      from "@mui/icons-material/TurnRight";

const documentLabels = {
	documento_propiedad:         "Documento de Propiedad",
	plano_terreno:               "Plano del Terreno",
	avaluo_comercial:            "Avalúo Comercial",
	permiso_construccion:        "Permiso de Construcción",
	carta_legal:                 "Carta Legal",
	estudio_impacto_ambiental:   "Estudio de Impacto Ambiental",
	certificado_zonificacion:    "Certificado de Zonificación",
	informe_servicios_publicos:  "Informe de Servicios Públicos",
};

const TENENCIA_LABELS = {
	libre_gravamen:  "Libre de gravamen",
	hipotecado:      "Hipotecado",
	embargo:         "Con embargo",
	litigio:         "En litigio",
	sucesion:        "En sucesión/herencia",
	regularizacion:  "En proceso de regularización",
	otro:            "Otro",
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers de formato
// ─────────────────────────────────────────────────────────────────────────────

function formatCurrency(val) {
	if (!val && val !== 0) return null;
	return new Intl.NumberFormat("es-MX", {
		style: "currency", currency: "MXN", maximumFractionDigits: 0,
	}).format(val);
}

// ─────────────────────────────────────────────────────────────────────────────
// Componentes base
// ─────────────────────────────────────────────────────────────────────────────

function SectionCard({ icon, title, stepIndex, goToStep, complete, children, COLORS }) {
	return (
		<Paper elevation={0} sx={{
			p: 2.5, mb: 2, borderRadius: 2.5,
			border: `1px solid ${complete ? `${COLORS.success}30` : `${COLORS.error}30`}`,
			bgcolor: complete ? `${COLORS.success}04` : `${COLORS.error}04`,
		}}>
			<Box sx={{
				display: "flex", alignItems: "center",
				justifyContent: "space-between", mb: 1.5,
			}}>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
					<Box sx={{
						display: "flex", alignItems: "center", justifyContent: "center",
						width: 32, height: 32, borderRadius: 1.5,
						bgcolor: complete ? `${COLORS.success}15` : `${COLORS.error}15`,
						color: complete ? COLORS.success : COLORS.error,
						"& svg": { fontSize: 18 },
					}}>
						{complete ? <CheckCircleIcon /> : icon}
					</Box>
					<Typography sx={{ fontWeight: 700, color: COLORS.textPrimary, fontSize: "0.95rem" }}>
						{title}
					</Typography>
					<Chip
						label={complete ? "Completo" : "Incompleto"}
						size="small"
						sx={{
							height: 22, fontWeight: 600, fontSize: "0.7rem",
							bgcolor: complete ? `${COLORS.success}15` : `${COLORS.error}12`,
							color:   complete ? COLORS.success : COLORS.error,
						}}
					/>
				</Box>
				<Tooltip title="Editar esta sección">
					<IconButton
						onClick={() => goToStep(stepIndex)}
						size="small"
						sx={{
							color: COLORS.primary, border: `1px solid ${COLORS.border}`, borderRadius: 1.5,
							"&:hover": { bgcolor: `${COLORS.primary}08` },
						}}
					>
						<EditIcon sx={{ fontSize: 16 }} />
					</IconButton>
				</Tooltip>
			</Box>
			{children}
		</Paper>
	);
}

function DataRow({ label, value, COLORS }) {
	return (
		<Box sx={{ display: "flex", py: 0.6 }}>
			<Typography sx={{ color: COLORS.textSecondary, width: 160, flexShrink: 0, fontSize: "0.83rem" }}>
				{label}:
			</Typography>
			<Typography sx={{
				color:     value ? COLORS.textPrimary : COLORS.error,
				fontWeight: value ? 500 : 400,
				fontSize:  "0.83rem",
				fontStyle: value ? "normal" : "italic",
			}}>
				{value || "No proporcionado"}
			</Typography>
		</Box>
	);
}

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponente: Ubicación desglosada en el resumen
// Solo se muestra si hay al menos un campo detectado
// ─────────────────────────────────────────────────────────────────────────────

const LOCATION_FIELDS = [
    { key: "Calle",     label: "Calle"    },
	{ key: "colonia",   label: "Colonia"   },
	{ key: "localidad", label: "Localidad" },
	{ key: "municipio", label: "Municipio" },
	{ key: "estado",    label: "Estado"    },
	{ key: "codigo_postal",    label: "Código Postal"    },
];

function UbicacionDesglosadaResumen({ formData, COLORS }) {
	const hasAny = LOCATION_FIELDS.some((f) => formData[f.key]);
	if (!hasAny) return null;

	return (
		<Box sx={{
			mt: 1, p: 1.5, borderRadius: 1.5,
			bgcolor: `${COLORS.primary}06`,
			border: `1px solid ${COLORS.primary}15`,
		}}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1 }}>
				<LocationCityIcon sx={{ fontSize: 13, color: COLORS.textSecondary }} />
				<Typography sx={{ fontSize: "0.72rem", color: COLORS.textSecondary, fontWeight: 600 }}>
					Ubicación detectada
				</Typography>
			</Box>
			<Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
				{LOCATION_FIELDS.map(({ key, label }) =>
					formData[key] ? (
						<Chip
							key={key}
							label={`${label}: ${formData[key]}`}
							size="small"
							sx={{
								height: 22, fontSize: "0.7rem", fontWeight: 500,
								bgcolor: `${COLORS.primary}10`,
								color:   COLORS.textPrimary,
								border:  `1px solid ${COLORS.primary}20`,
							}}
						/>
					) : null
				)}
			</Box>
		</Box>
	);
}

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponente: Gravámenes en el resumen
// ─────────────────────────────────────────────────────────────────────────────

function GravamenesResumen({ gravamenes = [], COLORS }) {
	if (gravamenes.length === 0) return (
		<Typography sx={{ fontSize: "0.8rem", color: COLORS.textSecondary, fontStyle: "italic" }}>
			Sin gravámenes registrados
		</Typography>
	);

	return (
		<Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
			{gravamenes.map((g) => (
				<Chip
					key={g}
					label={g}
					size="small"
					icon={<GavelIcon sx={{ fontSize: "13px !important" }} />}
					sx={{
						height: 24, fontSize: "0.72rem", fontWeight: 500,
						bgcolor: `${COLORS.error}10`,
						color:   COLORS.textPrimary,
						border:  `1px solid ${COLORS.error}25`,
						"& .MuiChip-icon": { color: COLORS.error },
					}}
				/>
			))}
		</Box>
	);
}

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponente: Frentes en el resumen
// ─────────────────────────────────────────────────────────────────────────────

function FrentesResumen({ frentes = [], COLORS }) {
	if (frentes.length === 0) return (
		<Typography sx={{ fontSize: "0.8rem", color: COLORS.textSecondary, fontStyle: "italic" }}>
			Sin frentes registrados
		</Typography>
	);

	return (
		<Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
			{frentes.map((f, i) => (
				<Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
					<Box sx={{
						width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
						bgcolor: `${COLORS.primary}15`, color: COLORS.primary,
						display: "flex", alignItems: "center", justifyContent: "center",
						fontSize: "0.65rem", fontWeight: 700,
					}}>
						{i + 1}
					</Box>
					<Typography sx={{ fontSize: "0.82rem", color: COLORS.textPrimary, fontWeight: 500 }}>
						{f.longitud ? `${f.longitud} m` : "Sin longitud"}
					</Typography>
					{f.esquina && (
						<Chip
							label="Esquina"
							size="small"
							icon={<TurnRightIcon sx={{ fontSize: "12px !important" }} />}
							sx={{
								height: 20, fontSize: "0.68rem", fontWeight: 600,
								bgcolor: `${COLORS.primary}12`,
								color:   COLORS.primary,
								border:  `1px solid ${COLORS.primary}25`,
								"& .MuiChip-icon": { color: COLORS.primary },
							}}
						/>
					)}
				</Box>
			))}
		</Box>
	);
}

// ─────────────────────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────────────────────

export default function PasoResumen({ formData, goToStep, COLORS }) {
	const docsUploaded = Object.entries(documentLabels).filter(([k]) => formData[k]);
	const docsMissing  = Object.entries(documentLabels).filter(([k]) => !formData[k]);

	const paso1Complete = !!formData.nombre_terreno;
	const paso2Complete = !!(formData.direccion && (formData.poligono_coords?.length >= 3 || formData.poligono_kmz));
	const paso3Complete = !!(formData.area_total && formData.uso_suelo && formData.tipo_propiedad && formData.topografia);
	const paso4Complete = !!(formData.documento_propiedad && formData.plano_terreno);
	const paso5Complete = !!(formData.imagenes?.length > 0);

	const allComplete = paso1Complete && paso2Complete && paso3Complete && paso4Complete;

	// Campos opcionales de características — se muestran solo si tienen valor
	const hasLegalInfo = (formData.gravamenes?.length > 0)
		|| formData.estado_tenencia_declarado
		|| formData.precio_catastral
		|| (formData.frentes?.length > 0);

	return (
		<Box>
			{/* Header */}
			<Box sx={{ mb: 3 }}>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
					<Box sx={{
						display: "flex", alignItems: "center", justifyContent: "center",
						width: 36, height: 36, borderRadius: 2,
						bgcolor: `${COLORS.primary}15`, color: COLORS.primary,
					}}>
						<CheckCircleIcon sx={{ fontSize: 20 }} />
					</Box>
					<Typography variant="h6" sx={{
						fontWeight: 700, color: COLORS.textPrimary,
						fontSize: { xs: "1.1rem", md: "1.25rem" },
					}}>
						Resumen del Terreno
					</Typography>
				</Box>
				<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.875rem", ml: 6.5 }}>
					Revise la información antes de registrar. Puede editar cualquier sección.
				</Typography>
			</Box>

			{/* Status banner */}
			<Paper elevation={0} sx={{
				p: 2, mb: 3, borderRadius: 2,
				bgcolor: allComplete ? `${COLORS.success}10` : `${COLORS.accent}15`,
				border:  `1px solid ${allComplete ? `${COLORS.success}30` : `${COLORS.accent}40`}`,
				display: "flex", alignItems: "center", gap: 1.5,
			}}>
				{allComplete
					? <CheckCircleIcon  sx={{ color: COLORS.success, fontSize: 24 }} />
					: <WarningAmberIcon sx={{ color: COLORS.accent,  fontSize: 24 }} />
				}
				<Typography sx={{ color: COLORS.textPrimary, fontSize: "0.9rem", fontWeight: 600 }}>
					{allComplete
						? "Todo listo. Su terreno está completo para ser registrado."
						: 'Algunos campos obligatorios están incompletos. Haga clic en "Editar" para completarlos.'
					}
				</Typography>
			</Paper>

			{/* ── Paso 1: Información Básica ─────────────────────────────── */}
			<SectionCard
				icon={<PersonIcon />} title="Información Básica"
				stepIndex={0} goToStep={goToStep} complete={paso1Complete} COLORS={COLORS}
			>
				<DataRow label="Nombre"      value={formData.nombre_terreno} COLORS={COLORS} />
				<DataRow label="Descripción" value={formData.descripcion}    COLORS={COLORS} />
			</SectionCard>

			{/* ── Paso 2: Ubicación ──────────────────────────────────────── */}
			<SectionCard
				icon={<MapIcon />} title="Ubicación y Polígono"
				stepIndex={1} goToStep={goToStep} complete={paso2Complete} COLORS={COLORS}
			>
				<DataRow label="Dirección" value={formData.direccion} COLORS={COLORS} />
				<DataRow
					label="Polígono"
					value={
						formData.poligono_kmz
							? `Archivo: ${formData.poligono_kmz.name}`
							: formData.poligono_coords?.length >= 3
								? `Dibujado — ${formData.poligono_coords.length} vértices`
								: null
					}
					COLORS={COLORS}
				/>

				{/* Chips de ubicación desglosada — solo si hay datos del geocoding */}
				<UbicacionDesglosadaResumen formData={formData} COLORS={COLORS} />
			</SectionCard>

			{/* ── Paso 3: Características ────────────────────────────────── */}
			<SectionCard
				icon={<TerrainIcon />} title="Características"
				stepIndex={2} goToStep={goToStep} complete={paso4Complete} COLORS={COLORS}
			>
				{/* Campos obligatorios */}
				<DataRow label="Área Total"     value={formData.area_total    ? `${formData.area_total} m²` : null} COLORS={COLORS} />
				<DataRow label="Uso de Suelo"   value={formData.uso_suelo}                                          COLORS={COLORS} />
				<DataRow label="Tipo Propiedad" value={formData.tipo_propiedad}                                     COLORS={COLORS} />
				<DataRow label="Topografía"     value={formData.topografia}                                         COLORS={COLORS} />
				<DataRow
					label="Servicios"
					value={formData.servicios_disponibles?.length > 0 ? formData.servicios_disponibles.join(", ") : null}
					COLORS={COLORS}
				/>

				{/* Campos opcionales — solo si el usuario los llenó */}
				{formData.precio_catastral && (
					<DataRow label="Precio Catastral" value={formatCurrency(formData.precio_catastral)} COLORS={COLORS} />
				)}
				{formData.estado_tenencia_declarado && (
					<DataRow
						label="Tenencia"
						value={TENENCIA_LABELS[formData.estado_tenencia_declarado] ?? formData.estado_tenencia_declarado}
						COLORS={COLORS}
					/>
				)}

				{/* Gravámenes */}
				{hasLegalInfo && (formData.gravamenes?.length > 0) && (
					<Box sx={{ mt: 1 }}>
						<Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75 }}>
							<GavelIcon sx={{ fontSize: 13, color: COLORS.textSecondary }} />
							<Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, fontWeight: 600 }}>
								Gravámenes ({formData.gravamenes.length}):
							</Typography>
						</Box>
						<GravamenesResumen gravamenes={formData.gravamenes} COLORS={COLORS} />
					</Box>
				)}

				{/* Frentes */}
				{hasLegalInfo && (formData.frentes?.length > 0) && (
					<Box sx={{ mt: 1.5 }}>
						<Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75 }}>
							<FenceIcon sx={{ fontSize: 13, color: COLORS.textSecondary }} />
							<Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, fontWeight: 600 }}>
								Frentes ({formData.frentes.length}):
							</Typography>
						</Box>
						<FrentesResumen frentes={formData.frentes} COLORS={COLORS} />
					</Box>
				)}
			</SectionCard>

			{/* ── Paso 4: Documentos ─────────────────────────────────────── */}
			<SectionCard
				icon={<DescriptionIcon />} title="Documentos"
				stepIndex={3} goToStep={goToStep} complete={paso3Complete} COLORS={COLORS}
			>
				{docsUploaded.length > 0 && (
					<Box sx={{ mb: 1 }}>
						<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.78rem", mb: 0.5, fontWeight: 600 }}>
							Subidos ({docsUploaded.length}):
						</Typography>
						<Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
							{docsUploaded.map(([k, label]) => (
								<Chip key={k} label={label} size="small" sx={{
									bgcolor: `${COLORS.success}12`, color: COLORS.success,
									fontSize: "0.72rem", height: 24,
								}} />
							))}
						</Box>
					</Box>
				)}
				{docsMissing.length > 0 && (
					<Box>
						<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.78rem", mb: 0.5, fontWeight: 600 }}>
							Pendientes ({docsMissing.length}):
						</Typography>
						<Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
							{docsMissing.map(([k, label]) => (
								<Chip key={k} label={label} size="small" variant="outlined" sx={{
									fontSize: "0.72rem", height: 24,
									borderColor: COLORS.border, color: COLORS.textSecondary,
								}} />
							))}
						</Box>
					</Box>
				)}
			</SectionCard>

			{/* ── Paso 5: Imágenes ───────────────────────────────────────── */}
			<SectionCard
				icon={<PhotoLibraryIcon />} title="Imágenes"
				stepIndex={4} goToStep={goToStep} complete={paso5Complete} COLORS={COLORS}
			>
				{formData.imagenes?.length > 0 ? (
					<Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
						{formData.imagenes.map((img, i) => (
							<Box
								key={i}
								component="img"
								src={img.preview}
								alt={img.name}
								sx={{
									width: 72, height: 54, objectFit: "cover",
									borderRadius: 1.5, border: `1px solid ${COLORS.border}`,
								}}
							/>
						))}
					</Box>
				) : (
					<Typography sx={{ color: COLORS.error, fontSize: "0.83rem", fontStyle: "italic" }}>
						No se han subido imágenes
					</Typography>
				)}
			</SectionCard>
		</Box>
	);
}