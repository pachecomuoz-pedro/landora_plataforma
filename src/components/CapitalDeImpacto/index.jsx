import { useState, useEffect, useRef } from 'react';
import { useImpactoSync } from '../../hooks/useImpactoSync';
import useImpactoStore from '../../store/useImpactoStore';
import './index.css';

// ── Flip digit animado ───────────────────────────────────
function FlipDigit({ value }) {
    const [display, setDisplay] = useState(value);
    const [flipping, setFlipping] = useState(false);
    const prevRef = useRef(value);

    useEffect(() => {
        if (prevRef.current === value) return;
        prevRef.current = value;
        setFlipping(true);
        const t = setTimeout(() => {
            setDisplay(value);
            setFlipping(false);
        }, 250);
        return () => clearTimeout(t);
    }, [value]);

    if (value === ',') {
        return <span className="flip-sep">,</span>;
    }

    return (
        <span className={`flip-digit${flipping ? ' is-flipping' : ''}`}>
            {display}
        </span>
    );
}

// ── Número formateado en flip digits ────────────────────
function FlipNumber({ value }) {
    const chars = value.toLocaleString('es-MX').split('');
    return (
        <div className="flip-digits">
            {chars.map((ch, i) => (
                <FlipDigit key={i} value={ch} />
            ))}
        </div>
    );
}

// ── Fila individual ──────────────────────────────────────
function FlipRow({ value, label, status, loading }) {
    return (
        <div className="cdi-row">
            <div className="cdi-row__main">
                {loading
                    ? <div className="cdi-skeleton" />
                    : <FlipNumber value={value} />
                }
                <span className="cdi-row__label">{label}</span>
            </div>
            <div className="cdi-row__status">
                <span className="cdi-status-dot" />
                {status}
            </div>
        </div>
    );
}

// ── Card principal ───────────────────────────────────────
export default function CapitalDeImpacto() {
    useImpactoSync();

    const [expanded, setExpanded] = useState(false);
    const { usuarios, terrenos, arboles, loading } = useImpactoStore();

    return (
        <div className={`cdi-wrap${expanded ? ' is-expanded' : ''}`}>

            {/* ── COLLAPSED (default) ── */}
            {!expanded && (
                <button
                    className="cdi-trigger"
                    onClick={() => setExpanded(true)}
                    aria-label="Reforestemos a Yucatán - Ver detalles"
                >
                    <div className="cdi-trigger__icon" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M12 22V12M8 8a4 4 0 118 0M5 12a4 4 0 117 2.5M19 12a4 4 0 10-7 2.5"/>
                        </svg>
                    </div>
                    <div className="cdi-trigger__text">
                        <span className="cdi-trigger__label">En vivo · Yucatán</span>
                        <span className="cdi-trigger__title">Reforestemos a Yucatán</span>
                    </div>
                    <div className="cdi-trigger__arrow" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <path d="M6 9l6 6 6-6"/>
                        </svg>
                    </div>
                </button>
            )}

            {/* ── EXPANDED ── */}
            {expanded && (
                <div className="cdi-expanded">
                    <button
                        className="cdi-close"
                        onClick={() => setExpanded(false)}
                        aria-label="Cerrar"
                    >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                    </button>

                    {/* Header */}
                    <div className="cdi-header">
                        <div className="cdi-header__icon" aria-hidden="true">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M12 22V12M8 8a4 4 0 118 0M5 12a4 4 0 117 2.5M19 12a4 4 0 10-7 2.5"/>
                            </svg>
                        </div>
                        <div>
                            <div className="cdi-header__label">★ En vivo · Yucatán</div>
                            <div className="cdi-header__title">Reforestemos a Yucatán</div>
                        </div>
                    </div>

                    {/* Filas */}
                    <FlipRow value={usuarios} label="Usuarios"  status="Activos"   loading={loading} />
                    <FlipRow value={terrenos} label="Terrenos"  status="Listados"  loading={loading} />
                    <FlipRow value={arboles}  label="Árboles 🌱" status="Sembrados" loading={loading} />

                    {/* Footer */}
                    <div className="cdi-footer">
                        <span className="cdi-footer__left">
                            <span className="cdi-status-dot" />
                            Un Usuario un árbol plantado
                        </span>
                        <span className="cdi-footer__right">Sync · live</span>
                    </div>
                </div>
            )}
        </div>
    );
}