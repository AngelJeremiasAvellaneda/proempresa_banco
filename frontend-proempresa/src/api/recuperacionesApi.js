import api from './axiosConfig';

export const recuperacionesApi = {
  getKpisMora: () => api.get('/recuperaciones/mora/kpis'),
  getCarteraMora: (params) => api.get('/recuperaciones/mora/cartera', { params }),
  registrarGestion: (creditoId, data) => api.post(`/recuperaciones/creditos/${creditoId}/gestiones`, data),
  getHistorialGestiones: (creditoId, params) => api.get(`/recuperaciones/creditos/${creditoId}/gestiones`, { params }),
  getHistorialBandas: (creditoId) => api.get(`/recuperaciones/creditos/${creditoId}/bandas`),
};
