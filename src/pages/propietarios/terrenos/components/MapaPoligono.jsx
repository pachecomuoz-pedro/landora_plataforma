import { useState, useRef, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Button,
    Chip,
    IconButton,
    Tooltip,
    Paper,
} from "@mui/material";
import DrawIcon from "@mui/icons-material/Draw";
import UndoIcon from "@mui/icons-material/Undo";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import StraightenIcon from "@mui/icons-material/Straighten";
import TouchAppIcon from "@mui/icons-material/TouchApp";
import EditIcon from "@mui/icons-material/Edit";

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
    const pathListenersRef = useRef([]);
    const isDrawingRef = useRef(false);
    const isEditingRef = useRef(false);
    const [isDrawing, setIsDrawing] = useState(false);
    const [points, setPoints] = useState([]);
    const [polygonComplete, setPolygonComplete] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [areaM2, setAreaM2] = useState(null);
    const [showAreaTooltip, setShowAreaTooltip] = useState(false);
    const [mapType, setMapType] = useState("roadmap");
    
    const onChangeRef = useRef(onChange);
    const onPolygonCompleteRef = useRef(onPolygonComplete);

    // Sincronizar initialPoints con el estado local SOLO al montar o cuando cambia significativamente
    const initialPointsRef = useRef(initialPoints);
    
    useEffect(() => {
        // Solo actualizar si realmente hay cambios y no estamos en medio de una edición/dibujo
        if (!isDrawing && !isEditing && initialPoints && initialPoints.length > 0) {
            const validPoints = initialPoints.filter(p => p && isFinite(p.lat) && isFinite(p.lng));
            if (validPoints.length !== points.length || JSON.stringify(validPoints) !== JSON.stringify(points)) {
                setPoints(validPoints);
                setPolygonComplete(validPoints.length >= 3);
                if (validPoints.length >= 3 && googleMapRef.current) {
                    setTimeout(() => {
                        drawPolygonOnMap(validPoints, true);
                        const area = calcularArea(validPoints);
                        setAreaM2(area);
                    }, 100);
                }
            }
        }
    }, [initialPoints]);

    useEffect(() => { 
        onChangeRef.current = onChange; 
        onPolygonCompleteRef.current = onPolygonComplete;
    }, [onChange, onPolygonComplete]);

    // Inicializar el mapa
    useEffect(() => {
        if (!isLoaded || !mapRef.current || googleMapRef.current) return;

        googleMapRef.current = new window.google.maps.Map(mapRef.current, {
            center: { lat: 23.634501, lng: -102.552784 },
            zoom: 6,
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

        const validInitialPoints = initialPoints.filter(p => p && isFinite(p.lat) && isFinite(p.lng));
        if (validInitialPoints.length >= 3) {
            setPoints(validInitialPoints);
            setPolygonComplete(true);
            setTimeout(() => {
                drawPolygonOnMap(validInitialPoints, true);
                const area = calcularArea(validInitialPoints);
                setAreaM2(area);
            }, 100);
        }

        // Cleanup al desmontar
        return () => {
            if (googleMapRef.current) {
                // Limpiar todos los elementos del mapa
                markersRef.current.forEach(m => {
                    if (m && typeof m.setMap === 'function') m.setMap(null);
                });
                if (polygonRef.current && typeof polygonRef.current.setMap === 'function') {
                    polygonRef.current.setMap(null);
                }
                pathListenersRef.current.forEach(l => window.google.maps.event.removeListener(l));
                listenersRef.current.forEach(l => window.google.maps.event.removeListener(l));
            }
        };
    }, [isLoaded]);

    // Mover el mapa cuando cambia la dirección
    useEffect(() => {
        if (!googleMapRef.current) return;
        const lat = parseFloat(latitud);
        const lng = parseFloat(longitud);
        if (!isFinite(lat) || !isFinite(lng)) return;
        googleMapRef.current.panTo({ lat, lng });
        googleMapRef.current.setZoom(17);
    }, [latitud, longitud]);

    useEffect(() => {
        if (!googleMapRef.current) return;
        googleMapRef.current.setMapTypeId(mapType);
    }, [mapType]);

    // Click handler en el mapa - AHORA CORREGIDO
    useEffect(() => {
        if (!isLoaded || !googleMapRef.current) return;

        const map = googleMapRef.current;
        const clickListener = map.addListener("click", (e) => {
            // Usar el estado isDrawing directamente, no la ref
            if (!isDrawing) return;

            const newPoint = { lat: e.latLng.lat(), lng: e.latLng.lng() };

            setPoints((prev) => {
                const updated = [...prev, newPoint];
                updateMapDrawing(updated, false);
                onChangeRef.current?.(updated);
                return updated;
            });
        });

        return () => {
            window.google.maps.event.removeListener(clickListener);
        };
    }, [isLoaded, isDrawing]); // Dependencia en isDrawing, no en la ref

    // Redibujar cuando cambian los puntos
    useEffect(() => {
        if (!isLoaded || !googleMapRef.current) return;
        if (isEditingRef.current) return;
        updateMapDrawing(points, polygonComplete);
    }, [points, polygonComplete, isLoaded]);

    const clearPathListeners = () => {
        pathListenersRef.current.forEach((l) =>
            window.google.maps.event.removeListener(l)
        );
        pathListenersRef.current = [];
    };

    const enableEditing = useCallback(() => {
        if (!polygonRef.current) return;

        polygonRef.current.setEditable(true);
        isEditingRef.current = true;
        setIsEditing(true);

        const path = polygonRef.current.getPath();

        const syncPath = () => {
            const updated = [];
            path.forEach((latLng) => {
                updated.push({ lat: latLng.lat(), lng: latLng.lng() });
            });
            setPoints(updated);
            const area = calcularArea(updated);
            setAreaM2(area);
            onChangeRef.current?.(updated);
            onPolygonCompleteRef.current?.(updated, area);
        };

        const l1 = path.addListener("set_at", syncPath);
        const l2 = path.addListener("insert_at", syncPath);
        const l3 = path.addListener("remove_at", syncPath);

        pathListenersRef.current = [l1, l2, l3];
    }, []);

    const disableEditing = useCallback(() => {
        if (!polygonRef.current) return;
        polygonRef.current.setEditable(false);
        clearPathListeners();
        isEditingRef.current = false;
        setIsEditing(false);
    }, []);

    const clearMapElements = () => {
        markersRef.current.forEach((m) => {
            if (m && typeof m.setMap === 'function') m.setMap(null);
        });
        markersRef.current = [];

        clearPathListeners();

        if (polygonRef.current) {
            if (typeof polygonRef.current.setMap === 'function') {
                polygonRef.current.setMap(null);
            }
            polygonRef.current = null;
        }

        listenersRef.current.forEach((l) => {
            if (l && typeof window.google.maps.event.removeListener === 'function') {
                window.google.maps.event.removeListener(l);
            }
        });
        listenersRef.current = [];
    };

    const updateMapDrawing = (pts, closed) => {
        if (!googleMapRef.current) return;
        
        // Limpiar elementos anteriores ANTES de dibujar nuevos
        clearMapElements();
        
        if (!pts || pts.length === 0) return;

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
                editable: false,
            });
        } else if (pts.length >= 2) {
            polygonRef.current = new window.google.maps.Polyline({
                path: pts,
                strokeColor: COLORS.primary,
                strokeOpacity: 1,
                strokeWeight: 2.5,
                map,
            });

            if (pts.length >= 3 && !closed) {
                const closingLine = new window.google.maps.Polyline({
                    path: [pts[pts.length - 1], pts[0]],
                    strokeColor: COLORS.primary,
                    strokeOpacity: 0.4,
                    strokeWeight: 1.5,
                    icons: [{
                        icon: { path: "M 0,-1 0,1", strokeOpacity: 1, scale: 3 },
                        offset: "0",
                        repeat: "10px",
                    }],
                    map,
                });
                markersRef.current.push(closingLine);
            }
        }

        // Solo mostrar marcadores durante el dibujo activo (polígono abierto)
        if (!closed && pts.length > 0) {
            pts.forEach((pt, i) => {
                const isFirst = i === 0;
                const marker = new window.google.maps.Marker({
                    position: pt,
                    map,
                    icon: {
                        path: window.google.maps.SymbolPath.CIRCLE,
                        scale: isFirst ? 10 : 7,
                        fillColor: isFirst ? (COLORS.accent || "#FF8C42") : COLORS.primary,
                        fillOpacity: 1,
                        strokeColor: "#fff",
                        strokeWeight: 2,
                    },
                    zIndex: isFirst ? 10 : 5,
                });

                if (isFirst && pts.length > 2) {
                    const l = marker.addListener("click", () => {
                        handleFinishDrawing();
                    });
                    listenersRef.current.push(l);
                }

                markersRef.current.push(marker);
            });
        }
    };

    const drawPolygonOnMap = (pts, closed) => {
        updateMapDrawing(pts, closed);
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
        return `${Math.round(m2).toLocaleString("es-MX")} m²`;
    };

    // Acciones de dibujo - CORREGIDAS
    const handleStartDrawing = () => {
        disableEditing();
        isDrawingRef.current = true;
        setIsDrawing(true);
        setPolygonComplete(false);
        setIsEditing(false);
        setAreaM2(null);
        setShowAreaTooltip(false);
        setPoints([]);
        clearMapElements();
        onChangeRef.current?.([]);
        if (googleMapRef.current) {
            googleMapRef.current.setOptions({ draggableCursor: "crosshair" });
        }
    };

    const handleFinishDrawing = useCallback(() => {
        setPoints((prev) => {
            if (prev.length < 3) return prev;
            isDrawingRef.current = false;
            setIsDrawing(false);
            setPolygonComplete(true);
            drawPolygonOnMap(prev, true);
            const area = calcularArea(prev);
            setAreaM2(area);
            setShowAreaTooltip(true);
            onPolygonCompleteRef.current?.(prev, area);
            onChangeRef.current?.(prev);
            if (googleMapRef.current) {
                googleMapRef.current.setOptions({ draggableCursor: "" });
            }
            return prev;
        });
    }, []);

    const handleUndo = () => {
        setPoints((prev) => {
            if (prev.length === 0) return prev;
            const updated = prev.slice(0, -1);
            updateMapDrawing(updated, false);
            onChangeRef.current?.(updated);
            return updated;
        });
    };

    // CLEAR CORREGIDO - Reinicia completamente el estado de dibujo
    const handleClear = () => {
        disableEditing();
        // IMPORTANTE: Resetear TODOS los estados relacionados con dibujo
        isDrawingRef.current = false;
        setIsDrawing(false);
        setPoints([]);
        setPolygonComplete(false);
        setIsEditing(false);
        setAreaM2(null);
        setShowAreaTooltip(false);
        clearMapElements();
        onChangeRef.current?.([]);
        if (googleMapRef.current) {
            googleMapRef.current.setOptions({ draggableCursor: "" });
        }
        // Forzar un pequeño delay para asegurar que el mapa se reinicie correctamente
        setTimeout(() => {
            if (googleMapRef.current) {
                // Pequeño "refresh" visual del mapa
                const center = googleMapRef.current.getCenter();
                googleMapRef.current.panTo(center);
            }
        }, 50);
    };

    const handleToggleEdit = () => {
        if (isEditing) {
            disableEditing();
        } else {
            enableEditing();
        }
    };

    // Render
    return (
        <Box>
            {!readOnly && (
                <Paper
                    elevation={0}
                    sx={{
                        p: 2,
                        mb: 2,
                        borderRadius: 2,
                        bgcolor: `${COLORS.primary}08`,
                        border: `1px solid ${COLORS.primary}20`,
                    }}
                >
                    <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                        <TouchAppIcon sx={{ color: COLORS.primary, fontSize: 24, mt: 0.2 }} />
                        <Box>
                            <Typography sx={{ fontWeight: 600, color: COLORS.textPrimary, fontSize: "0.9rem", mb: 0.5 }}>
                                ¿Cómo dibujar su terreno?
                            </Typography>
                            <Box component="ol" sx={{ m: 0, pl: 2.5, "& li": { color: COLORS.textSecondary, fontSize: "0.84rem", mb: 0.4, lineHeight: 1.5 }, textAlign: "start" }}>
                                <li>Presione el botón <strong>"Empezar a Dibujar"</strong></li>
                                <li>Haga <strong>clic en el mapa</strong> para colocar cada esquina de su terreno</li>
                                <li>Para terminar: haga <strong>clic en el primer punto</strong> (el punto naranja) o presione <strong>"Cerrar Polígono"</strong></li>
                                <li>Use <strong>"Editar Puntos"</strong> para mover, agregar o eliminar vértices del polígono</li>
                            </Box>
                        </Box>
                    </Box>
                </Paper>
            )}

            <Box sx={{ display: "flex", gap: 1, mb: 1.5, flexWrap: "wrap", alignItems: "center" }}>
                {!isDrawing && !polygonComplete && (
                    <Button
                        onClick={handleStartDrawing}
                        variant="contained"
                        startIcon={<DrawIcon />}
                        sx={{ bgcolor: COLORS.primary, textTransform: "none", fontWeight: 600, borderRadius: 2, px: 3, "&:hover": { bgcolor: COLORS.primaryDark } }}
                    >
                        Empezar a Dibujar
                    </Button>
                )}

                {isDrawing && (
                    <>
                        <Chip label={`${points.length} punto${points.length !== 1 ? "s" : ""} colocado${points.length !== 1 ? "s" : ""}`} sx={{ bgcolor: `${COLORS.primary}15`, color: COLORS.primary, fontWeight: 600, height: 36 }} />
                        <Tooltip title="Deshacer último punto">
                            <IconButton onClick={handleUndo} disabled={points.length === 0} sx={{ border: `1px solid ${COLORS.border}`, borderRadius: 2, color: COLORS.textSecondary }}>
                                <UndoIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        {points.length >= 3 && (
                            <Button onClick={handleFinishDrawing} variant="contained" startIcon={<CheckCircleOutlineIcon />} sx={{ bgcolor: COLORS.success, textTransform: "none", fontWeight: 600, borderRadius: 2, "&:hover": { bgcolor: COLORS.primaryDark }, px: 2 }}>
                                Cerrar Polígono
                            </Button>
                        )}
                    </>
                )}

                {polygonComplete && !readOnly && (
                    <Button onClick={handleToggleEdit} variant={isEditing ? "contained" : "outlined"} startIcon={<EditIcon />} sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, px: 2, ...(isEditing ? { bgcolor: COLORS.primary, color: "#fff", "&:hover": { bgcolor: COLORS.primaryDark } } : { color: COLORS.primary, borderColor: `${COLORS.primary}60`, "&:hover": { bgcolor: `${COLORS.primary}08`, borderColor: COLORS.primary } }) }}>
                        {isEditing ? "Terminar Edición" : "Editar Puntos"}
                    </Button>
                )}

                {polygonComplete && !isEditing && !readOnly && (
                    <Button onClick={handleStartDrawing} startIcon={<DrawIcon />} sx={{ color: COLORS.textSecondary, textTransform: "none", fontWeight: 600, borderRadius: 2, border: `1px solid ${COLORS.border}`, "&:hover": { bgcolor: `${COLORS.primary}05` }, px: 2 }}>
                        Redibujar
                    </Button>
                )}

                {(points.length > 0 || polygonComplete) && !readOnly && (
                    <Button onClick={handleClear} startIcon={<DeleteIcon />} sx={{ color: COLORS.error, textTransform: "none", fontWeight: 600, borderRadius: 2, border: `1px solid ${COLORS.error}30`, "&:hover": { bgcolor: `${COLORS.error}08` }, px: 2 }}>
                        Borrar Todo
                    </Button>
                )}

                {polygonComplete && areaM2 !== null && (
                    <Tooltip title="Área calculada con base en las coordenadas del polígono dibujado" placement="top" open={showAreaTooltip} onClose={() => setShowAreaTooltip(false)} onOpen={() => setShowAreaTooltip(true)} arrow>
                        <Chip icon={<StraightenIcon sx={{ fontSize: "18px !important" }} />} label={`Área aprox: ${formatArea(areaM2)}`} onClick={() => setShowAreaTooltip((v) => !v)} sx={{ bgcolor: `${COLORS.success}18`, color: COLORS.success, fontWeight: 700, fontSize: "0.82rem", height: 36, border: `1px solid ${COLORS.success}40`, cursor: "pointer", "& .MuiChip-icon": { color: COLORS.success } }} />
                    </Tooltip>
                )}
            </Box>

            <Box sx={{ borderRadius: 2, overflow: "hidden", border: isDrawing ? `2px solid ${COLORS.primary}` : isEditing ? `2px solid ${COLORS.accent || "#FF8C42"}` : polygonComplete ? `2px solid ${COLORS.success}` : `1px solid ${COLORS.border}`, cursor: isDrawing ? "crosshair" : "default", transition: "border-color 0.3s", position: "relative", height: { xs: 320, sm: 420, md: 480 } }}>
                <Box ref={mapRef} sx={{ width: "100%", height: "100%" }} />

                <Box sx={{ position: "absolute", top: 12, right: 12, zIndex: 10 }}>
                    <Button variant="contained" size="small" onClick={() => setMapType((prev) => prev === "satellite" ? "roadmap" : "satellite")} sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2, bgcolor: "#fff", color: "#333", boxShadow: "0 2px 6px rgba(0,0,0,0.2)", "&:hover": { bgcolor: "#f5f5f5" } }}>
                        {mapType === "satellite" ? "Mapa" : "Satélite"}
                    </Button>
                </Box>

                {!isLoaded && (
                    <Box sx={{ position: "absolute", inset: 0, bgcolor: "#F0F4F0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Typography sx={{ color: COLORS.textSecondary, fontSize: "0.9rem" }}>Cargando mapa…</Typography>
                    </Box>
                )}

                {isDrawing && (
                    <Box sx={{ position: "absolute", top: 12, left: 12, bgcolor: COLORS.primary, color: "#fff", px: 2, py: 0.5, borderRadius: 5, fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 0.8, boxShadow: "0 2px 8px rgba(0,0,0,0.2)", pointerEvents: "none" }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#FF6B6B", animation: "pulse 1.5s infinite", "@keyframes pulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.4 } } }} />
                        Dibujando — Haga clic para agregar puntos
                    </Box>
                )}

                {isEditing && (
                    <Box sx={{ position: "absolute", top: 12, left: 12, bgcolor: COLORS.accent || "#FF8C42", color: "#fff", px: 2, py: 0.5, borderRadius: 5, fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 0.8, boxShadow: "0 2px 8px rgba(0,0,0,0.2)", pointerEvents: "none" }}>
                        <EditIcon sx={{ fontSize: 14 }} />
                        Editando — Arrastre los puntos para ajustar
                    </Box>
                )}

                {polygonComplete && !isEditing && (
                    <Box sx={{ position: "absolute", top: 12, left: 12, bgcolor: COLORS.success, color: "#fff", px: 2, py: 0.5, borderRadius: 5, fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 0.8, boxShadow: "0 2px 8px rgba(0,0,0,0.2)", pointerEvents: "none" }}>
                        <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                        Polígono completado — {points.length} vértices
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default MapaPoligono;