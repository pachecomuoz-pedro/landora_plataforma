import apiLandora from '../axiosClient';
import { to } from 'await-to-js';

export async function registrarTerreno(formData, onProgress) {
    const [error, response] = await to(
        apiLandora.post(
            '/terrenos/registrar',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total && onProgress) {
                        const percent = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        onProgress(percent);
                    }
                }
            }
        )
    );

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrió un error al conectar con el servidor',
        };
    }

    return response;
}

export async function registrarOpinioValorQueue(formData) {
    const [error, response] = await to(apiLandora.post(
        '/opinion_valor/registrar/',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    ));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function editarOpinionValorQueue(id_propiedad, formData) {
    const [error, response] = await to(apiLandora.post(
        `/opinion_valor/editar/${id_propiedad}/`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    ));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrió un error al conectar con el servidor',
        };
    }

    return response;
}

export async function obtenerTerrenos() {
  const [error, response] = await to(apiLandora.get('/terrenos'));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener terrenos' };
  return { success: true, data: response.data };
}

export async function obtenerTerrenosPropietario(idPropietario) {
  const [error, response] = await to(apiLandora.get(`/terrenos/propietario/${idPropietario}`));
  if (error) return { success: false, data: [], mensaje: 'Error al obtener terrenos' };
  return { success: true, data: response.data };
}

export async function editarTerreno(formData, idTerreno) {
    const [error, response] = await to(apiLandora.post(
        `/terrenos/editar/${idTerreno}`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    ));

    if (error) {
        return {
            success: false,
            mensaje: 'Ocurrio un error al conectar con el servidor',
        };
    }

    return response;
}

export async function obtenerTerrenoPorToken(token) {
    const [error, response] = await to(apiLandora.get(`/terrenos/${token}/publico/`));
    if (error) return { success: false, data: null };
    console.log('res del fetch:', response);
    return { success: true, data: response };
}

export async function generarTokenCompartir(idTerreno) {
    const [error, response] = await to(apiLandora.post(`/terrenos/${idTerreno}/generar-token/`));
    if (error) return { success: false, token: null };
    return { success: true, token: response.token };
}

export async function obtenerValuacionesPorTerreno(idTerreno) {
    const [error, response] = await to(
        apiLandora.get(`/solicitudes_valuacion/valuaciones/terreno/${idTerreno}/`)
    );
    if (error) return { success: false, data: [] };
    return response; // ← directo, ya tiene { success, data, mensaje }
}