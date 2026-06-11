import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function editarValuador(formData, id) {
    const [error, response] = await to(apiLandora.post(
        `/valuadores/editar/${id}`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    ));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function obtenerSolicitudesValuacionValuador(idValuador) {
    const [error, response] = await to(apiLandora.get(`/solicitudes_valuacion/valuador/${idValuador}`));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function obtenerSolicitudValuacion(idSolicitud) {
    const [error, response] = await to(apiLandora.get(`/solicitudes_valuacion/${idSolicitud}`));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function aceptarRechazarSolicitudValuacion(idSolicitud, endpoint, payload) {
    const [error, response] = await to(apiLandora.patch(`/solicitudes_valuacion/${idSolicitud}/${endpoint}`, payload));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function completarSolicitudValuacion(idSolicitud, formData) {
    const [error, response] = await to(apiLandora.post(
        `/solicitudes_valuacion/${idSolicitud}/completar`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    ));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}


