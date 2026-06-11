import { useEffect, useRef, useState, useMemo } from 'react';
import {
    MapOutlined,
    RefreshRounded,
    HourglassEmptyRounded,
    AccessTimeRounded,
    SearchRounded,
    LocationOnOutlined,
    AttachMoneyRounded,
    StraightenRounded,
    ErrorOutlineRounded,
    FilterAltRounded,
    ClearRounded,
    DownloadRounded,
} from '@mui/icons-material';
import L from 'leaflet';
import { usePropiedadesMapaStore } from '../../store/usePropiedadesMapaStore';
import * as XLSX from 'xlsx';

window.L = L;

import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

// ── Constantes ────────────────────────────────────────────────────────────────
const MERIDA_CENTER = [20.9674, -89.5926];
const ZOOM_INICIAL = 11;

// ── Estilos inline (sin MUI, consistente con el design system de Landora) ─────
const styles = {
    wrapper: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        height: '100%',
        fontFamily: '"DM Sans", sans-serif',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
    },
    titleRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    title: {
        fontSize: '1.1rem',
        fontWeight: 700,
        color: '#1A1A1A',
        margin: 0,
    },
    badge: {
        background: 'rgba(45,107,82,0.12)',
        color: '#1A4A3A',
        borderRadius: '20px',
        padding: '2px 10px',
        fontSize: '0.78rem',
        fontWeight: 600,
    },
    controls: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
    },
    btnRefresh: {
        background: '#1A4A3A',
        color: '#FAFAF0',
        border: 'none',
        borderRadius: '50px',
        padding: '8px 18px',
        fontSize: '0.82rem',
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'background 0.2s',
    },
    btnRefreshDisabled: {
        background: '#9CA3AF',
        cursor: 'not-allowed',
    },
    legendRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        fontSize: '0.75rem',
        color: '#6B7280',
    },
    legendItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
    },
    legendDot: (color) => ({
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: color,
        flexShrink: 0,
    }),
    filtersSection: {
        background: '#F9FAFB',
        borderRadius: '16px',
        padding: '16px 20px',
        border: '1px solid rgba(26,74,58,0.10)',
        marginTop: '8px',
    },
    filtersTitle: {
        fontSize: '0.85rem',
        fontWeight: 600,
        color: '#1A4A3A',
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
    },
    filtersGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '16px',
    },
    filterGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },
    filterLabel: {
        fontSize: '0.7rem',
        fontWeight: 600,
        color: '#4B5563',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    },
    select: {
        padding: '8px 12px',
        borderRadius: '10px',
        border: '1px solid #E5E7EB',
        fontSize: '0.85rem',
        fontFamily: '"DM Sans", sans-serif',
        background: '#fff',
        cursor: 'pointer',
        transition: 'all 0.2s',
        color: '#1A1A1A',
        appearance: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
    },
    filterButtons: {
        display: 'flex',
        gap: '12px',
        justifyContent: 'flex-end',
    },
    btnClear: {
        background: '#fff',
        color: '#6B7280',
        border: '1px solid #E5E7EB',
        borderRadius: '50px',
        padding: '8px 18px',
        fontSize: '0.82rem',
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s',
    },
    btnDownload: {
        background: '#1A4A3A',
        color: '#FAFAF0',
        border: 'none',
        borderRadius: '50px',
        padding: '8px 18px',
        fontSize: '0.82rem',
        fontWeight: 600,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'background 0.2s',
    },
    mapCard: {
        borderRadius: '16px',
        border: '1px solid rgba(26,74,58,0.10)',
        boxShadow: '0 2px 8px rgba(26,74,58,0.06)',
        overflow: 'hidden',
        flexGrow: 1,
        minHeight: '520px',
        background: '#fff',
        position: 'relative',
    },
    mapContainer: {
        width: '100%',
        height: '100%',
        minHeight: '520px',
    },
    overlay: {
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(244,245,232,0.82)',
        zIndex: 999,
        gap: '12px',
        backdropFilter: 'blur(2px)',
    },
    spinner: {
        width: 36,
        height: 36,
        border: '3px solid rgba(26,74,58,0.15)',
        borderTop: '3px solid #1A4A3A',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
    },
    overlayText: {
        fontSize: '0.9rem',
        color: '#1A4A3A',
        fontWeight: 600,
        fontFamily: '"DM Sans", sans-serif',
    },
    errorBox: {
        background: '#FEF2F2',
        border: '1px solid #FECACA',
        borderRadius: '10px',
        padding: '12px 16px',
        color: '#B91C1C',
        fontSize: '0.85rem',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    infoBar: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        fontSize: '0.75rem',
        color: '#9CA3AF',
        flexWrap: 'wrap',
    },
    filteredBadge: {
        background: '#E0F2FE',
        color: '#0369A1',
        borderRadius: '20px',
        padding: '2px 10px',
        fontSize: '0.7rem',
        fontWeight: 600,
    },
};

// ── Componente principal ──────────────────────────────────────────────────────
export default function PropiedadesMapaPage() {
    const { propiedades, total, loading, error, lastFetch, refetch } =
        usePropiedadesMapaStore();

    const mapRef = useRef(null);
    const mapDivRef = useRef(null);
    const clusterRef = useRef(null);

    // Estado para los filtros
    const [filters, setFilters] = useState({
        estado: '',
        municipio: '',
        cp: '',
        colonia: '',
    });

    // ── Obtener valores únicos para los selects desde la data ──
    const uniqueValues = useMemo(() => {
        if (!propiedades.length) {
            return { estados: [], municipios: [], cps: [], colonias: [] };
        }

        // Filtrar valores nulos/vacíos y obtener únicos
        const estados = [...new Set(propiedades.map(p => p.estado).filter(v => v && v.trim()))].sort();
        const municipios = [...new Set(propiedades.map(p => p.municipio).filter(v => v && v.trim()))].sort();
        const cps = [...new Set(propiedades.map(p => p.cp).filter(v => v && v.toString().trim()))].sort();
        const colonias = [...new Set(propiedades.map(p => p.colonia).filter(v => v && v.trim()))].sort();

        return { estados, municipios, cps, colonias };
    }, [propiedades]);

    // ── Propiedades filtradas ──
    const filteredPropiedades = useMemo(() => {
        if (!propiedades.length) return [];

        let filtered = [...propiedades];

        if (filters.estado) {
            filtered = filtered.filter(p => p.estado === filters.estado);
        }
        if (filters.municipio) {
            filtered = filtered.filter(p => p.municipio === filters.municipio);
        }
        if (filters.cp) {
            filtered = filtered.filter(p => p.cp && p.cp.toString() === filters.cp);
        }
        if (filters.colonia) {
            filtered = filtered.filter(p => p.colonia === filters.colonia);
        }

        return filtered;
    }, [propiedades, filters]);

    // ── Limpiar filtros ──
    const handleClearFilters = () => {
        setFilters({
            estado: '',
            municipio: '',
            cp: '',
            colonia: '',
        });
    };

    // ── Descargar Excel ──
    const handleDownloadExcel = () => {
        if (!filteredPropiedades.length) {
            alert('No hay datos para descargar con los filtros actuales');
            return;
        }

        // Preparar datos para Excel (seleccionar columnas relevantes)
        const excelData = filteredPropiedades.map(p => ({
            'ID': p.id_propiedades,
            'Estado': p.estado || '',
            'Municipio': p.municipio || '',
            'Código Postal': p.cp || '',
            'Colonia': p.colonia || '',
            'Calle': p.calle || '',
            'Latitud': p.lat,
            'Longitud': p.lon,
            'Precio (MXN)': p.precio || 0,
            'Superficie (m²)': p.superficie || '',
            'Frente (m)': p.frente || '',
            'Fondo (m)': p.fondo || '',
            'Fecha Alta': p.dfecha_alta || '',
        }));

        const ws = XLSX.utils.json_to_sheet(excelData);
        
        // Ajustar ancho de columnas (opcional)
        ws['!cols'] = [
            { wch: 10 }, // ID
            { wch: 15 }, // Estado
            { wch: 20 }, // Municipio
            { wch: 12 }, // CP
            { wch: 25 }, // Colonia
            { wch: 30 }, // Calle
            { wch: 12 }, // Lat
            { wch: 12 }, // Lon
            { wch: 15 }, // Precio
            { wch: 15 }, // Superficie
            { wch: 10 }, // Frente
            { wch: 10 }, // Fondo
            { wch: 12 }, // Fecha
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Propiedades');

        // Nombre del archivo con fecha y filtros
        const fecha = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        let nombreArchivo = `propiedades_${filteredPropiedades.length}_propiedades_${fecha}.xlsx`;
        
        XLSX.writeFile(wb, nombreArchivo);
    };

    // ── 1. Fetch inicial ────────────────────────────────────────────────────────
    useEffect(() => {
        const fetchData = async () => {
            const { fetchPropiedades } = usePropiedadesMapaStore.getState();
            await fetchPropiedades();
        };
        fetchData();
    }, []);

    // ── 2. Inicializar mapa (una sola vez) ────────────────────────────────────
    useEffect(() => {
        if (mapRef.current || !mapDivRef.current) return;

        const map = L.map(mapDivRef.current, {
            center: MERIDA_CENTER,
            zoom: ZOOM_INICIAL,
            zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
            maxZoom: 19,
        }).addTo(map);

        const clusterGroup = L.markerClusterGroup({
            maxClusterRadius: 60,
            iconCreateFunction(cluster) {
                const count = cluster.getChildCount();
                let size = 46;
                let bgColor = '#E53535';
                
                if (count >= 100) {
                    size = 54;
                    bgColor = '#B91C1C';
                } else if (count >= 50) {
                    size = 50;
                    bgColor = '#DC2626';
                } else if (count >= 20) {
                    size = 46;
                    bgColor = '#E53535';
                } else if (count >= 10) {
                    size = 42;
                    bgColor = '#F97316';
                } else {
                    size = 38;
                    bgColor = '#FB923C';
                }
                
                return L.divIcon({
                    html: `<div style="
                        width: ${size}px;
                        height: ${size}px;
                        background: ${bgColor};
                        border: 3px solid #fff;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: #fff;
                        font-weight: 700;
                        font-size: ${count > 99 ? '0.75rem' : count > 9 ? '0.85rem' : '0.9rem'};
                        font-family: 'DM Sans', sans-serif;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.25);
                        transition: all 0.2s ease;
                    ">${count}</div>`,
                    className: 'marker-cluster-custom',
                    iconSize: [size, size],
                    iconAnchor: [size / 2, size / 2],
                });
            },
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: true,
            zoomToBoundsOnClick: true,
            maxClusterRadius: 80,
            disableClusteringAtZoom: 18,
        });

        map.addLayer(clusterGroup);
        mapRef.current = map;
        clusterRef.current = clusterGroup;

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // ── 3. Poblar clusters con los datos FILTRADOS ───────────────────────────────
    useEffect(() => {
        if (!mapRef.current || !clusterRef.current) return;

        // Limpiar clusters existentes
        clusterRef.current.clearLayers();

        // Si no hay propiedades filtradas, no agregar nada
        if (!filteredPropiedades.length) return;

        // Agregar markers al cluster usando filteredPropiedades
        filteredPropiedades.forEach(({ id_propiedades, lat, lon, municipio, colonia, precio, superficie }) => {
            if (!lat || !lon || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
                console.warn(`Coordenadas inválidas para propiedad ${id_propiedades}:`, { lat, lon });
                return;
            }

            const marker = L.circleMarker([lat, lon], {
                radius: 8,
                fillColor: '#E53535',
                color: '#fff',
                weight: 2,
                fillOpacity: 0.9,
                interactive: true,
            });

            const precioFmt = precio
                ? `$${Number(precio).toLocaleString('es-MX', {
                    maximumFractionDigits: 0
                })}`
                : 'Precio no disponible';

            const supFmt = superficie
                ? `${Number(superficie).toLocaleString('es-MX', {
                    maximumFractionDigits: 0
                })} m²`
                : 'Superficie no disponible';

            const municipioFmt = municipio || 'Municipio no disponible';
            const coloniaFmt = colonia || 'Colonia no disponible';

            const ubicacion = colonia || municipio || 'Ubicación no disponible';

            marker.bindPopup(`
                <div style="
                    font-family: 'DM Sans', sans-serif;
                    min-width: 240px;
                    max-width: 320px;
                    padding: 4px;
                ">

                    <!-- HEADER -->
                    <div style="
                        margin-bottom: 14px;
                    ">
                        <h3 style="
                            margin: 0;
                            color: #1A4A3A;
                            font-size: 1.05rem;
                            font-weight: 700;
                            line-height: 1.3;
                        ">
                            ${ubicacion}
                        </h3>

                        <div style="
                            display:flex;
                            align-items:center;
                            gap:8px;
                            margin-top:8px;
                            color:#6B7280;
                            font-size:0.85rem;
                        ">
                            <svg xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="currentColor"
                                viewBox="0 0 24 24">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                            </svg>

                            <span>
                                ${municipioFmt} • ${coloniaFmt}
                            </span>
                        </div>
                    </div>

                    <!-- PRECIO -->
                    <div style="
                        background: linear-gradient(135deg, #1A4A3A 0%, #2D6B52 100%);
                        border-radius: 14px;
                        padding: 14px 16px;
                        margin-bottom: 12px;
                        color: white;
                    ">
                        <div style="
                            font-size: 0.72rem;
                            opacity: 0.8;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                            margin-bottom: 4px;
                        ">
                            Precio estimado
                        </div>

                        <div style="
                            font-size: 1.35rem;
                            font-weight: 700;
                            line-height: 1.2;
                        ">
                            ${precioFmt}
                        </div>
                    </div>

                    <!-- SUPERFICIE -->
                    <div style="
                        background: #F3F4F6;
                        border-radius: 12px;
                        padding: 12px 14px;
                        display:flex;
                        align-items:center;
                        gap:10px;
                    ">
                        <div style="
                            color:#1A4A3A;
                            display:flex;
                            align-items:center;
                            flex-shrink:0;
                        ">
                            <svg xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                fill="currentColor"
                                viewBox="0 0 24 24">
                                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm2.92 2.33H5v-.92l8.06-8.06.92.92L5.92 19.58z"/>
                            </svg>
                        </div>

                        <div>
                            <div style="
                                font-size: 0.72rem;
                                color: #6B7280;
                                text-transform: uppercase;
                                letter-spacing: 0.4px;
                                margin-bottom: 2px;
                            ">
                                Superficie
                            </div>

                            <div style="
                                color:#1A4A3A;
                                font-size:1rem;
                                font-weight:700;
                            ">
                                ${supFmt}
                            </div>
                        </div>
                    </div>

                    ${
                        id_propiedades ? `
                            <div style="
                                margin-top:12px;
                                font-size:0.72rem;
                                color:#9CA3AF;
                                text-align:right;
                            ">
                                Propiedad #${id_propiedades}
                            </div>
                        ` : ''
                    }

                </div>
            `, {
                maxWidth: 340,
                className: 'custom-popup'
            });

            clusterRef.current.addLayer(marker);
        });

        // Ajustar el mapa para mostrar todos los puntos filtrados
        if (clusterRef.current.getLayers().length > 0) {
            const bounds = clusterRef.current.getBounds();
            if (bounds.isValid()) {
                mapRef.current.fitBounds(bounds, { padding: [50, 50] });
            }
        }
    }, [filteredPropiedades]);

    const lastFetchStr = lastFetch
        ? new Date(lastFetch).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
        : null;

    const hasActiveFilters = filters.estado || filters.municipio || filters.cp || filters.colonia;

    return (
        <>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

            <div style={styles.wrapper}>

                {/* ── Header ──────────────────────────────────────────────────────── */}
                <div style={styles.header}>
                    <div style={styles.titleRow}>
                        <MapOutlined sx={{ fontSize: 22, color: '#1A4A3A' }} />
                        <h2 style={styles.title}>Mapa de Cobertura para el Motor de Valuación Landora</h2>
                        {total > 0 && (
                            <span style={styles.badge}>{total.toLocaleString('es-MX')} propiedades</span>
                        )}
                    </div>

                    <div style={styles.controls}>
                        <div style={styles.legendRow}>
                            <div style={styles.legendItem}>
                                <div style={styles.legendDot('#FB923C')} />
                                <span>1-9</span>
                            </div>
                            <div style={styles.legendItem}>
                                <div style={styles.legendDot('#F97316')} />
                                <span>10-19</span>
                            </div>
                            <div style={styles.legendItem}>
                                <div style={styles.legendDot('#E53535')} />
                                <span>20-49</span>
                            </div>
                            <div style={styles.legendItem}>
                                <div style={styles.legendDot('#DC2626')} />
                                <span>50-99</span>
                            </div>
                            <div style={styles.legendItem}>
                                <div style={styles.legendDot('#B91C1C')} />
                                <span>100+</span>
                            </div>
                        </div>

                        <button
                            style={{
                                ...styles.btnRefresh,
                                ...(loading ? styles.btnRefreshDisabled : {}),
                            }}
                            onClick={refetch}
                            disabled={loading}
                        >
                            {loading ? (
                                <HourglassEmptyRounded style={{ fontSize: 18 }} />
                            ) : (
                                <RefreshRounded style={{ fontSize: 18 }} />
                            )}
                            Actualizar
                        </button>
                    </div>
                </div>

                {/* ── FILTROS (debajo del título) ─────────────────────────────────── */}
                <div style={styles.filtersSection}>
                    <div style={styles.filtersTitle}>
                        <FilterAltRounded sx={{ fontSize: 18 }} />
                        Filtrar propiedades
                        {hasActiveFilters && (
                            <span style={styles.filteredBadge}>
                                Filtros activos: {filteredPropiedades.length} propiedades
                            </span>
                        )}
                    </div>
                    
                    <div style={styles.filtersGrid}>
                        {/* Estado */}
                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Estado</label>
                            <select
                                style={styles.select}
                                value={filters.estado}
                                onChange={(e) => setFilters({ ...filters, estado: e.target.value, municipio: '' })} // Reset municipio al cambiar estado
                            >
                                <option value="">Todos los estados</option>
                                {uniqueValues.estados.map(estado => (
                                    <option key={estado} value={estado}>{estado}</option>
                                ))}
                            </select>
                        </div>

                        {/* Municipio (dependiente de Estado) */}
                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Municipio</label>
                            <select
                                style={styles.select}
                                value={filters.municipio}
                                onChange={(e) => setFilters({ ...filters, municipio: e.target.value })}
                                disabled={!filters.estado && uniqueValues.municipios.length > 50} // Opcional: deshabilitar si hay muchos sin filtro
                            >
                                <option value="">Todos los municipios</option>
                                {uniqueValues.municipios
                                    .filter(muni => !filters.estado || propiedades.some(p => p.estado === filters.estado && p.municipio === muni))
                                    .map(municipio => (
                                        <option key={municipio} value={municipio}>{municipio}</option>
                                    ))}
                            </select>
                        </div>

                        {/* Código Postal */}
                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Código Postal</label>
                            <select
                                style={styles.select}
                                value={filters.cp}
                                onChange={(e) => setFilters({ ...filters, cp: e.target.value })}
                            >
                                <option value="">Todos los CP</option>
                                {uniqueValues.cps.map(cp => (
                                    <option key={cp} value={cp}>{cp}</option>
                                ))}
                            </select>
                        </div>

                        {/* Colonia */}
                        <div style={styles.filterGroup}>
                            <label style={styles.filterLabel}>Colonia</label>
                            <select
                                style={styles.select}
                                value={filters.colonia}
                                onChange={(e) => setFilters({ ...filters, colonia: e.target.value })}
                            >
                                <option value="">Todas las colonias</option>
                                {uniqueValues.colonias
                                    .filter(col => {
                                        // Filtrar colonias según estado y municipio seleccionados
                                        if (filters.estado || filters.municipio) {
                                            return propiedades.some(p => 
                                                p.colonia === col &&
                                                (!filters.estado || p.estado === filters.estado) &&
                                                (!filters.municipio || p.municipio === filters.municipio)
                                            );
                                        }
                                        return true;
                                    })
                                    .map(colonia => (
                                        <option key={colonia} value={colonia}>{colonia}</option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    <div style={styles.filterButtons}>
                        <button style={styles.btnClear} onClick={handleClearFilters}>
                            <ClearRounded sx={{ fontSize: 16 }} />
                            Limpiar filtros
                        </button>
                        <button style={styles.btnDownload} onClick={handleDownloadExcel}>
                            <DownloadRounded sx={{ fontSize: 16 }} />
                            Descargar Excel ({filteredPropiedades.length})
                        </button>
                    </div>
                </div>

                {/* ── Error ───────────────────────────────────────────────────────── */}
                {error && (
                    <div style={styles.errorBox}>
                        <ErrorOutlineRounded sx={{ fontSize: 18 }} />
                        {error}
                    </div>
                )}

                {/* ── Mapa ────────────────────────────────────────────────────────── */}
                <div style={styles.mapCard}>
                    {loading && !propiedades.length && (
                        <div style={styles.overlay}>
                            <div style={styles.spinner} />
                            <p style={styles.overlayText}>Cargando propiedades…</p>
                        </div>
                    )}
                    <div ref={mapDivRef} style={styles.mapContainer} />
                </div>

                {/* ── Info bar ────────────────────────────────────────────────────── */}
                <div style={styles.infoBar}>
                    {lastFetchStr && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <AccessTimeRounded style={{ fontSize: 16 }} />
                            Última actualización: {lastFetchStr}
                        </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <SearchRounded style={{ fontSize: 16 }} />
                        {filteredPropiedades.length.toLocaleString('es-MX')} de {total.toLocaleString('es-MX')} propiedades mostradas
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <LocationOnOutlined style={{ fontSize: 16 }} />
                        Los clusters muestran el número de propiedades en cada zona
                    </span>
                    {hasActiveFilters && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#1A4A3A' }}>
                            <FilterAltRounded style={{ fontSize: 16 }} />
                            Filtros aplicados
                        </span>
                    )}
                </div>
            </div>
        </>
    );
}