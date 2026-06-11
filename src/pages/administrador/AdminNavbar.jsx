import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Avatar,
    IconButton, Menu, MenuItem,
    Divider, Tooltip,
} from '@mui/material';
import {
    LogoutRounded,
    EditRounded,
} from '@mui/icons-material';

import { useAuthStore } from '@store/authStore';
import { getInitials } from '../../utils/index';

export default function AdminNavbar() {
    const navigate = useNavigate();
    const user = useAuthStore(state => state.user);
    const { logout } = useAuthStore();
    const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);
    const urlFoto = import.meta.env.VITE_API_BASE_URL_MEDIA;
    const photoPreview = user?.foto;

    const handleLogout = () => {
        setProfileMenuAnchor(null);
        logout();
        navigate('/login');
    };

    return (
        <Box
            component="header"
            sx={{
                bgcolor: 'primary.main',
                px: { xs: 2, md: 4 },
                py: 0,
                height: 65,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'sticky',
                top: 0,
                zIndex: 100,
            }}
        >
            {/* Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <a href="/admin">
                    <img
                        src="/images/logo-dark.svg"
                        alt="Landora Logo"
                        style={{ height: '40px', width: 'auto' }}
                    />
                </a>
            </Box>

            {/* Right actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>

                {/* Nombre + rol */}
                <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#FAFAF0', fontFamily: '"DM Sans", sans-serif', lineHeight: 1.2 }}>
                        {user?.nombre_completo}
                    </Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: 'rgba(250,250,240,0.55)', fontFamily: '"DM Sans", sans-serif' }}>
                        Administrador
                    </Typography>
                </Box>

                {/* Avatar / profile menu */}
                <Tooltip title="Opciones de cuenta">
                    <IconButton onClick={(e) => setProfileMenuAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
                        <Avatar
                            src={photoPreview ? `${urlFoto}${photoPreview}` : undefined}
                            sx={{
                                bgcolor: 'secondary.main',
                                color: '#1A1A1A',
                                fontWeight: 700,
                                width: 36,
                                height: 36,
                                fontSize: '0.85rem',
                                fontFamily: '"DM Sans", sans-serif',
                            }}
                        >
                            {getInitials(user?.nombre_completo)}
                        </Avatar>
                    </IconButton>
                </Tooltip>

                <Menu
                    anchorEl={profileMenuAnchor}
                    open={Boolean(profileMenuAnchor)}
                    onClose={() => setProfileMenuAnchor(null)}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{ sx: { mt: 1, minWidth: 180, borderRadius: 2 } }}
                >
                    <MenuItem disabled sx={{ opacity: '1 !important' }}>
                        <Box>
                            <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#1A1A1A', fontFamily: '"DM Sans", sans-serif' }}>
                                {user?.nombre_completo}
                            </Typography>
                            <Typography sx={{ fontSize: '0.75rem', color: '#6B7280', fontFamily: '"DM Sans", sans-serif' }}>
                                {user?.correo}
                            </Typography>
                        </Box>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: 'error.main' }}>
                        <LogoutRounded fontSize="small" />
                        <Typography variant="body2" fontWeight={600}>Cerrar sesión</Typography>
                    </MenuItem>
                </Menu>
            </Box>
        </Box>
    );
}
