// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  UPDATE_PROFILE: '/auth/profile',
  CHANGE_PASSWORD: '/auth/change-password',
  
  // Countries
  COUNTRIES: '/countries',
  ACTIVE_COUNTRIES: '/countries/list/active',
  
  // Expenses
  EXPENSES: '/expenses',
  EXPENSE_CATEGORIES: '/expenses/categories',
  EXPENSE_ANALYTICS: '/expenses/analytics',
  
  // Blogs
  BLOGS: '/blogs',
  
  // Universities
  UNIVERSITIES: '/universities',
  
  // Scholarships
  SCHOLARSHIPS: '/scholarships',
  
  // Jobs
  JOBS: '/jobs',
  
  // Chat
  CONVERSATIONS: '/chat/conversations',
  MESSAGES: '/chat/messages',
  
  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  
  // Super Admin
  SUPERADMIN_DASHBOARD: '/superadmin/dashboard',
};

// User Roles
export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  SUPER_ADMIN: 'superadmin',
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  
  // Student Dashboard
  DASHBOARD: '/dashboard',
  EXPENSES: '/dashboard/expenses',
  EXPENSE_ANALYTICS: '/dashboard/expenses/analytics',
  PROFILE: '/dashboard/profile',
  MESSAGES: '/dashboard/messages',
  SETTINGS: '/dashboard/settings',
  
  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_BLOGS: '/admin/blogs',
  ADMIN_UNIVERSITIES: '/admin/universities',
  
  // Super Admin
  SUPERADMIN_DASHBOARD: '/superadmin',
  SUPERADMIN_USERS: '/superadmin/users',
  SUPERADMIN_ADMINS: '/superadmin/admins',
};

// Theme Colors
export const COLORS = {
  primary: '#3b82f6',
  secondary: '#64748b',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#06b6d4',
};

// Country Flags (Emoji)
export const COUNTRY_FLAGS = {
  USA: '🇺🇸',
  CAN: '🇨🇦',
  GBR: '🇬🇧',
  IRL: '🇮🇪',
  AUS: '🇦🇺',
  DNK: '🇩🇰',
  SWE: '🇸🇪',
};