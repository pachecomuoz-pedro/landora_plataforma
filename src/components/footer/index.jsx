// import { useState } from 'react';
import './index.css';

/* ── Inline SVG icons ── */
const IconLinkedIn = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
    </svg>
);

const IconTwitter = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

const IconInstagram = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
);

const IconArrowRight = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
    </svg>
);

/* ── Navigation data ── */
const NAV_COLUMNS = [
    {
        title: 'Plataforma',
        links: [
            { label: 'Solicitar Avalúo', href: '#' },
            { label: 'Explorar Oportunidades', href: '#' },
            { label: 'Acceso Plataforma', href: '#' },
            { label: 'Dashboard', href: '#' },
        ],
    },
    {
        title: 'Soluciones',
        links: [
            { label: 'Propietarios', href: '#' },
            { label: 'Valuadores', href: '#' },
            { label: 'Inversionistas', href: '#' },
            { label: 'Instituciones', href: '#' },
        ],
    },
    {
        title: 'Empresa',
        links: [
            { label: 'Nosotros', href: '#' },
            { label: 'Blog', href: '#' },
            { label: 'Prensa', href: '#' },
            { label: 'Contacto', href: '#' },
        ],
    },
];

export default function LandoraFooter() {
    // const [email, setEmail] = useState('');

    // const handleSubscribe = (e) => {
    //     e.preventDefault();
    //     if (email) {
    //         alert(`¡Gracias! Te notificaremos en ${email}`);
    //         setEmail('');
    //     }
    // };

    return (
        <footer className="lf-footer">
            <div className="lf-footer__inner">

                {/* ── TOP: tagline + newsletter ── */}
                {/* <div className="lf-footer__top">
                    <div className="lf-footer__tagline-block">
                        <div className="lf-footer__eyebrow">
                            <span className="lf-footer__eyebrow-line" />
                            Landora Intelligence
                        </div>
                        <h2 className="lf-footer__tagline">
                            La tierra es un activo estratégico.{' '}
                            <em>Su valuación también debería serlo.</em>
                        </h2>
                    </div>

                    <div className="lf-footer__cta-block">
                        <span className="lf-footer__cta-label">
                            Recibe inteligencia territorial
                        </span>
                        <form onSubmit={handleSubscribe} className="lf-footer__cta-row">
                            <input
                                className="lf-footer__cta-input"
                                type="email"
                                placeholder="tu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                aria-label="Correo electrónico"
                            />
                            <button type="submit" className="lf-footer__cta-btn" aria-label="Suscribirse">
                                <IconArrowRight />
                            </button>
                        </form>
                    </div>
                </div> */}

                {/* ── MID: brand + nav columns ── */}
                <div className="lf-footer__mid">

                    {/* Brand column */}
                    <div className="lf-footer__brand">
                        <a href="/" className="lf-footer__logo">
                            <img
                                src="images/logo-dark.svg"
                                alt="Landora Logo"
                                style={{ height: '60px', width: 'auto' }}
                            />
                        </a>

                        <p className="lf-footer__brand-desc">
                            Plataforma especializada en análisis territorial, pricing dinámico
                            y conexión estratégica entre propietarios e inversionistas.
                        </p>

                        {/* Social links */}
                        <div className="lf-footer__socials">
                            <a href="#" className="lf-footer__social-btn" aria-label="LinkedIn">
                                <IconLinkedIn />
                            </a>
                            <a href="#" className="lf-footer__social-btn" aria-label="Twitter / X">
                                <IconTwitter />
                            </a>
                            <a href="#" className="lf-footer__social-btn" aria-label="Instagram">
                                <IconInstagram />
                            </a>
                        </div>
                    </div>

                    {/* Nav columns */}
                    {NAV_COLUMNS.map((col) => (
                        <div key={col.title} className="lf-footer__col">
                            <h3 className="lf-footer__col-title">{col.title}</h3>
                            <ul className="lf-footer__col-links">
                                {col.links.map((link) => (
                                    <li key={link.label}>
                                        <a href={link.href} className="lf-footer__col-link">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* ── BOTTOM: legal ── */}
                <div className="lf-footer__bottom">
                    <span className="lf-footer__copy">
                        © 2026 Landora Intelligence. Todos los derechos reservados.
                    </span>
                    <ul className="lf-footer__legal-links">
                        <li><a href="/terminos-y-condiciones" className="lf-footer__legal-link">Términos y condiciones</a></li>
                        <li><a href="#" className="lf-footer__legal-link">Privacidad</a></li>
                        <li><a href="#" className="lf-footer__legal-link">Cookies</a></li>
                    </ul>
                </div>

            </div>
        </footer>
    );
}