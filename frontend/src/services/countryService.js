import api from '../config/axios';
import { API_ENDPOINTS } from '../constants';

const countryService = {
  getAll: async () => {
    return await api.get(API_ENDPOINTS.COUNTRIES);
  },

  getActive: async () => {
    return await api.get(API_ENDPOINTS.ACTIVE_COUNTRIES);
  },

  getById: async (id) => {
    return await api.get(`${API_ENDPOINTS.COUNTRIES}/${id}`);
  },

  getByCode: async (code) => {
    return await api.get(`${API_ENDPOINTS.COUNTRIES}/code/${code}`);
  },

  getStats: async (id) => {
    return await api.get(`${API_ENDPOINTS.COUNTRIES}/${id}/stats`);
  },

  compare: async () => {
    return await api.get(`${API_ENDPOINTS.COUNTRIES}/compare`);
  },
};

export default countryService;