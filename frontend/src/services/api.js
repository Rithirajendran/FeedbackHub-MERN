import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Extracts a clean, user-friendly error message from an Axios error.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (!error.response) {
    return 'Unable to reach the backend server. Please verify it is running.';
  }
  return fallback;
};

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getFeedbackStats = async () => {
  const response = await api.get('/feedback/stats');
  return response.data;
};

export const getAllFeedback = async (params = {}) => {
  const queryParams = {};
  if (params.search && params.search.trim() !== '') {
    queryParams.search = params.search.trim();
  }
  if (params.rating !== undefined && params.rating !== '') {
    queryParams.rating = params.rating;
  }
  const response = await api.get('/feedback', { params: queryParams });
  return response.data;
};

export const getFeedbackById = async (id) => {
  const response = await api.get(`/feedback/${id}`);
  return response.data;
};

export const createFeedback = async (payload) => {
  const response = await api.post('/feedback', payload);
  return response.data;
};

export const updateFeedback = async (id, payload) => {
  const response = await api.put(`/feedback/${id}`, payload);
  return response.data;
};

export const deleteFeedback = async (id) => {
  const response = await api.delete(`/feedback/${id}`);
  return response.data;
};

export default api;
