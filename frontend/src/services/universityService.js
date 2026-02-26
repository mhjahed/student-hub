import api from '../config/axios';

const universityService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/universities?${queryString}`);
  },

  getBySlug: async (slug) => {
    return await api.get(`/universities/${slug}`);
  },

  getFeatured: async () => {
    return await api.get('/universities/featured');
  },

  getByCountry: async (countryId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/universities/country/${countryId}?${queryString}`);
  },

  compare: async (ids) => {
    return await api.post('/universities/compare', { ids });
  },

  // Admin
  create: async (data) => {
    return await api.post('/universities', data);
  },

  update: async (id, data) => {
    return await api.put(`/universities/${id}`, data);
  },

  delete: async (id) => {
    return await api.delete(`/universities/${id}`);
  }
};

export default universityService;