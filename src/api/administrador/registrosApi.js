import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function registrarAdministrador(payload) {
    const formData = new FormData();
    formData.append('nombre_completo', payload.nombre_completo);
    formData.append('correo',          payload.correo);
    formData.append('password',        payload.password);
    formData.append('rol',             payload.rol);
    formData.append('fecha_creacion',  payload.fecha_creacion);

    const [error, response] = await to(
        apiLandora.post('/administradores/registrar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al registrar el usuario',
        };
    }

    return response;
}

export async function registrarValuador(payload) {
    const formData = new FormData();
    formData.append('nombre_completo', payload.nombre_completo);
    formData.append('correo',          payload.correo);
    formData.append('password',        payload.password);
    formData.append('telefono',        payload.telefono);
    formData.append('activo',          payload.activo);
    formData.append('fecha_creacion',  payload.fecha_creacion);

    const [error, response] = await to(
        apiLandora.post('/valuadores/registrar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al registrar el valuador',
        };
    }

    return response;
}