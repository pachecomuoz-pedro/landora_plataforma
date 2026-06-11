import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box, Typography, TextField, InputAdornment, FormControl,
    InputLabel, Select, MenuItem, FormHelperText, Paper, Chip,
    IconButton, Tooltip, LinearProgress, Button, Fab, Snackbar,
    Alert, Divider, ToggleButton, ToggleButtonGroup,
} from "@mui/material";

// Icons
import LandscapeIcon      from "@mui/icons-material/Landscape";
import NotesIcon          from "@mui/icons-material/Notes";
import LocationOnIcon     from "@mui/icons-material/LocationOn";
import TerrainIcon        from "@mui/icons-material/Terrain";
import DescriptionIcon    from "@mui/icons-material/Description";
import PhotoLibraryIcon   from "@mui/icons-material/PhotoLibrary";
import SaveRoundedIcon    from "@mui/icons-material/SaveRounded";
import CheckCircleIcon    from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon  from "@mui/icons-material/DeleteOutline";
import CloudUploadIcon    from "@mui/icons-material/CloudUpload";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import InfoOutlinedIcon   from "@mui/icons-material/InfoOutlined";
import OpenInNewIcon      from "@mui/icons-material/OpenInNew";
import SwapHorizIcon      from "@mui/icons-material/SwapHoriz";
import GavelIcon          from "@mui/icons-material/Gavel";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ArchitectureIcon   from "@mui/icons-material/Architecture";
import NatureIcon         from "@mui/icons-material/Nature";
import EngineeringIcon    from "@mui/icons-material/Engineering";
import ReceiptLongIcon    from "@mui/icons-material/ReceiptLong";
import HomeWorkIcon       from "@mui/icons-material/HomeWork";
import PlumbingIcon       from "@mui/icons-material/Plumbing";
import UploadFileIcon     from "@mui/icons-material/UploadFile";
import DrawIcon           from "@mui/icons-material/Draw";
import AddIcon            from "@mui/icons-material/Add";
import FenceIcon          from "@mui/icons-material/Fence";
import TurnRightIcon      from "@mui/icons-material/TurnRight";
import AttachMoneyIcon    from "@mui/icons-material/AttachMoney";
import LocationCityIcon   from "@mui/icons-material/LocationCity";

import NavbarTerrenos from "./NavbarTerrenos";
import MapaPoligono   from "./MapaPoligono";
import { useAuthStore }      from "@store/authStore";
import { useTerrenosStore }  from "../../../../store/useTerrenosStore";
import { editarTerreno }     from "../../../../api/terrenos";
import { editarOpinionValorQueue } from "../../../../api/terrenos";
import { parseCoords, parseKMZorKML } from "../../../../utils";

import {
    LANDORA_COLORS, USO_SUELO_OPTIONS, TIPO_PROPIEDAD_OPTIONS,
    TOPOGRAFIA_OPTIONS, SERVICIOS_OPTIONS,
} from "./constants";
import {
    AreaIcon, LandUseIcon, TopographyIcon, PropertyTypeIcon,
    ElectricIcon, DrainIcon, StreetLightIcon, RoadIcon,
    TrashIcon, BusIcon, AccessIcon,
} from "./LandoraIcons";
import { useAddressAutocomplete } from "../../../../hooks/useAddressAutocomplete";
import { WaterDropRounded } from "@mui/icons-material";

// ─────────────────────────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────────────────────────

const COLORS    = LANDORA_COLORS;
const MAX_IMAGES = 6;

const TENENCIA_OPTIONS = [
    { value: "libre_gravamen",  label: "Libre de gravamen"              },
    { value: "hipotecado",      label: "Hipotecado"                     },
    { value: "embargo",         label: "Con embargo"                    },
    { value: "litigio",         label: "En litigio"                     },
    { value: "sucesion",        label: "En sucesión/herencia"           },
    { value: "regularizacion",  label: "En proceso de regularización"  },
    { value: "otro",            label: "Otro"                           },
];

const DOCUMENTS = [
    { key: "documento_propiedad",        label: "Documento de Propiedad",        description: "Escritura pública o título de propiedad", icon: <GavelIcon />,          required: false  },
    { key: "plano_terreno",              label: "Plano del Terreno",              description: "Plano topográfico o catastral",           icon: <ArchitectureIcon />,   required: false  },
    { key: "avaluo_comercial",           label: "Avalúo Comercial",               description: "Valoración por perito autorizado",        icon: <AccountBalanceIcon />, required: false },
    { key: "permiso_construccion",       label: "Permiso de Construcción",        description: "Autorización municipal para construir",   icon: <EngineeringIcon />,    required: false },
    { key: "carta_legal",                label: "Carta Legal",                    description: "Carta de no adeudo o libertad de gravamen", icon: <ReceiptLongIcon />, required: false },
    { key: "estudio_impacto_ambiental",  label: "Estudio de Impacto Ambiental",  description: "Evaluación del impacto ecológico",        icon: <NatureIcon />,         required: false },
    { key: "certificado_zonificacion",   label: "Certificado de Zonificación",   description: "Uso de suelo permitido por el municipio", icon: <HomeWorkIcon />,       required: false },
    { key: "informe_servicios_publicos", label: "Informe de Servicios Públicos", description: "Constancia de disponibilidad de servicios", icon: <PlumbingIcon />,     required: false },
];

const SERVICE_ICON_MAP = {
    water: WaterDropRounded, electric: ElectricIcon, drain: DrainIcon,
    light: StreetLightIcon,  road: RoadIcon,          trash: TrashIcon,
    bus:   BusIcon,          access: AccessIcon,
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

const sanitizePoints = (pts) =>
    (pts || []).filter(
        (p) =>
            p &&
            typeof p.lat === "number" && isFinite(p.lat) &&
            typeof p.lng === "number" && isFinite(p.lng)
    );

function getComp(components, ...types) {
    for (const type of types) {
        const match = components.find((c) => c.types.includes(type));
        if (match) return match.long_name;
    }
    return "";
}

function calcularCentroide(pts) {
    if (!pts?.length) return { lat: null, lon: null };
    const sum = pts.reduce((acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }), { lat: 0, lng: 0 });
    return {
        lat: parseFloat((sum.lat / pts.length).toFixed(7)),
        lon: parseFloat((sum.lng / pts.length).toFixed(7)),
    };
}

function parseGravamenes(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
}

function parseFreentes(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
}

// ─────────────────────────────────────────────────────────────
// SUB-COMPONENTES
// ─────────────────────────────────────────────────────────────

function SeccionHeader({ icon, title, subtitle, numero }) {
    return (
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, mb: 3 }}>
            <Box sx={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 40, height: 40, borderRadius: 2, flexShrink: 0,
                bgcolor: `${COLORS.darkGreen}15`, color: COLORS.darkGreen,
                "& svg": { fontSize: 20 },
            }}>
                {icon}
            </Box>
            <Box sx={{ flex: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.textPrimary, fontSize: "1.1rem" }}>
                        {title}
                    </Typography>
                    <Chip
                        label={`Paso ${numero}`}
                        size="small"
                        sx={{ height: 20, fontSize: "0.65rem", fontWeight: 700, bgcolor: `${COLORS.darkGreen}12`, color: COLORS.darkGreen }}
                    />
                </Box>
                {subtitle && (
                    <Typography sx={{ color: COLORS.textMuted, fontSize: "0.82rem", mt: 0.3 }}>
                        {subtitle}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

function Seccion({ children, id }) {
    return (
        <Paper id={id} elevation={0} sx={{
            p: { xs: 2.5, md: 3.5 }, borderRadius: 3,
            border: "1px solid", borderColor: "divider",
            mb: 3, scroll_margin_top: "80px",
        }}>
            {children}
        </Paper>
    );
}

function DocumentCard({ doc, file, onUpload, onRemove }) {
    const inputRef = useRef(null);
    const hasFile  = !!file;
    const isUrl    = typeof file === "string";
    const isFile   = file instanceof File;
    const fileName = isFile ? file.name : isUrl ? file.split("/").pop() : null;

    return (
        <Paper elevation={0} onClick={() => !hasFile && inputRef.current?.click()} sx={{
            border: hasFile ? `2px solid ${COLORS.success}40` : `1px solid ${COLORS.border}`,
            bgcolor: hasFile ? `${COLORS.success}06` : "#fff",
            cursor: hasFile ? "default" : "pointer", transition: "all 0.2s",
            "&:hover": hasFile ? {} : {
                borderColor: COLORS.darkGreen, bgcolor: `${COLORS.darkGreen}04`,
                transform: "translateY(-1px)", boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            },
            display: "flex", alignItems: "center", gap: 2, p: 1.8, borderRadius: 2,
        }}>
            <input ref={inputRef} type="file" accept=".pdf,.doc,.docx"
                onChange={(e) => { if (e.target.files?.[0]) onUpload(doc.key, e.target.files[0]); }}
                style={{ display: "none" }}
            />
            <Box sx={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 40, height: 40, borderRadius: 2, flexShrink: 0,
                bgcolor: hasFile ? `${COLORS.success}15` : `${COLORS.darkGreen}10`,
                color: hasFile ? COLORS.success : COLORS.darkGreen,
                "& svg": { fontSize: 20 },
            }}>
                {hasFile ? <CheckCircleIcon /> : doc.icon}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.2 }}>
                    <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "0.85rem" }}>{doc.label}</Typography>
                    {doc.required && (
                        <Chip label="Requerido" size="small" sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700, bgcolor: `${COLORS.error}12`, color: COLORS.error }} />
                    )}
                </Box>
                {hasFile ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                        <InsertDriveFileIcon sx={{ fontSize: 13, color: COLORS.textMuted }} />
                        <Typography sx={{ color: COLORS.textMuted, fontSize: "0.76rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {fileName}
                        </Typography>
                        {isUrl && (
                            <Tooltip title="Ver documento actual">
                                <IconButton size="small" component="a" href={file} target="_blank" rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    sx={{ color: COLORS.darkGreen, p: 0.2 }}>
                                    <OpenInNewIcon sx={{ fontSize: 13 }} />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Box>
                ) : (
                    <Typography sx={{ color: COLORS.textMuted, fontSize: "0.76rem", lineHeight: 1.4 }}>{doc.description}</Typography>
                )}
            </Box>
            {hasFile ? (
                <Tooltip title={isUrl ? "Reemplazar documento" : "Eliminar archivo"}>
                    <IconButton onClick={(e) => { e.stopPropagation(); isUrl ? inputRef.current?.click() : onRemove(doc.key); }} size="small"
                        sx={{ color: isUrl ? COLORS.darkGreen : COLORS.error, "&:hover": { bgcolor: isUrl ? `${COLORS.darkGreen}10` : `${COLORS.error}10` } }}>
                        {isUrl ? <SwapHorizIcon fontSize="small" /> : <DeleteOutlineIcon fontSize="small" />}
                    </IconButton>
                </Tooltip>
            ) : (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: COLORS.darkGreen, flexShrink: 0 }}>
                    <CloudUploadIcon sx={{ fontSize: 16 }} />
                    <Typography sx={{ fontSize: "0.76rem", fontWeight: 600, display: { xs: "none", sm: "block" } }}>Subir</Typography>
                </Box>
            )}
        </Paper>
    );
}

// ── Chips de ubicación desglosada (solo lectura) ──────────────────────────

const LOCATION_FIELDS = [
    { key: "colonia",   label: "Colonia"   },
    { key: "localidad", label: "Localidad" },
    { key: "municipio", label: "Municipio" },
    { key: "estado",    label: "Estado"    },
];

function UbicacionDesglosada({ formData }) {
    const hasAny = LOCATION_FIELDS.some((f) => formData[f.key]);
    if (!hasAny) return null;
    return (
        <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, border: `1px solid ${COLORS.border}`, bgcolor: `${COLORS.darkGreen}04` }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <LocationCityIcon sx={{ fontSize: 14, color: COLORS.textMuted }} />
                <Typography sx={{ fontSize: "0.74rem", color: COLORS.textMuted, fontWeight: 600 }}>
                    Ubicación detectada automáticamente
                </Typography>
            </Box>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {LOCATION_FIELDS.map(({ key, label }) =>
                    formData[key] ? (
                        <Chip key={key} label={`${label}: ${formData[key]}`} size="small" sx={{
                            height: 24, fontSize: "0.72rem", fontWeight: 500,
                            bgcolor: `${COLORS.darkGreen}10`, color: COLORS.textPrimary,
                            border: `1px solid ${COLORS.darkGreen}20`,
                        }} />
                    ) : null
                )}
            </Box>
        </Box>
    );
}

// ── Editor de Gravámenes ──────────────────────────────────────────────────

function EditorGravamenes({ gravamenes, onChange }) {
    const [inputValue, setInputValue] = useState("");

    const handleAdd = () => {
        const trimmed = inputValue.trim();
        if (!trimmed || gravamenes.includes(trimmed)) return;
        onChange([...gravamenes, trimmed]);
        setInputValue("");
    };

    return (
        <Box>
            <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: COLORS.textPrimary, mb: 0.4 }}>
                Gravámenes
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: COLORS.textMuted, mb: 1.5 }}>
                Hipotecas, embargos u otras cargas registradas (opcional)
            </Typography>
            <Box sx={{ display: "flex", gap: 1, mb: 1.5 }}>
                <TextField
                    size="small" fullWidth
                    placeholder='Ej: "Hipoteca Banco BBVA", "Embargo fiscal SAT"'
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><GavelIcon sx={{ fontSize: 17, color: COLORS.textMuted }} /></InputAdornment>,
                    }}
                />
                <Tooltip title="Agregar gravamen">
                    <span>
                        <IconButton onClick={handleAdd} disabled={!inputValue.trim()} sx={{
                            bgcolor: COLORS.darkGreen, color: "#fff", borderRadius: 1.5, width: 40, height: 40, flexShrink: 0,
                            "&:hover": { bgcolor: `${COLORS.darkGreen}CC` },
                            "&.Mui-disabled": { bgcolor: COLORS.border, color: COLORS.textMuted },
                        }}>
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            </Box>
            {gravamenes.length > 0 ? (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                    {gravamenes.map((g) => (
                        <Chip key={g} label={g} size="small"
                            onDelete={() => onChange(gravamenes.filter((x) => x !== g))}
                            deleteIcon={<DeleteOutlineIcon sx={{ fontSize: "14px !important" }} />}
                            sx={{
                                bgcolor: `${COLORS.error}10`, color: COLORS.textPrimary,
                                border: `1px solid ${COLORS.error}25`, fontWeight: 500, fontSize: "0.78rem", height: 28,
                                "& .MuiChip-deleteIcon": { color: COLORS.error },
                            }}
                        />
                    ))}
                </Box>
            ) : (
                <Typography sx={{ fontSize: "0.78rem", color: COLORS.textMuted, fontStyle: "italic" }}>
                    Sin gravámenes registrados
                </Typography>
            )}
        </Box>
    );
}

// ── Editor de Frentes ─────────────────────────────────────────────────────

function EditorFreentes({ frentes, onChange }) {
    const handleAdd = () => onChange([...frentes, { longitud: "", esquina: false }]);

    const handleChange = (index, updated) =>
        onChange(frentes.map((f, i) => (i === index ? updated : f)));

    const handleRemove = (index) =>
        onChange(frentes.filter((_, i) => i !== index));

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.4 }}>
                <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: COLORS.textPrimary }}>
                    Frentes del Terreno
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: COLORS.textMuted, fontWeight: 500 }}>
                    {frentes.length} frente{frentes.length !== 1 ? "s" : ""}
                </Typography>
            </Box>
            <Typography sx={{ fontSize: "0.78rem", color: COLORS.textMuted, mb: 1.5 }}>
                Longitud de cada frente e indicación de esquina (opcional)
            </Typography>

            {frentes.length === 0 && (
                <Typography sx={{ fontSize: "0.78rem", color: COLORS.textMuted, fontStyle: "italic", mb: 1 }}>
                    Sin frentes registrados
                </Typography>
            )}

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {frentes.map((f, i) => (
                    <Paper key={i} elevation={0} sx={{
                        p: 1.5, borderRadius: 2,
                        border: `1px solid ${f.esquina ? COLORS.darkGreen + "40" : COLORS.border}`,
                        bgcolor: f.esquina ? `${COLORS.darkGreen}05` : "#fff",
                        display: "flex", alignItems: "center", gap: 1.5,
                    }}>
                        <Box sx={{
                            width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                            bgcolor: `${COLORS.darkGreen}15`, color: COLORS.darkGreen,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 700, fontSize: "0.78rem",
                        }}>
                            {i + 1}
                        </Box>
                        <TextField
                            size="small" label="Longitud" type="number" placeholder="0.00"
                            value={f.longitud}
                            onChange={(e) => handleChange(i, { ...f, longitud: e.target.value })}
                            sx={{ width: 130 }}
                            InputProps={{
                                endAdornment: <InputAdornment position="end">
                                    <Typography sx={{ fontSize: "0.76rem", color: COLORS.textMuted, fontWeight: 600 }}>m</Typography>
                                </InputAdornment>,
                            }}
                        />
                        <Tooltip title={f.esquina ? "Es esquina — clic para quitar" : "Marcar como esquina"}>
                            <Box onClick={() => handleChange(i, { ...f, esquina: !f.esquina })} sx={{
                                display: "flex", alignItems: "center", gap: 0.5,
                                px: 1.2, py: 0.6, borderRadius: 1.5, cursor: "pointer",
                                border: `1.5px solid ${f.esquina ? COLORS.darkGreen : COLORS.border}`,
                                bgcolor: f.esquina ? `${COLORS.darkGreen}12` : "transparent",
                                transition: "all 0.2s",
                                "&:hover": { borderColor: COLORS.darkGreen, bgcolor: `${COLORS.darkGreen}08` },
                            }}>
                                <TurnRightIcon sx={{ fontSize: 15, color: f.esquina ? COLORS.darkGreen : COLORS.textMuted }} />
                                <Typography sx={{
                                    fontSize: "0.74rem", fontWeight: 600,
                                    color: f.esquina ? COLORS.darkGreen : COLORS.textMuted,
                                    display: { xs: "none", sm: "block" },
                                }}>
                                    Esquina
                                </Typography>
                            </Box>
                        </Tooltip>
                        {frentes.length > 1 && (
                            <Tooltip title="Eliminar frente">
                                <IconButton size="small" onClick={() => handleRemove(i)} sx={{
                                    ml: "auto", color: COLORS.error,
                                    "&:hover": { bgcolor: `${COLORS.error}10` },
                                }}>
                                    <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Paper>
                ))}
            </Box>

            <Box onClick={handleAdd} sx={{
                mt: 1.5, p: 1.2, borderRadius: 2, cursor: "pointer",
                border: `1.5px dashed ${COLORS.border}`,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75,
                color: COLORS.textMuted, transition: "all 0.2s",
                "&:hover": { borderColor: COLORS.darkGreen, color: COLORS.darkGreen, bgcolor: `${COLORS.darkGreen}04` },
            }}>
                <AddIcon sx={{ fontSize: 17 }} />
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>Agregar frente</Typography>
            </Box>
        </Box>
    );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────────────────────

export default function EditarTerrenoForm({ terrenoInicial, isLoaded }) {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const { updateTerreno } = useTerrenosStore();

    const [loading,  setLoading]  = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
    const [errors,   setErrors]   = useState({});

    const imageInputRef = useRef(null);

    const normalizarImagenes = (imgs) =>
        (imgs ?? []).map((img) =>
            typeof img === "string"
                ? { file: null, preview: img, name: img.split("/").pop() }
                : img
        );

    // ── Estado inicial ────────────────────────────────────────────────────
    const [formData, setFormData] = useState({
        id_propietario:   terrenoInicial.id_propietario   ?? "",
        nombre_terreno:   terrenoInicial.nombre_terreno   ?? "",
        descripcion:      terrenoInicial.descripcion       ?? "",
        // Ubicación
        direccion:        terrenoInicial.direccion         ?? "",
        direccion_lat: terrenoInicial.direccion_lat ? parseFloat(terrenoInicial.direccion_lat) : null,
        direccion_lng: terrenoInicial.direccion_lng ? parseFloat(terrenoInicial.direccion_lng) : null,
        colonia:          terrenoInicial.colonia           ?? "",
        localidad:        terrenoInicial.localidad         ?? "",
        municipio:        terrenoInicial.municipio         ?? "",
        estado:           terrenoInicial.estado            ?? "",
        calle:            terrenoInicial.calle             ?? "",
        codigo_postal:    terrenoInicial.codigo_postal     ?? "",
        centroide_lat: terrenoInicial.centroide_lat ? parseFloat(terrenoInicial.centroide_lat) : null,
        centroide_lon: terrenoInicial.centroide_lon ? parseFloat(terrenoInicial.centroide_lon) : null,
        poligono_kmz:     terrenoInicial.poligono_kmz      ?? null,
        poligono_tipo:    terrenoInicial.poligono_kmz ? "archivo" : "dibujar",
        poligono_coords:  parseCoords(terrenoInicial.poligono_coords),
        // Características
        area_total:                 terrenoInicial.area_total                  ?? "",
        uso_suelo:                  terrenoInicial.uso_suelo                   ?? "",
        topografia:                 terrenoInicial.topografia                  ?? "",
        tipo_propiedad:             terrenoInicial.tipo_propiedad              ?? "",
        servicios_disponibles:      terrenoInicial.servicios_disponibles
            ? terrenoInicial.servicios_disponibles.split(",").map((s) => s.trim()).filter(Boolean)
            : [],
        precio_catastral:           terrenoInicial.precio_catastral            ?? "",
        estado_tenencia_declarado:  terrenoInicial.estado_tenencia_declarado   ?? "",
        gravamenes:                 parseGravamenes(terrenoInicial.gravamenes),
        frentes:                    parseFreentes(terrenoInicial.frentes),
        no_frentes:                 terrenoInicial.no_frentes                  ?? 0,
        // Documentos
        documento_propiedad:        terrenoInicial.documento_propiedad         ?? null,
        plano_terreno:              terrenoInicial.plano_terreno               ?? null,
        avaluo_comercial:           terrenoInicial.avaluo_comercial            ?? null,
        permiso_construccion:       terrenoInicial.permiso_construccion        ?? null,
        carta_legal:                terrenoInicial.carta_legal                 ?? null,
        estudio_impacto_ambiental:  terrenoInicial.estudio_impacto_ambiental   ?? null,
        certificado_zonificacion:   terrenoInicial.certificado_zonificacion    ?? null,
        informe_servicios_publicos: terrenoInicial.informe_servicios_publicos  ?? null,
        // Imágenes
        imagenes: normalizarImagenes(terrenoInicial.imagenes),
    });

    const update = (key, value) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
        if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
    };

    // ── KMZ ───────────────────────────────────────────────────────────────
    const handleKMZUpload = async (file) => {
        if (!file) return;
        update("poligono_kmz", file);
        try {
            const pts       = await parseKMZorKML(file);
            const centroide = calcularCentroide(pts);
            if (pts.length >= 3) {
                update("poligono_coords", pts);
                update("poligono_tipo",   "archivo");
            }
            if (centroide.lat) { update("centroide_lat", centroide.lat); update("centroide_lon", centroide.lon); }
        } catch (err) {
            console.error("Error al leer KMZ/KML:", err);
        }
    };

    // ── Autocomplete ──────────────────────────────────────────────────────
    const { inputRef: addressInputRef } = useAddressAutocomplete({
        isLoaded,
        onSelect: ({ direccion, lat, lng, addressComponents }) => {
            update("direccion",     direccion);
            update("direccion_lat", lat);
            update("direccion_lng", lng);
            update("centroide_lat", lat);
            update("centroide_lon", lng);

            if (addressComponents?.length) {
                update("calle",        getComp(addressComponents, "route"));
                update("colonia",      getComp(addressComponents, "sublocality_level_1", "neighborhood", "sublocality"));
                update("localidad",    getComp(addressComponents, "locality", "sublocality_level_1"));
                update("municipio",    getComp(addressComponents, "administrative_area_level_2", "locality", "sublocality_level_1"));
                update("estado",       getComp(addressComponents, "administrative_area_level_1"));
                update("codigo_postal", getComp(addressComponents, "postal_code"));
            }
        },
    });

    // ── Servicios ─────────────────────────────────────────────────────────
    const toggleServicio = (val) => {
        setFormData((prev) => {
            const current = prev.servicios_disponibles || [];
            return {
                ...prev,
                servicios_disponibles: current.includes(val)
                    ? current.filter((s) => s !== val)
                    : [...current, val],
            };
        });
    };

    // ── Imágenes ──────────────────────────────────────────────────────────
    const handleAddImages = (e) => {
        const files     = Array.from(e.target.files || []);
        const remaining = MAX_IMAGES - formData.imagenes.length;
        const toAdd     = files.slice(0, remaining).map((file) => ({
            file, preview: URL.createObjectURL(file), name: file.name,
        }));
        update("imagenes", [...formData.imagenes, ...toAdd]);
        if (imageInputRef.current) imageInputRef.current.value = "";
    };

    const handleRemoveImage = (index) => {
        const img = formData.imagenes[index];
        if (img?.preview?.startsWith("blob:")) URL.revokeObjectURL(img.preview);
        update("imagenes", formData.imagenes.filter((_, i) => i !== index));
    };

    // ── Frentes ───────────────────────────────────────────────────────────
    const handleFrentesChange = (newFreentes) => {
        update("frentes",    newFreentes);
        update("no_frentes", newFreentes.length);
    };

    // ── Queue: construir payload solo con campos que cambiaron ────────────
    const buildQueuePayload = () => {
        // Campos del formData que se mapean al modelo OpinionValorQueue
        const QUEUE_FIELDS = [
            { form: "poligono_coords",           queue: "poligono_coords",           serialize: true  },
            { form: "codigo_postal",             queue: "codigo_postal",             serialize: false },
            { form: "no_frentes",                queue: "no_frentes",                serialize: false },
            { form: "uso_suelo",                 queue: "uso_suelo",                 serialize: false },
            { form: "estado_tenencia_declarado", queue: "estado_tenencia_declarado", serialize: false },
            { form: "precio_catastral",          queue: "precio_catastral",          serialize: false },
            { form: "gravamenes",                queue: "gravamenes",                serialize: true  },
            { form: "frentes",                   queue: "frentes",                   serialize: true  },
            { form: "centroide_lat",             queue: "centroide_lat",             serialize: false },
            { form: "centroide_lon",             queue: "centroide_lon",             serialize: false },
            { form: "colonia",                   queue: "colonia",                   serialize: false },
            { form: "localidad",                 queue: "localidad",                 serialize: false },
            { form: "municipio",                 queue: "municipio",                 serialize: false },
            { form: "estado",                    queue: "estado",                    serialize: false },
            { form: "calle",                     queue: "calle",                     serialize: false },
        ];

        const changed = new FormData();
        let hayCambios = false;

        QUEUE_FIELDS.forEach(({ form, queue, serialize }) => {
            const original    = terrenoInicial[form];
            const actual      = formData[form];
            const originalStr = JSON.stringify(original ?? "");
            const actualStr   = JSON.stringify(actual   ?? "");

            if (originalStr !== actualStr) {
                changed.append(queue, serialize ? JSON.stringify(actual || []) : actual ?? "");
                hayCambios = true;
            }
        });
        changed.append('id_propietario', user.id); 
        changed.append('no_frentes', formData.no_frentes ?? 0);

        return hayCambios ? changed : null;
    };

    // ── Validación ────────────────────────────────────────────────────────
    const validar = () => {
        const errs = {};
        if (!formData.nombre_terreno?.trim())
            errs.nombre_terreno = "Nombre del terreno es requerido*";
        if (!formData.direccion?.trim())
            errs.direccion = "Dirección es requerida*";
        if (!formData.area_total || isNaN(formData.area_total) || Number(formData.area_total) <= 0)
            errs.area_total = "Área total es requerida y debe ser mayor a 0*";
        if (!formData.uso_suelo)
            errs.uso_suelo = "Uso de suelo es requerido*";
        if (!formData.tipo_propiedad)
            errs.tipo_propiedad = "Tipo de propiedad es requerido*";
        if (!formData.topografia)
            errs.topografia = "Topografía es requerida*";
        if (formData.imagenes.length === 0)
            errs.imagenes = "Se requiere al menos una imagen*";

        setErrors(errs);

        if (Object.keys(errs).length > 0) {
            const seccionMap = {
                nombre_terreno: "sec-info", descripcion: "sec-info",
                direccion: "sec-ubicacion",
                documento_propiedad: "sec-documentos", plano_terreno: "sec-documentos",
                area_total: "sec-caracteristicas", uso_suelo: "sec-caracteristicas",
                tipo_propiedad: "sec-caracteristicas", topografia: "sec-caracteristicas",
                imagenes: "sec-imagenes",
            };
            const seccionIds    = ["sec-info", "sec-ubicacion", "sec-documentos", "sec-caracteristicas", "sec-imagenes"];
            const primerSeccion = seccionIds.find((id) => Object.keys(errs).some((k) => seccionMap[k] === id));
            if (primerSeccion) document.getElementById(primerSeccion)?.scrollIntoView({ behavior: "smooth", block: "start" });
            return false;
        }
        return true;
    };

    // ── Guardar ───────────────────────────────────────────────────────────
    const handleGuardar = async () => {
        if (!validar()) return;
        setLoading(true);
        setErrorMsg(null);

        try {
            const data = new FormData();

            // Campos simples
            const camposSimples = [
                "id_propietario", "nombre_terreno", "descripcion",
                "direccion", "direccion_lat", "direccion_lng",
                "colonia", "localidad", "municipio", "estado",
                "centroide_lat", "centroide_lon",
                "poligono_tipo", "poligono_kmz",
                "area_total", "uso_suelo", "topografia", "tipo_propiedad",
                "precio_catastral", "estado_tenencia_declarado", "no_frentes",
                "servicios_disponibles",
            ];
            camposSimples.forEach((key) => {
                if (formData[key] !== null && formData[key] !== undefined && formData[key] !== "")
                    data.append(key, formData[key]);
            });

            // Arrays → JSON string
            data.append("poligono_coords", JSON.stringify(formData.poligono_coords || []));
            data.append("gravamenes",      JSON.stringify(formData.gravamenes      || []));
            data.append("frentes",         JSON.stringify(formData.frentes         || []));

            data.set("id_propietario", user.id);

            // Documentos
            const docKeys = [
                "documento_propiedad", "plano_terreno", "avaluo_comercial",
                "permiso_construccion", "carta_legal", "estudio_impacto_ambiental",
                "certificado_zonificacion", "informe_servicios_publicos",
            ];
            docKeys.forEach((key) => {
                const val = formData[key];
                if (val instanceof File || typeof val === "string") data.append(key, val);
            });

            // Imágenes: separar existentes vs nuevas
            let contadorNuevas = 1;
            formData.imagenes.forEach((img) => {
                if (img.file instanceof File) {
                    data.append(`imagen_nueva_${contadorNuevas}`, img.file);
                    contadorNuevas++;
                } else if (img.file === null && typeof img.preview === "string") {
                    data.append("imagenes_existentes", img.preview);
                }
            });

            // 1️⃣ Guardar el terreno
            const result = await editarTerreno(data, terrenoInicial.id);

            if (!result.success) {
                setErrorMsg(result?.mensaje || "Error al guardar los cambios");
                return;
            }

            updateTerreno(terrenoInicial.id, result.terreno);

            // 2️⃣ Actualizar la queue con los campos que cambiaron
            const queuePayload = buildQueuePayload();
            if (queuePayload) {
                await editarOpinionValorQueue(terrenoInicial.id, queuePayload).catch((err) => {
                    // Fallo silencioso: el terreno ya se guardó, no bloqueamos al usuario
                    console.error("Error al actualizar queue:", err);
                });
            }

            setSnackbar({ open: true, message: result?.mensaje || "¡Cambios guardados exitosamente!", severity: "success" });
            setTimeout(() => navigate("/propietario"), 200);

        } catch (err) {
            setErrorMsg("Ocurrió un error al guardar los cambios");
        } finally {
            setLoading(false);
        }
    };

    const imageSlots = Array.from({ length: MAX_IMAGES }, (_, i) => formData.imagenes[i] || null);
    const docsCount  = DOCUMENTS.filter((d) => formData[d.key]).length;

    console.log("poligono_coords RAW:", JSON.stringify(formData.poligono_coords));

    // ─────────────────────────────────────────────────────────
    // RENDER
    // ─────────────────────────────────────────────────────────
    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
            <NavbarTerrenos />

            <Box sx={{ maxWidth: 1000, mx: "auto", px: { xs: 2, md: 3 }, py: 4 }}>

                {errorMsg && (
                    <Box sx={{ mb: 3, p: 2, borderRadius: 2, bgcolor: "error.light", border: "1px solid", borderColor: "error.main" }}>
                        <Typography sx={{ color: "error.dark", fontSize: "0.85rem", fontWeight: 500 }}>⚠ {errorMsg}</Typography>
                    </Box>
                )}

                {/* ══ SECCIÓN 1: Info Básica ══════════════════ */}
                <Seccion id="sec-info">
                    <SeccionHeader icon={<LandscapeIcon />} title="Información Básica"
                        subtitle="Nombre y descripción general del terreno" numero={1} />
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <TextField
                            label="Nombre del Terreno"
                            placeholder='Ej: "Terreno Los Pinos", "Lote 42 Norte"'
                            value={formData.nombre_terreno}
                            onChange={(e) => update("nombre_terreno", e.target.value)}
                            fullWidth required
                            error={!!errors.nombre_terreno} helperText={errors.nombre_terreno || ""}
                            InputProps={{ startAdornment: <InputAdornment position="start"><LandscapeIcon sx={{ color: errors.nombre_terreno ? "error.main" : COLORS.textMuted, fontSize: 20 }} /></InputAdornment> }}
                        />
                        <TextField
                            label="Descripción del Terreno"
                            placeholder="Describa las características principales del terreno..."
                            value={formData.descripcion}
                            onChange={(e) => update("descripcion", e.target.value)}
                            fullWidth multiline rows={4}
                            InputProps={{ startAdornment: <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1.5 }}><NotesIcon sx={{ color: COLORS.textMuted, fontSize: 20 }} /></InputAdornment> }}
                        />
                    </Box>
                </Seccion>

                {/* ══ SECCIÓN 2: Ubicación ════════════════════ */}
                <Seccion id="sec-ubicacion">
                    <SeccionHeader icon={<LocationOnIcon />} title="Ubicación y Polígono"
                        subtitle="Dirección y delimitación del terreno" numero={2} />
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Box>
                            <TextField
                                label="Dirección" placeholder="Busca la dirección del terreno..."
                                defaultValue={formData.direccion}
                                inputRef={addressInputRef}
                                fullWidth required
                                error={!!errors.direccion} helperText={errors.direccion || ""}
                                InputProps={{ startAdornment: <InputAdornment position="start"><LocationOnIcon sx={{ color: errors.direccion ? "error.main" : COLORS.textMuted, fontSize: 20 }} /></InputAdornment> }}
                            />
                            <UbicacionDesglosada formData={formData} />
                        </Box>

                        <Box>
                            <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "0.88rem", mb: 1.5 }}>
                                Polígono del terreno
                            </Typography>
                            <ToggleButtonGroup
                                value={formData.poligono_tipo} exclusive
                                onChange={(_, val) => { if (val) update("poligono_tipo", val); }}
                                size="small" sx={{ mb: 2 }}
                            >
                                <ToggleButton value="archivo" sx={{ gap: 0.8, px: 2, fontSize: "0.8rem", fontWeight: 600 }}>
                                    <UploadFileIcon sx={{ fontSize: 16 }} /> Subir archivo KMZ
                                </ToggleButton>
                                <ToggleButton value="dibujar" sx={{ gap: 0.8, px: 2, fontSize: "0.8rem", fontWeight: 600 }}>
                                    <DrawIcon sx={{ fontSize: 16 }} /> Dibujar en mapa
                                </ToggleButton>
                            </ToggleButtonGroup>

                            {formData.poligono_tipo === "archivo" && (
                                <Box sx={{
                                    border: `2px dashed ${COLORS.border}`, borderRadius: 2,
                                    p: 3, textAlign: "center", bgcolor: "#FAFAF5", cursor: "pointer",
                                    "&:hover": { borderColor: COLORS.darkGreen, bgcolor: `${COLORS.darkGreen}04` },
                                }}
                                    onClick={() => document.getElementById("kmz-upload-edit").click()}
                                >
                                    <input id="kmz-upload-edit" type="file" accept=".kmz,.kml"
                                        onChange={(e) => { if (e.target.files?.[0]) handleKMZUpload(e.target.files[0]); }}
                                        style={{ display: "none" }}
                                    />
                                    <CloudUploadIcon sx={{ fontSize: 40, color: COLORS.darkGreen, opacity: 0.6, mb: 1 }} />
                                    {formData.poligono_kmz ? (
                                        <Chip
                                            label={typeof formData.poligono_kmz === "string"
                                                ? formData.poligono_kmz.split("/").pop()
                                                : formData.poligono_kmz.name}
                                            onDelete={(e) => { 
                                                e.stopPropagation(); 
                                                update("poligono_kmz", null);
                                                update("poligono_coords", []);
                                                update("centroide_lat", null);
                                                update("centroide_lon", null);
                                            }}
                                            icon={<CheckCircleIcon />}
                                            sx={{ bgcolor: `${COLORS.success}15`, color: COLORS.success, fontWeight: 600 }}
                                        />
                                    ) : (
                                        <Typography sx={{ color: COLORS.textMuted, fontSize: "0.85rem" }}>
                                            Arrastre su archivo KMZ/KML aquí o haga clic para seleccionar
                                        </Typography>
                                    )}
                                </Box>
                            )}

                            {formData.poligono_tipo === "dibujar" && (
                                <MapaPoligono
                                    key="mapa-poligono-editar"
                                    isLoaded={isLoaded} COLORS={COLORS}
                                    initialPoints={sanitizePoints(formData.poligono_coords)}
                                    latitud={formData.direccion_lat ?? 23.634501}
                                    longitud={formData.direccion_lng ?? -102.552784}
                                    onChange={(pts) => update("poligono_coords", pts)}
                                    onPolygonComplete={(pts, areaSqm) => {
                                        update("poligono_coords", pts);
                                        update("area_total", parseFloat(areaSqm.toFixed(2)));
                                        const c = calcularCentroide(pts);
                                        if (c.lat) { update("centroide_lat", c.lat); update("centroide_lon", c.lon); }
                                    }}
                                />
                            )}

                            {formData.poligono_tipo === "dibujar" && formData.poligono_coords?.length === 0 && (
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, borderRadius: 2, bgcolor: `${COLORS.accent}10`, border: `1px solid ${COLORS.accent}30` }}>
                                    <InfoOutlinedIcon sx={{ color: COLORS.accent, fontSize: 18 }} />
                                    <Typography sx={{ fontSize: "0.82rem", color: COLORS.textMuted }}>
                                        Este terreno no tiene polígono dibujado. Puede dejarlo así o subir un archivo KMZ.
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Seccion>

                {/* ══ SECCIÓN 3: Características ══════════════ */}
                <Seccion id="sec-caracteristicas">
                    <SeccionHeader icon={<TerrainIcon />} title="Características del Terreno"
                        subtitle="Datos técnicos, servicios e información legal" numero={3} />

                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5, mb: 3 }}>
                        <TextField
                            label="Área Total" type="number" placeholder="Ej: 1200"
                            value={formData.area_total || ""}
                            onChange={(e) => update("area_total", e.target.value)}
                            error={!!errors.area_total} helperText={errors.area_total || ""} fullWidth
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><AreaIcon sx={{ color: COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>,
                                endAdornment:   <InputAdornment position="end"><Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 600 }}>m²</Typography></InputAdornment>,
                            }}
                        />
                        <FormControl fullWidth error={!!errors.uso_suelo}>
                            <InputLabel>Uso de Suelo</InputLabel>
                            <Select value={formData.uso_suelo || ""} onChange={(e) => update("uso_suelo", e.target.value)} label="Uso de Suelo"
                                startAdornment={<InputAdornment position="start"><LandUseIcon sx={{ color: COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>}>
                                {USO_SUELO_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                            </Select>
                            {errors.uso_suelo && <FormHelperText>{errors.uso_suelo}</FormHelperText>}
                        </FormControl>
                        <FormControl fullWidth error={!!errors.tipo_propiedad}>
                            <InputLabel>Tipo de Propiedad</InputLabel>
                            <Select value={formData.tipo_propiedad || ""} onChange={(e) => update("tipo_propiedad", e.target.value)} label="Tipo de Propiedad"
                                startAdornment={<InputAdornment position="start"><PropertyTypeIcon sx={{ color: COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>}>
                                {TIPO_PROPIEDAD_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                            </Select>
                            {errors.tipo_propiedad && <FormHelperText>{errors.tipo_propiedad}</FormHelperText>}
                        </FormControl>
                        <FormControl fullWidth error={!!errors.topografia}>
                            <InputLabel>Topografía</InputLabel>
                            <Select value={formData.topografia || ""} onChange={(e) => update("topografia", e.target.value)} label="Topografía"
                                startAdornment={<InputAdornment position="start"><TopographyIcon sx={{ color: COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>}>
                                {TOPOGRAFIA_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                            </Select>
                            {errors.topografia && <FormHelperText>{errors.topografia}</FormHelperText>}
                        </FormControl>

                        <TextField
                            label="Precio Catastral" type="number" placeholder="Ej: 850000"
                            value={formData.precio_catastral || ""}
                            onChange={(e) => update("precio_catastral", e.target.value)}
                            fullWidth
                            InputProps={{
                                startAdornment: <InputAdornment position="start"><AttachMoneyIcon sx={{ color: COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>,
                                endAdornment:   <InputAdornment position="end"><Typography variant="body2" sx={{ color: COLORS.textMuted, fontWeight: 600 }}>MXN</Typography></InputAdornment>,
                            }}
                            helperText="Valor catastral municipal (opcional)"
                        />
                        <FormControl fullWidth>
                            <InputLabel>Estado de Tenencia</InputLabel>
                            <Select value={formData.estado_tenencia_declarado || ""} onChange={(e) => update("estado_tenencia_declarado", e.target.value)} label="Estado de Tenencia"
                                startAdornment={<InputAdornment position="start"><AccountBalanceIcon sx={{ color: COLORS.lightGreen, fontSize: 20 }} /></InputAdornment>}>
                                <MenuItem value="" disabled><Typography sx={{ color: COLORS.textMuted }}>Selecciona situación legal</Typography></MenuItem>
                                {TENENCIA_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                            </Select>
                            <FormHelperText>Situación legal actual (opcional)</FormHelperText>
                        </FormControl>
                    </Box>

                    {/* Servicios */}
                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "0.88rem", mb: 0.4 }}>Servicios Disponibles</Typography>
                        <Typography sx={{ color: COLORS.textMuted, fontSize: "0.78rem", mb: 2 }}>Selecciona todos los servicios con los que cuenta el terreno</Typography>
                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" }, gap: 1.5 }}>
                            {SERVICIOS_OPTIONS.map((service) => {
                                const isSelected = formData.servicios_disponibles.includes(service.value);
                                const IconComp   = SERVICE_ICON_MAP[service.icon];
                                return (
                                    <Paper key={service.value} onClick={() => toggleServicio(service.value)} sx={{
                                        p: 1.8, cursor: "pointer", textAlign: "center",
                                        border: `2px solid ${isSelected ? COLORS.darkGreen : COLORS.border}`,
                                        borderRadius: 2.5,
                                        bgcolor: isSelected ? "rgba(27,67,50,0.05)" : "transparent",
                                        transition: "all 0.2s", position: "relative",
                                        "&:hover": { borderColor: COLORS.lightGreen, bgcolor: "rgba(27,67,50,0.03)" },
                                    }}>
                                        {isSelected && (
                                            <Box sx={{ position: "absolute", top: 5, right: 5, width: 16, height: 16, borderRadius: "50%", bgcolor: COLORS.darkGreen, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                <svg width="9" height="9" viewBox="0 0 24 24" fill="white"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" /></svg>
                                            </Box>
                                        )}
                                        <IconComp sx={{ fontSize: 28, color: isSelected ? COLORS.darkGreen : COLORS.textMuted, mb: 0.5, transition: "color 0.2s" }} />
                                        <Typography sx={{ fontSize: "0.7rem", fontWeight: isSelected ? 600 : 500, color: isSelected ? COLORS.darkGreen : COLORS.textSecondary, lineHeight: 1.3 }}>
                                            {service.label}
                                        </Typography>
                                    </Paper>
                                );
                            })}
                        </Box>
                        {formData.servicios_disponibles.length > 0 && (
                            <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                                <Typography sx={{ color: COLORS.textMuted, fontSize: "0.75rem", lineHeight: "24px", mr: 0.5 }}>Seleccionados:</Typography>
                                {formData.servicios_disponibles.map((s) => {
                                    const opt = SERVICIOS_OPTIONS.find((o) => o.value === s);
                                    return (
                                        <Chip key={s} label={opt?.label} size="small" onDelete={() => toggleServicio(s)}
                                            sx={{ bgcolor: "rgba(27,67,50,0.08)", color: COLORS.darkGreen, fontWeight: 500, "& .MuiChip-deleteIcon": { color: COLORS.textMuted, "&:hover": { color: COLORS.error } } }}
                                        />
                                    );
                                })}
                            </Box>
                        )}
                    </Box>

                    {/* Gravámenes + Frentes */}
                    <Divider sx={{ mb: 3 }} />
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                        <FenceIcon sx={{ fontSize: 17, color: COLORS.darkGreen }} />
                        <Typography sx={{ fontWeight: 700, fontSize: "0.92rem", color: COLORS.textPrimary }}>
                            Información Legal y Física
                        </Typography>
                        <Chip label="Opcional" size="small" sx={{ height: 20, fontSize: "0.65rem", fontWeight: 600, bgcolor: `${COLORS.darkGreen}10`, color: COLORS.darkGreen }} />
                    </Box>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2.5, borderRadius: 2.5, border: `1px solid ${COLORS.border}`, bgcolor: "#FAFAF8" }}>
                        <EditorGravamenes
                            gravamenes={formData.gravamenes}
                            onChange={(val) => update("gravamenes", val)}
                        />
                        <Divider />
                        <EditorFreentes
                            frentes={formData.frentes}
                            onChange={handleFrentesChange}
                        />
                    </Box>
                </Seccion>

                {/* ══ SECCIÓN 4: Documentos ═══════════════════ */}
                <Seccion id="sec-documentos">
                    <SeccionHeader icon={<DescriptionIcon />} title="Documentos del Terreno"
                        subtitle="Suba los documentos legales y técnicos (PDF o Word)" numero={4} />
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                        <Box sx={{ flex: 1 }}>
                            <LinearProgress variant="determinate" value={(docsCount / DOCUMENTS.length) * 100}
                                sx={{ height: 7, borderRadius: 4, bgcolor: COLORS.border, "& .MuiLinearProgress-bar": { bgcolor: COLORS.success, borderRadius: 4 } }}
                            />
                        </Box>
                        <Typography sx={{ fontWeight: 600, color: COLORS.textMuted, fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                            {docsCount} de {DOCUMENTS.length}
                        </Typography>
                    </Box>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
                        {DOCUMENTS.map((doc) => (
                            <Box key={doc.key}>
                                <DocumentCard doc={doc} file={formData[doc.key]}
                                    onUpload={(key, file) => update(key, file)}
                                    onRemove={(key) => update(key, null)}
                                />
                                {errors[doc.key] && (
                                    <Typography sx={{ color: "error.main", fontSize: "0.76rem", mt: 0.4, ml: 1 }}>
                                        ⚠ {errors[doc.key]}
                                    </Typography>
                                )}
                            </Box>
                        ))}
                    </Box>
                </Seccion>

                {/* ══ SECCIÓN 5: Imágenes ═════════════════════ */}
                <Seccion id="sec-imagenes">
                    <SeccionHeader icon={<PhotoLibraryIcon />} title="Imágenes del Terreno"
                        subtitle={`Fotografías del terreno (máximo ${MAX_IMAGES} imágenes)`} numero={5} />
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                        <Typography sx={{ color: COLORS.textMuted, fontSize: "0.85rem" }}>
                            <strong style={{ color: COLORS.darkGreen }}>{formData.imagenes.length}</strong> de {MAX_IMAGES} imágenes
                        </Typography>
                        {formData.imagenes.length < MAX_IMAGES && (
                            <Typography onClick={() => imageInputRef.current?.click()}
                                sx={{ color: COLORS.darkGreen, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", "&:hover": { textDecoration: "underline" } }}>
                                + Agregar imagen
                            </Typography>
                        )}
                    </Box>

                    <input ref={imageInputRef} type="file" accept="image/*" multiple onChange={handleAddImages} style={{ display: "none" }} />

                    {errors.imagenes && (
                        <Box sx={{ mb: 2, p: 1.5, borderRadius: 2, bgcolor: `${COLORS.error}08`, border: `1px solid ${COLORS.error}30` }}>
                            <Typography sx={{ color: "error.main", fontSize: "0.82rem", fontWeight: 500 }}>⚠ {errors.imagenes}</Typography>
                        </Box>
                    )}

                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)" }, gap: 2 }}>
                        {imageSlots.map((img, index) => (
                            <Box key={index}
                                onClick={() => !img && formData.imagenes.length < MAX_IMAGES && imageInputRef.current?.click()}
                                sx={{
                                    position: "relative", aspectRatio: "4/3", borderRadius: 2.5, overflow: "hidden",
                                    border: img ? `2px solid ${COLORS.success}40` : `2px dashed ${COLORS.border}`,
                                    bgcolor: img ? "transparent" : "#FAFAF5",
                                    cursor: img ? "default" : "pointer", transition: "all 0.2s",
                                    "&:hover": img ? {} : { borderColor: COLORS.darkGreen, bgcolor: `${COLORS.darkGreen}04`, transform: "translateY(-2px)" },
                                }}>
                                {img ? (
                                    <>
                                        <Box component="img" src={img.preview} alt={img.name} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                        {img.file === null && (
                                            <Box sx={{ position: "absolute", bottom: 6, left: 6, bgcolor: "rgba(26,74,58,0.85)", color: "#fff", borderRadius: 99, px: 1, py: 0.2, fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.04em" }}>
                                                Guardada
                                            </Box>
                                        )}
                                        <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.4)", opacity: 0, transition: "opacity 0.2s", display: "flex", alignItems: "center", justifyContent: "center", "&:hover": { opacity: 1 } }}>
                                            <Tooltip title="Eliminar imagen">
                                                <IconButton onClick={(e) => { e.stopPropagation(); handleRemoveImage(index); }} sx={{ bgcolor: "rgba(255,255,255,0.9)", color: COLORS.error, "&:hover": { bgcolor: "#fff" } }}>
                                                    <DeleteOutlineIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                        <Box sx={{ position: "absolute", top: 8, left: 8, bgcolor: "rgba(0,0,0,0.6)", color: "#fff", width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700 }}>
                                            {index + 1}
                                        </Box>
                                    </>
                                ) : (
                                    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                                        <AddPhotoAlternateIcon sx={{ fontSize: 30, color: COLORS.border }} />
                                        <Typography sx={{ color: COLORS.textMuted, fontSize: "0.72rem", fontWeight: 500 }}>Imagen {index + 1}</Typography>
                                    </Box>
                                )}
                            </Box>
                        ))}
                    </Box>

                    <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: `${COLORS.accent}12`, border: `1px solid ${COLORS.accent}25`, display: "flex", gap: 1.5 }}>
                        <InfoOutlinedIcon sx={{ color: COLORS.accent, fontSize: 18, mt: 0.2, flexShrink: 0 }} />
                        <Typography sx={{ color: COLORS.textMuted, fontSize: "0.8rem", lineHeight: 1.6 }}>
                            Las imágenes marcadas como <strong>"Guardada"</strong> ya están en el servidor y se conservarán.
                            Puedes eliminarlas si deseas reemplazarlas.
                        </Typography>
                    </Box>
                </Seccion>

                <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={handleGuardar} disabled={loading}
                    sx={{ borderRadius: 50, fontWeight: 600, fontSize: "0.8rem", bgcolor: "#1B4332", display: { xs: "none", sm: "inline-flex" } }}>
                    {loading ? "Guardando..." : "Guardar cambios"}
                </Button>

                <Box sx={{ height: 80 }} />
            </Box>

            <Fab color="primary" variant="extended" onClick={handleGuardar} disabled={loading}
                sx={{ position: "fixed", bottom: 24, right: 24, zIndex: 200, borderRadius: 50, fontWeight: 700, fontSize: "0.85rem", boxShadow: "0 4px 20px rgba(26,74,58,0.35)", gap: 1, display: { xs: "flex", sm: "none" } }}>
                <SaveRoundedIcon />
                {loading ? "Guardando..." : "Guardar"}
            </Fab>

            <Snackbar open={snackbar.open} autoHideDuration={3000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2, fontWeight: 500 }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}