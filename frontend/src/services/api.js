import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ratehub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors and extract friendly messages
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 401 && !window.location.pathname.includes('/login')) {
        // Token invalid / expired
        localStorage.removeItem('ratehub_token');
        localStorage.removeItem('ratehub_user');
        window.dispatchEvent(new Event('ratehub:auth_expired'));
      }

      const message = data?.message || 'A server error occurred. Please try again.';
      const errors = data?.errors || null;

      const customError = new Error(message);
      customError.status = status;
      customError.errors = errors;
      customError.responseData = data;
      return Promise.reject(customError);
    } else if (error.request) {
      // Network error / server not reachable
      const netError = new Error('Cannot connect to the server. Please ensure the backend is running.');
      netError.status = 0;
      return Promise.reject(netError);
    }
    return Promise.reject(error);
  }
);

export default api;
