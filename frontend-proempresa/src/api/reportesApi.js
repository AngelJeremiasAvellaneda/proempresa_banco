import api from './axiosConfig';

export const reportesApi = {
  getDashboard: () => api.get('/reportes/dashboard'),
  getMora: () => api.get('/reportes/mora'),
  getDesembolsos: (params) => api.get('/reportes/desembolsos', { params }),
  getCartera: () => api.get('/reportes/cartera'),
  getDashboardCliente: () => api.get('/dashboard/cliente'),
};
