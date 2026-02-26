import api from '../config/axios';

const savedService = {
  getAll: async (type = '') => {
    const params = type ? `?type=${type}` : '';
    return await api.get(`/saved${params}`);
  },

  save: async (itemType, itemId, notes = '') => {
    return await api.post('/saved', { itemType, itemId, notes });
  },

  unsave: async (itemType, itemId) => {
    return await api.delete(`/saved/${itemType}/${itemId}`);
  },

  checkSaved: async (itemType, itemId) => {
    return await api.get(`/saved/check/${itemType}/${itemId}`);
  },

  updateNotes: async (id, notes) => {
    return await api.put(`/saved/${id}`, { notes });
  }
};

export default savedService;