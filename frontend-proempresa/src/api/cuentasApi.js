import api from './axiosConfig';

export const cuentasApi = {
  getMisCuentas: () => api.get('/cuentas/mis-cuentas'),
  getCuentaById: (id) => api.get(`/cuentas/${id}`),
  getMovimientos: (id, params) => api.get(`/cuentas/${id}/movimientos`, { params }),
  getEstadoCuenta: (id, desde, hasta) =>
    api.get(`/cuentas/${id}/estado-cuenta`, {
      params: { desde, hasta },
      responseType: 'blob',
    }),
  depositar: (id, data) => api.post(`/cuentas/${id}/depositar`, data),
  retirar: (id, data) => api.post(`/cuentas/${id}/retirar`, data),
  transferir: (id, data) => api.post(`/cuentas/${id}/transferir`, data),
  // Admin
  getAllCuentas: (params) => api.get('/cuentas', { params }),
  openCuenta: (data) => api.post('/cuentas', data),
};
