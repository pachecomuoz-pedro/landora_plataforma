import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

// ── Pública (landing) ─────────────────────────────────────────────────────────
export async function obtenerTeamPublico() {
    const [error, response] = await to(
        apiLandora.get('/team/public/')
    );

    if (error) return { success: false, data: {} };
    return response;
}

// ── Admin · página (singleton) ────────────────────────────────────────────────
export async function obtenerTeamPage() {
    const [error, response] = await to(
        apiLandora.get('/team/admin/page/')
    );

    if (error) return { success: false, data: {} };
    return response;
}

export async function actualizarTeamPage(fields) {
    const [error, response] = await to(
        apiLandora.patch('/team/admin/page/', fields)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al guardar la página',
        };
    }

    return response;
}

// ── Admin · miembros ──────────────────────────────────────────────────────────
export async function obtenerMiembros() {
    const [error, response] = await to(
        apiLandora.get('/team/admin/members/')
    );

    if (error) return { success: false, data: [] };
    return response;
}

export async function crearMiembro(formData) {
    const [error, response] = await to(
        apiLandora.post('/team/admin/members/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al crear el miembro',
        };
    }

    return response;
}

export async function actualizarMiembro(id, formData) {
    const [error, response] = await to(
        apiLandora.post(`/team/admin/members/editar/${id}/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al editar el miembro',
        };
    }

    return response;
}

export async function eliminarMiembro(id) {
    const [error, response] = await to(
        apiLandora.post(`/team/admin/members/eliminar/${id}/`)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al eliminar el miembro',
        };
    }

    return response;
}

// ── Admin · pasos del método ──────────────────────────────────────────────────
export async function obtenerSteps() {
    const [error, response] = await to(
        apiLandora.get('/team/admin/steps/')
    );

    if (error) return { success: false, data: [] };
    return response;
}

export async function crearStep(payload) {
    const [error, response] = await to(
        apiLandora.post('/team/admin/steps/', payload)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al crear el paso',
        };
    }

    return response;
}

export async function actualizarStep(id, payload) {
    const [error, response] = await to(
        apiLandora.post(`/team/admin/steps/editar/${id}/`, payload)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al editar el paso',
        };
    }

    return response;
}

export async function eliminarStep(id) {
    const [error, response] = await to(
        apiLandora.post(`/team/admin/steps/eliminar/${id}/`)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al eliminar el paso',
        };
    }

    return response;
}

// ── Admin · pilares ───────────────────────────────────────────────────────────
export async function obtenerPillars() {
    const [error, response] = await to(
        apiLandora.get('/team/admin/pillars/')
    );

    if (error) return { success: false, data: [] };
    return response;
}

export async function crearPillar(payload) {
    const [error, response] = await to(
        apiLandora.post('/team/admin/pillars/', payload)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al crear el pilar',
        };
    }

    return response;
}

export async function actualizarPillar(id, payload) {
    const [error, response] = await to(
        apiLandora.post(`/team/admin/pillars/editar/${id}/`, payload)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al editar el pilar',
        };
    }

    return response;
}

export async function eliminarPillar(id) {
    const [error, response] = await to(
        apiLandora.post(`/team/admin/pillars/eliminar/${id}/`)
    );

    if (error) {
        return {
            success: false,
            mensaje: error.mensaje ?? 'Error al eliminar el pilar',
        };
    }

    return response;
}