import { Box } from '@mui/material';

/** Hexágono SVG placeholder cuando no hay foto */
export default function TerrainPlaceholder() {
    return (
        <Box
            sx={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(145deg, #0F2D22 0%, #1A4A3A 60%, #2D6B52 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <svg width="80" height="80" viewBox="0 0 100 100" fill="none">
                <polygon
                    points="50,8 90,30 90,70 50,92 10,70 10,30"
                    stroke="rgba(250,250,240,0.18)"
                    strokeWidth="1.5"
                    fill="rgba(250,250,240,0.04)"
                />
                <polygon
                    points="50,20 78,35 78,65 50,80 22,65 22,35"
                    stroke="rgba(250,250,240,0.10)"
                    strokeWidth="1"
                    fill="none"
                />
            </svg>
        </Box>
    );
}