import api from './api';

export const stockService = {
  getAll: (params) => api.get('/stock', { params }),
  getById: (id) => api.get(`/stock/${id}`),
  getByProduct: (productId) => api.get(`/stock/product/${productId}`),
  getSummary: () => api.get('/stock/summary'),
  update: (id, data) => api.put(`/stock/${id}`, data),
  delete: (id) => api.delete(`/stock/${id}`),
};
