import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function loginPropietario(payload) {
    const [error, response] = await to(apiLandora.post('/login', payload));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}
