import api from '../config/axios';

const expenseService = {
  // Get all expenses with pagination
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/expenses?${queryString}`);
  },

  // Get single expense
  getById: async (id) => {
    return await api.get(`/expenses/${id}`);
  },

  // Create expense
  create: async (data) => {
    return await api.post('/expenses', data);
  },

  // Update expense
  update: async (id, data) => {
    return await api.put(`/expenses/${id}`, data);
  },

  // Delete expense
  delete: async (id) => {
    return await api.delete(`/expenses/${id}`);
  },

  // Get categories
  getCategories: async () => {
    return await api.get('/expenses/categories');
  },

  // Get weekly expenses
  getWeekly: async (weekOffset = 0) => {
    return await api.get(`/expenses/weekly?weekOffset=${weekOffset}`);
  },

  // Get monthly expenses
  getMonthly: async (month, year) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    return await api.get(`/expenses/monthly?${params.toString()}`);
  },

  // Get analytics
  getAnalytics: async () => {
    return await api.get('/expenses/analytics');
  },

  // Get country averages
  getCountryAverages: async () => {
    return await api.get('/expenses/country-averages');
  },

  // Export expenses
  export: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/expenses/export?${queryString}`);
  }
};

export default expenseService;