import { useState, useRef, useEffect, useCallback } from 'react';
import JSZip from 'jszip';

import { useAddressAutocomplete } from '../../hooks/useAddressAutocomplete';

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS  (espejo exacto de las CSS vars del HTML)
───────────────────────────────────────────────────────────── */
const C = {
    green: '#1f4434',
    greenDeep: '#163528',
    greenSoft: '#d8d6c7',
    ivory: '#ebe7d8',
    cream: '#faf7ec',
    amber: '#d68b4a',
    amberDeep: '#b87334',
    ink: '#1a1a17',
    inkSoft: '#5a5a55',
    inkMute: '#8a8a82',
    line: 'rgba(31,68,52,0.12)',
    lineSoft: 'rgba(31,68,52,0.06)',
    white: '#ffffff',
    error: '#b03939',
};

/* ─────────────────────────────────────────────────────────────
   KEYFRAMES + GLOBAL STYLES (inyectados una sola vez)
───────────────────────────────────────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  @keyframes kmzBackdropIn { from{opacity:0} to{opacity:1} }
  @keyframes kmzShellIn    { from{opacity:0;transform:translateY(18px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes kmzPanelFade  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes kmzPulse      { 0%,100%{opacity:1} 50%{opacity:.35} }

  .kmz-backdrop { animation: kmzBackdropIn .25s ease; }
  .kmz-shell    { animation: kmzShellIn .35s cubic-bezier(.22,.7,.36,1); }
  .kmz-panel-active { animation: kmzPanelFade .3s ease-out; }

  .kmz-mode-tab:hover     { transform: translateY(-2px); background:#fff !important; }
  .kmz-mode-tab.kmz-tab-active { background:#fff !important; border-color:${C.amber} !important; box-shadow:0 0 0 3px rgba(214,139,74,.12) !important; }
  .kmz-mode-tab.kmz-tab-active::after {
    content:''; position:absolute; bottom:-1.5px; left:50%; transform:translateX(-50%);
    width:24px; height:3px; background:${C.amber}; border-radius:999px 999px 0 0;
  }
  .kmz-mode-tab.kmz-tab-active .kmz-tab-icon { background:${C.amber} !important; color:${C.greenDeep} !important; }

  .kmz-fmt-pill:hover { border-color:${C.green}; color:${C.green}; }
  .kmz-fmt-pill.kmz-fmt-active { background:${C.green}; color:#fff; border-color:${C.green}; }

  .kmz-add-vertex:hover { border-color:${C.amber}; color:${C.amberDeep}; background:rgba(214,139,74,.04); }
  .kmz-vertex-rm:hover  { background:rgba(176,57,57,.08); border-color:rgba(176,57,57,.3); color:${C.error}; }
  .kmz-ocr-upload:hover { border-color:${C.amber}; background:rgba(214,139,74,.03); }
  .kmz-drop-zone:hover  { border-color:${C.amber}; }

  .kmz-submit-primary:hover  { background:${C.greenDeep} !important; transform:translateY(-1px); }
  .kmz-submit-amber:hover    { background:#e29a5a !important; }
  .kmz-submit-disabled       { opacity:.45 !important; cursor:default !important; pointer-events:none; }
  .kmz-cancel:hover          { color:${C.green}; }

  .kmz-map-tool:hover  { background:${C.cream}; border-color:${C.green}; }
  .kmz-map-tool.active { background:${C.amber}; border-color:${C.amber}; color:${C.greenDeep}; }

  .kmz-modal-close:hover { background:${C.greenDeep}; color:${C.cream}; border-color:${C.greenDeep}; }
  .kmz-vertex-input:focus { border-color:${C.amber} !important; background:#fff !important; box-shadow:0 0 0 3px rgba(214,139,74,.08) !important; }
  .kmz-vertex-input::placeholder { color: rgba(0,0,0,0.6); font-weight: 500; }
`;

function injectGlobalCSS() {
    if (document.getElementById('kmz-global-css')) return;
    const style = document.createElement('style');
    style.id = 'kmz-global-css';
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
}

/* ─────────────────────────────────────────────────────────────
   ÍCONOS
───────────────────────────────────────────────────────────── */
const IcoMap = ({ size = 15 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>;
const IcoCoord = ({ size = 15 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M3 12h3M18 12h3M12 3v3M12 18v3" /></svg>;
const IcoDoc = ({ size = 15 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>;
const IcoClose = ({ size = 14 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>;
const IcoArrow = ({ size = 13 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const IcoPlus = ({ size = 13 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>;
const IcoTrash = ({ size = 11 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>;
const IcoSearch = ({ size = 15 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>;
const IcoUpload = ({ size = 22 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>;
const IcoLock = ({ size = 11 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>;
const IcoQ = ({ size = 13 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M9 9a3 3 0 116 0c0 2-3 2-3 5M12 17v.01" /></svg>;
const IcoDot = () => <span style={{ display: 'inline-block', width: 5, height: 5, borderRadius: '50%', background: C.amber, marginRight: 6, verticalAlign: 'middle' }} />;

/* ─────────────────────────────────────────────────────────────
   HELPERS GEOMÉTRICOS
───────────────────────────────────────────────────────────── */
const toRad = d => d * Math.PI / 180;

function calcAreaM2(pts) {
    if (!pts || pts.length < 3) return null;
    if (window.google?.maps?.geometry) {
        return window.google.maps.geometry.spherical.computeArea(
            pts.map(p => new window.google.maps.LatLng(p.lat, p.lng))
        );
    }
    const R = 6371000; let area = 0; const n = pts.length;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += toRad(pts[j].lng - pts[i].lng) *
            (2 + Math.sin(toRad(pts[i].lat)) + Math.sin(toRad(pts[j].lat)));
    }
    return Math.abs(area * R * R / 2);
}

function calcPerimM(pts) {
    if (!pts || pts.length < 2) return null;
    let p = 0;
    for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if (window.google?.maps?.geometry) {
            p += window.google.maps.geometry.spherical.computeDistanceBetween(
                new window.google.maps.LatLng(a.lat, a.lng),
                new window.google.maps.LatLng(b.lat, b.lng)
            );
        } else {
            const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
            const x = Math.sin(dLat / 2) ** 2 +
                Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
            p += 2 * 6371000 * Math.asin(Math.sqrt(x));
        }
    }
    return p;
}

function fmtArea(m2) {
    if (m2 === null || m2 === undefined) return '—';
    if (m2 >= 10000) return `${(m2 / 10000).toFixed(2)} ha`;
    return `${Math.round(m2).toLocaleString('es-MX')} m²`;
}
function fmtPerim(m) {
    if (!m) return '—';
    return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

/* ─────────────────────────────────────────────────────────────
   KMZ GENERATOR
───────────────────────────────────────────────────────────── */
async function generateKMZ(points, name = 'terreno') {
    const coords = [...points, points[0]].map(p => `${p.lng},${p.lat},0`).join('\n                    ');
    const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${name}</name>
    <Style id="s"><LineStyle><color>ff800080</color><width>2</width></LineStyle><PolyStyle><color>44800080</color></PolyStyle></Style>
    <Placemark><name>${name}</name><styleUrl>#s</styleUrl>
      <Polygon><outerBoundaryIs><LinearRing><coordinates>
                    ${coords}
      </coordinates></LinearRing></outerBoundaryIs></Polygon>
    </Placemark>
  </Document>
</kml>`;
    const zip = new JSZip();
    zip.file('doc.kml', kml);
    const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.google-earth.kmz' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${name}.kmz`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ─────────────────────────────────────────────────────────────
   POLYGON PREVIEW (mini SVG)
───────────────────────────────────────────────────────────── */
function PolygonPreview({ points, size = 110 }) {
    if (!points || points.length < 2) {
        return (
            <div style={{
                width: size, height: size, borderRadius: 12, background: C.greenDeep,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(250,247,236,.3)'
            }}>
                <IcoMap size={28} />
            </div>
        );
    }
    const lats = points.map(p => p.lat), lngs = points.map(p => p.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const pad = 12, w = size - pad * 2, h = size - pad * 2;
    const sx = maxLng === minLng ? 1 : w / (maxLng - minLng);
    const sy = maxLat === minLat ? 1 : h / (maxLat - minLat);
    const sc = Math.min(sx, sy);
    const pts = points.map(p => ({ x: pad + (p.lng - minLng) * sc, y: pad + (maxLat - p.lat) * sc }));
    return (
        <svg width={size} height={size} style={{ borderRadius: 12, background: C.greenDeep, display: 'block' }}>
            <polygon points={pts.map(p => `${p.x},${p.y}`).join(' ')}
                fill={`${C.amber}44`} stroke={C.amber} strokeWidth="1.8" />
            {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3" fill={C.amber} />)}
        </svg>
    );
}

/* ─────────────────────────────────────────────────────────────
   PREVIEW CARD
───────────────────────────────────────────────────────────── */
function PreviewCard({ points, label = 'Vista previa' }) {
    const valid = points && points.length >= 3;
    const area = valid ? calcAreaM2(points) : null;
    const perim = valid ? calcPerimM(points) : null;
    return (
        <div style={{
            background: C.cream, border: `1px solid ${C.line}`, borderRadius: 14,
            padding: 18, display: 'flex', alignItems: 'center', gap: 18
        }}>
            <PolygonPreview points={points} />
            <div style={{ flex: 1 }}>
                <div style={{
                    fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: C.amber,
                    letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 8, fontWeight: 700
                }}>
                    ★ {label}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
                    {[
                        ['Superficie', fmtArea(area), null],
                        ['Vértices', valid ? points.length : '—', null],
                        ['Perímetro', fmtPerim(perim), null],
                        ['Cierre', valid ? '✓ ok' : '—', valid ? C.green : null],
                    ].map(([l, v, col]) => (
                        <div key={l}>
                            <div style={{
                                fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
                                color: C.inkMute, letterSpacing: '0.08em', textTransform: 'uppercase',
                                marginBottom: 3, fontWeight: 500
                            }}>{l}</div>
                            <div style={{
                                fontFamily: "'Fraunces',serif", fontWeight: 500, fontSize: 18,
                                color: col || C.greenDeep, letterSpacing: '-0.01em', lineHeight: 1
                            }}>{v}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   TAB 1 — MAPA GOOGLE
───────────────────────────────────────────────────────────── */
function TabMapa({ isLoaded, points, setPoints }) {
    const mapRef = useRef(null);
    const gMapRef = useRef(null);
    const polyRef = useRef(null);
    const markersRef = useRef([]);
    const listsRef = useRef([]);
    const drawRef = useRef(false);
    const [drawing, setDrawing] = useState(false);
    const [complete, setComplete] = useState(false);
    const [search, setSearch] = useState('');
    const [mapType, setMapType] = useState('roadmap');

    useEffect(() => {
        if (!isLoaded || !mapRef.current || gMapRef.current) return;
        gMapRef.current = new window.google.maps.Map(mapRef.current, {
            center: { lat: 20.97, lng: -89.62 }, zoom: 8, mapTypeId: 'roadmap',
            disableDefaultUI: true, zoomControl: true,
            zoomControlOptions: { position: window.google.maps.ControlPosition.RIGHT_BOTTOM },
            gestureHandling: 'greedy',
        });
    }, [isLoaded]);

    useEffect(() => { if (gMapRef.current) gMapRef.current.setMapTypeId(mapType); }, [mapType]);

    useEffect(() => {
        if (!isLoaded || !gMapRef.current) return;
        const listener = gMapRef.current.addListener('click', e => {
            if (!drawRef.current) return;
            const pt = { lat: e.latLng.lat(), lng: e.latLng.lng() };
            setPoints(prev => { const u = [...prev, pt]; redraw(u, false); return u; });
        });
        return () => window.google.maps.event.removeListener(listener);
    }, [isLoaded]);

    // ── Autocomplete ─────────────────────────────────────────────────────────
    const { inputRef: addressInputRef } = useAddressAutocomplete({
        isLoaded,
        onSelect: ({ lat, lng }) => {
            console.log('Selected address coordinates:', { lat, lng });
            if (!gMapRef.current) return;
            gMapRef.current.setCenter({ lat, lng });
            gMapRef.current.setZoom(17);
        },
    });

    const clearMap = () => {
        markersRef.current.forEach(m => typeof m.setMap === 'function' && m.setMap(null));
        markersRef.current = [];
        listsRef.current.forEach(l => window.google.maps.event.removeListener(l));
        listsRef.current = [];
        if (polyRef.current) { polyRef.current.setMap(null); polyRef.current = null; }
    };

    const redraw = (pts, closed) => {
        clearMap(); if (!pts.length || !gMapRef.current) return;
        const map = gMapRef.current;
        if (closed && pts.length >= 3) {
            polyRef.current = new window.google.maps.Polygon({
                paths: pts, strokeColor: C.amber, strokeWeight: 2.5,
                fillColor: C.amber, fillOpacity: .2, map, editable: false,
            });
        } else if (pts.length >= 2) {
            polyRef.current = new window.google.maps.Polyline({ path: pts, strokeColor: C.amber, strokeWeight: 2.5, map });
            if (pts.length >= 3) {
                const dash = new window.google.maps.Polyline({
                    path: [pts[pts.length - 1], pts[0]], strokeColor: C.amber, strokeOpacity: .35, strokeWeight: 1.5, map,
                    icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3 }, repeat: '10px' }],
                });
                markersRef.current.push(dash);
            }
        }
        if (!closed) pts.forEach((pt, i) => {
            const first = i === 0;
            const m = new window.google.maps.Marker({
                position: pt, map,
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE, scale: first ? 10 : 7,
                    fillColor: first ? C.amber : C.green, fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2
                },
                zIndex: first ? 10 : 5,
            });
            if (first && pts.length > 2) {
                listsRef.current.push(m.addListener('click', finish));
            }
            markersRef.current.push(m);
        });
    };

    const start = () => {
        drawRef.current = true; setDrawing(true); setComplete(false);
        setPoints([]); clearMap();
        if (gMapRef.current) gMapRef.current.setOptions({ draggableCursor: 'crosshair' });
    };

    const finish = useCallback(() => {
        setPoints(prev => {
            if (prev.length < 3) return prev;
            drawRef.current = false; setDrawing(false); setComplete(true);
            redraw(prev, true);
            const bounds = new window.google.maps.LatLngBounds();
            prev.forEach(p => bounds.extend(p));
            gMapRef.current?.fitBounds(bounds, { padding: 60 });
            gMapRef.current?.setOptions({ draggableCursor: '' });
            return prev;
        });
    }, []);

    const undo = () => setPoints(prev => { const u = prev.slice(0, -1); redraw(u, false); return u; });

    const reset = () => {
        drawRef.current = false; setDrawing(false); setComplete(false);
        setPoints([]); clearMap();
        gMapRef.current?.setOptions({ draggableCursor: '' });
    };

    const geocode = () => {
        if (!search.trim() || !gMapRef.current) return;
        new window.google.maps.Geocoder().geocode({ address: search }, (results, status) => {
            if (status === 'OK' && results[0]) {
                gMapRef.current.setCenter(results[0].geometry.location);
                gMapRef.current.setZoom(17);
            }
        });
    };

    const MAP_H = 460;

    return (
        <div>
            {/* ── Mapa ── */}
            <div style={{
                background: '#fff', borderRadius: 18, overflow: 'hidden',
                border: `1px solid ${C.line}`, marginBottom: 20, height: MAP_H, position: 'relative'
            }}>
                <div style={{
                    position: 'relative', height: MAP_H,
                    background: `linear-gradient(135deg,#d4d9b8,#c8d4b0)`, overflow: 'hidden',
                    cursor: drawing ? 'crosshair' : 'default'
                }}>

                    <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

                    {!isLoaded && (
                        <div style={{
                            position: 'absolute', inset: 0, background: C.ivory,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: C.inkMute }}>
                                Cargando mapa…
                            </span>
                        </div>
                    )}

                    {/* Search bar */}
                    <div style={{
                        position: 'absolute', top: 14, left: 14, right: 14,
                        background: '#fff', borderRadius: 999, padding: '8px 14px',
                        boxShadow: '0 4px 12px rgba(22,53,40,.12)',
                        display: 'flex', alignItems: 'center', gap: 10, zIndex: 3
                    }}>
                        <span style={{ color: C.inkMute, display: 'flex' }}><IcoSearch /></span>
                        <input
                            ref={addressInputRef}
                            placeholder="Busca tu colonia, calle o referencia"
                            onKeyDown={e => {
                                if (e.key === 'Enter') e.preventDefault();
                            }}
                            style={{
                                flex: 1, border: 'none', outline: 'none',
                                fontFamily: "'Inter',sans-serif", fontSize: 13, color: C.ink, background: 'transparent'
                            }}
                        />
                    </div>

                    {/* Map tools */}
                    <div style={{
                        position: 'absolute', top: 70, right: 14,
                        display: 'flex', flexDirection: 'column', gap: 6, zIndex: 3
                    }}>
                        {[
                            {
                                title: 'Satélite', onClick: () => setMapType(p => p === 'satellite' ? 'roadmap' : 'satellite'),
                                active: mapType === 'satellite',
                                icon: <IcoMap size={14} />
                            },
                            {
                                title: 'Zoom +', onClick: () => gMapRef.current?.setZoom((gMapRef.current.getZoom() || 10) + 1),
                                icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35M11 8v6M8 11h6" /></svg>
                            },
                            {
                                title: 'Zoom -', onClick: () => gMapRef.current?.setZoom((gMapRef.current.getZoom() || 10) - 1),
                                icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35M8 11h6" /></svg>
                            },
                            {
                                title: 'Limpiar', onClick: reset,
                                icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" /></svg>
                            },
                        ].map(t => (
                            <button key={t.title} title={t.title} onClick={t.onClick}
                                className={`kmz-map-tool${t.active ? ' active' : ''}`}
                                style={{
                                    width: 36, height: 36, background: '#fff', border: `1px solid ${C.line}`,
                                    borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', transition: 'all .2s', color: C.green
                                }}>
                                {t.icon}
                            </button>
                        ))}
                    </div>

                    {/* Bottom hint */}
                    {!complete && (
                        <div style={{
                            position: 'absolute', bottom: 14, left: 14,
                            background: 'rgba(22,53,40,.88)', color: C.cream,
                            padding: '8px 14px', borderRadius: 999,
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 10,
                            letterSpacing: '0.08em', textTransform: 'uppercase', zIndex: 3,
                            display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600
                        }}>
                            <span style={{
                                width: 6, height: 6, background: C.amber, borderRadius: '50%',
                                display: 'inline-block', animation: 'kmzPulse 2s ease-in-out infinite'
                            }} />
                            {drawing ? 'Haz clic para marcar vértices' : 'Click para marcar vértices'}
                        </div>
                    )}
                    {complete && (
                        <div style={{
                            position: 'absolute', bottom: 14, left: 14,
                            background: C.green, color: '#fff',
                            padding: '8px 14px', borderRadius: 999,
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 10,
                            letterSpacing: '0.08em', textTransform: 'uppercase', zIndex: 3,
                            display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600
                        }}>
                            ✓ Polígono completado
                        </div>
                    )}

                    {/* Vertex counter */}
                    {points.length > 0 && (
                        <div style={{
                            position: 'absolute', bottom: 14, right: 14,
                            background: C.amber, color: C.greenDeep,
                            padding: '6px 12px', borderRadius: 999,
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 10,
                            fontWeight: 700, letterSpacing: '0.06em', zIndex: 3
                        }}>
                            {points.length} / vértices
                        </div>
                    )}
                </div>
            </div>

            {/* ── Controles ── */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: points.length >= 3 ? 20 : 0 }}>
                {!drawing && !complete && (
                    <button onClick={start}
                        style={{
                            background: C.green, color: '#fff', border: 'none', borderRadius: 999,
                            padding: '10px 20px', fontFamily: "'Inter',sans-serif", fontSize: 13,
                            fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all .2s'
                        }}>
                        ✏ Empezar a Dibujar
                    </button>
                )}
                {drawing && <>
                    <span style={{
                        background: `${C.green}15`, color: C.green, padding: '6px 14px',
                        borderRadius: 999, fontFamily: "'JetBrains Mono',monospace", fontSize: 11,
                        fontWeight: 600, letterSpacing: '0.04em'
                    }}>
                        {points.length} punto{points.length !== 1 ? 's' : ''}
                    </span>
                    <button onClick={undo} disabled={!points.length}
                        style={{
                            background: '#fff', border: `1px solid ${C.line}`, borderRadius: 999,
                            padding: '7px 16px', fontFamily: "'Inter',sans-serif", fontSize: 12,
                            fontWeight: 500, cursor: 'pointer', color: C.inkSoft, opacity: points.length ? 1 : .5
                        }}>
                        ↩ Deshacer
                    </button>
                    {points.length >= 3 && (
                        <button onClick={finish}
                            style={{
                                background: C.amber, color: C.greenDeep, border: 'none', borderRadius: 999,
                                padding: '8px 18px', fontFamily: "'Inter',sans-serif", fontSize: 13,
                                fontWeight: 600, cursor: 'pointer', transition: 'all .2s'
                            }}>
                            ✓ Cerrar Polígono
                        </button>
                    )}
                </>}
                {complete && <>
                    <button onClick={start}
                        style={{
                            background: `${C.green}12`, color: C.green, border: `1px solid ${C.line}`,
                            borderRadius: 999, padding: '7px 16px', fontFamily: "'Inter',sans-serif",
                            fontSize: 12, fontWeight: 500, cursor: 'pointer'
                        }}>
                        ✏ Redibujar
                    </button>
                    <button onClick={reset}
                        style={{
                            background: '#fff', border: `1px solid rgba(176,57,57,.25)`,
                            color: C.error, borderRadius: 999, padding: '7px 16px',
                            fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 500, cursor: 'pointer'
                        }}>
                        Borrar todo
                    </button>
                </>}
            </div>

            {/* ── Preview ── */}
            {points.length >= 3 && <PreviewCard points={points} label="Vista previa" />}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   TAB 2 — COORDENADAS
───────────────────────────────────────────────────────────── */
const EMPTY = () => ({ lat: '', lng: '' });
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

function parseDMS(s) {
    const m = s.match(/(\d+)[°\s]+(\d+)['\s]+(\d+(?:\.\d+)?)["\s]*([NSEWnsew])/);
    if (!m) return NaN;
    const d = +m[1] + +m[2] / 60 + +m[3] / 3600;
    return (m[4].toUpperCase() === 'S' || m[4].toUpperCase() === 'W') ? -d : d;
}

function TabCoordenadas({ points, setPoints }) {
    const [fmt, setFmt] = useState('decimal');
    const [rows, setRows] = useState([EMPTY(), EMPTY(), EMPTY(), EMPTY()]);
    const [errs, setErrs] = useState([]);

    const PH = {
        decimal: { lat: '21.13892', lng: '-89.51420' },
        dms: { lat: "21°08'20\"N", lng: "89°30'51\"W" },
        utm: { lat: 'Northing · 2320000', lng: 'Easting · 340000' },
    };

    useEffect(() => {
        const parsed = []; const e = [];
        rows.forEach((row, i) => {
            let lat = NaN, lng = NaN;
            if (fmt === 'decimal') { lat = parseFloat(row.lat); lng = parseFloat(row.lng); }
            else if (fmt === 'dms') { lat = parseDMS(row.lat.trim()); lng = parseDMS(row.lng.trim()); }
            else { lat = parseFloat(row.lat); lng = parseFloat(row.lng); }
            if (isFinite(lat) && isFinite(lng)) parsed.push({ lat, lng });
            else if (row.lat || row.lng) e.push(i);
        });
        setErrs(e); setPoints(parsed);
    }, [rows, fmt]);

    const upd = (i, f, v) => setRows(p => { const n = [...p]; n[i] = { ...n[i], [f]: v }; return n; });

    return (
        <div>
            {/* Coords section box */}
            <div style={{ background: '#fff', borderRadius: 18, border: `1px solid ${C.line}`, padding: 24, marginBottom: 20 }}>

                {/* Help banner */}
                <div style={{
                    background: C.cream, border: `1px solid ${C.line}`,
                    borderLeft: `3px solid ${C.amber}`, borderRadius: '0 12px 12px 0',
                    padding: '14px 18px', marginBottom: 22, display: 'flex', gap: 12, alignItems: 'flex-start'
                }}>
                    <div style={{
                        width: 26, height: 26, borderRadius: '50%',
                        background: 'rgba(214,139,74,.15)', color: C.amberDeep,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <IcoQ />
                    </div>
                    <div style={{
                        fontFamily: "'Fraunces',serif", fontStyle: 'italic',
                        fontSize: 13, color: C.ink, lineHeight: 1.5, textAlign: 'left'
                    }}>
                        Captura cada vértice de tu terreno en orden (sentido horario o antihorario). Encuentra estos datos en tu{' '}
                        <em style={{ color: C.amberDeep, fontWeight: 500 }}>chepina catastral</em>, plano oficial o escritura.
                    </div>
                </div>

                {/* Format pills */}
                <div style={{
                    display: 'flex', gap: 8, marginBottom: 22, paddingBottom: 22,
                    borderBottom: `1px solid ${C.lineSoft}`, alignItems: 'center', flexWrap: 'wrap'
                }}>
                    <span style={{
                        fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: C.inkMute,
                        letterSpacing: '0.1em', textTransform: 'uppercase', marginRight: 4
                    }}>Formato:</span>
                    {[
                        { id: 'decimal', label: "Decimal · 21.1389°" },
                        { id: 'dms', label: "G° M' S\" · 21°08'20\"" },
                        { id: 'utm', label: 'UTM' },
                    ].map(f => (
                        <button key={f.id} onClick={() => setFmt(f.id)}
                            className={`kmz-fmt-pill${fmt === f.id ? ' kmz-fmt-active' : ''}`}
                            style={{
                                padding: '7px 14px', borderRadius: 999, border: `1px solid ${C.line}`,
                                background: fmt === f.id ? C.green : C.cream, color: fmt === f.id ? '#fff' : C.inkSoft,
                                fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 500,
                                cursor: 'pointer', transition: 'all .2s'
                            }}>
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Vertex rows */}
                <div style={{ marginBottom: 16 }}>
                    {rows.map((row, i) => (
                        <div key={i} style={{
                            display: 'grid', gridTemplateColumns: '36px 1fr 1fr 32px',
                            gap: 10, alignItems: 'center', padding: '7px 0'
                        }}>
                            <div style={{
                                width: 32, height: 32, borderRadius: '50%', background: C.amber,
                                color: C.greenDeep, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontWeight: 500, fontSize: 13, flexShrink: 0
                            }}>
                                {ROMAN[i] || i + 1}
                            </div>
                            <input value={row.lat} onChange={e => upd(i, 'lat', e.target.value)}
                                placeholder={PH[fmt].lat} className="kmz-vertex-input"
                                style={{
                                    background: C.cream, border: `1px solid ${errs.includes(i) ? C.error : C.line}`,
                                    borderRadius: 10, padding: '10px 12px', fontFamily: "'Inter',sans-serif",
                                    fontSize: 13, color: C.ink, outline: 'none', transition: 'all .2s', width: '100%'
                                }}
                            />
                            <input value={row.lng} onChange={e => upd(i, 'lng', e.target.value)}
                                placeholder={PH[fmt].lng} className="kmz-vertex-input"
                                style={{
                                    background: C.cream, border: `1px solid ${errs.includes(i) ? C.error : C.line}`,
                                    borderRadius: 10, padding: '10px 12px', fontFamily: "'Inter',sans-serif",
                                    fontSize: 13, color: C.ink, outline: 'none', transition: 'all .2s', width: '100%'
                                }}
                            />
                            <button onClick={() => rows.length > 3 && setRows(p => p.filter((_, j) => j !== i))}
                                className="kmz-vertex-rm"
                                style={{
                                    width: 30, height: 30, borderRadius: '50%', background: 'transparent',
                                    border: `1px solid ${C.line}`, color: C.inkMute, cursor: rows.length > 3 ? 'pointer' : 'default',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    opacity: rows.length > 3 ? 1 : .35, transition: 'all .2s'
                                }}>
                                <IcoTrash />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Add vertex */}
                <button onClick={() => setRows(p => [...p, EMPTY()])}
                    className="kmz-add-vertex"
                    style={{
                        width: '100%', background: 'transparent', border: `1.5px dashed ${C.line}`,
                        color: C.green, padding: 12, borderRadius: 12, fontFamily: "'Inter',sans-serif",
                        fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .2s',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 18
                    }}>
                    <IcoPlus /> Agregar otro vértice
                </button>

                {errs.length > 0 && (
                    <p style={{
                        fontFamily: "'Inter',sans-serif", fontSize: 12,
                        color: C.error, marginBottom: 14
                    }}>
                        ⚠ Algunos valores no son coordenadas válidas.
                    </p>
                )}

                {/* Preview inside coords box */}
                {points.length >= 3 && <PreviewCard points={points} label="Polígono calculado" />}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   TAB 3 — DOCUMENTO (OCR / próximamente)
───────────────────────────────────────────────────────────── */
function TabDocumento() {
    return (
        <div>
            {/* Promo banner */}
            <div style={{
                background: `linear-gradient(135deg,${C.greenDeep},#0a1f17)`,
                color: C.cream, borderRadius: 18, padding: 28, position: 'relative',
                overflow: 'hidden', marginBottom: 20
            }}>
                <div style={{
                    position: 'absolute', top: -30, right: -30, width: 160, height: 160,
                    background: 'radial-gradient(circle,rgba(214,139,74,.18),transparent 70%)', pointerEvents: 'none'
                }} />
                <div style={{
                    display: 'grid', gridTemplateColumns: '1fr auto', gap: 24,
                    alignItems: 'center', position: 'relative', zIndex: 2
                }}>
                    <div>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8,
                            background: 'rgba(214,139,74,.2)', border: `1px solid rgba(214,139,74,.4)`,
                            color: C.amber, padding: '6px 12px', borderRadius: 999,
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 10,
                            letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 14
                        }}>
                            ★ Asistido por IA
                        </div>
                        <h3 style={{
                            fontFamily: "'Fraunces',serif", fontWeight: 500, fontSize: 26, textAlign: 'left',
                            color: C.cream, lineHeight: 1.15, marginBottom: 10, letterSpacing: '-0.01em'
                        }}>
                            Sube tu documento,{' '}
                            <em style={{ fontStyle: 'italic', color: C.amber }}>nosotros lo digitalizamos</em>.
                        </h3>
                        <p style={{ fontSize: 13, color: 'rgba(250,247,236,.7)', lineHeight: 1.55, maxWidth: 360, textAlign: 'left' }}>
                            Nuestro modelo de visión extraerá automáticamente coordenadas, medidas y
                            orientación de tu chepina catastral, plano oficial o escritura. Entrega en menos de 5 minutos.
                        </p>
                    </div>
                    <div style={{
                        background: 'rgba(250,247,236,.06)', border: `1px solid rgba(250,247,236,.15)`,
                        borderRadius: 14, padding: '18px 22px', textAlign: 'center', minWidth: 130
                    }}>
                        <div style={{
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
                            color: 'rgba(250,247,236,.5)', letterSpacing: '0.1em', textTransform: 'uppercase',
                            marginBottom: 6, fontWeight: 500
                        }}>Costo único</div>
                        <div style={{
                            fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontWeight: 500,
                            fontSize: 36, color: C.amber, lineHeight: 1, marginBottom: 4,
                            letterSpacing: '-0.02em'
                        }}>$ 49</div>
                        <div style={{
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
                            color: 'rgba(250,247,236,.5)', letterSpacing: '0.1em', textTransform: 'uppercase'
                        }}>MXN</div>
                    </div>
                </div>
            </div>

            {/* Upload zone */}
            <div className="kmz-ocr-upload"
                style={{
                    background: '#fff', border: `2px dashed ${C.line}`, borderRadius: 18,
                    padding: '36px 24px', textAlign: 'center', cursor: 'pointer',
                    transition: 'all .2s', marginBottom: 20
                }}>
                <div style={{
                    width: 56, height: 56, borderRadius: '50%', background: C.cream,
                    color: C.green, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 16, border: `1px solid ${C.line}`
                }}>
                    <IcoUpload size={22} />
                </div>
                <div style={{
                    fontFamily: "'Fraunces',serif", fontWeight: 500, fontSize: 18,
                    color: C.ink, marginBottom: 6, letterSpacing: '-0.005em'
                }}>
                    Arrastra tu chepina o plano aquí
                </div>
                <div style={{
                    fontFamily: "'JetBrains Mono',monospace", fontSize: 10,
                    color: C.inkMute, letterSpacing: '0.08em', textTransform: 'uppercase'
                }}>
                    JPG · PNG · PDF · Hasta 10MB
                </div>
            </div>

            {/* Coming soon overlay note */}
            <div style={{
                background: `${C.greenDeep}08`, border: `1px solid ${C.line}`,
                borderRadius: 12, padding: '14px 18px', textAlign: 'center'
            }}>
                <p style={{
                    fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontSize: 15,
                    color: C.inkSoft, margin: 0
                }}>
                    Esta función estará disponible <em style={{ color: C.amberDeep, fontWeight: 500 }}>próximamente</em>.
                    Por ahora, usa las opciones gratuitas.
                </p>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────
   COMPONENTE PRINCIPAL
───────────────────────────────────────────────────────────── */
export default function GeneradorKMZModal({ open, onClose, isLoaded = false }) {
    const [tab, setTab] = useState('mapa');
    const [points, setPoints] = useState([]);
    const [nombre, setNombre] = useState('');
    const [success, setSuccess] = useState(false);

    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);

    window.addEventListener('resize', onResize);

    return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => { injectGlobalCSS(); }, []);

    // Cerrar con ESC
    useEffect(() => {
        if (!open) return;
        const handler = e => { if (e.key === 'Escape') handleClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [open]);

    // Bloquear scroll del body
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    const handleClose = () => {
        setPoints([]); setNombre(''); setSuccess(false); setTab('mapa');
        onClose?.();
    };

    const handleTabChange = t => { setTab(t); setPoints([]); setSuccess(false); };

    const canGenerate = points.length >= 3;

    const handleGenerate = async () => {
        if (!canGenerate) return;
        await generateKMZ(points, nombre.trim() || 'terreno-landora');
        setSuccess(true);
    };

    if (!open) return null;

    /* ── Datos de tabs ── */
    const TABS = [
        {
            id: 'mapa', Icon: IcoMap, pill: 'Gratis', paidColor: false,
            title: 'Marcar en el', titleEm: 'mapa',
            desc: 'Busca tu terreno y traza el polígono click a click.'
        },
        {
            id: 'coords', Icon: IcoCoord, pill: 'Gratis', paidColor: false,
            title: 'Tengo', titleEm: 'coordenadas',
            desc: 'Captura los vértices de tu chepina o plano catastral.'
        },
        {
            id: 'doc', Icon: IcoDoc, pill: '$ 49 MXN', paidColor: true,
            title: 'Foto del', titleEm: 'documento',
            desc: 'Sube tu chepina o plano. Lo digitalizamos por ti.'
        },
    ];

    const isOcr = tab === 'doc';

    const footerInfo = {
        mapa: <>Tu polígono se convertirá en <em style={{ color: C.amberDeep, fontWeight: 500 }}>KMZ</em> y se descargará al confirmar.</>,
        coords: <>Validaremos el cierre y generaremos un archivo <em style={{ color: C.amberDeep, fontWeight: 500 }}>KMZ válido</em>.</>,
        doc: <>Pago seguro vía Stripe. Tarjeta guardada para servicios <em style={{ color: C.amberDeep, fontWeight: 500 }}>Concierge</em> futuros.</>,
    };

    return (
        <>
            {/* ── Backdrop ── */}
            <div
                className="kmz-backdrop"
                onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
                style={{
                    position: 'fixed', inset: 0, background: 'rgba(13,31,23,.72)',
                    backdropFilter: 'blur(8px)', zIndex: 1200, overflowY: 'auto',
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                    padding: '40px 20px'
                }}
            >
                {/* ── Shell ── */}
                <div className="kmz-shell"
                    style={{
                        background: C.ivory, borderRadius: 28, width: '100%', maxWidth: 920,
                        position: 'relative', overflow: 'hidden', margin: 'auto 0',
                        boxShadow: '0 32px 80px rgba(13,31,23,.4)'
                    }}>

                    {/* Close */}
                    <button onClick={handleClose} className="kmz-modal-close"
                        style={{
                            position: 'absolute', top: 20, right: 20, width: 38, height: 38,
                            borderRadius: '50%', background: C.cream, border: `1px solid ${C.line}`,
                            color: C.ink, cursor: 'pointer', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', zIndex: 10, transition: 'all .2s'
                        }}>
                        <IcoClose />
                    </button>

                    {/* ── HEADER ── */}
                    <div style={{ background: C.greenDeep, padding: '40px 48px 32px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{
                            position: 'absolute', top: -40, right: -40, width: 200, height: 200,
                            background: 'radial-gradient(circle,rgba(214,139,74,.18),transparent 70%)', pointerEvents: 'none'
                        }} />
                        <div style={{
                            fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: C.amber,
                            letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 14,
                            fontWeight: 600, position: 'relative', zIndex: 2, textAlign: 'left'
                        }}>
                            ★ GENERADOR DE POLÍGONO · KMZ
                        </div>
                        <h1 style={{
                            fontFamily: "'Fraunces',serif", fontWeight: 500, fontSize: 'clamp(26px,3.5vw,38px)',
                            lineHeight: 1.08, color: C.cream, letterSpacing: '-0.02em', marginBottom: 12,
                            position: 'relative', zIndex: 2, textAlign: 'left'
                        }}>
                            Tu terreno ya existe.{' '}
                            <em style={{ fontStyle: 'italic', color: C.amber }}>Solo necesitamos sus coordenadas.</em>
                        </h1>
                        <p style={{
                            fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontSize: 16,
                            color: 'rgba(250,247,236,.72)', maxWidth: 560, lineHeight: 1.5,
                            position: 'relative', zIndex: 2, textAlign: 'left'
                        }}>
                            Tres caminos para convertir lo que tengas — chepina, plano catastral o documento — en un archivo que podamos valuar.
                        </p>
                    </div>

                    {/* ── MODE TABS ── */}
                    <div style={{
                        display: isMobile ? 'flex' : 'grid',
                        gridTemplateColumns: isMobile ? undefined : 'repeat(3,1fr)',
                        overflowX: isMobile ? 'auto' : 'visible',
                        gap: 12,
                        padding: isMobile ? '20px 16px 0' : '28px 48px 0',
                    }}>
                        {TABS.map(t => (
                            <button key={t.id} onClick={() => handleTabChange(t.id)}
                                className={`kmz-mode-tab${tab === t.id ? ' kmz-tab-active' : ''}`}
                                style={{
                                    background: C.cream, border: `1.5px solid ${C.line}`, borderRadius: 18,
                                    padding: '20px 18px', cursor: 'pointer', textAlign: 'left', flex: isMobile ? '0 0 85%' : undefined,
                                    transition: 'all .2s', position: 'relative', display: 'block', width: '100%'
                                }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                                    <div className="kmz-tab-icon"
                                        style={{
                                            width: 32, height: 32, borderRadius: 9, background: C.greenSoft,
                                            color: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            flexShrink: 0, transition: 'all .2s'
                                        }}>
                                        <t.Icon size={15} />
                                    </div>
                                    <span style={{
                                        marginLeft: 'auto',
                                        background: t.paidColor ? 'rgba(214,139,74,.18)' : 'rgba(42,100,71,.1)',
                                        color: t.paidColor ? C.amberDeep : C.green,
                                        padding: '3px 8px', borderRadius: 999,
                                        fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
                                        fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase'
                                    }}>
                                        {t.pill}
                                    </span>
                                </div>
                                <div style={{
                                    fontFamily: "'Fraunces',serif", fontWeight: 500, fontSize: 15,
                                    color: C.ink, lineHeight: 1.2, letterSpacing: '-0.005em', marginBottom: 5
                                }}>
                                    {t.title} <em style={{ fontStyle: 'italic', color: C.green }}>{t.titleEm}</em>
                                </div>
                                <div style={{
                                    fontSize: 11, color: C.inkSoft, lineHeight: 1.45,
                                    fontFamily: "'Inter',sans-serif"
                                }}>
                                    {t.desc}
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* ── PANELS ── */}
                    <div style={{ padding: '32px 48px 40px' }}>
                        <div className="kmz-panel-active">
                            {tab === 'mapa' && <TabMapa isLoaded={isLoaded} points={points} setPoints={setPoints} />}
                            {tab === 'coords' && <TabCoordenadas points={points} setPoints={setPoints} />}
                            {tab === 'doc' && <TabDocumento />}
                        </div>

                        {/* Success banner */}
                        {success && (
                            <div style={{
                                marginTop: 16, background: `rgba(31,68,52,.08)`,
                                border: `1px solid rgba(31,68,52,.25)`, borderRadius: 12,
                                padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10
                            }}>
                                <div style={{
                                    width: 24, height: 24, borderRadius: '50%', background: C.green,
                                    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                    fontSize: 13, fontWeight: 700
                                }}>✓</div>
                                <div>
                                    <p style={{
                                        margin: 0, fontSize: 13, fontWeight: 600, color: C.green,
                                        fontFamily: "'Inter',sans-serif"
                                    }}>¡Archivo KMZ generado con éxito!</p>
                                    <p style={{
                                        margin: '2px 0 0', fontSize: 12, color: C.inkSoft,
                                        fontFamily: "'Inter',sans-serif"
                                    }}>
                                        Revisa tu carpeta de descargas. Ya puedes subirlo en el formulario de valuación.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── FOOTER ── */}
                    <div style={{
                        borderTop: `1px solid ${C.line}`, padding: '22px 48px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: 16, background: C.cream, flexWrap: 'wrap'
                    }}>

                        <div style={{
                            fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontSize: 14,
                            color: C.inkSoft, flex: 1, minWidth: 200
                        }}>
                            {footerInfo[tab]}
                        </div>

                        {/* Nombre del archivo */}
                        {canGenerate && !isOcr && (
                            <input value={nombre} onChange={e => setNombre(e.target.value)}
                                placeholder="Nombre del archivo (opcional)"
                                style={{
                                    border: `1px solid ${C.line}`, borderRadius: 12, padding: '9px 14px',
                                    fontSize: 12.5, fontFamily: "'Inter',sans-serif", color: C.ink,
                                    background: '#fff', outline: 'none', width: 220
                                }} />
                        )}

                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <button onClick={handleClose} className="kmz-cancel"
                                style={{
                                    background: 'transparent', color: C.inkSoft, border: 'none',
                                    padding: '12px 20px', borderRadius: 999,
                                    fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 500,
                                    cursor: 'pointer', transition: 'color .2s'
                                }}>
                                Cancelar
                            </button>

                            {!isOcr ? (
                                <button
                                    onClick={handleGenerate}
                                    disabled={!canGenerate}
                                    className={`kmz-submit-primary${!canGenerate ? ' kmz-submit-disabled' : ''}`}
                                    style={{
                                        background: C.green, color: '#fff', border: 'none',
                                        padding: '13px 26px', borderRadius: 999,
                                        fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 600,
                                        cursor: canGenerate ? 'pointer' : 'default',
                                        transition: 'all .2s', display: 'inline-flex', alignItems: 'center', gap: 8
                                    }}>
                                    {success ? '↓ Descargar de nuevo' : 'Generar KMZ'} <IcoArrow />
                                </button>
                            ) : (
                                <button disabled
                                    style={{
                                        background: C.amber, color: C.greenDeep, border: 'none',
                                        padding: '13px 26px', borderRadius: 999,
                                        fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 600,
                                        cursor: 'default', opacity: .5,
                                        display: 'inline-flex', alignItems: 'center', gap: 8
                                    }}>
                                    Próximamente <IcoArrow />
                                </button>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}