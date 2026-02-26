import api from '../config/axios';

const scholarshipService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/scholarships?${queryString}`);
  },

  getBySlug: async (slug) => {
    return await api.get(`/scholarships/${slug}`);
  },

  getFeatured: async () => {
    return await api.get('/scholarships/featured');
  },

  getClosingSoon: async () => {
    return await api.get('/scholarships/closing-soon');
  },

  // Admin
  create: async (data) => {
    return await api.post('/scholarships', data);
  },

  update: async (id, data) => {
    return await api.put(`/scholarships/${id}`, data);
  },

  delete: async (id) => {
    return await api.delete(`/scholarships/${id}`);
  }
};

export default scholarshipService;