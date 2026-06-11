import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Stepper,
    Step,
    StepLabel,
    StepConnector,
    Button,
    Typography,
    Paper,
    useMediaQuery,
    Snackbar,
    Alert,
    Fade,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SaveIcon from "@mui/icons-material/Save";
import PersonIcon from "@mui/icons-material/Person";
import MapIcon from "@mui/icons-material/Map";
import DescriptionIcon from "@mui/icons-material/Description";
import TerrainIcon from "@mui/icons-material/Terrain";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import { useJsApiLoader } from "@react-google-maps/api";

import { useAuthStore } from '@store/authStore';
import { useTerrenosStore } from '@store/useTerrenosStore';

import PasoInfoBasica from "./pasos/InfoBasica";
import PasoUbicacionMapa from "./pasos/Ubicacion";
import PasoDocumentos from "./pasos/Documentos";
import PasoCaracteristicas from "./pasos/Caracteristicas";
import PasoImagenes from "./pasos/Imagenes";
import PasoResumen from "./pasos/Resumen";

import { registrarTerreno, registrarOpinioValorQueue } from '../../../api/terrenos';

import NavbarTerrenos from "./components/NavbarTerrenos";
import CancelarCreacionTerreno from "./components/CancelarCreacionTerreno";
import LoadingDialog from "./components/LoadingDialog";

import { COLORS } from "./components/constants";

const LIBRARIES = ["places", "geometry"];

// ── Styled connector for stepper ──
const LandoraConnector = styled(StepConnector)(({ theme }) => ({
    "& .MuiStepConnector-line": {
        borderColor: COLORS.border,
        borderTopWidth: 3,
        borderRadius: 2,
        marginTop: 12,
    },
    "&.Mui-active .MuiStepConnector-line, &.Mui-completed .MuiStepConnector-line": {
        borderColor: COLORS.primary,
    },
}));

// ── Custom step icon ──
const StepIconRoot = styled("div")(({ ownerState }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 50,
    height: 50,
    borderRadius: "50%",
    backgroundColor: ownerState.completed
        ? COLORS.primary
        : ownerState.active
            ? COLORS.primary
            : COLORS.border,
    color: ownerState.completed || ownerState.active ? "#fff" : COLORS.textSecondary,
    transition: "all 0.3s ease",
    boxShadow: ownerState.active ? `0 0 0 4px ${COLORS.primary}30` : "none",
    "& svg": { fontSize: 22 },
}));

const stepIcons = {
    1: <PersonIcon />,
    2: <MapIcon />,
    3: <DescriptionIcon />,
    4: <TerrainIcon />,
    5: <PhotoLibraryIcon />,
    6: <CheckCircleIcon />,
};

function LandoraStepIcon(props) {
    const { active, completed, className, icon } = props;
    return (
        <StepIconRoot ownerState={{ active, completed }} className={className}>
            {completed ? <CheckCircleIcon /> : stepIcons[icon]}
        </StepIconRoot>
    );
}

const pasos = [
    "Información Básica",
    "Ubicación y Polígono",
    "Características",
    "Documentos",
    "Imágenes",
    "Resumen",
];

const initialFormData = {
    // Paso 1
    id_propietario: "",
    nombre_terreno: "",
    descripcion: "",
    // Paso 2
    direccion: "",
    direccion_lat: null,
    direccion_lng: null,
    poligono_kmz: null,
    poligono_tipo: "archivo",
    poligono_coords: [],
    calle: "",
    colonia: "",
    localidad: "",
    municipio: "",
    estado: "",
    codigo_postal: "",
    centroide_lat: null,
    centroide_lon: null,
    // Paso 3 - Características
    area_total: "",
    uso_suelo: "",
    topografia: "",
    tipo_propiedad: "",
    servicios_disponibles: [],
    precio_catastral: "",
    estado_tenencia_declarado: "",
    gravamenes: [],
    frentes: [],
    no_frentes: 0,
    // Paso 4 - Documentos
    documento_propiedad: null,
    plano_terreno: null,
    avaluo_comercial: null,
    permiso_construccion: null,
    carta_legal: null,
    estudio_impacto_ambiental: null,
    certificado_zonificacion: null,
    informe_servicios_publicos: null,
    // Paso 5
    imagenes: [],
};

export default function CrearTerreno() {
    const user = useAuthStore(state => state.user);
    const { addTerreno } = useTerrenosStore();

    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState(initialFormData);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
    const isMobile = useMediaQuery("(max-width:768px)");
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries: LIBRARIES,
    });

    const [showExitDialog, setShowExitDialog] = useState(false);
    const [errorCreacion, setErrorCreacion] = useState(null);
    
    // Estados para el diálogo de carga
    const [loadingDialogOpen, setLoadingDialogOpen] = useState(false);
    const [progress, setProgress] = useState(0);
    const [loadingStatus, setLoadingStatus] = useState("loading"); // loading, success, error
    const [loadingError, setLoadingError] = useState("");

    const ref0 = useRef(null);
    const ref1 = useRef(null);
    const ref2 = useRef(null);
    const ref3 = useRef(null);
    const ref4 = useRef(null);
    const pasoRefs = { 0: ref0, 1: ref1, 2: ref2, 3: ref3, 4: ref4 };

    useEffect(() => {
        const raw = localStorage.getItem('landora_lead');
        if (!raw) return;

        try {
            const lead = JSON.parse(raw);

            const updates = {};
            if (lead.nombre_terreno) updates.nombre_terreno = lead.nombre_terreno;
            if (lead.direccion)      updates.direccion      = lead.direccion;
            if (lead.area_m2)        updates.area_total     = String(Math.round(lead.area_m2));

            if (Object.keys(updates).length > 0) {
                updateMultiple(updates);
                setSnackbar({
                    open: true,
                    message: `Continuando con "${lead.nombre_terreno || 'tu terreno'}"`,
                    severity: 'success',
                });
            }
        } catch (_) {}

        localStorage.removeItem('landora_lead');
    }, []);

    const updateForm = useCallback((field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    }, []);

    const updateMultiple = useCallback((updates) => {
        setFormData((prev) => ({ ...prev, ...updates }));
    }, []);

    const handleNext = () => {
        const ref = pasoRefs[activeStep];
        if (ref?.current?.validate) {
            const esValido = ref.current.validate();
            window.scrollTo?.({ top: 0, behavior: "smooth" });
            if (!esValido) return;
        }

        if (activeStep < pasos.length - 1) {
            setActiveStep((prev) => prev + 1);
            window.scrollTo?.({ top: 0, behavior: "smooth" });
        }
    };

    const handleBack = () => {
        if (activeStep > 0) {
            setActiveStep((prev) => prev - 1);
            window.scrollTo?.({ top: 0, behavior: "smooth" });
        }
    };

    const handleGoToStep = (step) => {
        setErrorCreacion(null)
        setActiveStep(step);
    };

    const handleShowExitDialog = () => {
        const hasData = Object.entries(formData)
        .filter(([key]) => key !== "poligono_tipo")
        .some(([_, value]) => {
            if (value === null) return false;
            if (typeof value === "string" && value.trim() === "") return false;
            if (Array.isArray(value) && value.length === 0) return false;
            return true;
        });

        if (hasData) {
            setShowExitDialog(!showExitDialog);
            return;
        }

        handleGoBack();
    }

    const handleGoBack = () => {
        navigate("/propietario")
    };

    const convertirDataForm = () => {
        const data = new FormData();

        const camposSimples = [
            "id_propietario", "nombre_terreno", "descripcion",
            "direccion", "direccion_lat", "direccion_lng",
            "calle", "colonia", "localidad", "municipio", "estado",
            "codigo_postal", "centroide_lat", "centroide_lon",
            "poligono_tipo", "poligono_kmz", "servicios_disponibles",
            "area_total", "uso_suelo", "topografia", "tipo_propiedad",
            "precio_catastral", "estado_tenencia_declarado", "no_frentes",
            "documento_propiedad", "plano_terreno", "avaluo_comercial",
            "permiso_construccion", "carta_legal", "estudio_impacto_ambiental",
            "certificado_zonificacion", "informe_servicios_publicos",
        ];

        camposSimples.forEach((key) => {
            if (formData[key] !== null && formData[key] !== undefined && formData[key] !== "") {
                data.append(key, formData[key]);
            }
        });

        // Arrays → JSON string
        data.append("poligono_coords",       JSON.stringify(formData.poligono_coords || []));
        data.append("gravamenes",            JSON.stringify(formData.gravamenes || []));
        data.append("frentes",               JSON.stringify(formData.frentes || []));

        // Imágenes → imagen_1, imagen_2 ... imagen_6
        (formData.imagenes || []).forEach((img, index) => {
            data.append(`imagen_${index + 1}`, img.file);
        });

        data.set("id_propietario", user.id);

        return data;
    };

    const handleSubmit = async () => {
        window.scrollTo?.({ top: 0, behavior: "smooth" });
        setErrorCreacion(null);

        setLoadingDialogOpen(true);
        setProgress(0);
        setLoadingStatus("loading");
        setLoadingError("");

        let interval;

        // Fake progress (solo para rellenar UX)
        const startFakeProgress = () => {
            interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev < 80) return prev + 0.5; // lento para no competir con el real
                    return prev;
                });
            }, 300);
        };

        startFakeProgress();

        try {
            const data = convertirDataForm();

            const result = await registrarTerreno(data, (realProgress) => {
                const mappedProgress = realProgress * 0.7;

                setProgress((prev) => {
                    return Math.max(prev, mappedProgress);
                });
            });

            if (!result.success) {
                throw new Error(result?.mensaje || "Error al registrar");
            }

            // Salto cuando termina primer request
            setProgress((p) => Math.max(p, 75));

            data.append("id_customer", user.id);
            data.append("id_propiedad", result.terreno?.id);

            await registrarOpinioValorQueue(data);

            clearInterval(interval);
            setProgress(100);

            setTimeout(() => {
                setLoadingStatus("success");
            }, 500);

            setTimeout(() => {
                addTerreno(result.terreno);
                navigate("/propietario");
            }, 1200);

        } catch (err) {
            clearInterval(interval);

            const msg =
                err?.response?.data?.message ??
                err?.message ??
                "Ocurrió un error";

            setLoadingError(msg);
            setLoadingStatus("error");

            setTimeout(() => {
                setLoadingDialogOpen(false);
                setErrorCreacion(msg);
            }, 2000);
        }
    };

    const renderStep = () => {
        const props = { formData, updateForm, updateMultiple, COLORS, isLoaded };
        switch (activeStep) {
            case 0: return <PasoInfoBasica ref={pasoRefs[0]} {...props} />;
            case 1: return <PasoUbicacionMapa ref={pasoRefs[1]} {...props} />;
            case 2: return <PasoCaracteristicas ref={pasoRefs[2]} {...props} setFormData={setFormData} />;
            case 3: return <PasoDocumentos ref={pasoRefs[3]} {...props} />;
            case 4: return <PasoImagenes ref={pasoRefs[4]} {...props} />;
            case 5: return <PasoResumen {...props} goToStep={handleGoToStep} />;
            default: return null;
        }
    };

    const isLastStep = activeStep === pasos.length - 1;

    return (
        <Box sx={{
            minHeight: "100vh",
            bgcolor: COLORS.bg,
            fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
        }}>

            {/* Header */}
            <NavbarTerrenos />
            
            {/* Cancelar Creación de Terreno */}
            <CancelarCreacionTerreno open={showExitDialog} onClose={handleShowExitDialog} onExitConfirm={handleGoBack} />

            {/* Dialog de carga */}
            <LoadingDialog 
                open={loadingDialogOpen}
                progress={progress}
                status={loadingStatus}
                error={loadingError}
            />

            {/* Stepper */}
            <Box sx={{ px: { xs: 1, md: 6 }, pt: 3, pb: 1 }}>
                {isMobile ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, px: 1 }}>
                        <Box sx={{
                            display: "flex", alignItems: "center", justifyContent: "center",
                            width: 40, height: 40, borderRadius: "50%",
                            bgcolor: COLORS.primary, color: "#fff", fontWeight: 700,
                            fontSize: "1rem",
                        }}>
                            {activeStep + 1}
                        </Box>
                        <Box>
                            <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "0.95rem" }}>
                                Paso {activeStep + 1} de {pasos.length}
                            </Typography>
                            <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.8rem" }}>
                                {pasos[activeStep]}
                            </Typography>
                        </Box>
                        {/* Progress bar mobile */}
                        <Box sx={{ flex: 1, ml: 2 }}>
                            <Box sx={{
                                height: 6, borderRadius: 3, bgcolor: COLORS.border,
                                overflow: "hidden",
                            }}>
                                <Box sx={{
                                    height: "100%", borderRadius: 3,
                                    bgcolor: COLORS.primary,
                                    width: `${((activeStep + 1) / pasos.length) * 100}%`,
                                    transition: "width 0.4s ease",
                                }} />
                            </Box>
                        </Box>
                    </Box>
                ) : (
                    <Stepper
                        activeStep={activeStep}
                        connector={<LandoraConnector />}
                        alternativeLabel
                    >
                        {pasos.map((label, index) => (
                            <Step key={label}>
                                <StepLabel
                                    StepIconComponent={LandoraStepIcon}
                                    sx={{
                                        "& .MuiStepLabel-label": {
                                            mt: 1, fontWeight: activeStep === index ? 600 : 400,
                                            color: activeStep === index ? COLORS.textPrimary : COLORS.textSecondary,
                                            fontSize: "0.85rem",
                                        },
                                    }}
                                >
                                    {label}
                                </StepLabel>
                            </Step>
                        ))}
                    </Stepper>
                )}
            </Box>

            {/* Step content */}
            <Box sx={{ px: { xs: 2, md: 6 }, py: 2, maxWidth: 1100, mx: "auto" }}>
                {/* Error */}
                {errorCreacion && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {errorCreacion}
                    </Alert>
                )}

                <Fade in key={activeStep} timeout={350}>
                    <Paper elevation={0} sx={{
                        p: { xs: 2, md: 4 },
                        borderRadius: 3,
                        border: `1px solid ${COLORS.border}`,
                        bgcolor: COLORS.surface,
                        minHeight: 400,
                    }}>
                        {renderStep()}
                    </Paper>
                </Fade>

                {/* Navigation buttons */}
                <Box sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 3, mb: 4,
                    gap: 2,
                }}>
                    <Button
                        onClick={handleBack}
                        disabled={activeStep === 0}
                        startIcon={<ArrowBackIcon />}
                        sx={{
                            color: COLORS.textSecondary,
                            fontWeight: 600,
                            textTransform: "none",
                            fontSize: "0.95rem",
                            px: 3, py: 1.2,
                            borderRadius: 2,
                            border: `1px solid ${COLORS.border}`,
                            "&:hover": { bgcolor: COLORS.accentLight },
                            "&.Mui-disabled": { opacity: 0.4 },
                        }}
                    >
                        Anterior
                    </Button>

                    {isLastStep ? (
                        <Button
                            onClick={handleSubmit}
                            startIcon={<SaveIcon />}
                            disabled={loadingDialogOpen} // Deshabilitar mientras carga
                            sx={{
                                bgcolor: COLORS.primary,
                                color: "#fff",
                                fontWeight: 700,
                                textTransform: "none",
                                fontSize: "1rem",
                                px: 4, py: 1.2,
                                borderRadius: 2,
                                boxShadow: `0 4px 14px ${COLORS.primary}40`,
                                "&:hover": { bgcolor: COLORS.primaryDark },
                            }}
                        >
                            Registrar Terreno
                        </Button>
                    ) : (
                        <Button
                            onClick={handleNext}
                            endIcon={<ArrowForwardIcon />}
                            sx={{
                                bgcolor: COLORS.primary,
                                color: "#fff",
                                fontWeight: 600,
                                textTransform: "none",
                                fontSize: "0.95rem",
                                px: 3, py: 1.2,
                                borderRadius: 2,
                                "&:hover": { bgcolor: COLORS.primaryDark },
                            }}
                        >
                            Siguiente
                        </Button>
                    )}
                </Box>
            </Box>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert severity={snackbar.severity} variant="filled" sx={{ borderRadius: 2 }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}