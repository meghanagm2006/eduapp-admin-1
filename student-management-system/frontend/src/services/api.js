/**
 * Pre-configured Axios instance shared by all API services.
 * - Adds the JWT to every request
 * - Logs the user out automatically when the token is rejected (401)
 */
import axios from 'axios';

export const TOKEN_KEY = 'sms_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('auth:logout', { detail: error.response?.data?.message }));
    }
    return Promise.reject(error);
  }
);

/** Human-readable message for any API error. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond.';
  if (error?.request && !error.response) return 'Cannot reach the server. Is the backend running on port 5000?';
  return fallback;
}

/** Map of field -> message from a 400 validation response. */
export function getFieldErrors(error) {
  const list = error?.response?.data?.errors || [];
  return list.reduce((acc, item) => {
    acc[item.field] = item.message;
    return acc;
  }, {});
}

export default api;
