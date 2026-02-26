import api from '../config/axios';

const superAdminService = {
  getDashboardStats: async () => {
    return await api.get('/superadmin/dashboard');
  },

  getAdmins: async () => {
    return await api.get('/superadmin/admins');
  },

  createAdmin: async (data) => {
    return await api.post('/superadmin/admins', data);
  },

  deleteAdmin: async (id) => {
    return await api.delete(`/superadmin/admins/${id}`);
  },

  getSystemLogs: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/superadmin/logs?${queryString}`);
  }
};

export default superAdminService;