import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Avatar,
    IconButton, Menu, MenuItem,
    Divider, Tooltip,
} from '@mui/material';
import {
    AddRounded,
    EditRounded,
    LogoutRounded,
} from '@mui/icons-material';

// import { useNotificaciones } from '../../../hooks/useNotificaciones';
// import NotificacionesCampana from './NotificacionesCampana';
import { useAuthStore } from '@store/authStore';

import { getInitials } from '../../../utils/index';

import ModalCiereSesion from './ModalCiereSesion';

export default function Navbar() {
    const navigate = useNavigate();
    // useNotificaciones();
    const user = useAuthStore(state => state.user);
    const { logout } = useAuthStore()
    const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);
    const photoPreview = user.foto;

    // Atributos para el odal para la confirmación de cierre de sesión
    const [openExit, setOpenExit] = useState(false);

    const handleOpenCloseExit = () => {
        setProfileMenuAnchor(null);
        setOpenExit(!openExit);
    }

    const handleLogout = () => {
        setProfileMenuAnchor(null);
        logout();
        navigate('/login')
    };

    const handleEditProfile = () => {
        setProfileMenuAnchor(null);
        navigate('/propietario/editar-perfil')
    };

    return (
        <Box
            component="header"
            sx={{
                bgcolor: 'primary.main',
                px: { xs: 2, md: 12 },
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
                <Box
                    sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    <a href="/">
                        <img
                            src="images/logo-dark.svg"
                            alt="Landora Logo"
                            style={{ width: 'auto' }}
                            sx={{
                                height: { xs: '25px', sm: '40px' }, // más chico en móviles (xs), normal en pantallas medianas en adelante
                            }}
                        />
                    </a>
                </Box>
            </Box>

            {/* Right actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {/* Registrar terreno CTA */}
                <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<AddRounded />}
                    size="small"
                    onClick={() => navigate('/propietario/registro-terreno')}
                    sx={{ fontWeight: 700, fontSize: '0.9rem' }}
                >
                    {/* Texto corto en móvil, completo en desktop */}
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                        Registrar Terreno
                    </Box>
                    <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                        Terreno
                    </Box>
                </Button>

                {/* CAMPANITA */}
                {/* <NotificacionesCampana userId={user.id} /> */}

                {/* Avatar / profile menu */}
                <Tooltip title="Opciones de cuenta">
                    <IconButton
                        onClick={(e) => setProfileMenuAnchor(e.currentTarget)}
                        sx={{ p: 0.5 }}
                    >
                        <Avatar
                            src={photoPreview ? photoPreview : undefined}
                            sx={{
                                bgcolor: 'secondary.main',
                                color: '#1A1A1A',
                                fontWeight: 700,
                                width: 36,
                                height: 36,
                                fontSize: '0.85rem',
                                fontFamily: 'DM Sans, sans-serif',
                            }}
                        >
                            {!photoPreview && getInitials(user.nombre_completo)}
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
                    <MenuItem onClick={handleEditProfile} sx={{ gap: 1.5 }}>
                        <EditRounded fontSize="small" sx={{ color: 'text.secondary' }} />
                        <Typography variant="body2" fontWeight={600}>Editar perfil</Typography>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleOpenCloseExit} sx={{ gap: 1.5, color: 'error.main' }}>
                        <LogoutRounded fontSize="small" />
                        <Typography variant="body2" fontWeight={600}>Cerrar sesión</Typography>
                    </MenuItem>
                </Menu>
            </Box>

            {/* Ventana de cerrar sesión */}
            <ModalCiereSesion open={openExit} onClose={handleOpenCloseExit} onExitConfirm={handleLogout} />
        </Box>
    )
}
