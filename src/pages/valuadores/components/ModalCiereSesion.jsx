import LogoutIcon from '@mui/icons-material/Logout';
import {
Dialog,
DialogTitle,
DialogContent,
DialogContentText,
DialogActions,
Button,
} from '@mui/material';

const ModalCiereSesion = ({ open, onClose, onExitConfirm }) => {

    return (
        <Dialog open={open} onClose={onClose} >
            <DialogTitle color='primary.main' sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LogoutIcon />
                Cerrar Sesión
            </DialogTitle>
            <DialogContent>
                <DialogContentText>
                    ¿Estás seguro de que deseas cerrar sesión?
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="outlined">
                    Cancelar
                </Button>
                <Button onClick={onExitConfirm} variant="contained" color="error">
                    Cerrar Sesión
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ModalCiereSesion;
