import api from './api';
import { clearAuthToken, setAuthToken } from './auth-token';

export const authService = {
  sendOtp: (identifier) => api.post('/api/auth/send-otp', { identifier }),
  verifyOtp: async (identifier, code) => {
    const res = await api.post('/api/auth/verify-otp', { identifier, code });
    if (res.data.token) setAuthToken(res.data.token);
    return res;
  },
  logout: async () => {
    const res = await api.post('/api/auth/logout');
    clearAuthToken();
    return res;
  }
};

export const dashboardService = {
  stats: () => api.get('/api/dashboard/stats')
};

export const productService = {
  list: () => api.get('/api/products'),
  create: (payload) => api.post('/api/products', payload),
  update: (id, payload) => api.put(`/api/products/${id}`, payload),
  remove: (id) => api.delete(`/api/products/${id}`)
};

export const salesService = {
  list: (params) => api.get('/api/sales', { params }),
  create: (payload) => api.post('/api/sales', payload),
  remove: (id) => api.delete(`/api/sales/${id}`)
};

export const reportsService = {
  daily: (date) => api.get('/api/reports/daily', { params: { date } }),
  monthly: (month) => api.get('/api/reports/monthly', { params: { month } }),
  products: () => api.get('/api/reports/products')
};

export const settingsService = {
  profile: () => api.get('/api/settings/profile'),
  updateProfile: (payload) => api.put('/api/settings/profile', payload)
};
