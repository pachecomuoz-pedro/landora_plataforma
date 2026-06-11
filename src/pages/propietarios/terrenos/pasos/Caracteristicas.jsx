import { forwardRef, useImperativeHandle, useState } from "react";
import {
    Box,
    TextField,
    Typography,
    InputAdornment,
    Chip,
    Paper,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    IconButton,
    Tooltip,
} from "@mui/material";
import TerrainIcon        from "@mui/icons-material/Terrain";
import AddIcon            from "@mui/icons-material/Add";
import DeleteOutlineIcon  from "@mui/icons-material/DeleteOutline";
import GavelIcon          from "@mui/icons-material/Gavel";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import FenceIcon          from "@mui/icons-material/Fence";
import TurnRightIcon      from "@mui/icons-material/TurnRight";
import AttachMoneyIcon    from "@mui/icons-material/AttachMoney";

import { WaterDropRounded } from "@mui/icons-material";

import {
    AreaIcon,
    LandUseIcon,
    TopographyIcon,
    PropertyTypeIcon,
    ElectricIcon,
    DrainIcon,
    StreetLightIcon,
    RoadIcon,
    TrashIcon,
    BusIcon,
    AccessIcon,
} from "../components/LandoraIcons";

import {
    LANDORA_COLORS,
    USO_SUELO_OPTIONS,
    TIPO_PROPIEDAD_OPTIONS,
    TOPOGRAFIA_OPTIONS,
    SERVICIOS_OPTIONS,
} from "../components/constants";

import { useStepValidation } from "../../../../hooks/useStepValidation";

// ─────────────────────────────────────────────────────────────────────────────
// Constantes
// ─────────────────────────────────────────────────────────────────────────────

const SERVICE_ICON_MAP = {
    water:    WaterDropRounded,
    electric: ElectricIcon,
    drain:    DrainIcon,
    light:    StreetLightIcon,
    road:     RoadIcon,
    trash:    TrashIcon,
    bus:      BusIcon,
    access:   AccessIcon,
};

// Opciones para el estado de tenencia / situación legal del terreno
const TENENCIA_OPTIONS = [
    { value: "libre_gravamen",  label: "Libre de gravamen"       },
    { value: "hipotecado",      label: "Hipotecado"              },
    { value: "embargo",         label: "Con embargo"             },
    { value: "litigio",         label: "En litigio"              },
    { value: "sucesion",        label: "En sucesión/herencia"    },
    { value: "regularizacion",  label: "En proceso de regularización" },
    { value: "otro",            label: "Otro"                    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Reglas de validación (las originales + nuevas opcionales)
// ─────────────────────────────────────────────────────────────────────────────

const RULES = {
    area_total: (val) => {
        if (!val && val !== 0) return "Área Total es requerida*";
        if (isNaN(val) || Number(val) <= 0) return "Ingrese un valor válido mayor a 0*";
        return "";
    },
    uso_suelo:       (val) => !val ? "Uso de Suelo es requerido*"      : "",
    tipo_propiedad:  (val) => !val ? "Tipo de Propiedad es requerido*" : "",
    topografia:      (val) => !val ? "Topografía es requerida*"        : "",
};

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponente: Editor de Gravámenes (tag-input)
// ─────────────────────────────────────────────────────────────────────────────

function EditorGravamenes({ gravamenes = [], onChange, COLORS }) {
    const [inputValue, setInputValue] = useState("");

    const handleAdd = () => {
        const trimmed = inputValue.trim();
        if (!trimmed || gravamenes.includes(trimmed)) return;
        onChange([...gravamenes, trimmed]);
        setInputValue("");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") { e.preventDefault(); handleAdd(); }
    };

    const handleRemove = (item) => {
        onChange(gravamenes.filter((g) => g !== item));
    };

    return (
        <Box>
            <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: COLORS.textPrimary, mb: 0.5 }}>
                Gravámenes
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, mb: 1.5 }}>
                Hipotecas, embargos u otras cargas registradas sobre el terreno (opcional)
            </Typography>

            {/* Input para agregar */}
            <Box sx={{ display: "flex", gap: 1, mb: 1.5 }}>
                <TextField
                    size="small"
                    fullWidth
                    placeholder='Ej: "Hipoteca Banco BBVA", "Embargo fiscal SAT"'
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <GavelIcon sx={{ fontSize: 18, color: COLORS.textSecondary }} />
                            </InputAdornment>
                        ),
                    }}
                />
                <Tooltip title="Agregar gravamen">
                    <span>
                        <IconButton
                            onClick={handleAdd}
                            disabled={!inputValue.trim()}
                            sx={{
                                bgcolor: COLORS.primary,
                                color: "#fff",
                                borderRadius: 1.5,
                                width: 40, height: 40,
                                flexShrink: 0,
                                "&:hover": { bgcolor: `${COLORS.primary}CC` },
                                "&.Mui-disabled": { bgcolor: COLORS.border, color: COLORS.textSecondary },
                            }}
                        >
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            </Box>

            {/* Tags agregados */}
            {gravamenes.length > 0 && (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                    {gravamenes.map((g) => (
                        <Chip
                            key={g}
                            label={g}
                            size="small"
                            onDelete={() => handleRemove(g)}
                            deleteIcon={<DeleteOutlineIcon sx={{ fontSize: "14px !important" }} />}
                            sx={{
                                bgcolor: `${COLORS.error}10`,
                                color:   COLORS.textPrimary,
                                border:  `1px solid ${COLORS.error}25`,
                                fontWeight: 500,
                                fontSize: "0.78rem",
                                height: 28,
                                "& .MuiChip-deleteIcon": {
                                    color: COLORS.error,
                                    "&:hover": { color: `${COLORS.error}CC` },
                                },
                            }}
                        />
                    ))}
                </Box>
            )}

            {gravamenes.length === 0 && (
                <Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, fontStyle: "italic" }}>
                    Sin gravámenes registrados
                </Typography>
            )}
        </Box>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponente: Editor de Frentes
// ─────────────────────────────────────────────────────────────────────────────

const FRENTE_EMPTY = { longitud: "", esquina: false };

function EditorFrente({ index, frente, onChange, onRemove, canRemove, COLORS }) {
    return (
        <Paper elevation={0} sx={{
            p: 1.5, borderRadius: 2,
            border: `1px solid ${frente.esquina ? COLORS.primary + "40" : COLORS.border}`,
            bgcolor: frente.esquina ? `${COLORS.primary}05` : "#fff",
            display: "flex", alignItems: "center", gap: 1.5,
        }}>
            {/* Número de frente */}
            <Box sx={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                bgcolor: `${COLORS.primary}15`, color: COLORS.primary,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: "0.8rem",
            }}>
                {index + 1}
            </Box>

            {/* Longitud */}
            <TextField
                size="small"
                label="Longitud"
                placeholder="0.00"
                value={frente.longitud}
                onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    onChange(index, { ...frente, longitud: raw });
                }}
                sx={{ width: 150 }}
                InputProps={{
                    endAdornment: <InputAdornment position="end">
                        <Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, fontWeight: 600 }}>m</Typography>
                    </InputAdornment>,
                }}
            />

            {/* Toggle esquina */}
            <Tooltip title={frente.esquina ? "Es esquina — clic para quitar" : "Marcar como esquina"}>
                <Box
                    onClick={() => onChange(index, { ...frente, esquina: !frente.esquina })}
                    sx={{
                        display: "flex", alignItems: "center", gap: 0.5,
                        px: 1.2, py: 0.6, borderRadius: 1.5, cursor: "pointer",
                        border: `1.5px solid ${frente.esquina ? COLORS.primary : COLORS.border}`,
                        bgcolor: frente.esquina ? `${COLORS.primary}12` : "transparent",
                        transition: "all 0.2s",
                        "&:hover": { borderColor: COLORS.primary, bgcolor: `${COLORS.primary}08` },
                    }}
                >
                    <TurnRightIcon sx={{
                        fontSize: 16,
                        color: frente.esquina ? COLORS.primary : COLORS.textSecondary,
                    }} />
                    <Typography sx={{
                        fontSize: "0.75rem", fontWeight: 600,
                        color: frente.esquina ? COLORS.primary : COLORS.textSecondary,
                        display: { xs: "none", sm: "block" },
                    }}>
                        {frente.esquina ? "Esquina" : "Esquina"}
                    </Typography>
                </Box>
            </Tooltip>

            {/* Eliminar */}
            {canRemove && (
                <Tooltip title="Eliminar frente">
                    <IconButton
                        size="small"
                        onClick={() => onRemove(index)}
                        sx={{
                            ml: "auto", color: COLORS.error,
                            "&:hover": { bgcolor: `${COLORS.error}10` },
                        }}
                    >
                        <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            )}
        </Paper>
    );
}

function EditorFreentes({ frentes = [], onChange, COLORS }) {
    const handleAdd = () => {
        onChange([...frentes, { ...FRENTE_EMPTY }]);
    };

    const handleChange = (index, updated) => {
        const next = frentes.map((f, i) => (i === index ? updated : f));
        onChange(next);
    };

    const handleRemove = (index) => {
        onChange(frentes.filter((_, i) => i !== index));
    };

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                <Typography sx={{ fontWeight: 600, fontSize: "0.85rem", color: COLORS.textPrimary }}>
                    Frentes del Terreno
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, fontWeight: 500 }}>
                    {frentes.length} frente{frentes.length !== 1 ? "s" : ""}
                </Typography>
            </Box>
            <Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, mb: 1.5 }}>
                Agregue cada frente con su longitud e indique si da a una esquina (opcional)
            </Typography>

            {frentes.length === 0 && (
                <Typography sx={{ fontSize: "0.78rem", color: COLORS.textSecondary, fontStyle: "italic", mb: 1 }}>
                    Sin frentes registrados
                </Typography>
            )}

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {frentes.map((frente, i) => (
                    <EditorFrente
                        key={i}
                        index={i}
                        frente={frente}
                        onChange={handleChange}
                        onRemove={handleRemove}
                        canRemove={frentes.length > 1}
                        COLORS={COLORS}
                    />
                ))}
            </Box>

            <Box
                onClick={handleAdd}
                sx={{
                    mt: 1.5, p: 1.2, borderRadius: 2, cursor: "pointer",
                    border: `1.5px dashed ${COLORS.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75,
                    color: COLORS.textSecondary,
                    transition: "all 0.2s",
                    "&:hover": { borderColor: COLORS.primary, color: COLORS.primary, bgcolor: `${COLORS.primary}04` },
                }}
            >
                <AddIcon sx={{ fontSize: 18 }} />
                <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    Agregar frente
                </Typography>
            </Box>
        </Box>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────────────────────

const PasoCaracteristicas = forwardRef(({ formData, setFormData, updateForm, COLORS }, ref) => {
    const { errors, validate, clearError } = useStepValidation(RULES);

    useImperativeHandle(ref, () => ({
        validate: () => validate(formData),
    }));

    const toggleServicio = (servicio) => {
        setFormData((prev) => {
            const current = prev.servicios_disponibles || [];
            const exists  = current.includes(servicio);
            return {
                ...prev,
                servicios_disponibles: exists
                    ? current.filter((s) => s !== servicio)
                    : [...current, servicio],
            };
        });
    };

    const selectedServicios = formData.servicios_disponibles || [];

    // no_frentes se deriva automáticamente de frentes.length cuando hay frentes,
    // pero también puede editarse manualmente si el usuario no quiere detallar cada uno
    const handleFrentesChange = (newFreentes) => {
        updateForm("frentes", newFreentes);
        updateForm("no_frentes", newFreentes.length);
    };

    return (
        <Box>
            {/* ── Header ─────────────────────────────────────────────────── */}
            <Box sx={{ mb: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
                    <Box sx={{
                        display: "flex", alignItems: "center", justifyContent: "center",
                        width: 36, height: 36, borderRadius: 2,
                        bgcolor: `${COLORS.primary}15`, color: COLORS.primary,
                    }}>
                        <TerrainIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Typography variant="h6" sx={{
                        fontWeight: 700, color: COLORS.textPrimary,
                        fontSize: { xs: "1.1rem", md: "1.25rem" },
                    }}>
                        Características del Terreno
                    </Typography>
                </Box>
                <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.875rem", ml: 6.5 }}>
                    Seleccione las características que describen mejor su terreno
                </Typography>
            </Box>

            {/* ── Grid: campos físicos ────────────────────────────────────── */}
            <Box sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 3,
                mb: 3,
            }}>
                {/* Área Total */}
                <TextField
                    fullWidth
                    label="Área Total"
                    type="number"
                    placeholder="Ej: 1200"
                    value={formData.area_total || ""}
                    onChange={(e) => { updateForm("area_total", e.target.value); clearError("area_total"); }}
                    error={!!errors.area_total}
                    helperText={errors.area_total || ""}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <AreaIcon sx={{ color: LANDORA_COLORS.lightGreen, fontSize: 22 }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <Typography variant="body2" sx={{ color: LANDORA_COLORS.textMuted, fontWeight: 600 }}>m²</Typography>
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Uso de Suelo */}
                <FormControl fullWidth error={!!errors.uso_suelo} sx={{ textAlign: 'left' }}>
                    <InputLabel>Uso de Suelo</InputLabel>
                    <Select
                        value={formData.uso_suelo || ""}
                        onChange={(e) => { updateForm("uso_suelo", e.target.value); clearError("uso_suelo"); }}
                        startAdornment={<InputAdornment position="start"><LandUseIcon sx={{ color: LANDORA_COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>}
                        label="Uso de Suelo"
                    >
                        <MenuItem value="" disabled><Typography sx={{ color: LANDORA_COLORS.textMuted }}>Selecciona uso de suelo</Typography></MenuItem>
                        {USO_SUELO_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                    </Select>
                    {errors.uso_suelo && <FormHelperText>{errors.uso_suelo}</FormHelperText>}
                </FormControl>

                {/* Tipo de Propiedad */}
                <FormControl fullWidth error={!!errors.tipo_propiedad} sx={{ textAlign: 'left' }}>
                    <InputLabel>Tipo de Propiedad</InputLabel>
                    <Select
                        value={formData.tipo_propiedad || ""}
                        onChange={(e) => { updateForm("tipo_propiedad", e.target.value); clearError("tipo_propiedad"); }}
                        startAdornment={<InputAdornment position="start"><PropertyTypeIcon sx={{ color: LANDORA_COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>}
                        label="Tipo de Propiedad"
                    >
                        <MenuItem value="" disabled><Typography sx={{ color: LANDORA_COLORS.textMuted }}>Selecciona tipo</Typography></MenuItem>
                        {TIPO_PROPIEDAD_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                    </Select>
                    {errors.tipo_propiedad && <FormHelperText>{errors.tipo_propiedad}</FormHelperText>}
                </FormControl>

                {/* Topografía */}
                <FormControl fullWidth error={!!errors.topografia} sx={{ textAlign: 'left' }}>
                    <InputLabel>Topografía</InputLabel>
                    <Select
                        value={formData.topografia || ""}
                        onChange={(e) => { updateForm("topografia", e.target.value); clearError("topografia"); }}
                        startAdornment={<InputAdornment position="start"><TopographyIcon sx={{ color: LANDORA_COLORS.lightGreen, fontSize: 22 }} /></InputAdornment>}
                        label="Topografía"
                    >
                        <MenuItem value="" disabled><Typography sx={{ color: LANDORA_COLORS.textMuted }}>Selecciona topografía</Typography></MenuItem>
                        {TOPOGRAFIA_OPTIONS.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                    </Select>
                    {errors.topografia && <FormHelperText>{errors.topografia}</FormHelperText>}
                </FormControl>

                {/* ── NUEVO: Precio Catastral ─────────────────────────────── */}
                <TextField
                    fullWidth
                    label="Precio Catastral"
                    placeholder="Ej: $850,000"
                    value={
                        formData.precio_catastral
                            ? new Intl.NumberFormat('es-MX', {
                                style: 'currency',
                                currency: 'MXN',
                                maximumFractionDigits: 0,
                            }).format(String(formData.precio_catastral).replace(/[^0-9]/g, ''))
                            : ""
                    }
                    onChange={(e) => {
                        // Quita todo lo que no sea dígito antes de guardar en el estado
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        updateForm("precio_catastral", raw);
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <AttachMoneyIcon sx={{ color: LANDORA_COLORS.lightGreen, fontSize: 22 }} />
                            </InputAdornment>
                        ),
                    }}
                    helperText="Valor catastral asignado por el municipio (opcional)"
                />

                {/* ── NUEVO: Estado de Tenencia ──────────────────────────── */}
                <FormControl fullWidth sx={{ textAlign: 'left' }}>
                    <InputLabel>Estado de Tenencia</InputLabel>
                    <Select
                        value={formData.estado_tenencia_declarado || ""}
                        onChange={(e) => updateForm("estado_tenencia_declarado", e.target.value)}
                        startAdornment={<InputAdornment position="start"><AccountBalanceIcon sx={{ color: LANDORA_COLORS.lightGreen, fontSize: 20 }} /></InputAdornment>}
                        label="Estado de Tenencia"
                    >
                        <MenuItem value="" disabled>
                            <Typography sx={{ color: LANDORA_COLORS.textMuted }}>Selecciona situación legal</Typography>
                        </MenuItem>
                        {TENENCIA_OPTIONS.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                        ))}
                    </Select>
                    <FormHelperText>Situación legal actual del terreno (opcional)</FormHelperText>
                </FormControl>
            </Box>

            {/* ── Servicios Disponibles ───────────────────────────────────── */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 0.5, fontWeight: 600, color: LANDORA_COLORS.textPrimary }}>
                    Servicios Disponibles
                </Typography>
                <Typography variant="caption" sx={{ color: LANDORA_COLORS.textMuted, display: "block", mb: 2 }}>
                    Selecciona todos los servicios con los que cuenta el terreno
                </Typography>

                <Box sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr 1fr" },
                    gap: 1.5,
                }}>
                    {SERVICIOS_OPTIONS.map((service) => {
                        const isSelected = selectedServicios.includes(service.value);
                        const IconComp   = SERVICE_ICON_MAP[service.icon];
                        return (
                            <Paper
                                key={service.value}
                                onClick={() => toggleServicio(service.value)}
                                sx={{
                                    p: 2, cursor: "pointer", textAlign: "center",
                                    border: `2px solid ${isSelected ? LANDORA_COLORS.darkGreen : LANDORA_COLORS.border}`,
                                    borderRadius: 2.5,
                                    bgcolor: isSelected ? "rgba(27,67,50,0.05)" : "transparent",
                                    transition: "all 0.2s ease",
                                    "&:hover": {
                                        borderColor: isSelected ? LANDORA_COLORS.darkGreen : LANDORA_COLORS.lightGreen,
                                        bgcolor:     isSelected ? "rgba(27,67,50,0.08)" : "rgba(27,67,50,0.02)",
                                    },
                                    position: "relative",
                                }}
                            >
                                {isSelected && (
                                    <Box sx={{
                                        position: "absolute", top: 6, right: 6,
                                        width: 18, height: 18, borderRadius: "50%",
                                        bgcolor: LANDORA_COLORS.darkGreen,
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                    }}>
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                                        </svg>
                                    </Box>
                                )}
                                <IconComp sx={{
                                    fontSize: 30, mb: 0.75, transition: "color 0.2s ease",
                                    color: isSelected ? LANDORA_COLORS.darkGreen : LANDORA_COLORS.textMuted,
                                }} />
                                <Typography variant="caption" sx={{
                                    display: "block", lineHeight: 1.3, fontSize: "0.72rem",
                                    fontWeight: isSelected ? 600 : 500,
                                    color: isSelected ? LANDORA_COLORS.darkGreen : LANDORA_COLORS.textSecondary,
                                }}>
                                    {service.label}
                                </Typography>
                            </Paper>
                        );
                    })}
                </Box>

                {selectedServicios.length > 0 && (
                    <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                        <Typography variant="caption" sx={{ color: LANDORA_COLORS.textMuted, mr: 0.5, lineHeight: "24px" }}>
                            Seleccionados:
                        </Typography>
                        {selectedServicios.map((s) => {
                            const opt = SERVICIOS_OPTIONS.find((o) => o.value === s);
                            return (
                                <Chip
                                    key={s}
                                    label={opt?.label}
                                    size="small"
                                    onDelete={() => toggleServicio(s)}
                                    sx={{
                                        bgcolor: "rgba(27,67,50,0.08)", color: LANDORA_COLORS.darkGreen,
                                        fontWeight: 500,
                                        "& .MuiChip-deleteIcon": {
                                            color: LANDORA_COLORS.textMuted,
                                            "&:hover": { color: LANDORA_COLORS.error },
                                        },
                                    }}
                                />
                            );
                        })}
                    </Box>
                )}
            </Box>

            {/* ── Divider visual ──────────────────────────────────────────── */}
            <Box sx={{ borderTop: `1px solid ${COLORS.border}`, my: 3 }} />

            {/* ── NUEVO: Sección legal / frentes ──────────────────────────── */}
            <Box sx={{ mb: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <FenceIcon sx={{ fontSize: 18, color: COLORS.primary }} />
                    <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: COLORS.textPrimary }}>
                        Información Legal y Física
                    </Typography>
                    <Chip label="Opcional" size="small" sx={{
                        height: 20, fontSize: "0.68rem", fontWeight: 600,
                        bgcolor: `${COLORS.primary}10`, color: COLORS.primary,
                    }} />
                </Box>

                <Box sx={{
                    display: "flex", flexDirection: "column", gap: 3,
                    p: 2.5, borderRadius: 2.5, border: `1px solid ${COLORS.border}`,
                    bgcolor: "#FAFAF8",
                }}>
                    {/* Gravámenes */}
                    <EditorGravamenes
                        gravamenes={formData.gravamenes || []}
                        onChange={(val) => updateForm("gravamenes", val)}
                        COLORS={COLORS}
                    />

                    <Box sx={{ borderTop: `1px solid ${COLORS.border}` }} />

                    {/* Frentes */}
                    <EditorFreentes
                        frentes={formData.frentes || []}
                        onChange={handleFrentesChange}
                        COLORS={COLORS}
                    />
                </Box>
            </Box>
        </Box>
    );
});

export default PasoCaracteristicas;