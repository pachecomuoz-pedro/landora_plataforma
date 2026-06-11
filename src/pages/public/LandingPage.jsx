import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@mui/material';
import { Link, useNavigate  } from 'react-router-dom';
import { Helmet } from "react-helmet";
import JSZip from 'jszip';
import { useJsApiLoader } from '@react-google-maps/api';
import './index.css';

import Layout from '../../layouts/layout';
import CapitalDeImpacto from '../../components/CapitalDeImpacto';
import GeneradorKMZModal from '../../components/GeneradorKMZModal';
import LandoraFooter from '../../components/footer';

import { useAddressAutocomplete } from '../../hooks/useAddressAutocomplete';
import { obtenerNoticiasPublicas } from '../../api/administrador/noticiasApi';

/* ── Icons (inline SVG — no extra dependency) ── */
const IconGrid = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
    </svg>
);

const IconUpload = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
);

const IconArrow = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
    </svg>
);

const IconUsers = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

const IconShield = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
);

const IconBuilding = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
);

const IconStar = () => (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
);

/* ── Data ── */
const HOW_STEPS = [
    { num: '01', title: 'Registra tu terreno',     desc: 'Sube archivos KML/KMZ o ingresa la ubicación manual.' },
    { num: '02', title: 'Validación técnica',       desc: 'Cruzamos datos de catastro y fuentes oficiales.' },
    { num: '03', title: 'Inteligencia Territorial', desc: 'Algoritmos de pricing basados en mercado real.' },
    { num: '04', title: 'Conexión Estratégica',     desc: 'Vinculamos tu activo con inversionistas reales.' },
];

const AUDIENCES = [
    { Icon: IconUsers,    title: 'Propietarios',   desc: 'Optimiza el valor real de tu tierra y atrae inversión calificada.' },
    { Icon: IconShield,   title: 'Valuadores',     desc: 'Herramientas técnicas para análisis profesional y reportes automatizados.' },
    { Icon: IconBuilding, title: 'Inversionistas', desc: 'Descubre oportunidades con fundamentos reales y ROI proyectado.' },
];

/* ── Skeleton card ── */
const SkeletonCard = () => (
    <article className="landora-news-card">
        <div className="landora-news-card__cover"
            style={{ backgroundColor: '#d8dfc8', minHeight: 200 }} />
        <div className="landora-news-card__body">
            <div style={{ height: 12, backgroundColor: '#d8dfc8', borderRadius: 4, marginBottom: 8, width: '40%' }} />
            <div style={{ height: 14, backgroundColor: '#d8dfc8', borderRadius: 4, marginBottom: 6 }} />
            <div style={{ height: 12, backgroundColor: '#d8dfc8', borderRadius: 4, width: '80%' }} />
        </div>
    </article>
);

/* ════════════════════════════════════════════════════════
   COMPONENT
   ════════════════════════════════════════════════════════ */
export default function LandoraPage() {
    const [form, setForm] = useState({ nombre: '', contacto: '' });
    const [noticias, setNoticias]               = useState([]);
    const [loadingNoticias, setLoadingNoticias] = useState(true);
    const navigate = useNavigate();

    // ── Estado del hero eval ──
    const [heroFile, setHeroFile]       = useState(null);
    const [heroNombre, setHeroNombre]   = useState('');
    const [heroDireccion, setHeroDireccion] = useState('');
    const [heroStep, setHeroStep]       = useState('form'); // 'form' | 'loading' | 'result'
    const [heroArea, setHeroArea]       = useState(null);
    const [loadingStep, setLoadingStep] = useState(0);
    const [dragOver, setDragOver]       = useState(false);
    const fileInputRef = useRef(null);

    const [openKMZ, setOpenKMZ] = useState(false);

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries: ['places', 'geometry'],
    });

    const LOADING_STEPS = [
        'Leyendo archivo KML/KMZ',
        'Validando polígono del terreno',
        'Cruzando datos de catastro',
        'Calculando área estimada',
    ];

    useEffect(() => {
        obtenerNoticiasPublicas().then(res => {
            if (res.success) setNoticias(res.data);
            setLoadingNoticias(false);
        });
    }, []);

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

    // ── Parsear KML string → área en m² ──
    const calcAreaFromKML = (kmlString) => {
        const parser = new DOMParser();
        const kml = parser.parseFromString(kmlString, 'text/xml');
        const coords = kml.querySelector('coordinates');
        if (!coords) return null;

        const points = coords.textContent.trim().split(/\s+/).map(p => {
            const [lng, lat] = p.split(',').map(Number);
            return { lat, lng };
        }).filter(p => !isNaN(p.lat) && !isNaN(p.lng));

        if (points.length < 3) return null;

        // Fórmula de Shoelace con corrección esférica (resultado en m²)
        const R = 6371000;
        const toRad = (d) => d * Math.PI / 180;
        let area = 0;
        const n = points.length;
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            area += toRad(points[j].lng - points[i].lng) *
                (2 + Math.sin(toRad(points[i].lat)) + Math.sin(toRad(points[j].lat)));
        }
        return Math.abs(area * R * R / 2);
    };

    // ── Leer archivo KML o KMZ ──
    const parseFile = async (file) => {
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext === 'kml') {
            const text = await file.text();
            return calcAreaFromKML(text);
        }
        if (ext === 'kmz') {
            const zip = await JSZip.loadAsync(file);
            const kmlFile = Object.values(zip.files).find(f => f.name.endsWith('.kml'));
            if (!kmlFile) return null;
            const text = await kmlFile.async('string');
            return calcAreaFromKML(text);
        }
        return null;
    };

    const handleFileChange = (file) => {
        if (!file) return;
        const ext = file.name.split('.').pop().toLowerCase();
        if (!['kml', 'kmz'].includes(ext)) return; // ignorar otros tipos
        setHeroFile(file);
    };

    const handleAnalizar = async () => {
        setHeroStep('loading');
        setLoadingStep(0);

        // Parsear área real del archivo si existe
        let area = null;
        if (heroFile) area = await parseFile(heroFile);

        // Simular pasos con delays
        for (let i = 0; i < LOADING_STEPS.length; i++) {
            setLoadingStep(i);
            await new Promise(r => setTimeout(r, 800 + Math.random() * 500));
        }
        setLoadingStep(LOADING_STEPS.length); // todos done

        await new Promise(r => setTimeout(r, 300));
        setHeroArea(area);
        setHeroStep('result');
    };

    const handleVerResultado = async () => {
        const leadData = {
            nombre_terreno: heroNombre,
            direccion: heroDireccion,
            area_m2: heroArea,
        };

        // Guardar en localStorage como respaldo
        localStorage.setItem('landora_lead', JSON.stringify(leadData));

        // Guardar en backend (endpoint que crearás)
        // await guardarLead(leadData); // Para guardar en Django en Lead

        navigate('/registro', { state: leadData });
    };

    const formatArea = (m2) => {
        if (!m2) return '—';
        if (m2 >= 10000) return `${(m2 / 10000).toFixed(2)} ha`;
        return `${Math.round(m2).toLocaleString('es-MX')} m²`;
    };

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = (e) => {
        e.preventDefault();
        alert(`Solicitud enviada para: ${form.nombre || 'Sin nombre'}`);
    };

    return (
        <div className="landora-root">
            <Helmet><title>Landora</title></Helmet>

            <Layout />
            <CapitalDeImpacto />
            <GeneradorKMZModal open={openKMZ} onClose={() => setOpenKMZ(false)} isLoaded={isLoaded} />

            {/* ── HERO ── */}
            <main>
                <section className="landora-hero" id="hero">
                    <div style={{ textAlign: "start" }}>
                        <div className="landora-hero__badge animate-fade-up">
                            <span className="landora-hero__badge-dot" />
                            <IconStar />
                            Proptech de Clase Mundial
                        </div>
                        <h1 className="landora-hero__title animate-fade-up animate-delay-1">
                            Valuación inteligente de tierra basada en{' '}
                            <em>datos reales.</em>
                        </h1>
                        <p className="landora-hero__subtitle animate-fade-up animate-delay-2">
                            Plataforma especializada en análisis territorial, pricing dinámico
                            y conexión estratégica entre propietarios e inversionistas.
                        </p>
                        <div className="landora-hero__ctas animate-fade-up animate-delay-3">
                            <Button variant="contained" color="primary" size="large" component={Link} to="/login">
                                Solicitar Avalúo
                            </Button>
                            <Button variant="outlined" color="primary" size="large" component={Link} to="/login">
                                Explorar Oportunidades
                            </Button>
                        </div>
                    </div>

                    <div className="landora-eval-card animate-fade-up animate-delay-2">
                        <div className="landora-eval-card__label">
                            <span className="landora-eval-card__label-dot" />
                            Certeza Territorial
                        </div>
                        <h2 className="landora-eval-card__title">Evalúa Tu Terreno Ahora</h2>

                        {/* ── PASO 1: Form ── */}
                        {heroStep === 'form' && (
                            <>
                                {/* Dropzone */}
                                <div
                                    className={`landora-dropzone${dragOver ? ' landora-dropzone--active' : ''}`}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                    onDragLeave={() => setDragOver(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setDragOver(false);
                                        handleFileChange(e.dataTransfer.files[0]);
                                    }}
                                    onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".kml,.kmz"
                                        style={{ display: 'none' }}
                                        onChange={(e) => handleFileChange(e.target.files[0])}
                                    />
                                    <div className="landora-dropzone__icon">
                                        {heroFile
                                            ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                            : <IconUpload />
                                        }
                                    </div>
                                    {heroFile ? (
                                        <>
                                            <p className="landora-dropzone__main" style={{ color: '#4ade80' }}>
                                                {heroFile.name}
                                            </p>
                                            <p className="landora-dropzone__sub">Clic para cambiar archivo</p>
                                        </>
                                    ) : (
                                        <>
                                            <p className="landora-dropzone__main">Arrastra tu archivo aquí</p>
                                            <p className="landora-dropzone__sub">Solo KML o KMZ</p>
                                        </>
                                    )}
                                </div>

                                <a href="#" class="drop-help-link" onClick={() => setOpenKMZ(true)}>
                                    ¿No tienes archivo KMZ? <em>Genera uno aquí</em> →
                                </a>

                                {/* Campos */}
                                <div className="landora-eval-card__fields">
                                    <div className="landora-eval-card__field">
                                        <label htmlFor="hero-nombre">Nombre del Terreno</label>
                                        <input
                                            id="hero-nombre" type="text" placeholder="Ej. Lote Jurca"
                                            value={heroNombre}
                                            onChange={(e) => setHeroNombre(e.target.value)}
                                        />
                                    </div>
                                    <div className="landora-eval-card__field">
                                        <label htmlFor="hero-direccion">Direccion</label>
                                        <input
                                            id="hero-direccion" type="text" placeholder=""
                                            ref={addressInputRef}
                                            value={heroDireccion}
                                            onChange={(e) => setHeroDireccion(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button
                                    className="landora-eval-card__cta"
                                    disabled={!heroFile && !heroNombre.trim()}
                                    onClick={handleAnalizar}
                                >
                                    Obtener Valuación Gratuita <IconArrow />
                                </button>
                            </>
                        )}

                        {/* ── PASO 2: Loading ── */}
                        {heroStep === 'loading' && (
                            <div style={{ padding: '8px 0' }}>
                                <ul style={{ listStyle: 'none', padding: 0, marginBottom: 16 }}>
                                    {LOADING_STEPS.map((label, i) => {
                                        const done = i < loadingStep;
                                        const active = i === loadingStep;
                                        return (
                                            <li key={i} style={{
                                                display: 'flex', alignItems: 'center', gap: 10,
                                                fontSize: 13, padding: '5px 0',
                                                color: done ? '#4ade80' : active ? '#fff' : 'rgba(255,255,255,0.4)',
                                                transition: 'color 0.3s',
                                            }}>
                                                {done ? (
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                        <circle cx="8" cy="8" r="7" fill="#4ade80" stroke="#4ade80" />
                                                        <polyline points="4.5,8 7,10.5 11.5,5.5" stroke="#1B4332" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                                    </svg>
                                                ) : active ? (
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: 'landora-spin 0.8s linear infinite' }}>
                                                        <circle cx="8" cy="8" r="7" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                                                        <path d="M8 1a7 7 0 0 1 7 7" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                                                    </svg>
                                                ) : (
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                                                    </svg>
                                                )}
                                                {label}
                                            </li>
                                        );
                                    })}
                                </ul>
                                {/* Barra de progreso */}
                                <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 5, overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%', background: '#4ade80', borderRadius: 99,
                                        width: `${(loadingStep / LOADING_STEPS.length) * 100}%`,
                                        transition: 'width 0.4s ease',
                                    }} />
                                </div>
                            </div>
                        )}

                        {/* ── PASO 3: Resultado bloqueado ── */}
                        {heroStep === 'result' && (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                                    {/* Superficie — visible */}
                                    <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 12px' }}>
                                        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.45)', marginBottom: 3 }}>
                                            Superficie
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>
                                            {formatArea(heroArea)}
                                        </div>
                                    </div>
                                    {/* Zonificación — visible */}
                                    <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 12px' }}>
                                        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.45)', marginBottom: 3 }}>
                                            Zonificación
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>Habitacional</div>
                                    </div>
                                    {/* Valor estimado — bloqueado */}
                                    <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 12px' }}>
                                        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.45)', marginBottom: 3 }}>
                                            Valor estimado
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', filter: 'blur(5px)', userSelect: 'none' }}>
                                            $4,200,000
                                        </div>
                                    </div>
                                    {/* Precio m² — bloqueado */}
                                    <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 12px' }}>
                                        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.45)', marginBottom: 3 }}>
                                            Precio / m²
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', filter: 'blur(5px)', userSelect: 'none' }}>
                                            $2,800 MXN
                                        </div>
                                    </div>
                                </div>

                                <div style={{
                                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                                    borderRadius: 10, padding: 14, textAlign: 'center', marginBottom: 14,
                                }}>
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 6 }}>
                                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5 }}>
                                        Tu análisis está listo. Inicia sesión para ver el valor estimado completo y el reporte de tu terreno.
                                    </p>
                                </div>

                                <button
                                    className="landora-eval-card__cta"
                                    onClick={() => handleVerResultado()}
                                >
                                    Ver mi resultado completo <IconArrow />
                                </button>
                            </>
                        )}
                    </div>
                </section>

                {/* ── HOW IT WORKS ── */}
                <section className="landora-how" id="inteligencia">
                    <div className="landora-how__inner">
                        <div className="landora-how__header">
                            <h2 className="landora-how__title">Cómo funciona Landora</h2>
                            <p className="landora-how__subtitle">Análisis estratégico en pasos simples</p>
                        </div>
                        <div className="landora-how__steps">
                            {HOW_STEPS.map((step) => (
                                <div key={step.num} className="landora-step">
                                    <div className="landora-step__number">{step.num}</div>
                                    <h3 className="landora-step__title">{step.title}</h3>
                                    <p className="landora-step__desc">{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── SOLUTIONS ── */}
                <section className="landora-solutions" id="soluciones">
                    <div className="landora-solutions__inner">
                        <div className="landora-solutions__header">
                            <div>
                                <h2 className="landora-solutions__title">
                                    Soluciones para cada actor del ecosistema territorial
                                </h2>
                                <p className="landora-solutions__desc">
                                    Herramientas diseñadas para maximizar la toma de decisiones basada en datos.
                                </p>
                            </div>
                            <Button variant="outlined" color="secondary" size="large">
                                Ir a Dashboard
                            </Button>
                        </div>
                        <div className="landora-solutions__cards">
                            {AUDIENCES.map(({ Icon, title, desc }) => (
                                <article key={title} className="landora-audience-card">
                                    <div className="landora-audience-card__icon"><Icon /></div>
                                    <h3 className="landora-audience-card__title">{title}</h3>
                                    <p className="landora-audience-card__desc">{desc}</p>
                                    <a href="#" className="landora-audience-card__link">
                                        Conocer más <IconArrow />
                                    </a>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            {/* ── NEWS ── */}
            <section className="landora-news" id="estratos">
                <div className="landora-news__inner">
                    <div className="landora-news__header">
                        <div>
                            <span className="landora-news__eyebrow">Estratos</span>
                            <h2 className="landora-news__title">El conocimiento profundo de la tierra yucateca, su historia, su naturaleza y su valor.</h2>
                        </div>
                        <a href="#" className="landora-news__all">Ver todas <IconArrow /></a>
                    </div>

                    <div className="landora-news__grid">
                        {loadingNoticias ? (
                            [1, 2, 3].map(i => <SkeletonCard key={i} />)
                        ) : noticias.length === 0 ? (
                            <p style={{
                                gridColumn: '1 / -1', textAlign: 'center',
                                color: '#9CA3AF', padding: '2rem 0',
                                fontFamily: '"DM Sans", sans-serif',
                            }}>
                                No hay noticias disponibles por el momento.
                            </p>
                        ) : (
                            noticias.map((n) => (
                                <article
                                    key={n.id}
                                    className="landora-news-card"
                                    onClick={() => window.open(n.enlace, '_blank', 'noopener,noreferrer')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {/* ── Cover con imagen + overlay ── */}
                                    <div
                                        className="landora-news-card__cover"
                                        style={{
                                            backgroundImage: `url(${n.imagen_url})`,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            backgroundRepeat: 'no-repeat',
                                            position: 'relative',
                                            minHeight: 200,
                                        }}
                                    >
                                        {/* Overlay degradado verde oscuro → transparente */}
                                        <div style={{
                                            position: 'absolute',
                                            inset: 0,
                                            background: 'linear-gradient(to top, rgba(15,45,34,0.92) 0%, rgba(26,74,58,0.55) 55%, rgba(26,74,58,0.08) 100%)',
                                            borderRadius: 'inherit',
                                        }} />

                                        {/* Tag ámbar — solo texto, sin fondo */}
                                        <span
                                            className="landora-news-card__tag"
                                            style={{
                                                position: 'relative',
                                                zIndex: 1,
                                                backgroundColor: 'transparent',
                                                color: '#FAFAF0',
                                                fontFamily: '"DM Sans", sans-serif',
                                                fontWeight: 700,
                                                fontSize: '0.72rem',
                                                letterSpacing: '0.1em',
                                                textTransform: 'uppercase',
                                                padding: 0,
                                                borderRadius: 0,
                                            }}
                                        >
                                            {n.tag}
                                        </span>

                                        {/* Título crema */}
                                        <h3
                                            className="landora-news-card__cover-title"
                                            style={{
                                                position: 'relative',
                                                zIndex: 1,
                                                color: '#FAFAF0',
                                                fontFamily: '"Fraunces", Georgia, serif',
                                                textShadow: '0 1px 6px rgba(0,0,0,0.35)',
                                                margin: 0,
                                            }}
                                        >
                                            {n.titulo}
                                        </h3>
                                    </div>

                                    {/* ── Body ── */}
                                    <div className="landora-news-card__body">
                                        {n.subtitulo && (
                                            <p style={{
                                                fontSize: '0.8rem',
                                                color: '#2D6B52',
                                                fontStyle: 'italic',
                                                fontWeight: 500,
                                                marginBottom: '0.4rem',
                                                fontFamily: '"DM Sans", sans-serif',
                                            }}>
                                                {n.subtitulo}
                                            </p>
                                        )}
                                        <p className="landora-news-card__desc">{n.descripcion}</p>
                                    </div>
                                </article>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="landora-footer">
                <div className="landora-footer__inner">
                    <a href="/" className="landora-footer__logo">
                        <span style={{
                            width: 30, height: 30,
                            backgroundColor: 'var(--color-dark-green)',
                            borderRadius: 6,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <IconGrid style={{ color: '#FAFAF0', width: 14, height: 14 }} />
                        </span>
                        Landora
                    </a>
                    <p className="landora-footer__tagline">
                        La tierra es un activo estratégico.{' '}
                        <em>Su valuación también debería serlo.</em>
                    </p>
                </div>
            </footer>

            <LandoraFooter />
        </div>
    );
}