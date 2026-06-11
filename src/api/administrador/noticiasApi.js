import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

// ── Pública (landing) ─────────────────────────────────────────────────────────
export async function obtenerNoticiasPublicas() {
    const [error, response] = await to(
        apiLandora.get('/noticias/publicas/')
    );

    if (error) return { success: false, data: [] };
    return response;
}

// ── Admin ─────────────────────────────────────────────────────────────────────
export async function obtenerNoticias() {
    const [error, response] = await to(
        apiLandora.get('/noticias/')
    );

    if (error) return { success: false, data: [] };
    return response;
}

export async function registrarNoticia(formData) {
    const [error, response] = await to(
        apiLandora.post('/noticias/registrar/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al registrar la noticia',
        };
    }

    return response;
}

export async function editarNoticia(id, formData) {
    const [error, response] = await to(
        apiLandora.post(`/noticias/editar/${id}/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al editar la noticia',
        };
    }

    return response;
}

export async function eliminarNoticia(id) {
    const [error, response] = await to(
        apiLandora.post(`/noticias/eliminar/${id}/`)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al eliminar la noticia',
        };
    }

    return response;
}