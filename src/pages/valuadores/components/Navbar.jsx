import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Avatar,
    IconButton, Menu, MenuItem,
    Divider, Tooltip,
} from '@mui/material';
import {
    HomeWorkRounded,
    EditRounded,
    LogoutRounded,
} from '@mui/icons-material';

import { useAuthStore } from '@store/authStore';

import { getInitials } from '../../../utils/index';

import ModalCiereSesion from './ModalCiereSesion';

export default function Navbar() {
    const navigate = useNavigate();
    const user = useAuthStore(state => state.user);
    const { logout } = useAuthStore()
    const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);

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
        navigate('/valuador/editar-perfil')
    };

    return (
        <Box
            component="header"
            sx={{
                bgcolor: 'primary.main',
                px: { xs: 2, md: 12 },
                height: 60,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'sticky',
                top: 0,
                zIndex: 100,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <a href="/valuador">
                        <img
                            src="/images/logo-dark.svg"
                            alt="Landora Logo"
                            style={{ height: '40px', width: 'auto' }}
                        />
                    </a>
                </Box>
            </Box>

            {/* Right: avatar menu */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Tooltip title="Opciones de cuenta">
                    <IconButton onClick={(e) => setProfileMenuAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
                        <Avatar sx={{
                            bgcolor: 'secondary.main', color: '#1A1A1A',
                            fontWeight: 700, width: 36, height: 36, fontSize: '0.85rem',
                        }}>
                            {getInitials(user.nombre_completo)}
                        </Avatar>
                    </IconButton>
                </Tooltip>

                <Menu
                    anchorEl={profileMenuAnchor}
                    open={Boolean(profileMenuAnchor)}
                    onClose={() => setProfileMenuAnchor(null)}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{ sx: { mt: 1, minWidth: 185, borderRadius: 2 } }}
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
            <ModalCiereSesion open={openExit} onClose={handleOpenCloseExit} onExitConfirm={handleLogout}/>
        </Box>
    )
}
