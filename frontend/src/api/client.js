import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Attach JWT token to requests automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexlock-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  loginPin: (username, pin) => api.post('/auth/login/pin', { username, pin }),
  loginPattern: (username, pattern) => api.post('/auth/login/pattern', { username, pattern }),
  loginFace: (username, image) => api.post('/auth/login/face', { username, image }),
  registerFace: (username, image) => api.post('/auth/register/face', { username, image }),
  getUsers: () => api.get('/auth/users'),
};

// Lock control endpoints
export const lockApi = {
  getStatus: () => api.get('/lock/status'),
  sendCommand: (command) => api.post('/lock/control', { command }),
};

export default api;
