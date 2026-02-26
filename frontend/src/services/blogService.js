import api from '../config/axios';

const blogService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/blogs?${queryString}`);
  },

  getBySlug: async (slug) => {
    return await api.get(`/blogs/${slug}`);
  },

  getFeatured: async () => {
    return await api.get('/blogs/featured');
  },

  getByCategory: async (category, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/blogs/category/${category}?${queryString}`);
  },

  toggleLike: async (id) => {
    return await api.post(`/blogs/${id}/like`);
  },

  // Admin
  create: async (data) => {
    return await api.post('/blogs', data);
  },

  update: async (id, data) => {
    return await api.put(`/blogs/${id}`, data);
  },

  delete: async (id) => {
    return await api.delete(`/blogs/${id}`);
  },

  getAdminList: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/blogs/admin/list?${queryString}`);
  }
};

export default blogService;