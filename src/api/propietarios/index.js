import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function registrarPropietario(formData) {
    const [error, response] = await to(apiLandora.post(
        '/propietarios/registrar',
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

export async function editarPropietario(formData, id) {
    const [error, response] = await to(apiLandora.post(
        `/propietarios/editar/${id}`,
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

export async function obtenerValuadoresActivos() {
    const [error, response] = await to(apiLandora.get('/valuadores/activos'));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function registrarAvaluo(formData) {
    const [error, response] = await to(apiLandora.post(
        `/solicitudes_valuacion/registrar`,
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

export async function obtenerTerrenosAvaluados(idPropietario) {
    const [error, response] = await to(apiLandora.get(`/terrenos/en-valuacion/${idPropietario}`));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}
