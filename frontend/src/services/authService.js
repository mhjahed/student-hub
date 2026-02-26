import api from '../config/axios';
import { API_ENDPOINTS } from '../constants';

const authService = {
  login: async (email, password) => {
    return await api.post(API_ENDPOINTS.LOGIN, { email, password });
  },

  register: async (userData) => {
    return await api.post(API_ENDPOINTS.REGISTER, userData);
  },

  logout: async () => {
    return await api.post(API_ENDPOINTS.LOGOUT);
  },

  getMe: async () => {
    return await api.get(API_ENDPOINTS.ME);
  },

  updateProfile: async (profileData) => {
    return await api.put(API_ENDPOINTS.UPDATE_PROFILE, profileData);
  },

  changePassword: async (passwordData) => {
    return await api.put(API_ENDPOINTS.CHANGE_PASSWORD, passwordData);
  },

  forgotPassword: async (email) => {
    return await api.post(API_ENDPOINTS.FORGOT_PASSWORD, { email });
  },

  resetPassword: async (token, password, confirmPassword) => {
    return await api.put(`${API_ENDPOINTS.RESET_PASSWORD}/${token}`, {
      password,
      confirmPassword,
    });
  },

  checkEmail: async (email) => {
    return await api.post('/auth/check-email', { email });
  },
};

export default authService;