import { Box, Paper, Typography, Button } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { HomeRounded } from '@mui/icons-material'

function NotFoundPage() {
    return (
        <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minHeight="60vh"
            textAlign="center"
            gap={2}
        >
            <Paper sx={{ p: 4, borderRadius: 3 }} elevation={3}>
                <Typography
                    variant="h1"
                    fontWeight={800}
                    sx={{ fontSize: { xs: '5rem', md: '8rem' }, color: 'primary.main', lineHeight: 1 }}
                >
                    404
                </Typography>
                <Typography variant="h5" fontWeight={600}>
                    Página no encontrada
                </Typography>
                <Typography variant="body1" color="text.secondary" maxWidth={400}>
                    La página que buscas no existe o fue movida.
                </Typography>
                <Button
                    component={RouterLink}
                    to="/"
                    variant="contained"
                    size="large"
                    startIcon={<HomeRounded />}
                    sx={{ mt: 2 }}
                >
                    Volver al inicio
                </Button>
            </Paper>
        </Box>
    )
}

export default NotFoundPage