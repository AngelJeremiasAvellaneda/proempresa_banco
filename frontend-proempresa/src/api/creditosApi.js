import api from './axiosConfig';

export const creditosApi = {
  simular: (data) => api.post('/creditos/simular', data),
  solicitar: (data) => api.post('/creditos/solicitar', data),
  getMisSolicitudes: () => api.get('/creditos/mis-solicitudes'),
  getMisCreditos: () => api.get('/creditos/mis-creditos'),
  getCronograma: (id) => api.get(`/creditos/${id}/cronograma`),
  getSolicitudById: (id) => api.get(`/creditos/solicitudes/${id}`),
  // Staff
  getAllSolicitudes: (params) => api.get('/creditos/solicitudes', { params }),
  getSolicitudesPendientes: () => api.get('/creditos/solicitudes/pendientes'),
  aprobar: (id, data) => api.put(`/creditos/solicitudes/${id}/aprobar`, data),
  rechazar: (id, data) => api.put(`/creditos/solicitudes/${id}/rechazar`, data),
  desembolsar: (id, data) => api.post(`/creditos/solicitudes/${id}/desembolsar`, data),
  getAllCreditos: (params) => api.get('/creditos', { params }),
  getCreditoById: (id) => api.get(`/creditos/${id}`),
};
