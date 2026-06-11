import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function subirPropiedades(archivo) {
    const formData = new FormData();
    formData.append('archivo', archivo);

    const [error, response] = await to(
        apiLandora.post('/cargar_propiedades/subir/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.response?.data?.error ?? 'Error al subir el archivo',
        };
    }

    return { success: true, data: response.data };
}

export async function listarPropiedades() {
    const [error, response] = await to(
        apiLandora.get('/propiedades/')
    );

    if (error) return { success: false, data: [] };
    return { success: true, data: response.data };
}