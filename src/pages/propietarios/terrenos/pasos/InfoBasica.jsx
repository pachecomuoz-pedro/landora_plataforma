import { forwardRef, useImperativeHandle } from "react";
import {
    Box, TextField, Typography, InputAdornment
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LandscapeIcon from "@mui/icons-material/Landscape";
import NotesIcon from "@mui/icons-material/Notes";

import { useStepValidation } from "../../../../hooks/useStepValidation";

const RULES = {
    nombre_terreno: (val) => !val?.trim() ? "Nombre de Terreno es requerido*" : "",
    descripcion: (val) => !val?.trim() ? "Nombre de Terreno es requerido*" : "",
};

function SectionTitle({ icon, title, subtitle, COLORS }) {
    return (
        <Box sx={{ mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
                <Box sx={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    width: 36, height: 36, borderRadius: 2,
                    bgcolor: `${COLORS.primary}15`,
                    color: COLORS.primary,
                    "& svg": { fontSize: 20 },
                }}>
                    {icon}
                </Box>
                <Typography variant="h6" sx={{
                    fontWeight: 700, color: COLORS.textPrimary,
                    fontSize: { xs: "1.1rem", md: "1.25rem" },
                }}>
                    {title}
                </Typography>
            </Box>
            {subtitle && (
                <Typography sx={{
                    color: COLORS.textSecondary,
                    fontSize: "0.875rem", ml: 6.5,
                }}>
                    {subtitle}
                </Typography>
            )}
        </Box>
    );
}

const PasoInfoBasica = forwardRef(({ formData, updateForm, COLORS }, ref) => {
    const { errors, validate, clearError } = useStepValidation(RULES);

    // El padre llama pasoRef.current.validate()
    useImperativeHandle(ref, () => ({
        validate: () => validate(formData),
    }));

    return (
        <Box>
            <SectionTitle
                icon={<PersonIcon />}
                title="Información Básica del Terreno"
                subtitle="Ingrese los datos generales para identificar su terreno"
                COLORS={COLORS}
            />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 3 }}>
                <TextField
                    label="Nombre del Terreno"
                    placeholder='Ej: "Terreno Los Pinos", "Lote 42 Norte"'
                    value={formData.nombre_terreno}
                    onChange={(e) => {
                        updateForm("nombre_terreno", e.target.value);
                        clearError("nombre_terreno");
                    }}
                    fullWidth
                    required
                    error={!!errors.nombre_terreno}
                    helperText={errors.nombre_terreno || ""}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LandscapeIcon sx={{
                                    color: errors.nombre_terreno ? "error.main" : COLORS.textSecondary,
                                    fontSize: 20
                                }} />
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    label="Descripción del Terreno"
                    placeholder="Describa las características principales del terreno: ubicación aproximada, referencias, particularidades..."
                    value={formData.descripcion}
                    onChange={(e) => updateForm("descripcion", e.target.value)}
                    fullWidth
                    multiline
                    rows={4}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1.5 }}>
                                <NotesIcon sx={{ color: COLORS.textSecondary, fontSize: 20 }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>
        </Box>
    );
});

export default PasoInfoBasica;