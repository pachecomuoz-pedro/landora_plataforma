import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function obtenerProveedoresTecnicos() {
  const [error, response] = await to(apiLandora.get('/concierge/proveedores/'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener proveedores' };
  return { success: true, data: response.proveedores };
}

export async function toggleActivoProveedoresTecnicos(id, activo) {
    const [error, response] = await to(
       apiLandora.patch(`/concierge/proveedores/${id}/`, { activo })
    );
    if (error) return { success: false, mensaje: 'Error al actualizar estado' };
    return response;
}

export async function eliminarProveedoresTecnicos(id) {
    const [error, response] = await to(apiLandora.delete(`/concierge/proveedores/${id}/`));
    if (error) return { success: false, mensaje: error.mensaje ?? 'Error al eliminar el proveedor técnico' };
    return { success: true, data: response };
}
