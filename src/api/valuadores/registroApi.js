import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function registrarValuador(payload) {
    const formData = new FormData();

    // Campos básicos
    formData.append('nombre_completo', payload.nombre_completo ?? '');
    formData.append('correo', payload.correo ?? '');
    formData.append('password', payload.password ?? '');
    formData.append('telefono', payload.telefono ?? '');

    formData.append('activo', payload.activo ?? true);

    // Nuevos campos
    if (payload.fecha_nacimiento) {
        formData.append('fecha_nacimiento', payload.fecha_nacimiento);
    }

    formData.append('pais', payload.pais ?? '');
    formData.append('estado', payload.estado ?? '');

    if (payload.id_pais) {
        formData.append('id_pais', payload.id_pais);
    }

    if (payload.id_estado) {
        formData.append('id_estado', payload.id_estado);
    }

    // Archivos
    if (payload.foto instanceof File) {
        formData.append('foto', payload.foto);
    }

    if (payload.ine instanceof File) {
        formData.append('ine', payload.ine);
    }

    if (payload.cedula instanceof File) {
        formData.append('cedula', payload.cedula);
    }

    if (payload.constancia_fiscal instanceof File) {
        formData.append('constancia_fiscal', payload.constancia_fiscal);
    }

    if (payload.comprobante_domicilio instanceof File) {
        formData.append('comprobante_domicilio', payload.comprobante_domicilio);
    }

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
            mensaje: error?.response?.data?.mensaje || 'Error al registrar el valuador',
        };
    }

    return response;
}