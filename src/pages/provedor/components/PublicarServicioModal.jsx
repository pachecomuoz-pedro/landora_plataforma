// src/pages/proveedor/components/PublicarServicioModal.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import {
    Dialog, DialogContent, Box, Typography, IconButton,
    TextField, Alert, CircularProgress, Tooltip,
} from '@mui/material';
import {
    CloseRounded,
    ArrowForwardRounded,
    ArrowBackRounded,
    CheckRounded,
    CloudUploadRounded,
    DeleteRounded,
    TrendingUpRounded,
    InfoOutlined,
    StarRounded,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';

import {
    obtenerCategoriasServicio,
    publicarServicio,
} from '../../../api/proveedor/proveedorApi';

// ─── Paleta ────────────────────────────────────────────────────────────────────
const C = {
    green:     '#1f4434',
    greenDeep: '#163528',
    ivory:     '#ebe7d8',
    cream:     '#faf7ec',
    amber:     '#d68b4a',
    amberSoft: '#f0d4b8',
    amberDeep: '#b87334',
    ink:       '#1a1a17',
    inkSoft:   '#5a5a55',
    inkMute:   '#8a8a82',
    line:      'rgba(31,68,52,0.12)',
    lineSoft:  'rgba(31,68,52,0.06)',
};

// ─── Pasos del wizard ──────────────────────────────────────────────────────────
const PASOS = [
    { num: 1, label: 'Categoría' },
    { num: 2, label: 'Descripción' },
    { num: 3, label: 'Precio' },
    { num: 4, label: 'Publicar' },
];

// ─── Estado inicial del formulario ────────────────────────────────────────────
const FORM_INICIAL = {
    id_categoria:       null,
    nombre:             '',
    descripcion:        '',
    subtitulo:          '',
    que_incluye:        '',
    impacto_pct:        '',
    impacto_beneficio:  '',
    tipo_precio:        'fijo',       // 'fijo' | 'por_hectarea' | 'a_cotizar'
    precio_base:        '',
    unidad_precio:      '',
    es_precio_desde:    false,
    tipo_solicitud:     'puntual',    // 'puntual' | 'recurrente' | 'a_cotizar'
    dias_entrega:       '',
    zona_cobertura:     '',
    tags:               [],
    imagenes:           [],           // [{ file, preview, nombre }]
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
    n != null && n !== ''
        ? `$\u00a0${Number(n).toLocaleString('es-MX', { minimumFractionDigits: 0 })}`
        : '—';

const pct = (precio, pctLandora = 30) => {
    const p = parseFloat(precio);
    if (!p) return { proveedor: '—', landora: '—' };
    const landora  = Math.round(p * pctLandora / 100);
    const prov     = p - landora;
    return {
        proveedor: fmt(prov),
        landora:   fmt(landora),
    };
};

// ─── Sub-componentes ──────────────────────────────────────────────────────────

/** Stepper visual */
const Stepper = ({ paso }) => (
    <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', mb: 4.5 }}>
        {/* Línea base */}
        <Box sx={{
            position: 'absolute', top: 17, left: 18, right: 18,
            height: 1, bgcolor: C.line, zIndex: 1,
        }} />
        {/* Línea progreso */}
        <Box sx={{
            position: 'absolute', top: 17, left: 18,
            width: `calc((100% - 36px) * ${(paso - 1) / (PASOS.length - 1)})`,
            height: 1, bgcolor: C.amber, zIndex: 2,
            transition: 'width 0.4s cubic-bezier(0.4,0,0.2,1)',
        }} />
        {PASOS.map(({ num, label }) => {
            const done   = num < paso;
            const active = num === paso;
            return (
                <Box key={num} sx={{ position: 'relative', zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, flex: 1 }}>
                    <Box sx={{
                        width: 36, height: 36, borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: '"Fraunces", serif', fontStyle: 'italic', fontWeight: 500, fontSize: '15px',
                        transition: 'all 0.3s',
                        ...(done ? {
                            bgcolor: C.green, border: `1.5px solid ${C.green}`, color: '#fff',
                        } : active ? {
                            bgcolor: C.amber, border: `1.5px solid ${C.amber}`, color: C.greenDeep,
                            boxShadow: '0 0 0 5px rgba(214,139,74,0.15)',
                        } : {
                            bgcolor: C.cream, border: `1.5px solid ${C.line}`, color: C.inkMute,
                        }),
                    }}>
                        {done ? <CheckRounded sx={{ fontSize: 15 }} /> : num}
                    </Box>
                    <Typography sx={{
                        fontFamily: '"JetBrains Mono", monospace', fontSize: '10px',
                        letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: active || done ? 600 : 500,
                        color: active || done ? C.green : C.inkMute,
                    }}>{label}</Typography>
                </Box>
            );
        })}
    </Box>
);

/** Campo de formulario con estilo Landora */
const Field = ({ label, helper, hint, required, children }) => (
    <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1.25 }}>
            <Typography sx={{ fontSize: '12px', fontWeight: 600, color: C.ink, letterSpacing: '0.02em' }}>
                {label}
                {required && <Box component="span" sx={{ color: C.amber, ml: 0.5 }}>★</Box>}
            </Typography>
            {helper && (
                <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: C.inkMute, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {helper}
                </Typography>
            )}
        </Box>
        {children}
        {hint && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.75 }}>
                <InfoOutlined sx={{ fontSize: 13, color: C.amber }} />
                <Typography sx={{ fontSize: '12px', color: C.inkMute }}>{hint}</Typography>
            </Box>
        )}
    </Box>
);

/** Input estilizado */
const inputSx = {
    '& .MuiOutlinedInput-root': {
        borderRadius: '12px',
        bgcolor: C.cream,
        fontFamily: '"Inter", sans-serif',
        fontSize: '14px',
        '& fieldset': { borderColor: C.line, borderWidth: '1.5px' },
        '&:hover fieldset': { borderColor: C.line },
        '&.Mui-focused fieldset': {
            borderColor: C.amber,
            boxShadow: '0 0 0 3px rgba(214,139,74,0.1)',
        },
        '&.Mui-focused': { bgcolor: '#fff' },
    },
    '& .MuiOutlinedInput-input': { padding: '14px 16px', color: C.ink },
    '& .MuiOutlinedInput-input::placeholder': { color: C.inkMute, opacity: 1 },
};

/** Tab seleccionable (precio y tipo solicitud) */
const SelectTab = ({ label, sublabel, selected, onClick }) => (
    <Box onClick={onClick} sx={{
        flex: 1, p: 1.75, borderRadius: '14px', cursor: 'pointer', textAlign: 'center',
        border: `1.5px solid ${selected ? C.amber : C.lineSoft}`,
        bgcolor: selected ? '#fff' : C.cream,
        boxShadow: selected ? '0 0 0 3px rgba(214,139,74,0.1)' : 'none',
        transition: 'all 0.2s',
        '&:hover': { borderColor: selected ? C.amber : C.line },
    }}>
        <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '14px', color: C.ink, mb: '2px' }}>
            {label}
        </Typography>
        <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '9px', color: C.inkMute, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {sublabel}
        </Typography>
    </Box>
);

/** Botón primario */
const BtnPrimary = ({ onClick, disabled, loading, children, amber }) => (
    <Box
        component="button"
        onClick={!disabled && !loading ? onClick : undefined}
        disabled={disabled || loading}
        sx={{
            display: 'inline-flex', alignItems: 'center', gap: 1,
            px: 3.5, py: 1.75, borderRadius: '999px', border: 'none',
            fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: 600,
            cursor: disabled || loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            ...(amber ? {
                bgcolor: disabled ? C.amberSoft : C.amber,
                color: C.greenDeep,
                '&:hover': { bgcolor: disabled ? C.amberSoft : '#e29a5a' },
            } : {
                bgcolor: disabled ? 'rgba(31,68,52,0.3)' : C.green,
                color: '#fff',
                '&:hover': { bgcolor: disabled ? 'rgba(31,68,52,0.3)' : C.greenDeep },
            }),
        }}
    >
        {loading && <CircularProgress size={14} sx={{ color: 'inherit' }} />}
        {children}
    </Box>
);

/** Botón secundario / ghost */
const BtnGhost = ({ onClick, children }) => (
    <Box
        component="button"
        onClick={onClick}
        sx={{
            display: 'inline-flex', alignItems: 'center', gap: 0.75,
            px: 3, py: 1.75, borderRadius: '999px',
            bgcolor: 'transparent', border: 'none',
            fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: 500,
            color: C.inkSoft, cursor: 'pointer', transition: 'color 0.2s',
            '&:hover': { color: C.green },
        }}
    >
        {children}
    </Box>
);

// ─── PASO 1: Categoría ────────────────────────────────────────────────────────
// ─── Mapa de colores por código de categoría ─────────────────────────────────
const CAT_COLOR = {
    '01': '#345d8a',  // Mediciones y planos
    '02': '#d68b4a',  // Mantenimiento
    '03': '#5e7c3c',  // Monitoreo continuo
    '04': '#5e3a8a',  // Trámites y gestoría
};

const Paso1 = ({ form, setForm, categorias, loadingCats }) => (
    <Box>
        <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '22px', color: C.ink, letterSpacing: '-0.005em', mb: 0.75 }}>
            ¿En qué <Box component="em" sx={{ fontStyle: 'italic', color: C.green }}>categoría</Box> entra tu servicio?
        </Typography>
        <Typography sx={{ fontSize: '14px', color: C.inkSoft, mb: 3 }}>
            Elige la categoría donde los propietarios encontrarán tu servicio dentro del catálogo Concierge.
        </Typography>

        {loadingCats ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={28} sx={{ color: C.amber }} />
            </Box>
        ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.75, mb: 1 }}>
                {categorias.map((cat) => {
                    const selected = form.id_categoria === cat.id;
                    return (
                        <Box
                            key={cat.id}
                            onClick={() => setForm(f => ({ ...f, id_categoria: cat.id }))}
                            sx={{
                                p: '20px 22px', borderRadius: '18px', cursor: 'pointer',
                                display: 'flex', alignItems: 'flex-start', gap: 2,
                                border: `1.5px solid ${selected ? C.amber : C.lineSoft}`,
                                bgcolor: selected ? '#fff' : C.cream,
                                boxShadow: selected ? '0 0 0 3px rgba(214,139,74,0.1)' : 'none',
                                transition: 'all 0.2s',
                                '&:hover': { bgcolor: '#fff', borderColor: selected ? C.amber : C.line },
                            }}
                        >
                            <Box sx={{
                                width: 44, height: 44, borderRadius: '12px', flexShrink: 0,
                                bgcolor: CAT_COLOR[cat.codigo] ?? C.green,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', fontSize: '20px',
                            }}>
                                {cat.icono ?? '◆'}
                            </Box>
                            <Box>
                                <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '16px', color: C.ink, lineHeight: 1.25, mb: '4px', letterSpacing: '-0.005em' }}>
                                    {cat.nombre}
                                </Typography>
                                <Typography sx={{ fontSize: '12px', color: C.inkSoft, lineHeight: 1.45 }}>
                                    {cat.descripcion}
                                </Typography>
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        )}
    </Box>
);

// ─── PASO 2: Descripción ──────────────────────────────────────────────────────
const Paso2 = ({ form, setForm }) => {
    const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

    return (
        <Box>
            <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '22px', color: C.ink, letterSpacing: '-0.005em', mb: 0.75 }}>
                Cuéntanos del <Box component="em" sx={{ fontStyle: 'italic', color: C.green }}>servicio</Box>.
            </Typography>
            <Typography sx={{ fontSize: '14px', color: C.inkSoft, mb: 3 }}>
                Esta información aparece en tu publicación pública dentro del catálogo Concierge.
            </Typography>

            <Field label="Título del servicio" helper="Máx. 60 caracteres" required hint="Usa un nombre claro y directo. Evita superlativos.">
                <TextField
                    fullWidth variant="outlined" placeholder="Ej. Rectificación de medidas y linderos"
                    value={form.nombre} onChange={set('nombre')}
                    inputProps={{ maxLength: 60 }}
                    sx={inputSx}
                />
            </Field>

            <Field label="Subtítulo" helper="Opcional · 80 car." hint="Aparece debajo del título como palabras clave o credenciales. Ej. Perito certificado · plano DWG/PDF">
                <TextField
                    fullWidth variant="outlined" placeholder="Ej. Perito certificado · plano DWG/PDF"
                    value={form.subtitulo} onChange={set('subtitulo')}
                    inputProps={{ maxLength: 80 }}
                    sx={inputSx}
                />
            </Field>

            <Field label="Descripción breve" helper="Aparece en catálogo · 200 car." required>
                <TextField
                    fullWidth multiline rows={3} variant="outlined"
                    placeholder="Describe qué incluye el servicio y qué entregas al cliente."
                    value={form.descripcion} onChange={set('descripcion')}
                    inputProps={{ maxLength: 200 }}
                    sx={{
                        ...inputSx,
                        '& .MuiOutlinedInput-root': { ...inputSx['& .MuiOutlinedInput-root'], p: 0 },
                        '& .MuiOutlinedInput-input': { p: '14px 16px', lineHeight: 1.55 },
                    }}
                />
            </Field>

            <Field label="¿Qué incluye?" helper="Uno por línea" hint="Lista de entregables o actividades que comprende el servicio.">
                <TextField
                    fullWidth multiline rows={5} variant="outlined"
                    placeholder={"Visita técnica al predio\nMedición con estación total\nPlano georreferenciado en PDF\nMemoria descriptiva firmada"}
                    value={form.que_incluye} onChange={set('que_incluye')}
                    sx={{
                        ...inputSx,
                        '& .MuiOutlinedInput-root': { ...inputSx['& .MuiOutlinedInput-root'], p: 0 },
                        '& .MuiOutlinedInput-input': { p: '14px 16px', lineHeight: 1.55 },
                    }}
                />
            </Field>

            {/* Impacto valuación */}
            <Box sx={{
                background: 'linear-gradient(135deg, rgba(214,139,74,0.06), rgba(214,139,74,0.02))',
                border: `1px solid ${C.amberSoft}`, borderRadius: '14px', p: '18px 20px', mb: 3,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
                    <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: C.amber, color: C.greenDeep, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <TrendingUpRounded sx={{ fontSize: 14 }} />
                    </Box>
                    <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '15px', color: C.ink }}>
                        Impacto en <Box component="em" sx={{ fontStyle: 'italic', color: C.amberDeep }}>valuación</Box>
                    </Typography>
                </Box>
                <Typography sx={{ fontSize: '13px', color: C.inkSoft, mb: 2, lineHeight: 1.5 }}>
                    ¿Cuánto sube el valor del terreno con este servicio? Refuerza la decisión del propietario.
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                    <Field label="Incremento estimado (%)" required>
                        <TextField
                            fullWidth variant="outlined" placeholder="Ej. 8"
                            value={form.impacto_pct} onChange={set('impacto_pct')}
                            type="number"
                            sx={inputSx}
                        />
                    </Field>
                    <Field label="Beneficio secundario">
                        <TextField
                            fullWidth variant="outlined" placeholder="Ej. evita invasiones"
                            value={form.impacto_beneficio} onChange={set('impacto_beneficio')}
                            sx={inputSx}
                        />
                    </Field>
                </Box>
            </Box>
        </Box>
    );
};

// ─── PASO 3: Precio ───────────────────────────────────────────────────────────
const Paso3 = ({ form, setForm }) => {
    const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));
    const mostrarPrecio = form.tipo_precio !== 'a_cotizar';

    return (
        <Box>
            <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '22px', color: C.ink, letterSpacing: '-0.005em', mb: 0.75 }}>
                ¿Cómo <Box component="em" sx={{ fontStyle: 'italic', color: C.green }}>cobras</Box>?
            </Typography>
            <Typography sx={{ fontSize: '14px', color: C.inkSoft, mb: 3 }}>
                Define el modelo de cobro y el precio base. Puedes cotizar caso por caso al recibir solicitudes.
            </Typography>

            {/* Tipo solicitud */}
            <Field label="Tipo de servicio" required>
                <Box sx={{ display: 'flex', gap: 1.25 }}>
                    <SelectTab label="Puntual"    sublabel="Una vez"    selected={form.tipo_solicitud === 'puntual'}    onClick={() => setForm(f => ({ ...f, tipo_solicitud: 'puntual'    }))} />
                    <SelectTab label="Mensual"    sublabel="Membresía"  selected={form.tipo_solicitud === 'recurrente'} onClick={() => setForm(f => ({ ...f, tipo_solicitud: 'recurrente' }))} />
                    <SelectTab label="A cotizar"  sublabel="Caso a caso" selected={form.tipo_solicitud === 'a_cotizar'} onClick={() => setForm(f => ({ ...f, tipo_solicitud: 'a_cotizar'  }))} />
                </Box>
            </Field>

            {/* Tipo precio */}
            <Field label="Modelo de precio" required>
                <Box sx={{ display: 'flex', gap: 1.25 }}>
                    <SelectTab label="Precio fijo"     sublabel="Servicio puntual"    selected={form.tipo_precio === 'fijo'}          onClick={() => setForm(f => ({ ...f, tipo_precio: 'fijo'         }))} />
                    <SelectTab label="Por hectárea"    sublabel="Precio variable"     selected={form.tipo_precio === 'por_hectarea'}   onClick={() => setForm(f => ({ ...f, tipo_precio: 'por_hectarea'  }))} />
                    <SelectTab label="Cotización"      sublabel="Caso por caso"       selected={form.tipo_precio === 'a_cotizar'}      onClick={() => setForm(f => ({ ...f, tipo_precio: 'a_cotizar'     }))} />
                </Box>
            </Field>

            {mostrarPrecio && (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                    <Field label="Precio base" helper="MXN" required>
                        {/* Input precio con $ decorativo */}
                        <Box sx={{ position: 'relative' }}>
                            <Typography sx={{
                                position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                                fontFamily: '"Fraunces", serif', fontStyle: 'italic', color: C.amber, fontSize: '18px', fontWeight: 500, pointerEvents: 'none', zIndex: 1,
                            }}>$</Typography>
                            <TextField
                                fullWidth variant="outlined" placeholder="0"
                                value={form.precio_base} onChange={set('precio_base')}
                                type="number"
                                sx={{
                                    ...inputSx,
                                    '& .MuiOutlinedInput-input': { pl: '34px', py: '14px', pr: '16px', fontFamily: '"Fraunces", serif', fontSize: '18px', fontWeight: 500 },
                                }}
                            />
                        </Box>
                    </Field>
                    <Field label="Días de entrega" helper="Promedio">
                        <TextField
                            fullWidth variant="outlined" placeholder="Ej. 7"
                            value={form.dias_entrega} onChange={set('dias_entrega')}
                            type="number"
                            sx={inputSx}
                        />
                    </Field>
                </Box>
            )}

            {/* Precio desde toggle */}
            {mostrarPrecio && (
                <Box
                    onClick={() => setForm(f => ({ ...f, es_precio_desde: !f.es_precio_desde }))}
                    sx={{
                        display: 'flex', alignItems: 'center', gap: 1.5, mb: 3,
                        p: '14px 18px', borderRadius: '12px', cursor: 'pointer',
                        bgcolor: form.es_precio_desde ? '#fff' : C.cream,
                        border: `1.5px solid ${form.es_precio_desde ? C.amber : C.lineSoft}`,
                        transition: 'all 0.2s',
                        '&:hover': { borderColor: C.line },
                    }}
                >
                    <Box sx={{
                        width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                        border: `2px solid ${form.es_precio_desde ? C.amber : C.inkMute}`,
                        bgcolor: form.es_precio_desde ? C.amber : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s',
                    }}>
                        {form.es_precio_desde && <CheckRounded sx={{ fontSize: 12, color: '#fff' }} />}
                    </Box>
                    <Box>
                        <Typography sx={{ fontSize: '13px', fontWeight: 600, color: C.ink }}>Mostrar como "desde $X"</Typography>
                        <Typography sx={{ fontSize: '12px', color: C.inkSoft }}>Indica que el precio puede aumentar según el caso.</Typography>
                    </Box>
                </Box>
            )}

            <Field label="Zona de cobertura" hint="Solo recibirás solicitudes de propietarios dentro de tu zona." required>
                <TextField
                    fullWidth variant="outlined" placeholder="Ej. Mérida, Progreso, Conkal, Cholul"
                    value={form.zona_cobertura} onChange={set('zona_cobertura')}
                    sx={inputSx}
                />
            </Field>
        </Box>
    );
};

// ─── PASO 4: Fotos + Confirmación ─────────────────────────────────────────────
const Paso4 = ({ form, setForm, categorias }) => {
    const fileRef = useRef();
    const MAX_FOTOS = 8;

    const cat    = categorias.find(c => c.id === form.id_categoria);
    const comis  = pct(form.precio_base);

    const onFiles = useCallback((files) => {
        const nuevas = Array.from(files)
            .filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024)
            .slice(0, MAX_FOTOS - form.imagenes.length)
            .map(file => ({
                file,
                preview: URL.createObjectURL(file),
                nombre:  file.name,
            }));
        setForm(f => ({ ...f, imagenes: [...f.imagenes, ...nuevas] }));
    }, [form.imagenes.length, setForm]);

    const onDrop = (e) => {
        e.preventDefault();
        onFiles(e.dataTransfer.files);
    };

    const eliminar = (idx) => {
        setForm(f => {
            const imgs = [...f.imagenes];
            URL.revokeObjectURL(imgs[idx].preview);
            imgs.splice(idx, 1);
            return { ...f, imagenes: imgs };
        });
    };

    return (
        <Box>
            {/* ── Fotos ── */}
            <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '22px', color: C.ink, letterSpacing: '-0.005em', mb: 0.75 }}>
                Fotos del <Box component="em" sx={{ fontStyle: 'italic', color: C.green }}>servicio</Box>.
            </Typography>
            <Typography sx={{ fontSize: '14px', color: C.inkSoft, mb: 3 }}>
                Sube hasta {MAX_FOTOS} fotos. La primera será la portada en el catálogo.
            </Typography>

            {/* Drop zone */}
            <Box
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileRef.current?.click()}
                sx={{
                    border: `2px dashed ${C.line}`, borderRadius: '16px',
                    p: '36px 24px', textAlign: 'center', bgcolor: C.cream,
                    cursor: form.imagenes.length >= MAX_FOTOS ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s', mb: 2,
                    '&:hover': form.imagenes.length < MAX_FOTOS ? {
                        borderColor: C.amber,
                        bgcolor: 'rgba(214,139,74,0.04)',
                    } : {},
                }}
            >
                <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: '#fff', border: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 1.75, color: C.green }}>
                    <CloudUploadRounded sx={{ fontSize: 22 }} />
                </Box>
                <Typography sx={{ fontSize: '14px', fontWeight: 600, color: C.ink, mb: '4px' }}>
                    {form.imagenes.length >= MAX_FOTOS ? 'Máximo de fotos alcanzado' : 'Arrastra tus fotos aquí'}
                </Typography>
                <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: C.inkMute, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    JPG · PNG · Hasta 5MB c/u
                </Typography>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => onFiles(e.target.files)}
                />
            </Box>

            {/* Galería preview */}
            {form.imagenes.length > 0 && (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.25, mb: 4 }}>
                    {form.imagenes.map((img, idx) => (
                        <Box key={img.nombre + idx} sx={{ position: 'relative', aspectRatio: '1', borderRadius: '12px', overflow: 'hidden' }}>
                            <Box component="img" src={img.preview} alt={img.nombre} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <IconButton
                                onClick={() => eliminar(idx)}
                                size="small"
                                sx={{
                                    position: 'absolute', top: 5, right: 5,
                                    bgcolor: 'rgba(22,53,40,0.85)', color: '#fff',
                                    width: 22, height: 22, backdropFilter: 'blur(4px)',
                                    '&:hover': { bgcolor: 'rgba(22,53,40,1)' },
                                    '& svg': { fontSize: 11 },
                                }}
                            >
                                <DeleteRounded />
                            </IconButton>
                            {idx === 0 && (
                                <Box sx={{
                                    position: 'absolute', bottom: 5, left: 5,
                                    bgcolor: C.amber, color: C.greenDeep,
                                    fontFamily: '"JetBrains Mono", monospace', fontSize: '8px', fontWeight: 700,
                                    px: 0.875, py: '2px', borderRadius: '999px', letterSpacing: '0.06em',
                                }}>
                                    Portada
                                </Box>
                            )}
                        </Box>
                    ))}
                    {/* Placeholder add */}
                    {form.imagenes.length < MAX_FOTOS && (
                        <Box
                            onClick={() => fileRef.current?.click()}
                            sx={{
                                aspectRatio: '1', borderRadius: '12px', cursor: 'pointer',
                                bgcolor: C.cream, border: `1px solid ${C.line}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: C.inkMute, fontSize: '24px', transition: 'all 0.2s',
                                '&:hover': { borderColor: C.amber, color: C.amber },
                            }}
                        >+</Box>
                    )}
                </Box>
            )}

            {/* ── Vista previa ── */}
            <Box sx={{
                background: `linear-gradient(135deg, ${C.greenDeep} 0%, #0a1f17 100%)`,
                borderRadius: '24px', p: { xs: 3, sm: 4.5 }, position: 'relative', overflow: 'hidden',
            }}>
                {/* Glow decorativo */}
                <Box sx={{ position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(214,139,74,0.15), transparent 70%)', pointerEvents: 'none' }} />

                <Box sx={{ position: 'relative', zIndex: 2 }}>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: C.amber, letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 600, mb: 1.25 }}>
                        Vista previa · Resumen
                    </Typography>
                    <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: '24px', color: C.cream, letterSpacing: '-0.01em', mb: 3 }}>
                        Así verán los <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>propietarios</Box> tu servicio.
                    </Typography>

                    {/* Filas de resumen */}
                    {[
                        { l: 'Categoría',    v: cat?.nombre ?? '—' },
                        { l: 'Servicio',     v: form.nombre || '—', big: true },
                        { l: 'Precio',       v: form.tipo_precio === 'a_cotizar' ? 'A cotizar' : `${form.es_precio_desde ? 'Desde ' : ''}${fmt(form.precio_base)} MXN`, price: true },
                        { l: 'Entrega',      v: form.dias_entrega ? `${form.dias_entrega} días desde aprobación` : '—' },
                        { l: 'Impacto',      v: form.impacto_pct ? `↑ +${form.impacto_pct}%${form.impacto_beneficio ? ' · ' + form.impacto_beneficio : ''}` : '—', amber: true },
                        { l: 'Cobertura',    v: form.zona_cobertura || '—' },
                    ].map(({ l, v, big, price, amber: isAmber }) => (
                        <Box key={l} sx={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            py: 1.5, borderBottom: '1px solid rgba(250,247,236,0.08)',
                            '&:last-child': { borderBottom: 'none' }, gap: 2,
                        }}>
                            <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '11px', color: 'rgba(250,247,236,0.55)', letterSpacing: '0.08em', textTransform: 'uppercase', flexShrink: 0 }}>
                                {l}
                            </Typography>
                            <Typography sx={{
                                fontSize: big ? '17px' : price ? '22px' : '14px',
                                fontFamily: big || price ? '"Fraunces", serif' : '"Inter", sans-serif',
                                fontWeight: 500, color: isAmber ? C.amber : C.cream,
                                textAlign: 'right', fontStyle: big ? 'italic' : 'normal',
                                letterSpacing: price ? '-0.01em' : 'normal',
                            }}>
                                {v}
                            </Typography>
                        </Box>
                    ))}
                </Box>

                {/* Desglose ganancias */}
                {form.precio_base && form.tipo_precio !== 'a_cotizar' && (
                    <Box sx={{
                        mt: 2.5, p: '18px 22px', borderRadius: '14px',
                        bgcolor: 'rgba(214,139,74,0.08)', border: '1px solid rgba(214,139,74,0.25)',
                        position: 'relative', zIndex: 2,
                    }}>
                        <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: C.amber, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600, mb: 1.75, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <StarRounded sx={{ fontSize: 12 }} /> Lo que recibes por venta
                        </Typography>
                        {[
                            { l: 'Precio publicado',        v: fmt(form.precio_base) },
                            { l: 'Comisión Landora · 30%',  v: `– ${comis.landora}`, muted: true },
                        ].map(({ l, v, muted }) => (
                            <Box key={l} sx={{ display: 'flex', justifyContent: 'space-between', py: '6px' }}>
                                <Typography sx={{ fontSize: '13px', color: muted ? 'rgba(250,247,236,0.55)' : 'rgba(250,247,236,0.8)' }}>{l}</Typography>
                                <Typography sx={{ fontSize: '13px', color: muted ? 'rgba(250,247,236,0.55)' : 'rgba(250,247,236,0.8)' }}>{v}</Typography>
                            </Box>
                        ))}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1.5, mt: 1, borderTop: '1px solid rgba(250,247,236,0.15)' }}>
                            <Typography sx={{ fontFamily: '"Fraunces", serif', fontSize: '18px', fontWeight: 500, color: C.cream }}>Tu ingreso por venta</Typography>
                            <Typography sx={{ fontFamily: '"Fraunces", serif', fontSize: '18px', fontWeight: 500, fontStyle: 'italic', color: C.amber }}>{comis.proveedor}</Typography>
                        </Box>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

// ─── VALIDACIONES por paso ────────────────────────────────────────────────────
const validarPaso = (paso, form) => {
    if (paso === 1) return !!form.id_categoria;
    if (paso === 2) return form.nombre.trim().length >= 3 && form.descripcion.trim().length >= 10;
    if (paso === 3) return !!form.tipo_solicitud && !!form.tipo_precio && form.zona_cobertura.trim().length > 0 && (form.tipo_precio === 'a_cotizar' || form.precio_base !== '');
    return true;
};

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────
export default function PublicarServicioModal({ open, onClose, onPublicado }) {
    const [paso,        setPaso]        = useState(1);
    const [form,        setForm]        = useState(FORM_INICIAL);
    const [categorias,  setCategorias]  = useState([]);
    const [loadingCats, setLoadingCats] = useState(false);
    const [enviando,    setEnviando]    = useState(false);
    const [error,       setError]       = useState(null);
    const { enqueueSnackbar } = useSnackbar();

    // Cargar categorías al abrir
    useEffect(() => {
        if (!open) return;
        const cargar = async () => {
            setLoadingCats(true);
            const res = await obtenerCategoriasServicio();
            if (res.success) setCategorias(res.data);
            setLoadingCats(false);
        };
        cargar();
    }, [open]);

    // Reset al cerrar
    const handleClose = () => {
        setPaso(1);
        setForm(FORM_INICIAL);
        setError(null);
        onClose();
    };

    const siguiente = () => {
        if (validarPaso(paso, form)) { setError(null); setPaso(p => p + 1); }
        else setError('Completa los campos requeridos para continuar.');
    };

    const anterior = () => { setError(null); setPaso(p => p - 1); };

    const enviar = async () => {
        setEnviando(true);
        setError(null);

        const formData = new FormData();
        formData.append('id_categoria',      form.id_categoria);
        formData.append('nombre',            form.nombre.trim());
        formData.append('descripcion',       form.descripcion.trim());
        formData.append('subtitulo',         form.subtitulo.trim());
        formData.append('que_incluye',       form.que_incluye.trim());
        formData.append('impacto_pct',       form.impacto_pct);
        formData.append('impacto_beneficio', form.impacto_beneficio.trim());
        formData.append('tipo_precio',       form.tipo_precio);
        formData.append('precio_base',       form.tipo_precio !== 'a_cotizar' ? form.precio_base : '');
        formData.append('es_precio_desde',   form.es_precio_desde);
        formData.append('tipo_solicitud',    form.tipo_solicitud);
        formData.append('dias_entrega',      form.dias_entrega);
        formData.append('zona_cobertura',    form.zona_cobertura.trim());
        formData.append('tags', JSON.stringify(
            form.que_incluye.split('\n').map(s => s.trim()).filter(Boolean)
        ));

        form.imagenes.forEach((img, idx) => {
            formData.append(`imagen_${idx}`, img.file, img.nombre);
        });
        formData.append('total_imagenes', form.imagenes.length);

        const res = await publicarServicio(formData);

        if (res.success) {
            setEnviando(false);
            enqueueSnackbar('✓ Servicio publicado exitosamente. ¡Llegará a muchos propietarios!', { 
                variant: 'success',
                anchorOrigin: { vertical: 'top', horizontal: 'center' },
                autoHideDuration: 5000,
            });
            onPublicado?.(res.data);
            handleClose();
        } else {
            setError(res.mensaje ?? 'Ocurrió un error al publicar el servicio.');
            setEnviando(false);
        }
    };

    const puedeAvanzar = validarPaso(paso, form);

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            scroll="paper"
            PaperProps={{
                sx: {
                    borderRadius: '24px',
                    bgcolor: C.ivory,
                    border: `1px solid ${C.lineSoft}`,
                    boxShadow: '0 32px 80px rgba(0,0,0,0.18)',
                    m: { xs: 1, sm: 3 },
                    maxHeight: { xs: '95vh', sm: '92vh' },
                },
            }}
        >
            {/* ── Header modal ── */}
            <Box sx={{
                px: { xs: 3, sm: 5 }, pt: { xs: 3, sm: 4 }, pb: 0,
                background: `linear-gradient(180deg, ${C.greenDeep} 0%, ${C.green} 100%)`,
                borderRadius: '24px 24px 0 0',
                position: 'relative',
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                    <Box>
                        <Typography sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: C.amber, letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 600, mb: 0.75 }}>
                            ★ Nuevo servicio
                        </Typography>
                        <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 500, fontSize: { xs: '26px', sm: '34px' }, color: C.cream, letterSpacing: '-0.02em', lineHeight: 1.05 }}>
                            Publica un servicio{' '}
                            <Box component="em" sx={{ fontStyle: 'italic', color: C.amber }}>nuevo</Box>.
                        </Typography>
                    </Box>
                    <IconButton
                        onClick={handleClose}
                        size="small"
                        sx={{ color: 'rgba(250,247,236,0.6)', '&:hover': { color: C.cream, bgcolor: 'rgba(250,247,236,0.08)' } }}
                    >
                        <CloseRounded />
                    </IconButton>
                </Box>

                {/* Stepper */}
                <Box sx={{ pb: 3.5 }}>
                    <Stepper paso={paso} />
                </Box>
            </Box>

            {/* ── Contenido ── */}
            <DialogContent sx={{ px: { xs: 3, sm: 5 }, py: 4, bgcolor: C.ivory }}>
                {error && (
                    <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3, borderRadius: '12px' }}>
                        {error}
                    </Alert>
                )}

                {/* Contenido de cada paso */}
                <Box sx={{
                    bgcolor: '#fff', border: `1px solid ${C.lineSoft}`,
                    borderRadius: '20px', p: { xs: 3, sm: 4 }, mb: 3,
                }}>
                    {paso === 1 && <Paso1 form={form} setForm={setForm} categorias={categorias} loadingCats={loadingCats} />}
                    {paso === 2 && <Paso2 form={form} setForm={setForm} />}
                    {paso === 3 && <Paso3 form={form} setForm={setForm} />}
                    {paso === 4 && <Paso4 form={form} setForm={setForm} categorias={categorias} />}
                </Box>

                {/* ── Acciones ── */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                    <BtnGhost onClick={paso === 1 ? handleClose : anterior}>
                        <ArrowBackRounded sx={{ fontSize: 14 }} />
                        {paso === 1 ? 'Cancelar' : 'Atrás'}
                    </BtnGhost>

                    <Box sx={{ display: 'flex', gap: 1.25 }}>
                        {paso < 4 ? (
                            <BtnPrimary onClick={siguiente} disabled={!puedeAvanzar}>
                                Continuar
                                <ArrowForwardRounded sx={{ fontSize: 14 }} />
                            </BtnPrimary>
                        ) : (
                            <BtnPrimary amber onClick={enviar} loading={enviando} disabled={enviando}>
                                Enviar a revisión
                                <ArrowForwardRounded sx={{ fontSize: 14 }} />
                            </BtnPrimary>
                        )}
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
    );
}