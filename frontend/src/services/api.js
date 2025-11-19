import axios from 'axios';
import { getToken } from './auth';

const API_ROOT = import.meta.env.VITE_API_ROOT || 'http://localhost:5000';

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const authApi = {
  register: (data) => axios.post(`${API_ROOT}/api/auth/register`, data),
  login: (data) => axios.post(`${API_ROOT}/api/auth/login`, data),
};

export const booksApi = {
  create: (data) => axios.post(`${API_ROOT}/api/books`, data, { headers: authHeaders() }),
  list: () => axios.get(`${API_ROOT}/api/books`, { headers: authHeaders() }),
  get: (id) => axios.get(`${API_ROOT}/api/books/${id}`, { headers: authHeaders() }),
  update: (id, data) => axios.put(`${API_ROOT}/api/books/${id}`, data, { headers: authHeaders() }),
};

export const aiApi = {
  suggestPlot: (payload) => axios.post(`${API_ROOT}/api/ai/suggest-plot`, payload, { headers: authHeaders() }),
  suggestCharacters: (payload) => axios.post(`${API_ROOT}/api/ai/suggest-characters`, payload, { headers: authHeaders() }),
  suggestLocations: (payload) => axios.post(`${API_ROOT}/api/ai/suggest-locations`, payload, { headers: authHeaders() }),
  expandText: (payload) => axios.post(`${API_ROOT}/api/ai/expand-text`, payload, { headers: authHeaders() }),
  summarizeText: (payload) => axios.post(`${API_ROOT}/api/ai/summarize-text`, payload, { headers: authHeaders() }),
};
