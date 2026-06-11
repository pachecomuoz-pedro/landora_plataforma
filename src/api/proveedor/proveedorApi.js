import { to } from 'await-to-js';
import apiLandora from '../axiosClient';

// ---------------------------------------------------------------------------
// Obtener servicios publicados del proveedor autenticado
// GET /concierge/proveedor/servicios/
// ---------------------------------------------------------------------------
export async function obtenerSolicitudesProveedor(params = {}) {
    const [error, response] = await to(
        apiLandora.get('/concierge/proveedor/solicitudes/', { params })
    );

    if (error) {
        return {
            success: false,
            data:    [],
            kpis:    { nuevas: 0, en_curso: 0, completadas: 0, total: 0 },
            mensaje: 'Error al obtener las solicitudes.',
        };
    }

    return {
        success: response.success,
        data:    response.data   ?? [],
        kpis:    response.kpis   ?? { nuevas: 0, en_curso: 0, completadas: 0, total: 0 },
        mensaje: response.mensaje ?? '',
    };
}

export async function obtenerServiciosProveedor() {
    const [error, response] = await to(
        apiLandora.get('/concierge/proveedor/servicios/')
    );

    if (error) {
        return {
            success: false,
            data:    [],
            mensaje: 'Error al obtener los servicios.',
        };
    }

    return {
        success: response.success,
        data:    response.data   ?? [],
        mensaje: response.mensaje ?? '',
    };
}

export async function obtenerServicioDetalle(id) {
    const [error, response] = await to(
        apiLandora.get(`/concierge/proveedor/servicios/${id}/`)
    );
    if (error) return { success: false, data: null, mensaje: 'Error al obtener el servicio.' };
    return { success: response.success, data: response.data ?? null, mensaje: response.mensaje ?? '' };
}

export async function obtenerCategoriasServicio() {
    const [error, response] = await to(
        apiLandora.get('/concierge/proveedor/categorias/')
    );
 
    if (error) {
        return {
            success: false,
            data:    [],
            mensaje: 'Error al obtener las categorías.',
        };
    }
 
    return {
        success: response.success ?? true,
        data:    response.data    ?? [],
        mensaje: response.mensaje ?? '',
    };
}
 
// ────────────────────────────────────────────────────────────────────────────
// PUBLICAR SERVICIO
// ────────────────────────────────────────────────────────────────────────────
 
/**
 * Publica (crea) un nuevo servicio del proveedor.
 * POST /concierge/proveedor/servicios/crear/
 *
 * Envía multipart/form-data para soportar la galería de imágenes.
 *
 * @param {FormData} formData - Datos del servicio + imágenes
 * @returns {{ success: boolean, data: object, mensaje: string }}
 */
export async function publicarServicio(formData) {
    const [error, response] = await to(
        apiLandora.post('/concierge/proveedor/servicios/crear/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    );
 
    if (error) {
        // Intentar extraer mensaje de validación del backend
        const detail = error?.response?.data?.mensaje ?? error?.response?.data?.detail;
        return {
            success: false,
            data:    null,
            mensaje: detail ?? 'Error al publicar el servicio. Intenta de nuevo.',
        };
    }
 
    return {
        success: response.success ?? true,
        data:    response.data    ?? null,
        mensaje: response.mensaje ?? 'Servicio enviado a revisión con éxito.',
    };
}

/**
 * Edita un servicio existente del proveedor.
 * PATCH /concierge/proveedor/servicios/:id/editar/
 *
 * Envía multipart/form-data para soportar imágenes nuevas.
 *
 * @param {number|string} id       - ID del servicio
 * @param {FormData}      formData - Datos actualizados + imágenes nuevas
 * @returns {{ success: boolean, data: object, mensaje: string }}
 */
export async function editarServicio(id, formData) {
    const [error, response] = await to(
        apiLandora.post(`/concierge/proveedor/servicios/${id}/editar/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    );
 
    if (error) {
        const detail = error?.response?.data?.mensaje ?? error?.response?.data?.detail;
        return {
            success: false,
            data:    null,
            mensaje: detail ?? 'Error al guardar los cambios. Intenta de nuevo.',
        };
    }
 
    return {
        success: response.success ?? true,
        data:    response.data    ?? null,
        mensaje: response.mensaje ?? 'Cambios guardados. El servicio pasó a revisión.',
    };
}