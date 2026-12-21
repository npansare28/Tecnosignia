import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error, fallbackMessage = 'An unexpected error occurred.') {
  if (!error) return { message: fallbackMessage, fieldErrors: {} };

  const responseData = error.response?.data;
  if (responseData) {
    if (typeof responseData === 'string') {
      return { message: responseData, fieldErrors: {} };
    }
    const fieldErrors = {};
    if (responseData.errors && typeof responseData.errors === 'object') {
      Object.entries(responseData.errors).forEach(([key, val]) => {
        fieldErrors[key] = Array.isArray(val) ? String(val[0]) : String(val);
      });
    }
    return {
      message: responseData.message || responseData.detail || fallbackMessage,
      fieldErrors,
    };
  }

  if (error.code === 'ECONNABORTED') {
    return { message: 'Request timed out. Please try again.', fieldErrors: {} };
  }
  if (error.message === 'Network Error') {
    return {
      message: 'Unable to reach the StudentSphere backend server. Ensure Django is running on port 8000.',
      fieldErrors: {},
    };
  }

  return { message: error.message || fallbackMessage, fieldErrors: {} };
}

export const studentApi = {
  list: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined && v !== 'all')
    );
    const { data } = await apiClient.get('/students/', { params: cleanParams });
    return data;
  },

  getById: async (id) => {
    const { data } = await apiClient.get(`/students/${id}/`);
    return data;
  },

  create: async (payload) => {
    const { data } = await apiClient.post('/students/', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await apiClient.put(`/students/${id}/`, payload);
    return data;
  },

  patch: async (id, payload) => {
    const { data } = await apiClient.patch(`/students/${id}/`, payload);
    return data;
  },

  remove: async (id) => {
    const { data } = await apiClient.delete(`/students/${id}/`);
    return data;
  },

  getFilters: async () => {
    const { data } = await apiClient.get('/students/filters/');
    return data;
  },

  getDashboard: async () => {
    const { data } = await apiClient.get('/dashboard/');
    return data;
  },

  getAnalytics: async () => {
    const { data } = await apiClient.get('/analytics/');
    return data;
  },

  getInsights: async () => {
    const { data } = await apiClient.get('/insights/');
    return data;
  },

  getAttendance: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined && v !== 'all')
    );
    const { data } = await apiClient.get('/attendance/', { params: cleanParams });
    return data;
  },
};

export default apiClient;
