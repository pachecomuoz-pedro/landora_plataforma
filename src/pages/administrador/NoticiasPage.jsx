import { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Button, Card, CardContent, CardMedia,
  Grid, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Divider, Alert, Chip,
  CircularProgress, Switch, FormControlLabel,
} from '@mui/material';
import {
  AddOutlined, EditOutlined, DeleteOutlined,
  Close, LinkOutlined, ImageOutlined,
} from '@mui/icons-material';
import {
  obtenerNoticias, registrarNoticia,
  editarNoticia, eliminarNoticia,
} from '../../api/administrador/noticiasApi';

const TAGS = ['Inversión', 'Tecnología', 'Regulación', 'Mercado', 'Empresa'];

const INITIAL = {
  titulo: '', subtitulo: '', descripcion: '',
  enlace: '', tag: '', activo: true,
};

/* ── Modal CRUD ────────────────────────────────────────────────────────────── */
function NoticiaModal({ open, onClose, noticia, onSaved }) {
  const [form, setForm]         = useState(INITIAL);
  const [imagen, setImagen]     = useState(null);
  const [preview, setPreview]   = useState(null);
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const fileRef = useRef();
  const isEdit  = Boolean(noticia);

  useEffect(() => {
    if (open) {
      if (noticia) {
        setForm({
          titulo:      noticia.titulo,
          subtitulo:   noticia.subtitulo || '',
          descripcion: noticia.descripcion,
          enlace:      noticia.enlace,
          tag:         noticia.tag,
          activo:      noticia.activo,
        });
        setPreview(noticia.imagen_url || null);
      } else {
        setForm(INITIAL);
        setPreview(null);
      }
      setImagen(null);
      setErrors({});
      setApiError('');
      setSuccess(false);
    }
  }, [noticia, open]);

  const handleChange = (e) => {
    setApiError('');
    setErrors(p => ({ ...p, [e.target.name]: '' }));
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagen(file);
    setPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const e = {};
    if (!form.titulo.trim())      e.titulo      = 'El título es requerido';
    if (!form.descripcion.trim()) e.descripcion = 'La descripción es requerida';
    if (!form.enlace.trim())      e.enlace      = 'El enlace es requerido';
    if (!form.tag)                e.tag         = 'Selecciona una categoría';
    if (!isEdit && !imagen)       e.imagen      = 'La imagen es requerida';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imagen) fd.append('imagen', imagen);

    setLoading(true);
    const result = isEdit
      ? await editarNoticia(noticia.id, fd)
      : await registrarNoticia(fd);
    setLoading(false);

    if (!result.success) {
      setApiError(result.mensaje || result.primer_error || 'Error al guardar');
      return;
    }
    setSuccess(true);
    setTimeout(() => { onSaved(); onClose(); }, 1200);
  };

  // Estilo uniforme para todos los campos
  const inputSx = {
    width: '100%',
    mb: 2,
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      backgroundColor: '#fff',
      fontSize: '0.9rem',
      fontFamily: '"DM Sans", sans-serif',
    },
    '& .MuiInputLabel-root': {
      fontFamily: '"DM Sans", sans-serif',
      fontSize: '0.9rem',
    },
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        fontWeight: 700, fontSize: '1rem', fontFamily: '"DM Sans",sans-serif', color: '#1A1A1A',
        pb: 1,
      }}>
        {isEdit ? 'Editar Noticia' : 'Nueva Noticia'}
        <IconButton onClick={onClose} size="small"><Close fontSize="small" /></IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>
        {success ? (
          <Alert severity="success" sx={{ mt: 1 }}>
            Noticia {isEdit ? 'editada' : 'registrada'} correctamente
          </Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>

            {apiError && (
              <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>
            )}

            {/* Imagen */}
            <Box
              onClick={() => fileRef.current.click()}
              sx={{
                border: `2px dashed ${errors.imagen ? '#d32f2f' : 'rgba(26,74,58,0.25)'}`,
                borderRadius: '12px', p: 2, cursor: 'pointer', mb: 2,
                display: 'flex', alignItems: 'center', gap: 2,
                '&:hover': { borderColor: '#1A4A3A', bgcolor: 'rgba(26,74,58,0.03)' },
              }}
            >
              {preview ? (
                <Box component="img" src={preview} alt="preview"
                  sx={{ width: 80, height: 56, objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
              ) : (
                <Box sx={{
                  width: 56, height: 56, bgcolor: 'rgba(26,74,58,0.08)',
                  borderRadius: '8px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                }}>
                  <ImageOutlined sx={{ color: '#1A4A3A', fontSize: 26 }} />
                </Box>
              )}
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: '0.875rem',
                  fontFamily: '"DM Sans",sans-serif', color: '#1A4A3A' }}>
                  {preview ? 'Cambiar imagen' : 'Subir imagen'}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF',
                  fontFamily: '"DM Sans",sans-serif' }}>
                  JPG, PNG o WEBP
                </Typography>
              </Box>
              <input ref={fileRef} type="file" accept="image/*"
                style={{ display: 'none' }} onChange={handleFile} />
            </Box>
            {errors.imagen && (
              <Typography sx={{ color: '#d32f2f', fontSize: '0.75rem', mt: -1.5, mb: 1.5, ml: 0.5 }}>
                {errors.imagen}
              </Typography>
            )}

            {/* Título */}
            <TextField
              sx={inputSx} size="small" label="Título" name="titulo"
              value={form.titulo} onChange={handleChange}
              error={!!errors.titulo} helperText={errors.titulo}
            />

            {/* Subtítulo */}
            <TextField
              sx={inputSx} size="small" label="Subtítulo (opcional)"
              name="subtitulo" value={form.subtitulo} onChange={handleChange}
            />

            {/* Descripción */}
            <TextField
              sx={inputSx} size="small" label="Descripción" name="descripcion"
              value={form.descripcion} onChange={handleChange} multiline rows={3}
              error={!!errors.descripcion} helperText={errors.descripcion}
            />

            {/* Categoría — más grande */}
            <TextField
              select
              label="Categoría"
              name="tag"
              value={form.tag}
              onChange={handleChange}
              error={!!errors.tag}
              helperText={errors.tag}
              sx={{
                width: '100%',
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  backgroundColor: '#fff',
                  fontSize: '1rem',
                  fontFamily: '"DM Sans", sans-serif',
                  minHeight: '56px',
                },
                '& .MuiInputLabel-root': {
                  fontFamily: '"DM Sans", sans-serif',
                  fontSize: '1rem',
                  fontWeight: 600,
                },
              }}
            >
              <MenuItem value="" disabled>
                <em style={{ color: '#9CA3AF', fontFamily: '"DM Sans", sans-serif', fontStyle: 'normal' }}>
                  Selecciona una categoría
                </em>
              </MenuItem>
              {TAGS.map(t => (
                <MenuItem key={t} value={t}
                  sx={{ fontFamily: '"DM Sans", sans-serif', fontSize: '0.95rem' }}>
                  {t}
                </MenuItem>
              ))}
            </TextField>

            {/* Enlace externo */}
            <TextField
              sx={inputSx} size="small" label="Enlace externo" name="enlace"
              value={form.enlace} onChange={handleChange}
              error={!!errors.enlace} helperText={errors.enlace}
              InputProps={{
                startAdornment: <LinkOutlined sx={{ fontSize: 18, color: '#9CA3AF', mr: 0.75 }} />,
              }}
            />

            {/* Visible en la landing */}
            <Box sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              px: 2, py: 1.25, bgcolor: 'rgba(26,74,58,0.04)',
              borderRadius: '12px', border: '1px solid rgba(26,74,58,0.1)',
            }}>
              <Typography sx={{ fontSize: '0.9rem', fontFamily: '"DM Sans",sans-serif', color: '#4A5568' }}>
                Visible en la landing
              </Typography>
              <Switch
                checked={form.activo}
                onChange={(e) => setForm(p => ({ ...p, activo: e.target.checked }))}
                sx={{
                  '& .MuiSwitch-thumb': { bgcolor: form.activo ? '#1A4A3A' : '#9CA3AF' },
                  '& .MuiSwitch-track': { bgcolor: form.activo ? 'rgba(26,74,58,0.4) !important' : undefined },
                }}
              />
            </Box>

          </Box>
        )}
      </DialogContent>

      {!success && (
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={onClose} sx={{
            borderColor: '#1A4A3A', color: '#1A4A3A',
            borderRadius: '50px', textTransform: 'none',
            fontFamily: '"DM Sans",sans-serif',
          }}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleSubmit} disabled={loading} sx={{
            bgcolor: '#1A4A3A', '&:hover': { bgcolor: '#0F2D22' },
            borderRadius: '50px', textTransform: 'none',
            fontFamily: '"DM Sans",sans-serif',
          }}>
            {loading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Publicar Noticia'}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}

/* ── Confirm delete ────────────────────────────────────────────────────────── */
function ConfirmDialog({ open, onClose, onConfirm, titulo }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', fontFamily: '"DM Sans",sans-serif' }}>
        ¿Eliminar noticia?
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: '0.9rem', fontFamily: '"DM Sans",sans-serif', color: '#4A5568' }}>
          Se eliminará <strong>"{titulo}"</strong> de forma permanente.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined" sx={{
          borderColor: '#1A4A3A', color: '#1A4A3A',
          borderRadius: '50px', textTransform: 'none',
        }}>
          Cancelar
        </Button>
        <Button onClick={onConfirm} variant="contained" sx={{
          bgcolor: '#c0392b', '&:hover': { bgcolor: '#922b21' },
          borderRadius: '50px', textTransform: 'none',
        }}>
          Eliminar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ── Main ──────────────────────────────────────────────────────────────────── */
export default function NoticiasPage() {
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [deleting, setDeleting] = useState(null);

  const cargar = async () => {
    setLoading(true);
    const res = await obtenerNoticias();
    setNoticias(res.success ? res.data : []);
    setLoading(false);
  };

  useEffect(() => { cargar(); }, []);

  const abrirNueva  = () => { setEditing(null); setModal(true); };
  const abrirEditar = (n) => { setEditing(n);   setModal(true); };
  const cerrarModal = () => { setModal(false);  setEditing(null); };

  const confirmarEliminar = async () => {
    await eliminarNoticia(deleting.id);
    setDeleting(null);
    cargar();
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography sx={{ fontSize: '1.2rem', fontWeight: 700,
            fontFamily: '"DM Sans",sans-serif', color: '#1A1A1A' }}>
            Noticias
          </Typography>
          <Typography sx={{ fontSize: '0.8rem', color: '#9CA3AF', fontFamily: '"DM Sans",sans-serif' }}>
            {noticias.length} publicación{noticias.length !== 1 ? 'es' : ''}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddOutlined />} onClick={abrirNueva} sx={{
          bgcolor: '#1A4A3A', '&:hover': { bgcolor: '#0F2D22' },
          borderRadius: '50px', textTransform: 'none',
          fontFamily: '"DM Sans",sans-serif', fontWeight: 600, boxShadow: 'none',
        }}>
          Nueva Noticia
        </Button>
      </Box>

      {/* Contenido */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
          <CircularProgress sx={{ color: '#2D6B52' }} />
        </Box>
      ) : noticias.length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <Typography sx={{ color: '#9CA3AF', fontFamily: '"DM Sans",sans-serif' }}>
            No hay noticias publicadas todavía.
          </Typography>
        </Box>
      ) : (
<Grid container spacing={2.5} alignItems="stretch">
  {noticias.map((n) => (
    <Grid item xs={12} sm={6} lg={4} key={n.id}
      sx={{ display: 'flex' }}  // 👈 esto hace que las cards se estiren igual
    >
      <Card variant="outlined" sx={{
        borderRadius: 4, overflow: 'hidden', width: '100%', // 👈 width 100%
        border: '1px solid rgba(26,74,58,0.10)',
        boxShadow: '0 2px 8px rgba(26,74,58,0.06)',
        display: 'flex', flexDirection: 'column',
      }}>
                <CardMedia component="img" height="160"
                  image={n.imagen_url} alt={n.titulo}
                  sx={{ objectFit: 'cover' }} />

                <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Chip label={n.tag} size="small" sx={{
                      bgcolor: 'rgba(45,107,82,0.12)', color: '#1A4A3A',
                      fontWeight: 700, fontSize: '0.7rem', fontFamily: '"DM Sans",sans-serif',
                    }} />
                    <Chip label={n.activo ? 'Visible' : 'Oculto'} size="small" sx={{
                      bgcolor: n.activo ? 'rgba(45,107,82,0.10)' : 'rgba(0,0,0,0.07)',
                      color: n.activo ? '#1A4A3A' : '#6B7280',
                      fontWeight: 600, fontSize: '0.7rem', fontFamily: '"DM Sans",sans-serif',
                    }} />
                  </Box>

                  <Typography sx={{ fontWeight: 700, fontSize: '0.95rem',
                    fontFamily: '"DM Sans",sans-serif', color: '#1A1A1A', lineHeight: 1.3 }}>
                    {n.titulo}
                  </Typography>

                  {n.subtitulo && (
                    <Typography sx={{ fontSize: '0.8rem', color: '#4A5568',
                      fontFamily: '"DM Sans",sans-serif', fontStyle: 'italic' }}>
                      {n.subtitulo}
                    </Typography>
                  )}

                  <Typography sx={{
                    fontSize: '0.82rem', color: '#6B7280',
                    fontFamily: '"DM Sans",sans-serif', lineHeight: 1.5, flex: 1,
                    display: '-webkit-box', WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {n.descripcion}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Button size="small" variant="outlined" fullWidth
                      startIcon={<EditOutlined sx={{ fontSize: 15 }} />}
                      onClick={() => abrirEditar(n)}
                      sx={{
                        borderColor: '#1A4A3A', color: '#1A4A3A',
                        borderRadius: '50px', textTransform: 'none',
                        fontSize: '0.78rem', fontFamily: '"DM Sans",sans-serif', py: 0.5,
                      }}>
                      Editar
                    </Button>
                    <IconButton size="small" onClick={() => setDeleting(n)} sx={{
                      color: '#c0392b', border: '1px solid rgba(192,57,43,0.3)',
                      borderRadius: 2, px: 1.5,
                    }}>
                      <DeleteOutlined sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <NoticiaModal
        open={modal}
        onClose={cerrarModal}
        noticia={editing}
        onSaved={cargar}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmarEliminar}
        titulo={deleting?.titulo}
      />
    </Box>
  );
}