// api/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true, // Keep this so cookies work alongside headers
});

api.interceptors.request.use(
  (config) => {
    // Attach the token if it exists
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (import.meta.env.DEV) {
      console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const TOAST_THROTTLE_MS = 1500;
const recentToasts = new Map();

const toastOnce = (message, type = 'error') => {
  const now = Date.now();
  const last = recentToasts.get(message) ?? 0;
  if (now - last < TOAST_THROTTLE_MS) return;
  recentToasts.set(message, now);
  if (recentToasts.size > 50) {
    for (const [k, t] of recentToasts) {
      if (now - t > TOAST_THROTTLE_MS) recentToasts.delete(k);
    }
  }
  toast[type](message);
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (import.meta.env.DEV) {
      console.error('[API] error', {
        url: error.config?.url,
        status: error.response?.status,
        data: error.response?.data,
      });
    }

    if (error.code === 'ECONNABORTED') {
      toastOnce('Request timeout — please try again');
      return Promise.reject(error);
    }
    if (error.code === 'ERR_NETWORK') {
      toastOnce('Cannot connect to server. Is the backend running?');
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const data = error.response?.data || {};

    if (status === 401) {
      const url = error.config?.url || '';
      const isAuthAttempt =
        url.includes('/auth/login') || url.includes('/auth/signup');
      
      if (!isAuthAttempt) {
        // Clear local token immediately
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Quietly tell backend to clear cookie
        api.post('/api/auth/logout').catch(() => {});
        
        // Trigger logout in UI
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
      return Promise.reject(error);
    }

    if (status === 403) {
      toastOnce(data.error || data.message || 'You do not have permission');
      return Promise.reject(error);
    }

    if (status === 404) {
      return Promise.reject(error); 
    }

    if (status >= 500) {
      toastOnce(data.message || 'Server error — please try again later');
      return Promise.reject(error);
    }

    const msg =
      data.error ||
      data.message ||
      (Array.isArray(data.errors) ? data.errors[0] : null) ||
      'Something went wrong';
    toastOnce(msg);
    return Promise.reject(error);
  }
);

export default api;