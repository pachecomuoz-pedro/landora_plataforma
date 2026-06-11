import apiLandora from '../axiosClient';

export async function obtenerServicios() {
    try {
        const response = await apiLandora.get('/concierge/servicios/');
        return {
            success: true,
            data: response.data ?? response,
        };
    } catch (error) {
        console.error('Error al obtener servicios:', error);
        return {
            success: false,
            errores: error.data?.errores || {},
            mensaje: error.data?.mensaje || error.message,
        };
    }
}

export async function editarServicio(id, servicio) {
    try {
        const response = await apiLandora.patch(
            `/concierge/servicios/${id}/`,
            servicio
        );
        return {
            success: true,
            data: response.data ?? response,
        };
    } catch (error) {
        console.error('Error al editar servicio:', error);
        return {
            success: false,
            errores: error.data?.errores || {},
            mensaje: error.data?.mensaje || error.message,
        };
    }
}

export async function eliminarServicio(id) {
    try {
        const response = await apiLandora.delete(`/concierge/servicios/${id}/`);
        return {
            success: true,
            data: response.data ?? response,
        };
    } catch (error) {
        console.error('Error al eliminar servicio:', error);
        return {
            success: false,
            errores: error.data?.errores || {},
            mensaje: error.data?.mensaje || error.message,
        };
    }
}