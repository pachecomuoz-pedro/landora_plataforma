// components/shared/CamposComunes.jsx
// Sub-componentes reutilizables entre los 3 formularios

import { useRef } from 'react'
import {
    TextField, InputAdornment, IconButton,
    Box, Typography, Paper, Tooltip,
} from '@mui/material'
import {
    Visibility, VisibilityOff,
    UploadFileRounded, CheckCircleRounded, CancelRounded,
} from '@mui/icons-material'

// ─── Campo de contraseña ──────────────────────────────────────────────────────

export function PasswordField({ label, name, value, show, onToggle, onChange, onBlur, error, helperText }) {
    return (
        <TextField
            fullWidth
            label={label}
            name={name}
            type={show ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            autoComplete="new-password"
            error={error}
            helperText={helperText}
            InputProps={{
                endAdornment: (
                    <InputAdornment position="end">
                        <IconButton
                            onClick={onToggle}
                            edge="end"
                            aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        >
                            {show ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                    </InputAdornment>
                ),
            }}
        />
    )
}

// ─── Campo de subida de documento ────────────────────────────────────────────

export function DocumentUploadField({ docKey, label, accept, file, error, onChange, onRemove, requerido = true }) {
    const inputRef = useRef(null)

    return (
        <Box>
            <Typography
                variant="caption"
                color={error ? 'error' : 'text.secondary'}
                fontWeight={600}
                display="block"
                mb={0.5}
            >
                {label} {requerido && '*'}
            </Typography>

            {file ? (
                <Paper
                    variant="outlined"
                    sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        px: 1.5, py: 1, borderRadius: 1,
                        borderColor: 'success.main', bgcolor: 'success.50',
                    }}
                >
                    <Box display="flex" alignItems="center" gap={1} minWidth={0}>
                        <CheckCircleRounded fontSize="small" color="success" />
                        <Tooltip title={file.name}>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 160 }}>
                                {file.name}
                            </Typography>
                        </Tooltip>
                    </Box>
                    <IconButton size="small" onClick={onRemove} aria-label="Quitar archivo">
                        <CancelRounded fontSize="small" color="error" />
                    </IconButton>
                </Paper>
            ) : (
                <Paper
                    variant="outlined"
                    onClick={() => inputRef.current?.click()}
                    sx={{
                        display: 'flex', alignItems: 'center', gap: 1,
                        px: 1.5, py: 1.1, borderRadius: 1, cursor: 'pointer',
                        borderStyle: 'dashed',
                        borderColor: error ? 'error.main' : 'divider',
                        bgcolor: 'background.default',
                        transition: 'border-color 0.2s, background-color 0.2s',
                        '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                    }}
                >
                    <UploadFileRounded fontSize="small" color={error ? 'error' : 'action'} />
                    <Typography variant="body2" color={error ? 'error' : 'text.secondary'}>
                        Seleccionar archivo
                    </Typography>
                </Paper>
            )}

            {error && (
                <Typography variant="caption" color="error" mt={0.3} display="block">
                    {error}
                </Typography>
            )}

            <input
                ref={inputRef}
                type="file"
                accept={accept}
                hidden
                onChange={(e) => {
                    const selected = e.target.files?.[0]
                    if (selected) onChange(docKey, selected)
                    e.target.value = ''
                }}
            />
        </Box>
    )
}