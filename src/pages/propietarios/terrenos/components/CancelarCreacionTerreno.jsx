import LogoutIcon from '@mui/icons-material/Logout';
import {
Dialog,
DialogTitle,
DialogContent,
DialogContentText,
DialogActions,
Button,
} from '@mui/material';

const CancelarCreacionTerreno = ({ open, onClose, onExitConfirm }) => {

    return (
        <Dialog open={open} onClose={onClose} >
            <DialogTitle color='primary.main' sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LogoutIcon />
                Cancelar Creación de Terreno
            </DialogTitle>
            <DialogContent>
                <DialogContentText>
                    Tienes cambios sin guardar. ¿Estás seguro de que deseas cancelar la creación del terreno? Se perderán todos los cambios realizados.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="outlined">
                    Cancelar
                </Button>
                <Button onClick={onExitConfirm} variant="contained" color="error">
                    Cancelar creación
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CancelarCreacionTerreno;
