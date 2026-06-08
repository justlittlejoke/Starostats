/**
 * Axios client with JWT auth interceptor.
 * Token is stored in localStorage under 'starostats_token'.
 */
import axios from 'axios';

const BASE_URL = 'http://localhost:8000/api';
export const WS_URL = 'ws://localhost:8000/api/support/ws';
const TOKEN_KEY = 'starostats_token';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401 → clear storage and reload (forces re-login)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('starostats_user');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export const saveAuth = (token: string, user: object) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem('starostats_user', JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('starostats_user');
};

export const getSavedUser = () => {
  const raw = localStorage.getItem('starostats_user');
  return raw ? JSON.parse(raw) : null;
};
