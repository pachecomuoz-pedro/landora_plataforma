import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { CircularProgress } from '@mui/material';
import Layout from '../../layouts/layout';
import { obtenerTeamPublico } from '../../api/administrador/teamApi';
import LandoraFooter from '../../components/footer';
const C = {
    green:     '#1f4434',
    greenDeep: '#163528',
    greenSoft: '#d8d6c7',
    ivory:     '#ebe7d8',
    cream:     '#faf7ec',
    amber:     '#d68b4a',
    amberDeep: '#b87334',
    ink:       '#1a1a17',
    inkSoft:   '#5a5a55',
    inkMute:   '#8a8a82',
    line:      'rgba(31,68,52,0.12)',
    lineSoft:  'rgba(31,68,52,0.06)',
};

const fraunces = '"Fraunces", Georgia, serif';
const inter    = '"Inter", -apple-system, sans-serif';
const mono     = '"JetBrains Mono", monospace';

/* ── Reusable pieces ───────────────────────────────────────────────────────── */

const NarrativeEyebrow = ({ children, style = {} }) => (
    <div style={{
        fontFamily: fraunces, fontStyle: 'italic', fontWeight: 400,
        fontSize: 28, color: C.amber, letterSpacing: '-0.01em',
        marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
        ...style,
    }}>
        <span style={{ width: 32, height: 1, background: C.amber, display: 'inline-block' }} />
        {children}
        <span style={{ width: 32, height: 1, background: C.amber, display: 'inline-block' }} />
    </div>
);

const NarrativeLabel = ({ children, style = {} }) => (
    <div style={{
        fontFamily: mono, fontSize: 11, color: C.inkMute,
        letterSpacing: '0.16em', textTransform: 'uppercase',
        marginBottom: 32, fontWeight: 600, textAlign: 'center',
        ...style,
    }}>
        {children}
    </div>
);

const NarrativeH2 = ({ children, style = {} }) => (
    <h2 style={{
        fontFamily: fraunces, fontWeight: 400,
        fontSize: 'clamp(40px, 5.5vw, 72px)',
        lineHeight: 1.05, color: C.ink,
        letterSpacing: '-0.025em',
        marginBottom: 40, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center',
        ...style,
    }}>
        {children}
    </h2>
);

const BodyText = ({ children, style = {} }) => (
    <p style={{
        fontFamily: fraunces, fontSize: 21,
        color: C.inkSoft, lineHeight: 1.55,
        maxWidth: 720, marginBottom: 32, marginLeft: 'auto', marginRight: 'auto', textAlign: 'center',
        ...style,
    }}>
        {children}
    </p>
);

const Container = ({ children, style = {} }) => (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 40px', ...style }}>
        {children}
    </div>
);

/* ── Member avatar ─────────────────────────────────────────────────────────── */
const MemberAvatar = ({ member }) => {
    const letter = member.name?.[0]?.toUpperCase() ?? '?';
    return member.photo_url ? (
        <img src={member.photo_url} alt={member.name} style={{
            width: 140, height: 140, borderRadius: '50%',
            objectFit: 'cover', margin: '0 auto 24px', display: 'block',
        }} />
    ) : (
        <div style={{
            width: 140, height: 140, borderRadius: '50%',
            background: C.greenDeep, color: C.amber,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: fraunces, fontStyle: 'italic', fontWeight: 400,
            fontSize: 56, margin: '0 auto 24px',
            letterSpacing: '-0.02em',
        }}>
            {letter}
        </div>
    );
};

/* ════════════════════════════════════════════════════════════════════════════
   MAIN
   ════════════════════════════════════════════════════════════════════════════ */
export default function TeamPage() {
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        obtenerTeamPublico().then(res => {
            if (res.success) setContent(res.data);
            setLoading(false);
        });
    }, []);

    if (loading) return (
        <>
            <Layout />
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress sx={{ color: C.green }} />
            </div>
        </>
    );

    if (!content) return (
        <>
            <Layout />
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: inter, color: C.inkMute }}>
                No se pudo cargar el contenido.
            </div>
        </>
    );

    const { page: p, members, steps, pillars } = content;

    return (
        <div style={{ background: C.ivory, color: C.ink, overflowX: 'hidden' }}>
            <Helmet><title>Team · Landora</title></Helmet>
            <Layout />

            {/* ══ i. HERO / MANIFIESTO ══════════════════════════════════════ */}
            <section style={{
                minHeight: '92vh',
                padding: '200px 0 120px',
                position: 'relative',
                background: `
                    linear-gradient(180deg, rgba(235,231,216,0) 0%, rgba(235,231,216,0.4) 70%, ${C.ivory} 100%),
                    linear-gradient(135deg, #4a7766 0%, #2a5b4a 60%, #1f3b30 100%)
                `,
                overflow: 'hidden',
            }}>
                {/* Light rays */}
                {[0, 1, 2].map(i => (
                    <div key={i} style={{
                        position: 'absolute', top: '-20%',
                        left: `${30 + i * 12}%`,
                        width: `${8 + i * 4}%`, height: '140%',
                        background: `rgba(250,247,236,${0.03 - i * 0.005})`,
                        transform: `rotate(${-8 + i * 2}deg)`,
                        pointerEvents: 'none',
                    }} />
                ))}

                {/* Glow from top */}
                <div style={{
                    position: 'absolute', top: '-10%', left: '30%', right: '30%', height: '80%',
                    background: 'radial-gradient(ellipse at 50% 0%, rgba(244,230,200,0.45), transparent 60%)',
                    pointerEvents: 'none',
                }} />

                <Container style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                    {/* Hero eyebrow — líneas laterales */}
                    <div style={{
                        fontFamily: mono, fontSize: 11, color: C.amber,
                        letterSpacing: '0.2em', textTransform: 'uppercase',
                        marginBottom: 36, fontWeight: 500,
                        display: 'inline-flex', alignItems: 'center', gap: 14,
                    }}>
                        <span style={{ width: 24, height: 1, background: C.amber }} />
                        {p.hero_eyebrow} · {p.hero_label}
                        <span style={{ width: 24, height: 1, background: C.amber }} />
                    </div>

                    <h1 style={{
                        fontFamily: fraunces, fontWeight: 400,
                        fontSize: 'clamp(48px, 7.5vw, 104px)',
                        lineHeight: 0.98, color: C.cream,
                        letterSpacing: '-0.025em',
                        marginBottom: 0, marginLeft: 'auto', marginRight: 'auto',
                        maxWidth: 1080,
                    }}>
                        {p.hero_title}
                    </h1>
                    <h1 style={{
                        fontFamily: fraunces, fontWeight: 400,
                        fontSize: 'clamp(48px, 7.5vw, 104px)',
                        lineHeight: 0.98, fontStyle: 'italic',
                        color: C.amber, letterSpacing: '-0.025em',
                        marginBottom: 36, marginLeft: 'auto', marginRight: 'auto',
                        maxWidth: 1080,
                    }}>
                        {p.hero_title_em}
                    </h1>

                    <p style={{
                        fontFamily: fraunces, fontStyle: 'italic',
                        fontSize: 22, color: 'rgba(250,247,236,0.8)',
                        marginBottom: 16, maxWidth: 720,
                        marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5, textAlign: 'center',
                    }}>
                        {p.hero_body_1}
                    </p>
                    <p style={{
                        fontFamily: fraunces, fontStyle: 'italic',
                        fontSize: 22, color: 'rgba(250,247,236,0.8)',
                        marginBottom: 48, maxWidth: 720,
                        marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5, textAlign: 'center',
                    }}>
                        {p.hero_body_2}
                    </p>

                    {/* Badge */}
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8,
                        padding: '8px 16px',
                        border: '1px solid rgba(250,247,236,0.2)', borderRadius: 999,
                        fontFamily: mono, fontSize: 10, letterSpacing: '0.14em',
                        textTransform: 'uppercase', color: 'rgba(250,247,236,0.55)',
                    }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.amber }} />
                        {p.hero_badge_text}
                    </div>

                    {/* Scroll indicator */}
                    <div style={{
                        marginTop: 64, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: 12,
                        fontFamily: mono, fontSize: 10,
                        color: 'rgba(250,247,236,0.5)',
                        letterSpacing: '0.15em', textTransform: 'uppercase',
                    }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14M5 12l7 7 7-7" />
                        </svg>
                    </div>
                </Container>
            </section>

            {/* ══ ii. ORIGEN ════════════════════════════════════════════════ */}
            <section style={{ padding: '120px 0', borderBottom: `1px solid ${C.lineSoft}` }}>
                <Container style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{ 
                        maxWidth: 800, 
                        width: '100%', 
                        textAlign: 'center',
                        margin: '0 auto'
                    }}>
                        <NarrativeEyebrow>
                            {p.origin_eyebrow}
                        </NarrativeEyebrow>
                        
                        <NarrativeLabel>
                            {p.origin_label}
                        </NarrativeLabel>

                        <NarrativeH2>
                            {p.origin_title}
                            <em style={{ fontStyle: 'italic', color: C.green }}>{p.origin_title_em}</em>
                        </NarrativeH2>

                        <BodyText>
                            {p.origin_body_1}
                        </BodyText>
                        
                        <BodyText>
                            {p.origin_body_2}
                        </BodyText>

                        {/* Stats — grid 3 columnas centrado */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: 48,
                            padding: '56px 0 0',
                            borderTop: `1px solid ${C.line}`,
                            marginTop: 48,
                            textAlign: 'center',
                        }}>
                            {[
                                { num: p.origin_stat_1_num, label: p.origin_stat_1_label },
                                { num: p.origin_stat_2_num, label: p.origin_stat_2_label },
                                { num: p.origin_stat_3_num, label: p.origin_stat_3_label },
                            ].map((s, i) => (
                                <div key={i}>
                                    <div style={{
                                        fontFamily: fraunces,
                                        fontStyle: 'italic',
                                        fontWeight: 400,
                                        fontSize: 64,
                                        color: C.green,
                                        lineHeight: 1,
                                        marginBottom: 12,
                                        letterSpacing: '-0.025em',
                                    }}>
                                        {s.num}
                                    </div>
                                    <div style={{
                                        fontFamily: mono,
                                        fontSize: 10,
                                        color: C.inkSoft,
                                        letterSpacing: '0.12em',
                                        textTransform: 'uppercase',
                                        fontWeight: 500,
                                        lineHeight: 1.5,
                                    }}>
                                        {s.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </Container>
            </section>

            {/* ══ iii. EQUIPO ═══════════════════════════════════════════════ */}
            {members.length > 0 && (
                <section style={{ padding: '120px 0', background: C.cream, borderBottom: `1px solid ${C.lineSoft}`}}>
                    <Container>
                        <NarrativeEyebrow>iii.</NarrativeEyebrow>
                        <NarrativeLabel>EL EQUIPO</NarrativeLabel>

                        <NarrativeH2>
                            Las personas detrás{' '}
                            <em style={{ fontStyle: 'italic', color: C.green }}>del argumento</em>.
                        </NarrativeH2>

                        {/* Grid 4 columnas centrado, igual al prototipo */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${Math.min(members.length, 4)}, 1fr)`,
                            gap: 32, marginTop: 64,
                        }}>
                            {members.map(m => (
                                <div key={m.id} style={{ textAlign: 'center' }}>
                                    <MemberAvatar member={m} />
                                    <div style={{
                                        fontFamily: fraunces, fontWeight: 500,
                                        fontSize: 22, color: C.ink,
                                        marginBottom: 6, letterSpacing: '-0.005em',
                                    }}>
                                        {m.name}
                                    </div>
                                    <div style={{
                                        fontFamily: mono, fontSize: 10,
                                        color: C.amberDeep, letterSpacing: '0.12em',
                                        textTransform: 'uppercase', marginBottom: 12, fontWeight: 600,
                                    }}>
                                        {m.role}
                                    </div>
                                    <p style={{
                                        fontFamily: fraunces, fontStyle: 'italic',
                                        fontSize: 14, color: C.inkSoft,
                                        lineHeight: 1.5, maxWidth: 220, margin: '0 auto',
                                    }}>
                                        "{m.quote}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Container>
                </section>
            )}

            {/* ══ iv. MÉTODO ════════════════════════════════════════════════ */}
            {steps.length > 0 && (
                <section style={{ padding: '120px 0', background: C.cream, borderBottom: `1px solid ${C.lineSoft}` }}>
                    <Container>
                        <NarrativeEyebrow>{p.method_eyebrow}</NarrativeEyebrow>
                        <NarrativeLabel>{p.method_label}</NarrativeLabel>

                        <NarrativeH2>
                            {p.method_title}
                            <em style={{ fontStyle: 'italic', color: C.green }}>{p.method_title_em}</em>
                            {p.method_title_end}
                        </NarrativeH2>

                        <BodyText>{p.method_body}</BodyText>

                        {/* Vertical flow con línea izquierda como el prototipo */}
                        <div style={{ marginTop: 64, maxWidth: 760, marginLeft: 'auto', marginRight: 'auto', position: 'relative' }}>
                            {/* Línea vertical amber→green→amber */}
                            <div style={{
                                position: 'absolute', left: 40, top: 20, bottom: 20, width: 1,
                                background: `linear-gradient(180deg, ${C.amber}, ${C.green}, ${C.amber})`,
                                zIndex: 1,
                            }} />

                            {steps.map((step, i) => (
                                <div key={step.id} style={{
                                    display: 'flex', alignItems: 'flex-start',
                                    gap: 32, padding: '32px 0', position: 'relative', zIndex: 2,
                                }}>
                                    {/* Círculo numerado */}
                                    <div style={{
                                        width: 80, height: 80, borderRadius: '50%',
                                        background: C.cream,
                                        border: `1.5px solid ${C.amber}`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontFamily: fraunces, fontStyle: 'italic', fontWeight: 400,
                                        fontSize: 32, color: C.amber, flexShrink: 0,
                                        letterSpacing: '-0.02em',
                                    }}>
                                        {step.roman_num}
                                    </div>
                                    <div style={{ flex: 1, paddingTop: 12 }}>
                                        <h3 style={{
                                            fontFamily: fraunces, fontWeight: 500,
                                            fontSize: 28, lineHeight: 1.15, color: C.ink,
                                            letterSpacing: '-0.01em', marginBottom: 12,
                                        }}>
                                            {step.title}
                                            {step.title_em && (
                                                <em style={{ fontStyle: 'italic', color: C.green }}>{step.title_em}</em>
                                            )}
                                            {step.title_end}
                                        </h3>
                                        <p style={{
                                            fontSize: 15, color: C.inkSoft,
                                            lineHeight: 1.6, maxWidth: 540,
                                        }}>
                                            {step.body}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Container>
                </section>
            )}

            {/* ══ v. PILARES ════════════════════════════════════════════════ */}
            {pillars.length > 0 && (
                <section style={{ padding: '120px 0', borderBottom: `1px solid ${C.lineSoft}` }}>
                    <Container>
                        <NarrativeEyebrow>{p.pillars_eyebrow}</NarrativeEyebrow>
                        <NarrativeLabel>{p.pillars_label}</NarrativeLabel>

                        <NarrativeH2>
                            {p.pillars_title}
                            <em style={{ fontStyle: 'italic', color: C.green }}>{p.pillars_title_em}</em>
                            {p.pillars_title_end}
                        </NarrativeH2>

                        <BodyText>{p.pillars_body}</BodyText>

                        {/* Grid 4 columnas con borde amber arriba — igual al prototipo */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: 24, marginTop: 64,
                        }}>
                            {pillars.map(pl => (
                                <div key={pl.id} style={{
                                    borderTop: `1px solid ${C.amber}`,
                                    paddingTop: 24,
                                }}>
                                    <div style={{
                                        fontFamily: fraunces, fontStyle: 'italic', fontWeight: 400,
                                        fontSize: 28, color: C.amber,
                                        marginBottom: 18, lineHeight: 1, letterSpacing: '-0.02em',
                                    }}>
                                        {pl.roman_num}
                                    </div>
                                    <h3 style={{
                                        fontFamily: fraunces, fontWeight: 500,
                                        fontSize: 20, color: C.ink,
                                        lineHeight: 1.2, letterSpacing: '-0.005em', marginBottom: 12,
                                    }}>
                                        <em style={{ fontStyle: 'italic', color: C.green }}>{pl.title}</em>
                                        {' '}{pl.title_op}
                                    </h3>
                                    <p style={{ fontSize: 13, color: C.inkSoft, lineHeight: 1.55 }}>
                                        {pl.body}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Container>
                </section>
            )}

            {/* ══ vi. POR QUÉ (dark) ════════════════════════════════════════ */}
            <section style={{
                background: C.greenDeep, color: C.cream,
                padding: '140px 0', position: 'relative', overflow: 'hidden',
            }}>
                {/* Radial glow */}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'radial-gradient(circle at 70% 30%, rgba(214,139,74,0.08), transparent 60%)',
                    pointerEvents: 'none',
                }} />

                <Container style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                    <NarrativeEyebrow style={{ color: C.amber }}>{p.why_eyebrow}</NarrativeEyebrow>
                    <NarrativeLabel style={{ color: C.greenSoft }}>{p.why_label}</NarrativeLabel>

                    <h2 style={{
                        fontFamily: fraunces, fontWeight: 400,
                        fontSize: 'clamp(40px, 5.5vw, 72px)',
                        lineHeight: 1.02, color: C.cream,
                        letterSpacing: '-0.025em', marginBottom: 40, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto',
                    }}>
                        {p.why_title}<br />
                        <em style={{ fontStyle: 'italic', color: C.amber }}>{p.why_title_em}</em>
                        {p.why_title_end}
                    </h2>

                    <p style={{
                        fontFamily: fraunces, fontSize: 22,
                        color: 'rgba(250,247,236,0.78)', lineHeight: 1.55,
                        maxWidth: 720, marginBottom: 32, marginLeft: 'auto', marginRight: 'auto',
                    }}>
                        {p.why_body_1}
                    </p>
                    <p style={{
                        fontFamily: fraunces, fontSize: 22,
                        color: 'rgba(250,247,236,0.78)', lineHeight: 1.55,
                        maxWidth: 720, marginBottom: 32, marginLeft: 'auto', marginRight: 'auto',
                    }}>
                        {p.why_body_2}
                    </p>

                    {/* Firma con borde superior */}
                    <div style={{
                        marginTop: 56, paddingTop: 32,
                        borderTop: '1px solid rgba(250,247,236,0.15)',
                        fontFamily: fraunces, fontStyle: 'italic',
                        fontSize: 17, color: C.amber, lineHeight: 1.5,
                        whiteSpace: 'pre-line', display: 'inline-block',
                    }}>
                        {p.why_signature}
                    </div>
                </Container>
            </section>

            {/* ══ vii. CTA FINAL ════════════════════════════════════════════ */}
            <section style={{ padding: '120px 0', textAlign: 'center' }}>
                <Container>
                    <div style={{
                        display: 'inline-flex', justifyContent: 'center',
                        fontFamily: fraunces, fontStyle: 'italic', fontWeight: 400,
                        fontSize: 28, color: C.amber, letterSpacing: '-0.01em',
                        marginBottom: 8, alignItems: 'center', gap: 12,
                    }}>
                        <span style={{ width: 32, height: 1, background: C.amber }} />
                        {p.cta_eyebrow}
                        <span style={{ width: 32, height: 1, background: C.amber }} />
                    </div>

                    <h2 style={{
                        fontFamily: fraunces, fontWeight: 500,
                        fontSize: 56, lineHeight: 1.05,
                        letterSpacing: '-0.02em', color: C.ink,
                        marginTop: 20, marginBottom: 24,
                    }}>
                        {p.cta_title}
                        <em style={{ fontStyle: 'italic', color: C.amber }}>{p.cta_title_em}</em>
                        {p.cta_title_end}
                    </h2>

                    <p style={{
                        fontSize: 18, color: C.inkSoft,
                        maxWidth: 540, margin: '0 auto 36px', lineHeight: 1.6,
                        fontFamily: inter,
                    }}>
                        {p.cta_body}
                    </p>

                    <a href={p.cta_button_url} style={{
                        background: C.amber, color: C.greenDeep,
                        padding: '16px 32px', borderRadius: 999,
                        fontFamily: inter, fontWeight: 600, fontSize: 14,
                        textDecoration: 'none',
                        display: 'inline-flex', alignItems: 'center', gap: 10,
                        transition: 'all 0.2s',
                    }}>
                        {p.cta_button_text}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" width="14" height="14">
                            <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                    </a>
                </Container>
            </section>
            <LandoraFooter />
        </div>
    );
}