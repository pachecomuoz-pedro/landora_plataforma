import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, IconButton, Divider,
} from "@mui/material";
import { Close, WarningAmberOutlined } from "@mui/icons-material";

export default function ConfirmDeleteDialog({ open, nombre, onClose, onConfirm, loading }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "1rem", fontWeight: 700, fontFamily: '"DM Sans", sans-serif', color: "#1A1A1A" }}>
        Confirmar eliminación
        <IconButton onClick={onClose} size="small"><Close fontSize="small" /></IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 1 }}>
          <Box sx={{ width: 52, height: 52, borderRadius: "50%", bgcolor: "rgba(220,38,38,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <WarningAmberOutlined sx={{ color: "#DC2626", fontSize: 26 }} />
          </Box>
          <Typography sx={{ fontSize: "0.9rem", color: "#4A5568", fontFamily: '"DM Sans", sans-serif', textAlign: "center" }}>
            ¿Estás seguro que deseas eliminar a{" "}
            <strong style={{ color: "#1A1A1A" }}>{nombre}</strong>?{" "}
            Esta acción no se puede deshacer.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button fullWidth variant="outlined" onClick={onClose} sx={{ borderColor: "#1A4A3A", color: "#1A4A3A", borderRadius: "50px", textTransform: "none", fontFamily: '"DM Sans", sans-serif', fontWeight: 600 }}>
          Cancelar
        </Button>
        <Button fullWidth variant="contained" onClick={onConfirm} disabled={loading} sx={{ bgcolor: "#DC2626", "&:hover": { bgcolor: "#B91C1C" }, borderRadius: "50px", textTransform: "none", fontFamily: '"DM Sans", sans-serif', fontWeight: 600, boxShadow: "none" }}>
          {loading ? "Eliminando..." : "Sí, eliminar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
