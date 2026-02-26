import api from '../config/axios';

const jobService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/jobs?${queryString}`);
  },

  getBySlug: async (slug) => {
    return await api.get(`/jobs/${slug}`);
  },

  getFeatured: async () => {
    return await api.get('/jobs/featured');
  },

  getStudentFriendly: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/jobs/student-friendly?${queryString}`);
  },

  // Admin
  create: async (data) => {
    return await api.post('/jobs', data);
  },

  update: async (id, data) => {
    return await api.put(`/jobs/${id}`, data);
  },

  delete: async (id) => {
    return await api.delete(`/jobs/${id}`);
  }
};

export default jobService;