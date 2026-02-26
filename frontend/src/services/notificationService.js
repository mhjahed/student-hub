import api from '../config/axios';

const notificationService = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/notifications?${queryString}`);
  },

  markAsRead: async (id) => {
    return await api.put(`/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    return await api.put('/notifications/read-all');
  },

  delete: async (id) => {
    return await api.delete(`/notifications/${id}`);
  },

  clearAll: async () => {
    return await api.delete('/notifications');
  },

  getUnreadCount: async () => {
    return await api.get('/notifications/unread-count');
  }
};

export default notificationService;