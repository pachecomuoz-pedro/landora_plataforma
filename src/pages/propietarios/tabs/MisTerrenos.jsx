import { Box, Card, Typography, CircularProgress, Skeleton } from '@mui/material';
import PropiedadCard from './PropiedadCard';

export default function MisTerrenos({ terrenos, isLoading, error }) {
    return (
        <>
            {/* ── Encabezado ── */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
                    Mis Terrenos
                </Typography>
                {isLoading && (
                    <CircularProgress size={18} thickness={5} sx={{ color: 'primary.main' }} />
                )}
            </Box>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' },
                    gap: 3,
                }}
            >
                {/* Skeletons */}
                {isLoading && Array.from({ length: 3 }).map((_, i) => (
                    <Card
                        key={i}
                        elevation={0}
                        sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}
                    >
                        <Skeleton variant="rectangular" height={160} animation="wave" />
                        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Skeleton variant="text" width="70%" height={24} animation="wave" />
                            <Skeleton variant="text" width="50%" height={18} animation="wave" />
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                                <Skeleton variant="rounded" width={70} height={22} animation="wave" />
                                <Skeleton variant="rounded" width={70} height={22} animation="wave" />
                            </Box>
                            <Skeleton variant="text" width="40%" height={32} animation="wave" sx={{ mt: 0.5 }} />
                            <Skeleton variant="rounded" height={36} animation="wave" sx={{ mt: 1 }} />
                        </Box>
                    </Card>
                ))}

                {/* Tarjetas reales */}
                {!isLoading && terrenos.map((terreno) => (
                    <PropiedadCard key={terreno.id} prop={terreno} />
                ))}

                {/* Error */}
                {!isLoading && error && (
                    <Typography color="error" sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 4 }}>
                        {error}
                    </Typography>
                )}

                {/* Sin terrenos */}
                {!isLoading && !error && terrenos.length === 0 && (
                    <Typography sx={{ gridColumn: '1 / -1', textAlign: 'center', color: 'text.secondary', py: 4 }}>
                        Aún no tienes terrenos registrados.
                    </Typography>
                )}
            </Box>
        </>
    );
}