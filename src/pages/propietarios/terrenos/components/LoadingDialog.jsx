import { 
    Dialog, 
    DialogContent, 
    Box, 
    Typography, 
    CircularProgress,
    LinearProgress
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";

export default function LoadingDialog({ open, progress, status, error }) {
    return (
        <Dialog 
            open={open} 
            maxWidth="xs" 
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    p: 3,
                    textAlign: "center"
                }
            }}
        >
            <DialogContent>
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                    {status === "loading" && (
                        <>
                            <CircularProgress 
                                size={80} 
                                thickness={4}
                                sx={{ color: "#2E7D32" }}
                                variant="determinate"
                                value={progress}
                            />
                            <Typography variant="h6" sx={{ fontWeight: 600, color: "#1B5E20" }}>
                                {Math.round(progress)}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Registrando terreno...
                            </Typography>
                            <Box sx={{ width: "100%", mt: 1 }}>
                                <LinearProgress 
                                    variant="determinate" 
                                    value={progress}
                                    sx={{ 
                                        height: 8, 
                                        borderRadius: 4,
                                        bgcolor: "#E8F5E9",
                                        "& .MuiLinearProgress-bar": {
                                            bgcolor: "#2E7D32",
                                            borderRadius: 4
                                        }
                                    }}
                                />
                            </Box>
                        </>
                    )}
                    
                    {status === "success" && (
                        <>
                            <CheckCircleIcon sx={{ fontSize: 80, color: "#4CAF50" }} />
                            <Typography variant="h6" sx={{ fontWeight: 600, color: "#1B5E20" }}>
                                ¡Terreno registrado!
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Redirigiendo...
                            </Typography>
                        </>
                    )}
                    
                    {status === "error" && (
                        <>
                            <ErrorIcon sx={{ fontSize: 80, color: "#f44336" }} />
                            <Typography variant="h6" sx={{ fontWeight: 600, color: "#d32f2f" }}>
                                Error al registrar
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {error}
                            </Typography>
                        </>
                    )}
                </Box>
            </DialogContent>
        </Dialog>
    );
}