import { useRef, forwardRef, useImperativeHandle } from "react";
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
	Box, Typography, Paper, Chip, IconButton, Tooltip,
	LinearProgress, Link
} from "@mui/material";
import DescriptionIcon from "@mui/icons-material/Description";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import GavelIcon from "@mui/icons-material/Gavel";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ArchitectureIcon from "@mui/icons-material/Architecture";
import NatureIcon from "@mui/icons-material/Nature";
import EngineeringIcon from "@mui/icons-material/Engineering";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { useStepValidation } from "../../../../hooks/useStepValidation";

const DOCUMENTS = [
    {
        key: "documento_propiedad",
        label: "Documento de Propiedad",
        description: "Escritura pública o título de propiedad del terreno",
        tooltip: "La escritura pública es el documento notarial que acredita la titularidad del terreno. Puede ser una escritura de compraventa, donación, herencia u otro acto traslativo de dominio.",
        icon: <GavelIcon />,
        required: false,
    },
    {
        key: "plano_terreno",
        label: "Plano del Terreno",
        description: "Plano topográfico o catastral del terreno",
        tooltip: "Documento técnico que muestra las dimensiones, colindancias y ubicación exacta del terreno. Puede ser emitido por un topógrafo o por el catastro municipal.",
        icon: <ArchitectureIcon />,
        required: false,
    },
    {
        key: "avaluo_comercial",
        label: "Avalúo Comercial",
        description: "Valoración comercial realizada por un perito autorizado",
        tooltip: "Estudio que determina el valor de mercado del terreno, realizado por un perito valuador certificado. Es útil para trámites bancarios, fiscales o de compraventa.",
        icon: <AccountBalanceIcon />,
        required: false,
    },
    {
        key: "permiso_construccion",
        label: "Permiso de Construcción",
        description: "Autorización municipal para construir en el terreno",
        tooltip: "Licencia emitida por el municipio que autoriza realizar obras en el terreno. Indica el tipo de construcción permitido según el uso de suelo.",
        icon: <EngineeringIcon />,
        required: false,
    },
    {
        key: "carta_legal",
        label: "Carta Legal",
        description: "Carta de no adeudo, libertad de gravamen u otro documento legal",
        tooltip: "Puede incluir: carta de no adeudo de predial, certificado de libertad de gravamen (que confirma que el terreno no tiene hipotecas ni embargos), o cualquier documento legal relevante.",
        icon: <ReceiptLongIcon />,
        required: false,
    },
    {
        key: "estudio_impacto_ambiental",
        label: "Estudio de Impacto Ambiental",
        description: "Autorización de impacto ambiental emitida por la autoridad correspondiente",
        tooltip: "Informe técnico que analiza las condiciones ecológicas del terreno y el posible efecto de su uso o desarrollo sobre el medio ambiente. Requerido para ciertos trámites ante SEMARNAT.",
        icon: <NatureIcon />,
        required: false,
    },
    {
        key: "certificado_zonificacion",
        label: "Compatibilidad del uso de suelo",
        description: "Factibilidad de uso de suelo, carta de congruencia, licencia de uso de suelo emitido por el municipio",
        tooltip: "Documento oficial del municipio que especifica el uso de suelo permitido (habitacional, comercial, agrícola, etc.) y las restricciones de construcción aplicables al terreno.",
        icon: <HomeWorkIcon />,
        required: false,
    },
    {
        key: "informe_servicios_publicos",
        label: "Informe de Servicios Públicos",
        description: "Constancia de disponibilidad de agua, luz, drenaje, etc.",
        tooltip: "Documento emitido por las dependencias municipales o estatales que certifica si el terreno cuenta con acceso a servicios básicos: agua potable, electricidad, drenaje y alumbrado público.",
        icon: <PlumbingIcon />,
        required: false,
    },
];

const RULES = {
    // documento_propiedad: (val) => !val ? "Documento de Propiedad es requerido*" : "",
    // plano_terreno: (val) => !val ? "Plano del Terreno es requerido*" : "",
};

function DocumentCard({ doc, file, onUpload, onRemove, COLORS, hasError }) {
    const inputRef = useRef(null);
    const hasFile = !!file;

    // ── Distinguir URL existente vs File nuevo ──────────
    const isUrl      = typeof file === 'string';
    const isFile     = file instanceof File;

    // Nombre a mostrar
    const fileName = isFile
        ? file.name
        : isUrl
            ? file.split('/').pop()
            : null;

    return (
        <Paper
            elevation={0}
            onClick={() => !hasFile && inputRef.current?.click()}
            sx={{
                border: hasFile
                    ? `2px solid ${COLORS.success}40`
                    : hasError
                        ? `2px solid ${COLORS.error}`
                        : `1px solid ${COLORS.border}`,
                bgcolor: hasFile
                    ? `${COLORS.success}06`
                    : hasError
                        ? `${COLORS.error}04`
                        : '#fff',
                cursor: hasFile ? 'default' : 'pointer',
                transition: 'all 0.2s',
                '&:hover': hasFile ? {} : {
                    borderColor: COLORS.primary,
                    bgcolor: `${COLORS.primary}04`,
                    transform: 'translateY(-1px)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                },
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                borderRadius: 2,
            }}
        >
            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                    if (e.target.files?.[0]) onUpload(doc.key, e.target.files[0]);
                }}
                style={{ display: 'none' }}
            />

            {/* Icono */}
            <Box sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 44, height: 44, borderRadius: 2,
                bgcolor: hasFile ? `${COLORS.success}15` : `${COLORS.primary}10`,
                color: hasFile ? COLORS.success : COLORS.primary,
                flexShrink: 0,
                '& svg': { fontSize: 22 },
            }}>
                {hasFile ? <CheckCircleIcon /> : doc.icon}
            </Box>

            {/* Contenido */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                    <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: '0.9rem' }}>
                        {doc.label}
                    </Typography>
                    {doc.required && (
                        <Chip label="Requerido" size="small" sx={{
                            height: 20, fontSize: '0.68rem', fontWeight: 700,
                            bgcolor: `${COLORS.error}12`, color: COLORS.error,
                        }} />
                    )}

                    {/* Infotip */}
                    <Tooltip
                        title={doc.tooltip}
                        placement="top"
                        arrow
                        onClick={(e) => e.stopPropagation()}
                        slotProps={{
                            popper: {
                                sx: {
                                    '& .MuiTooltip-tooltip': {
                                        fontSize: '1rem',
                                        backgroundColor: '#333',
                                        color: '#fff', 
                                    },
                                    '& .MuiTooltip-arrow': {
                                        color: '#333',
                                    },
                                },
                            },
                        }}
                    >
                        <InfoOutlinedIcon sx={{
                            fontSize: 20,
                            color: COLORS.textSecondary,
                            '&:hover': { color: COLORS.primary },
                        }} />
                    </Tooltip>
                </Box>

                {hasFile ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <InsertDriveFileIcon sx={{ fontSize: 14, color: COLORS.textSecondary }} />
                        <Typography sx={{
                            color: COLORS.textSecondary, fontSize: '0.8rem',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {fileName}
                        </Typography>

                        {/* 🔗 Si es URL, botón para abrir el PDF */}
                        {isUrl && (
                            <Tooltip title="Ver documento actual">
                                <IconButton
                                    size="small"
                                    component="a"
                                    href={file}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    sx={{ color: COLORS.primary, p: 0.3, ml: 0.5 }}
                                >
                                    <OpenInNewIcon sx={{ fontSize: 14 }} />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>
                ) : (
                    <Typography sx={{ color: COLORS.textSecondary, fontSize: '0.8rem', lineHeight: 1.4 }}>
                        {doc.description}
                    </Typography>
                )}
            </Box>

            {/* Acción derecha */}
            {hasFile ? (
                <Tooltip title={isUrl ? 'Reemplazar documento' : 'Eliminar archivo'}>
                    <IconButton
                        onClick={(e) => {
                            e.stopPropagation();
                            if (isUrl) {
                                // Si es URL, al "eliminar" abre el input para reemplazar
                                inputRef.current?.click();
                            } else {
                                onRemove(doc.key);
                            }
                        }}
                        size="small"
                        sx={{
                            color: isUrl ? COLORS.primary : COLORS.error,
                            '&:hover': { bgcolor: isUrl ? `${COLORS.primary}10` : `${COLORS.error}10` },
                        }}
                    >
                        {isUrl ? <SwapHorizIcon fontSize="small" /> : <DeleteOutlineIcon fontSize="small" />}
                    </IconButton>
                </Tooltip>
            ) : (
                <Box sx={{
                    display: 'flex', alignItems: 'center', gap: 0.5,
                    color: COLORS.primary, flexShrink: 0,
                }}>
                    <CloudUploadIcon sx={{ fontSize: 18 }} />
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                        Subir
                    </Typography>
                </Box>
            )}
        </Paper>
    );
}

const PasoDocumentos = forwardRef(({ formData, updateForm, COLORS }, ref) => {
	const { errors, validate, clearError } = useStepValidation(RULES);

    useImperativeHandle(ref, () => ({
        validate: () => validate(formData),
    }));

	 const handleUpload = (key, file) => {
        updateForm(key, file);
        clearError(key);
    };

	const handleRemove = (key) => updateForm(key, null);

	const uploadedCount = DOCUMENTS.filter((d) => formData[d.key]).length;
	const progress = (uploadedCount / DOCUMENTS.length) * 100;

	return (
		<Box>
			{/* Header */}
			<Box sx={{ mb: 1 }}>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
					<Box sx={{
						display: "flex", alignItems: "center", justifyContent: "center",
						width: 36, height: 36, borderRadius: 2,
						bgcolor: `${COLORS.primary}15`, color: COLORS.primary,
					}}>
						<DescriptionIcon sx={{ fontSize: 20 }} />
					</Box>
					<Typography variant="h6" sx={{
						fontWeight: 700, color: COLORS.textPrimary,
						fontSize: { xs: "1.1rem", md: "1.25rem" },
					}}>
						Documentos del Terreno
					</Typography>
				</Box>
				<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.875rem", ml: 6.5 }}>
					Suba los documentos legales y técnicos de su terreno (PDF o Word)
				</Typography>
                <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.875rem", ml: 6.5 }}>
					Estos documentos solo los podrán ver tu y el valuador, revisa{' '}
                    <Link component={RouterLink} to="/terminos-y-condiciones" target="_blank" rel="noopener noreferrer">
                        Aviso de Privacidad de Landora
                    </Link>
				</Typography>
			</Box>

			{/* Progress */}
			<Box sx={{
				display: "flex", alignItems: "center", gap: 2,
				mt: 2, mb: 3, px: 1,
			}}>
				<Box sx={{ flex: 1 }}>
					<LinearProgress
						variant="determinate"
						value={progress}
						sx={{
							height: 8, borderRadius: 4,
							bgcolor: COLORS.border,
							"& .MuiLinearProgress-bar": {
								bgcolor: COLORS.success,
								borderRadius: 4,
							},
						}}
					/>
				</Box>
				<Typography sx={{
					fontWeight: 600, color: COLORS.textSecondary,
					fontSize: "0.85rem", whiteSpace: "nowrap",
				}}>
					{uploadedCount} de {DOCUMENTS.length}
				</Typography>
			</Box>

			{/* Document cards */}
			<Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
				{DOCUMENTS.map((doc) => (
					<Box key={doc.key}>
						<DocumentCard
							doc={doc}
							file={formData[doc.key]}
							onUpload={handleUpload}
							onRemove={handleRemove}
							COLORS={COLORS}
							hasError={!!errors[doc.key]}
						/>
						{errors[doc.key] && (
							<Typography sx={{
								color: "error.main",
								fontSize: "0.78rem",
								mt: 0.5,
								ml: 1,
								display: "flex",
								alignItems: "center",
								gap: 0.5,
							}}>
								{errors[doc.key]}
							</Typography>
						)}
					</Box>
				))}
			</Box>
		</Box>
	);
});

export default PasoDocumentos;