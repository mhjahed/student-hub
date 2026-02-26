import { create } from 'zustand';
import expenseService from '../services/expenseService';

const useExpenseStore = create((set, get) => ({
  expenses: [],
  categories: [],
  analytics: null,
  weeklyData: null,
  monthlyData: null,
  pagination: null,
  isLoading: false,
  error: null,

  // Fetch expenses
  fetchExpenses: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await expenseService.getAll(params);
      set({
        expenses: response.data,
        pagination: response.pagination,
        isLoading: false
      });
      return { success: true };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Fetch categories
  fetchCategories: async () => {
    try {
      const response = await expenseService.getCategories();
      set({ categories: response.data.categories });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Add expense
  addExpense: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await expenseService.create(data);
      set((state) => ({
        expenses: [response.data.expense, ...state.expenses],
        isLoading: false
      }));
      return { success: true, expense: response.data.expense };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Update expense
  updateExpense: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await expenseService.update(id, data);
      set((state) => ({
        expenses: state.expenses.map((exp) =>
          exp._id === id ? response.data.expense : exp
        ),
        isLoading: false
      }));
      return { success: true, expense: response.data.expense };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Delete expense
  deleteExpense: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await expenseService.delete(id);
      set((state) => ({
        expenses: state.expenses.filter((exp) => exp._id !== id),
        isLoading: false
      }));
      return { success: true };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Fetch analytics
  fetchAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await expenseService.getAnalytics();
      set({ analytics: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Fetch weekly data
  fetchWeeklyData: async (weekOffset = 0) => {
    set({ isLoading: true, error: null });
    try {
      const response = await expenseService.getWeekly(weekOffset);
      set({ weeklyData: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Fetch monthly data
  fetchMonthlyData: async (month, year) => {
    set({ isLoading: true, error: null });
    try {
      const response = await expenseService.getMonthly(month, year);
      set({ monthlyData: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  // Clear error
  clearError: () => set({ error: null })
}));

export default useExpenseStore;