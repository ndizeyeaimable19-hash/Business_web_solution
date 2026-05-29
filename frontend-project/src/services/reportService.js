import api from './api';

export const reportService = {
  getDashboard: () => api.get('/reports/dashboard'),
  getSalesReport: (params) => api.get('/reports/sales', { params }),
  getStockReport: (params) => api.get('/reports/stock', { params }),
};
