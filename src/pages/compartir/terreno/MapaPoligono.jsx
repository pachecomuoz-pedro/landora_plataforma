import { useState, useRef, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Button,
    Chip,
    IconButton,
    Tooltip,
} from "@mui/material";
import DrawIcon from "@mui/icons-material/Draw";
import UndoIcon from "@mui/icons-material/Undo";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import StraightenIcon from "@mui/icons-material/Straighten";

/**
 * MapaPoligono
 *
 * Props:
 *  - isLoaded        : boolean — Google Maps API cargada (de @react-google-maps/api useJsApiLoader)
 *  - COLORS          : objeto de colores de Landora
 *  - initialPoints   : array de { lat, lng } (coordenadas reales) — opcional
 *  - latitud / longitud : coordenadas de la dirección (fallback cuando no hay polígono)
 *  - onChange(points): callback cuando cambian los puntos; recibe array de { lat, lng }
 *  - onPolygonComplete(points, areaSqm): callback cuando se cierra el polígono
 *  - readOnly        : boolean — deshabilita edición
 *
 * Nota: Necesitas cargar la librería "geometry" en tu useJsApiLoader:
 *   libraries: ["places", "geometry"]
 */
const MapaPoligono = ({
    isLoaded,
    COLORS,
    initialPoints = [],
    latitud,
    longitud,
    onChange,
    onPolygonComplete,
    readOnly = false,
}) => {
    const mapRef = useRef(null);
    const googleMapRef = useRef(null);
    const polygonRef = useRef(null);
    const markersRef = useRef([]);
    const listenersRef = useRef([]);

    const [isDrawing, setIsDrawing] = useState(false);
    const [points, setPoints] = useState(initialPoints);
    const [polygonComplete, setPolygonComplete] = useState(initialPoints.length >= 3);
    const [areaM2, setAreaM2] = useState(null);
    const [showAreaTooltip, setShowAreaTooltip] = useState(false);
    const [mapType, setMapType] = useState("roadmap");

    // ─── Inicializar el mapa ──────────────────────────────────────────────────
    useEffect(() => {
        if (!isLoaded || !mapRef.current || googleMapRef.current) return;

        // Centro inicial: si hay polígono úsalo, si hay lat/lng úsalos, si no México
        let initialCenter = { lat: 23.634501, lng: -102.552784 };
        let initialZoom = 6;

        const hasPolygon = initialPoints.length >= 3;
        const hasCoords = latitud && longitud;

        if (!hasPolygon && hasCoords) {
            initialCenter = { lat: latitud, lng: longitud };
            initialZoom = 17;
        }

        googleMapRef.current = new window.google.maps.Map(mapRef.current, {
            center: initialCenter,
            zoom: initialZoom,
            mapTypeId: "roadmap",
            disableDefaultUI: true,
            zoomControl: true,
            zoomControlOptions: {
                position: window.google.maps.ControlPosition.RIGHT_BOTTOM,
            },
            gestureHandling: "greedy",
            tilt: 0,
            heading: 0,
            rotateControl: false,
            mapTypeControl: false,
        });

        // Si ya hay puntos iniciales, dibujarlos y hacer fitBounds
        if (hasPolygon) {
            drawPolygonOnMap(initialPoints, true);
            const area = calcularArea(initialPoints);
            setAreaM2(area);
        }
    }, [isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

    // ─── Mover el mapa cuando cambia la dirección ─────────────────────────────
    // Solo actúa si NO hay polígono dibujado (para no pisar el fitBounds)
    useEffect(() => {
        if (!googleMapRef.current || !latitud || !longitud) return;
        if (points.length >= 3) return; // el polígono ya posicionó el mapa

        googleMapRef.current.panTo({ lat: latitud, lng: longitud });
        googleMapRef.current.setZoom(17);
    }, [latitud, longitud]); // eslint-disable-line react-hooks/exhaustive-deps

    // ─── Cambio de tipo de mapa ───────────────────────────────────────────────
    useEffect(() => {
        if (!googleMapRef.current) return;
        googleMapRef.current.setMapTypeId(mapType);
        googleMapRef.current.setTilt(0);
        googleMapRef.current.setHeading(0);
    }, [mapType]);

    // ─── Click handler en el mapa ─────────────────────────────────────────────
    useEffect(() => {
        if (!isLoaded || !googleMapRef.current) return;

        const map = googleMapRef.current;
        const clickListener = map.addListener("click", (e) => {
            if (!isDrawing) return;

            const newPoint = { lat: e.latLng.lat(), lng: e.latLng.lng() };

            setPoints((prev) => {
                const updated = [...prev, newPoint];
                updateMapDrawing(updated, false);
                onChange?.(updated);
                return updated;
            });
        });

        return () => {
            window.google.maps.event.removeListener(clickListener);
        };
    }, [isLoaded, isDrawing, onChange]);

    // ─── Redibujar cuando cambian los puntos externamente ────────────────────
    useEffect(() => {
        if (!isLoaded || !googleMapRef.current) return;
        updateMapDrawing(points, polygonComplete);
    }, [points, polygonComplete, isLoaded]);

    // ─── Helpers de dibujo ───────────────────────────────────────────────────
    const clearMapElements = () => {
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        if (polygonRef.current) {
            polygonRef.current.setMap(null);
            polygonRef.current = null;
        }

        listenersRef.current.forEach((l) =>
            window.google.maps.event.removeListener(l)
        );
        listenersRef.current = [];
    };

    const updateMapDrawing = (pts, closed) => {
        if (!googleMapRef.current) return;
        clearMapElements();
        if (pts.length === 0) return;

        const map = googleMapRef.current;

        if (closed && pts.length >= 3) {
            polygonRef.current = new window.google.maps.Polygon({
                paths: pts,
                strokeColor: COLORS.primary,
                strokeOpacity: 1,
                strokeWeight: 2.5,
                fillColor: COLORS.primary,
                fillOpacity: 0.15,
                map,
            });
        } else if (pts.length >= 2) {
            polygonRef.current = new window.google.maps.Polyline({
                path: pts,
                strokeColor: COLORS.primary,
                strokeOpacity: 1,
                strokeWeight: 2.5,
                map,
            });

            if (pts.length >= 3) {
                const closingLine = new window.google.maps.Polyline({
                    path: [pts[pts.length - 1], pts[0]],
                    strokeColor: COLORS.primary,
                    strokeOpacity: 0.4,
                    strokeWeight: 1.5,
                    icons: [
                        {
                            icon: {
                                path: "M 0,-1 0,1",
                                strokeOpacity: 1,
                                scale: 3,
                            },
                            offset: "0",
                            repeat: "10px",
                        },
                    ],
                    map,
                });
                markersRef.current.push(closingLine);
            }
        }

        pts.forEach((pt, i) => {
            const isFirst = i === 0;
            const marker = new window.google.maps.Marker({
                position: pt,
                map,
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: isFirst && !closed ? 10 : 7,
                    fillColor:
                        isFirst && !closed
                            ? COLORS.accent || "#FF8C42"
                            : COLORS.primary,
                    fillOpacity: 1,
                    strokeColor: "#fff",
                    strokeWeight: 2,
                },
                zIndex: isFirst ? 10 : 5,
            });

            if (isFirst && pts.length > 2 && !closed) {
                const l = marker.addListener("click", () => {
                    handleFinishDrawing();
                });
                listenersRef.current.push(l);
            }

            markersRef.current.push(marker);
        });
    };

    const drawPolygonOnMap = (pts, closed) => {
        updateMapDrawing(pts, closed);
        // fitBounds al polígono para encuadrarlo perfectamente
        if (pts.length > 0 && googleMapRef.current) {
            const bounds = new window.google.maps.LatLngBounds();
            pts.forEach((p) => bounds.extend(p));
            googleMapRef.current.fitBounds(bounds, { padding: 80 });
        }
    };

    const calcularArea = (pts) => {
        if (!window.google?.maps?.geometry || pts.length < 3) return null;
        const latLngs = pts.map(
            (p) => new window.google.maps.LatLng(p.lat, p.lng)
        );
        return window.google.maps.geometry.spherical.computeArea(latLngs);
    };

    const formatArea = (m2) => {
        if (m2 === null) return "";
        if (m2 >= 10000) return `${(m2 / 10000).toFixed(2)} ha`;
        return `${Math.round(m2).toLocaleString("es-MX")} m²`;
    };

    // ─── Acciones de dibujo ──────────────────────────────────────────────────
    const handleStartDrawing = () => {
        setIsDrawing(true);
        setPolygonComplete(false);
        setAreaM2(null);
        setShowAreaTooltip(false);
        setPoints([]);
        clearMapElements();
        onChange?.([]);
        if (googleMapRef.current) {
            googleMapRef.current.setOptions({ draggableCursor: "crosshair" });
        }
    };

    const handleFinishDrawing = useCallback(() => {
        setPoints((prev) => {
            if (prev.length < 3) return prev;
            setIsDrawing(false);
            setPolygonComplete(true);

            drawPolygonOnMap(prev, true);
            const area = calcularArea(prev);
            setAreaM2(area);
            setShowAreaTooltip(true);

            onPolygonComplete?.(prev, area);
            onChange?.(prev);

            if (googleMapRef.current) {
                googleMapRef.current.setOptions({ draggableCursor: "" });
            }
            return prev;
        });
    }, [onPolygonComplete, onChange]);

    const handleUndo = () => {
        setPoints((prev) => {
            if (prev.length === 0) return prev;
            const updated = prev.slice(0, -1);
            updateMapDrawing(updated, false);
            onChange?.(updated);
            return updated;
        });
    };

    const handleClear = () => {
        setPoints([]);
        setIsDrawing(false);
        setPolygonComplete(false);
        setAreaM2(null);
        setShowAreaTooltip(false);
        clearMapElements();
        onChange?.([]);
        if (googleMapRef.current) {
            googleMapRef.current.setOptions({ draggableCursor: "" });
        }
    };

    // ─── Render ──────────────────────────────────────────────────────────────
    return (
        
        <Box>
            {/* Toolbar de dibujo — oculta en readOnly */}
            {!readOnly && (
                <Box
                    sx={{
                        display: "flex",
                        gap: 1,
                        mb: 1.5,
                        flexWrap: "wrap",
                        alignItems: "center",
                    }}
                >
                    {!isDrawing && !polygonComplete && (
                        <Button
                            onClick={handleStartDrawing}
                            variant="contained"
                            startIcon={<DrawIcon />}
                            sx={{
                                bgcolor: COLORS.primary,
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                px: 3,
                                "&:hover": { bgcolor: COLORS.primaryDark },
                            }}
                        >
                            Empezar a Dibujar
                        </Button>
                    )}

                    {isDrawing && (
                        <>
                            <Chip
                                label={`${points.length} punto${points.length !== 1 ? "s" : ""} colocado${points.length !== 1 ? "s" : ""}`}
                                sx={{
                                    bgcolor: `${COLORS.primary}15`,
                                    color: COLORS.primary,
                                    fontWeight: 600,
                                    height: 36,
                                }}
                            />
                            <Tooltip title="Deshacer último punto">
                                <IconButton
                                    onClick={handleUndo}
                                    disabled={points.length === 0}
                                    sx={{
                                        border: `1px solid ${COLORS.border}`,
                                        borderRadius: 2,
                                        color: COLORS.textSecondary,
                                    }}
                                >
                                    <UndoIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            {points.length >= 3 && (
                                <Button
                                    onClick={handleFinishDrawing}
                                    variant="contained"
                                    startIcon={<CheckCircleOutlineIcon />}
                                    sx={{
                                        bgcolor: COLORS.success,
                                        textTransform: "none",
                                        fontWeight: 600,
                                        borderRadius: 2,
                                        "&:hover": { bgcolor: COLORS.primaryDark },
                                        px: 2,
                                    }}
                                >
                                    Cerrar Polígono
                                </Button>
                            )}
                        </>
                    )}

                    {(points.length > 0 || polygonComplete) && (
                        <Button
                            onClick={handleClear}
                            startIcon={<DeleteIcon />}
                            sx={{
                                color: COLORS.error,
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                border: `1px solid ${COLORS.error}30`,
                                "&:hover": { bgcolor: `${COLORS.error}08` },
                                px: 2,
                            }}
                        >
                            Borrar Todo
                        </Button>
                    )}

                    {polygonComplete && areaM2 !== null && (
                        <Tooltip
                            title="Área calculada con base en las coordenadas del polígono dibujado"
                            placement="top"
                            open={showAreaTooltip}
                            onClose={() => setShowAreaTooltip(false)}
                            onOpen={() => setShowAreaTooltip(true)}
                            arrow
                        >
                            <Chip
                                icon={<StraightenIcon sx={{ fontSize: "18px !important" }} />}
                                label={`Área aprox: ${formatArea(areaM2)}`}
                                onClick={() => setShowAreaTooltip((v) => !v)}
                                sx={{
                                    bgcolor: `${COLORS.success}18`,
                                    color: COLORS.success,
                                    fontWeight: 700,
                                    fontSize: "0.82rem",
                                    height: 36,
                                    border: `1px solid ${COLORS.success}40`,
                                    cursor: "pointer",
                                    "& .MuiChip-icon": { color: COLORS.success },
                                }}
                            />
                        </Tooltip>
                    )}
                </Box>
            )}

            {/* Contenedor del mapa */}
            <Box
                sx={{
                    borderRadius: 2,
                    overflow: "hidden",
                    border: isDrawing
                        ? `2px solid ${COLORS.primary}`
                        : polygonComplete
                        ? `2px solid ${COLORS.success}`
                        : `1px solid ${COLORS.border}`,
                    cursor: isDrawing ? "crosshair" : "default",
                    transition: "border-color 0.3s",
                    position: "relative",
                    height: { xs: 320, sm: 420, md: 480 },
                }}
            >
                <Box ref={mapRef} sx={{ width: "100%", height: "100%" }} />

                {/* Botón satélite / mapa */}
                <Box sx={{ position: "absolute", top: 12, right: 12, zIndex: 10 }}>
                    <Button
                        variant="contained"
                        size="small"
                        onClick={() =>
                            setMapType((prev) =>
                                prev === "satellite" ? "roadmap" : "satellite"
                            )
                        }
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            bgcolor: "#fff",
                            color: "#333",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                            "&:hover": { bgcolor: "#f5f5f5" },
                        }}
                    >
                        {mapType === "satellite" ? "Mapa" : "Satélite"}
                    </Button>
                </Box>

                {/* Overlay cargando */}
                {!isLoaded && (
                    <Box
                        sx={{
                            position: "absolute",
                            inset: 0,
                            bgcolor: "#F0F4F0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Typography
                            sx={{ color: COLORS.textSecondary, fontSize: "0.9rem" }}
                        >
                            Cargando mapa…
                        </Typography>
                    </Box>
                )}

                {/* Badge dibujando */}
                {isDrawing && (
                    <Box
                        sx={{
                            position: "absolute",
                            top: 12,
                            left: 12,
                            bgcolor: COLORS.primary,
                            color: "#fff",
                            px: 2,
                            py: 0.5,
                            borderRadius: 5,
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.8,
                            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                            pointerEvents: "none",
                        }}
                    >
                        <Box
                            sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "#FF6B6B",
                                animation: "pulse 1.5s infinite",
                                "@keyframes pulse": {
                                    "0%, 100%": { opacity: 1 },
                                    "50%": { opacity: 0.4 },
                                },
                            }}
                        />
                        Dibujando — Haga clic para agregar puntos
                    </Box>
                )}

                {/* Badge completado */}
                {polygonComplete && (
                    <Box
                        sx={{
                            position: "absolute",
                            top: 12,
                            left: 12,
                            bgcolor: COLORS.success,
                            color: "#fff",
                            px: 2,
                            py: 0.5,
                            borderRadius: 5,
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.8,
                            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                            pointerEvents: "none",
                        }}
                    >
                        <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                        Polígono completado — {points.length} vértices
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default MapaPoligono;