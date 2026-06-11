import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function obtenerPropietarios() {
  const [error, response] = await to(apiLandora.get('/propietarios/'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener propietarios' };
  return { success: true, data: response.data };
}

export async function obtenerValuadores() {
  const [error, response] = await to(apiLandora.get('/valuadores/'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener valuadores' };
  return { success: true, data: response.data };
}

export async function obtenerTerrenos() {
  const [error, response] = await to(apiLandora.get('/terrenos'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener terrenos' };
  return { success: true, data: response.data };
}

export async function obtenerSolicitudesValuacion() {
  const [error, response] = await to(apiLandora.get('/solicitudes_valuacion'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener valuaciones' };
  return { success: true, data: response.data };
}

export async function eliminarPropietario(id) {
    const [error, response] = await to(apiLandora.post(`/propietarios/eliminar/${id}`));
    if (error) return { success: false, mensaje: error.mensaje ?? 'Error al eliminar el propietario' };
    return { success: true, data: response };
}

 
export async function eliminarTerreno(id) {
    const [error, response] = await to(apiLandora.post(`/terrenos/eliminar/${id}`));
    if (error) return { success: false, mensaje: error.mensaje ?? 'Error al eliminar el terreno' };
    return { success: true, data: response };
}
 
export async function eliminarValuador(id) {
    const [error, response] = await to(apiLandora.post(`/valuadores/eliminar/${id}`));
    if (error) return { success: false, mensaje: error.mensaje ?? 'Error al eliminar el valuador' };
    return { success: true, data: response };
}
 
export async function eliminarValuacion(id) {
    const [error, response] = await to(apiLandora.post(`/solicitudes_valuacion/eliminar/${id}`));
    if (error) return { success: false, mensaje: error.mensaje ?? 'Error al eliminar la valuación' };
    return { success: true, data: response };
}

export async function toggleActivoValuador(id, activo) {
    const [error, response] = await to(
       apiLandora.patch(`/valuadores/${id}/toggle-activo/`, { activo })
    );
    if (error) return { success: false, mensaje: 'Error al actualizar estado' };
    return response;
}