import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('en_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified error formatting
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    
    // Auto logout on token expiration or invalid session
    if (error.response?.status === 401 && localStorage.getItem('en_auth_token')) {
      // Don't auto-redirect on login or health endpoints
      if (!error.config.url.includes('/auth/login')) {
        localStorage.removeItem('en_auth_token');
        localStorage.removeItem('en_auth_user');
        window.dispatchEvent(new Event('en_auth_logout'));
      }
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
