import api from '../config/axios';

const adminService = {
  // Dashboard
  getDashboardStats: async () => {
    return await api.get('/admin/dashboard');
  },

  // Students
  getStudents: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/admin/students?${queryString}`);
  },

  getStudent: async (id) => {
    return await api.get(`/admin/students/${id}`);
  },

  toggleBanStudent: async (id, reason = '') => {
    return await api.put(`/admin/students/${id}/ban`, { reason });
  },

  // Messages
  getMessages: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/admin/messages?${queryString}`);
  },

  // Analytics
  getAnalytics: async () => {
    return await api.get('/admin/analytics');
  },

  // Blogs
  getBlogs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/admin/blogs?${queryString}`);
  },

  createBlog: async (data) => {
    return await api.post('/blogs', data);
  },

  updateBlog: async (id, data) => {
    return await api.put(`/blogs/${id}`, data);
  },

  deleteBlog: async (id) => {
    return await api.delete(`/blogs/${id}`);
  },

  // Universities
  getUniversities: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/universities?${queryString}`);
  },

  createUniversity: async (data) => {
    return await api.post('/universities', data);
  },

  updateUniversity: async (id, data) => {
    return await api.put(`/universities/${id}`, data);
  },

  deleteUniversity: async (id) => {
    return await api.delete(`/universities/${id}`);
  },

  // Scholarships
  getScholarships: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/scholarships?${queryString}`);
  },

  createScholarship: async (data) => {
    return await api.post('/scholarships', data);
  },

  updateScholarship: async (id, data) => {
    return await api.put(`/scholarships/${id}`, data);
  },

  deleteScholarship: async (id) => {
    return await api.delete(`/scholarships/${id}`);
  },

  // Jobs
  getJobs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/jobs?${queryString}`);
  },

  createJob: async (data) => {
    return await api.post('/jobs', data);
  },

  updateJob: async (id, data) => {
    return await api.put(`/jobs/${id}`, data);
  },

  deleteJob: async (id) => {
    return await api.delete(`/jobs/${id}`);
  }
};

export default adminService;