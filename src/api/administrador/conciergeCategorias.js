import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function obtenerCategorias() {
  const [error, response] = await to(apiLandora.get('/concierge/categorias/'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener categorías' };
  return { success: true, data: response.categorias };
}

export async function crearCategorias(categoria) {
    try {
        const response = await apiLandora.post(
            '/concierge/categorias/',
            categoria
        );

        return {
            success: true,
            data: response.categoria,
        };

    } catch (error) {
        console.error('Error al crear categoría:', error);
        return {
            success: false,
            errores: error.data?.errores || {},
            mensaje: error.data?.mensaje || error.message
        };
    }
}

export async function editarCategorias(id, categoria) {
    try {
        const response = await apiLandora.patch(
            `/concierge/categorias/${id}/`,
            categoria
        );

        return {
            success: true,
            data: response.categoria,
        };

    } catch (error) {
        console.error('Error al editar categoría:', error);
        return {
            success: false,
            errores: error.data?.errores || {},
            mensaje: error.data?.mensaje || error.message
        };
    }
}

export async function eliminarCategorias(id) {
    try {
        const response = await apiLandora.delete(
            `/concierge/categorias/${id}/`
        );

        return {
            success: true,
            data: response.categoria,
        };

    } catch (error) {
        console.error('Error al eliminar categoría:', error);
        return {
            success: false,
            errores: error.data?.errores || {},
            mensaje: error.data?.mensaje || error.message
        };
    }
}