import api from './api';

export const authService = {
  register:          (data)        => api.post('/auth/register',        data),
  login:             (credentials) => api.post('/auth/login',           credentials),
  logout:            ()            => api.post('/auth/logout'),
  getMe:             ()            => api.get('/auth/me'),
  checkSession:      ()            => api.get('/auth/check'),
  requestOtp:        (data)        => api.post('/auth/forgot-password', data),
  resetPassword:     (data)        => api.post('/auth/reset-password',  data),
};
