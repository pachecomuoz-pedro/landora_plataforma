import { useState, forwardRef, useImperativeHandle } from "react";
import {
    Box,
    TextField,
    Typography,
    ToggleButton,
    ToggleButtonGroup,
    InputAdornment,
    Chip,
    Paper,
} from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DrawIcon from "@mui/icons-material/Draw";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import MapIcon from "@mui/icons-material/Map";
import LocationCityIcon from "@mui/icons-material/LocationCity";

import MapaPoligono from "../components/MapaPoligono";

import { useAddressAutocomplete, getMexicanAddressFields, geocodeFallback } from "../../../../hooks/useAddressAutocomplete";
import { useStepValidation } from "../../../../hooks/useStepValidation";
import { parseKMZtoPoints } from "../../../../utils";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extrae el long_name de address_components por tipo.
 * Acepta varios tipos en orden de prioridad y devuelve el primero que encuentre.
 */
function getComp(components, ...types) {
    for (const type of types) {
        const match = components.find((c) => c.types.includes(type));
        if (match) return match.long_name;
    }
    return "";
}

/**
 * Calcula el centroide (promedio) de un array de { lat, lng }.
 * Se usa cuando el usuario dibuja o sube el polígono para obtener
 * el centroide real, más preciso que las coordenadas de la dirección.
 */
function calcularCentroide(pts) {
    if (!pts?.length) return { lat: null, lon: null };
    const sum = pts.reduce(
        (acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }),
        { lat: 0, lng: 0 }
    );
    return {
        lat: parseFloat((sum.lat / pts.length).toFixed(7)),
        lon: parseFloat((sum.lng / pts.length).toFixed(7)),
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// Reglas de validación
// ─────────────────────────────────────────────────────────────────────────────

const RULES = {
    direccion: (val) => !val?.trim() ? "Dirección es requerida*" : "",
    poligono: (_, formData) => {
        if (formData.poligono_tipo === "dibujar") {
            if (!formData.poligono_coords || formData.poligono_coords.length < 3)
                return "Dibuje el polígono de su terreno en el mapa*";
        }
        if (formData.poligono_tipo === "archivo") {
            if (!formData.poligono_kmz)
                return "Suba un archivo KMZ o KML de su terreno*";
        }
        return "";
    },
};

// ─────────────────────────────────────────────────────────────────────────────
// Subcomponente: chips de solo lectura con la ubicación desglosada
// Aparece automáticamente debajo del campo de dirección cuando hay datos
// ─────────────────────────────────────────────────────────────────────────────

const LOCATION_FIELDS = [
    { key: "Calle", label: "Calle" },
    { key: "colonia", label: "Colonia" },
    { key: "localidad", label: "Localidad" },
    { key: "municipio", label: "Municipio" },
    { key: "estado", label: "Estado" },
    { key: "codigo_postal", label: "Código Postal" },
];

function UbicacionDesglosada({ formData, COLORS }) {
    const hasAny = LOCATION_FIELDS.some((f) => formData[f.key]);
    if (!hasAny) return null;

    return (
        <Box sx={{
            mt: 1.5, p: 1.5, borderRadius: 2,
            border: `1px solid ${COLORS.border}`,
            bgcolor: `${COLORS.primary}04`,
        }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <LocationCityIcon sx={{ fontSize: 15, color: COLORS.textSecondary }} />
                <Typography sx={{ fontSize: "0.75rem", color: COLORS.textSecondary, fontWeight: 600 }}>
                    Ubicación detectada automáticamente
                </Typography>
            </Box>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {LOCATION_FIELDS.map(({ key, label }) =>
                    formData[key] ? (
                        <Chip
                            key={key}
                            label={`${label}: ${formData[key]}`}
                            size="small"
                            sx={{
                                height: 24, fontSize: "0.72rem", fontWeight: 500,
                                bgcolor: `${COLORS.primary}10`,
                                color: COLORS.textPrimary,
                                border: `1px solid ${COLORS.primary}20`,
                            }}
                        />
                    ) : null
                )}
            </Box>
        </Box>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────────────────────────────

const PasoUbicacion = forwardRef(({ formData, updateForm, COLORS, isLoaded }, ref) => {
    const [poligonoTipo, setPoligonoTipo] = useState(formData.poligono_tipo || "dibujar");
    const [dragFile, setDragFile] = useState(false);
    const [isFillingFallback, setIsFillingFallback] = useState(false);

    const { errors, validate, clearError } = useStepValidation(RULES);

    useImperativeHandle(ref, () => ({
        validate: () => validate(formData),
    }));

    // ── Autocomplete ─────────────────────────────────────────────────────────
    const { inputRef: addressInputRef } = useAddressAutocomplete({
        isLoaded,
        onSelect: ({ direccion, lat, lng, addressComponents }) => {
            updateForm("direccion", direccion);
            updateForm("direccion_lat", lat);
            updateForm("direccion_lng", lng);
            updateForm("centroide_lat", lat);
            updateForm("centroide_lon", lng);

            // Extraer campos directamente del Autocomplete
            const { calle, colonia, localidad, municipio, estado, codigo_postal } =
                getMexicanAddressFields(addressComponents);

            // Aplicar lo que tenemos
            updateForm("calle", calle);
            updateForm("colonia", colonia);
            updateForm("localidad", localidad);
            updateForm("municipio", municipio);
            updateForm("estado", estado);
            updateForm("codigo_postal", codigo_postal);

            // Verificar qué campos faltan por centroide
            const necesitaFallback = !colonia || !localidad || !municipio || !codigo_postal;

            if (necesitaFallback && !isFillingFallback) {
                setIsFillingFallback(true);

                geocodeFallback(lat, lng, (found) => {
                    // Solo actualizar campos vacíos
                    if (!calle && found.calle) updateForm("calle", found.calle);
                    if (!colonia && found.colonia) updateForm("colonia", found.colonia);
                    if (!localidad && found.localidad) updateForm("localidad", found.localidad);
                    if (!municipio && found.municipio) updateForm("municipio", found.municipio);
                    if (!estado && found.estado) updateForm("estado", found.estado);
                    if (!codigo_postal && found.codigo_postal) updateForm("codigo_postal", found.codigo_postal);

                    setIsFillingFallback(false);
                });
            }
        },
    });

    // ── KMZ/KML ──────────────────────────────────────────────────────────────
    const calcularAreaDePuntos = (pts) => {
        if (!pts || pts.length < 3) return 0;

        // ── 1. Convertir lat/lng → coordenadas planas UTM (metros) ──────────
        const toUTM = ({ lat, lng }) => {
            const a  = 6378137.0;          // semi-eje mayor WGS-84 (m)
            const f  = 1 / 298.257223563;  // achatamiento WGS-84
            const b  = a * (1 - f);
            const e2 = 1 - (b * b) / (a * a);   // excentricidad² primera
            const e  = Math.sqrt(e2);
            const ep2 = e2 / (1 - e2);          // excentricidad² segunda
            const k0 = 0.9996;                  // factor de escala UTM

            const latRad = (lat * Math.PI) / 180;
            const lngRad = (lng * Math.PI) / 180;

            // Meridiano central de la zona UTM automática
            const zone      = Math.floor((lng + 180) / 6) + 1;
            const lngCentral = ((zone - 1) * 6 - 180 + 3) * (Math.PI / 180);

            const N  = a / Math.sqrt(1 - e2 * Math.sin(latRad) ** 2);
            const T  = Math.tan(latRad) ** 2;
            const C  = ep2 * Math.cos(latRad) ** 2;
            const A  = Math.cos(latRad) * (lngRad - lngCentral);

            // Longitud de arco meridional
            const M = a * (
                (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * latRad
                - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * latRad)
                + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * latRad)
                - (35 * e2 ** 3 / 3072) * Math.sin(6 * latRad)
            );

            const x = k0 * N * (
                A
                + (1 - T + C) * A ** 3 / 6
                + (5 - 18 * T + T ** 2 + 72 * C - 58 * ep2) * A ** 5 / 120
            ) + 500000; // false easting

            const y = k0 * (
                M + N * Math.tan(latRad) * (
                    A ** 2 / 2
                    + (5 - T + 9 * C + 4 * C ** 2) * A ** 4 / 24
                    + (61 - 58 * T + T ** 2 + 600 * C - 330 * ep2) * A ** 6 / 720
                )
            ) + (lat < 0 ? 10000000 : 0); // false northing hemisferio sur

            return { x, y };
        };

        // ── 2. Proyectar todos los puntos ────────────────────────────────────
        const projected = pts.map(toUTM);

        // ── 3. Fórmula de Shoelace (Gauss) sobre plano cartesiano ───────────
        const n = projected.length;
        let area = 0;
        for (let i = 0; i < n; i++) {
            const { x: x1, y: y1 } = projected[i];
            const { x: x2, y: y2 } = projected[(i + 1) % n];
            area += x1 * y2 - x2 * y1;
        }

        return Math.abs(area) / 2; // m²
    };

    const handleFileUpload = async (e) => {
        const file = e.target?.files?.[0] || e.dataTransfer?.files?.[0];
        if (!file) return;
        try {
            const pts = await parseKMZtoPoints(file);
            const areaSqm = calcularAreaDePuntos(pts);
            const centroide = calcularCentroide(pts);   // centroide real del polígono

            updateForm("poligono_kmz", file);
            updateForm("poligono_coords", pts);
            updateForm("poligono_tipo", "poligono");

            if (areaSqm > 0) updateForm("area_total", parseFloat(areaSqm.toFixed(2)));
            if (centroide.lat) updateForm("centroide_lat", centroide.lat);
            if (centroide.lon) updateForm("centroide_lon", centroide.lon);

            clearError("poligono");
        } catch (err) {
            console.error("Error al leer KMZ/KML:", err);
        }
    };

    const handleTipoChange = (_, newTipo) => {
        if (newTipo) {
            setPoligonoTipo(newTipo);
            updateForm("poligono_tipo", newTipo);
        }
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
                        <MapIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Typography variant="h6" sx={{
                        fontWeight: 700, color: COLORS.textPrimary,
                        fontSize: { xs: "1.1rem", md: "1.25rem" },
                    }}>
                        Ubicación y Polígono del Terreno
                    </Typography>
                </Box>
                <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.875rem" }}>
                    Indique la dirección y delimite el área de su terreno
                </Typography>
            </Box>

            {/* ── Dirección + chips desglosados ──────────────────────────── */}
            <Box sx={{ mb: 4 }}>
                <TextField
                    label="Ingresa dirección, municipio o código postal donde se ubica el terreno."
                    placeholder="Escriba la dirección y seleccione de las sugerencias..."
                    value={formData.direccion}
                    onChange={(e) => {
                        updateForm("direccion", e.target.value);
                        clearError("direccion");
                    }}
                    fullWidth
                    required
                    error={!!errors.direccion}
                    helperText={errors.direccion || "Escriba la dirección y elija una sugerencia"}
                    inputRef={addressInputRef}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LocationOnIcon sx={{
                                    color: errors.direccion ? "error.main" : COLORS.textSecondary,
                                    fontSize: 20,
                                }} />
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Chips solo lectura — se renderizan solos cuando hay datos */}
                <UbicacionDesglosada formData={formData} COLORS={COLORS} />
            </Box>

            {/* ── Polígono ───────────────────────────────────────────────── */}
            <Box sx={{ p: 2.5, borderRadius: 3, border: `1px solid ${COLORS.border}` }}>
                <Typography sx={{ fontWeight: 700, color: COLORS.textPrimary, fontSize: "1rem", mb: 0.5 }}>
                    Polígono del Terreno
                </Typography>
                <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.85rem", mb: 2.5 }}>
                    Elija cómo desea definir los límites de su terreno:
                </Typography>

                <ToggleButtonGroup
                    value={poligonoTipo}
                    exclusive
                    onChange={handleTipoChange}
                    sx={{
                        mb: 3,
                        "& .MuiToggleButton-root": {
                            textTransform: "none", fontWeight: 600, fontSize: "0.9rem",
                            px: 3, py: 1.2, borderRadius: "12px !important",
                            border: `2px solid ${COLORS.border} !important`,
                            color: COLORS.textSecondary, gap: 1, mr: 1.5,
                            "&.Mui-selected": {
                                bgcolor: `${COLORS.primary}12`, color: COLORS.primary,
                                borderColor: `${COLORS.primary} !important`,
                            },
                            "&:hover": { bgcolor: `${COLORS.primary}08` },
                        },
                    }}
                >
                    <ToggleButton value="archivo">
                        <UploadFileIcon fontSize="small" /> Subir Archivo KMZ
                    </ToggleButton>
                    <ToggleButton value="dibujar">
                        <DrawIcon fontSize="small" /> Dibujar en el Mapa
                    </ToggleButton>
                </ToggleButtonGroup>

                {errors.poligono && (
                    <Typography sx={{
                        color: "error.main", fontSize: "0.78rem",
                        mt: -1, mb: 2, display: "flex", alignItems: "center", gap: 0.5,
                    }}>
                        {errors.poligono}
                    </Typography>
                )}

                {poligonoTipo === "archivo" && (
                    <Box>
                        <Box
                            onDragOver={(e) => { e.preventDefault(); setDragFile(true); }}
                            onDragLeave={() => setDragFile(false)}
                            onDrop={(e) => { e.preventDefault(); handleFileUpload(e); }}
                            sx={{
                                border: dragFile ? `2px solid ${COLORS.primary}` : `2px dashed ${COLORS.border}`,
                                borderRadius: 3, p: 5, textAlign: "center",
                                bgcolor: dragFile ? `${COLORS.primary}08` : "#FAFAF5",
                                transition: "all 0.2s", cursor: "pointer",
                                "&:hover": { borderColor: COLORS.primary, bgcolor: `${COLORS.primary}05` },
                            }}
                            onClick={() => document.getElementById("kmz-upload").click()}
                        >
                            <input id="kmz-upload" type="file" accept=".kmz,.kml"
                                onChange={handleFileUpload} style={{ display: "none" }} />
                            <CloudUploadIcon sx={{ fontSize: 56, color: COLORS.primary, mb: 1.5, opacity: 0.7 }} />
                            {formData.poligono_kmz ? (
                                <Chip
                                    label={formData.poligono_kmz.name}
                                    onDelete={() => updateForm("poligono_kmz", null)}
                                    icon={<CheckCircleOutlineIcon />}
                                    sx={{
                                        bgcolor: `${COLORS.success}15`, color: COLORS.success,
                                        fontWeight: 600, fontSize: "0.9rem", height: 40,
                                        "& .MuiChip-deleteIcon": { color: COLORS.error },
                                    }}
                                />
                            ) : (
                                <Box>
                                    <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "1rem", mb: 0.5 }}>
                                        Arrastre su archivo aquí o haga clic para seleccionar
                                    </Typography>
                                    <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.85rem" }}>
                                        Formatos aceptados: <strong>.KMZ</strong> o <strong>.KML</strong>
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                        <Paper elevation={0} sx={{
                            p: 2, mt: 2, borderRadius: 2,
                            bgcolor: `${COLORS.accent}12`, border: `1px solid ${COLORS.accent}25`,
                        }}>
                            <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                                <InfoOutlinedIcon sx={{ color: COLORS.accent, fontSize: 22, mt: 0.2 }} />
                                <Box>
                                    <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "0.85rem", mb: 0.5 }}>
                                        ¿Qué es un archivo KMZ?
                                    </Typography>
                                    <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.82rem", lineHeight: 1.6 }}>
                                        Un archivo KMZ es un archivo de Google Earth que contiene las coordenadas
                                        exactas de su terreno. Puede crearlo en Google Earth o solicitarlo
                                        a su agrimensor o topógrafo.
                                    </Typography>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                )}

                {poligonoTipo === "dibujar" && (
                    <MapaPoligono
                        isLoaded={isLoaded}
                        COLORS={COLORS}
                        initialPoints={formData.poligono_coords || []}
                        latitud={formData.direccion_lat}
                        longitud={formData.direccion_lng}
                        onChange={(pts) => updateForm("poligono_coords", pts)}
                        onPolygonComplete={(pts, areaSqm) => {
                            updateForm("poligono_coords", pts);
                            updateForm("area_total", parseFloat(areaSqm.toFixed(2)));

                            // Centroide real del polígono dibujado — sobreescribe el inicial
                            const centroide = calcularCentroide(pts);
                            if (centroide.lat) updateForm("centroide_lat", centroide.lat);
                            if (centroide.lon) updateForm("centroide_lon", centroide.lon);

                            clearError("poligono");
                        }}
                    />
                )}
            </Box>
        </Box>
    );
});

export default PasoUbicacion;