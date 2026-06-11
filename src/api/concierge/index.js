import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function obtenerCategorias() {
    const [error, response] = await to(apiLandora.get('/concierge/categorias/'));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function registrarProveedor(payload) {
    const [error, response] = await to(apiLandora.post('/concierge/proveedores/', payload));
    console.log('Respuesta del servidor:', {response, error});

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}
