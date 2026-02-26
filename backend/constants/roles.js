const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  SUPER_ADMIN: 'superadmin'
};

const ROLE_HIERARCHY = {
  [ROLES.STUDENT]: 1,
  [ROLES.ADMIN]: 2,
  [ROLES.SUPER_ADMIN]: 3
};

const PERMISSIONS = {
  [ROLES.STUDENT]: [
    'view_dashboard',
    'manage_expenses',
    'view_blogs',
    'view_universities',
    'view_scholarships',
    'view_jobs',
    'send_messages',
    'submit_feedback',
    'update_profile'
  ],
  [ROLES.ADMIN]: [
    'view_dashboard',
    'manage_expenses',
    'view_blogs',
    'create_blogs',
    'edit_blogs',
    'delete_blogs',
    'manage_universities',
    'manage_scholarships',
    'manage_jobs',
    'view_messages',
    'reply_messages',
    'view_country_analytics',
    'moderate_content',
    'view_students'
  ],
  [ROLES.SUPER_ADMIN]: [
    'full_access',
    'manage_admins',
    'manage_users',
    'view_global_analytics',
    'system_settings',
    'view_logs',
    'manage_countries',
    'ban_users',
    'feature_toggle'
  ]
};

module.exports = { ROLES, ROLE_HIERARCHY, PERMISSIONS };