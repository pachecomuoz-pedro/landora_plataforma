// layouts/layout/index.jsx
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import './index.css';

// ── Data de estados ──────────────────────────────────────
const ESTADOS = [
    {
        clave: 'yucatan',
        letra: 'Y',
        nombre: 'Yucatán',
        meta: 'Mérida · Activo',
        activo: true,
    },
    {
        clave: 'quintana-roo',
        letra: 'Q',
        nombre: 'Quintana Roo',
        meta: 'Cancún · Tulum',
        activo: false,
    },
    {
        clave: 'campeche',
        letra: 'C',
        nombre: 'Campeche',
        meta: 'San Francisco · Carmen',
        activo: false,
    },
    {
        clave: 'cdmx',
        letra: 'M',
        nombre: 'Ciudad de México',
        meta: 'CDMX · 16 alcaldías',
        activo: false,
    },
];

// ── StateSelector ────────────────────────────────────────
function StateSelector() {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // Cierra al hacer click fuera
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Cierra con Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, []);

    return (
        <div
            ref={ref}
            className={`landora-state-selector${open ? ' is-open' : ''}`}
        >
            {/* Trigger */}
            <button
                className="landora-state-selector__trigger"
                onClick={() => setOpen(prev => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="landora-state-selector__pin" />
                <span>Yucatán</span>
                <svg className="landora-state-selector__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>

            {/* Dropdown */}
            <div className="landora-state-selector__dropdown" role="listbox">
                <div className="landora-state-selector__head">
                    <LocationOnIcon sx={{ color: 'red', fontSize: 18 }} />
                    <span>Elige tu territorio</span>
                </div>

                {ESTADOS.map((estado) => (
                    <div
                        key={estado.clave}
                        role="option"
                        aria-selected={estado.activo}
                        className={[
                            'landora-state-selector__option',
                            estado.activo ? 'is-active' : '',
                            !estado.activo ? 'is-disabled' : '',
                        ].join(' ').trim()}
                        onClick={() => {
                            if (estado.activo) setOpen(false);
                            // Aquí después conectas el cambio de estado global
                        }}
                    >
                        <div className={`landora-state-selector__flag${!estado.activo ? ' is-muted' : ''}`}>
                            {estado.letra}
                        </div>
                        <div className="landora-state-selector__info">
                            <div className="landora-state-selector__name">{estado.nombre}</div>
                            <div className="landora-state-selector__meta">{estado.meta}</div>
                        </div>
                        <span className={`landora-state-selector__tag${estado.activo ? ' is-active' : ' is-soon'}`}>
                            {estado.activo ? 'Aquí estás' : 'Pronto'}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── Layout (Navbar) ──────────────────────────────────────
function Layout() {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        document.body.style.overflow = menuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [menuOpen]);

    const handleLinkClick = () => setMenuOpen(false);

    return (
        <header className="landora-navbar">
            <div className="landora-navbar__inner">

                {/* Logo */}
                <a href="/" className="landora-navbar__logo">
                    <img src="images/logo-light.svg" alt="Landora Logo" style={{ height: '50px', width: 'auto' }} />
                </a>

                {/* State Selector — desktop (va después del logo) */}
                <div className="landora-navbar__state">
                    <StateSelector />
                </div>

                {/* Nav links — desktop */}
                <nav>
                    <ul className="landora-navbar__links">
                        <li>
                            <Link to="/propietario" className="landora-navbar__link">
                                Value
                            </Link>
                        </li>
                        <li><a href="#estratos" className="landora-navbar__link">Estratos</a></li>
                        <li>
                            <Link to="/team" className="landora-navbar__link">
                                Team
                            </Link>
                        </li>
                        <li><a href="https://learning.landora.mx/login" target="_blank" rel="noreferrer" className="landora-navbar__link">Learning</a></li>
                    </ul>
                </nav>

                {/* CTA — desktop */}
                <div className="landora-navbar__cta">
                    <Button
                        variant="contained"
                        color="primary"
                        size="medium"
                        component={Link}
                        to="/login"
                        sx={{ paddingTop: 1.7, paddingBottom: 1.7, paddingLeft: 3, paddingRight: 3 }}
                    >
                        Inicia Sesión
                    </Button>
                </div>

                {/* Hamburger — mobile */}
                <button
                    className={`landora-navbar__hamburger ${menuOpen ? 'is-open' : ''}`}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    aria-expanded={menuOpen}
                >
                    <span /><span /><span />
                </button>
            </div>

            {/* Mobile drawer */}
            <div className={`landora-navbar__drawer ${menuOpen ? 'is-open' : ''}`}>
                {/* State selector en mobile drawer también */}
                <div style={{ padding: '16px 24px 8px' }}>
                    <StateSelector />
                </div>
                <ul className="landora-navbar__drawer-links">
                    <li>
                        <Link to="/propietario" className="landora-navbar__link" onClick={handleLinkClick}>
                            Value
                        </Link>
                    </li>
                    <li><a href="#estratos" className="landora-navbar__link" onClick={handleLinkClick}>Estratos</a></li>
                    <li>
                        <Link to="/team" className="landora-navbar__link" onClick={handleLinkClick}>
                            Team
                        </Link>
                    </li>
                    <li><a href="https://learning.landora.mx/login" target="_blank" rel="noreferrer" className="landora-navbar__link" onClick={handleLinkClick}>Learning</a></li>
                </ul>
                <div className="landora-navbar__drawer-cta">
                    <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        component={Link}
                        to="/login"
                        onClick={handleLinkClick}
                        sx={{ paddingTop: 1.7, paddingBottom: 1.7 }}
                    >
                        Inicia Sesión
                    </Button>
                </div>
            </div>

            {menuOpen && (
                <div className="landora-navbar__overlay" onClick={() => setMenuOpen(false)} />
            )}
        </header>
    );
}

export default Layout;