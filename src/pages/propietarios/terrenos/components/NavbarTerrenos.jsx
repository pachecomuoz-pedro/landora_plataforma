import { useNavigate } from 'react-router-dom';
import {
    Box, Button, 
} from '@mui/material';

import {
    ChevronLeftIcon,
} from '../components/LandoraIcons';

export default function NavbarTerrenos({ urlBack = '/propietario' }) {
    const navigate = useNavigate();

    const handleShowExitDialog = () => {
        navigate(urlBack)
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
                    <a href="/propietario">
                        <img
                            src="/images/logo-dark.svg"
                            alt="Landora Logo"
                            style={{ height: '40px', width: 'auto' }}
                        />
                    </a>
                </Box>
            </Box>

            {/* Right actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Button
                    variant="text"
                    onClick={handleShowExitDialog}
                    sx={{ color: 'rgba(255,255,255,0.8)', '&:hover': { color: 'white' } }}
                    startIcon={<ChevronLeftIcon />}
                >
                    Volver
                </Button>
            </Box>
        </Box>
    )
}
