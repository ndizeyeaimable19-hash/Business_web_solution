/**
 * User Service — Admin Only
 * Axios calls to /api/users
 */

import api from './api';

export const userService = {
  getAll:         ()           => api.get('/users'),
  getById:        (id)         => api.get(`/users/${id}`),
  create:         (data)       => api.post('/users', data),
  update:         (id, data)   => api.put(`/users/${id}`, data),
  delete:         (id)         => api.delete(`/users/${id}`),
  resetPassword:  (id, data)   => api.put(`/users/${id}/reset-password`, data),
};
