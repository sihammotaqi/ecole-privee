/**
 * Permission utilities for the school management system
 */

/**
 * Check if user has any of the specified permissions
 * @param {Array} permissions - Array of permission names to check
 * @param {Object} user - User object with permissions
 * @returns {boolean} - True if user has any of the permissions
 */
export const hasAnyPermission = (permissions, user) => {
  if (!user || !user.role) {
    return false;
  }

  // Admin and Director have all permissions
  if (user.role.name === 'admin' || user.role.name === 'director') {
    return true;
  }

  const userPermissions = (user.permissions || user.role.permissions || []).map(p => p.name);
  return permissions.some(permission => userPermissions.includes(permission));
};

/**
 * Check if user has all of the specified permissions
 * @param {Array} permissions - Array of permission names to check
 * @param {Object} user - User object with permissions
 * @returns {boolean} - True if user has all of the permissions
 */
export const hasAllPermissions = (permissions, user) => {
  if (!user || !user.role) {
    return false;
  }

  // Admin and Director have all permissions
  if (user.role.name === 'admin' || user.role.name === 'director') {
    return true;
  }

  const userPermissions = (user.permissions || user.role.permissions || []).map(p => p.name);
  return permissions.every(permission => userPermissions.includes(permission));
};

/**
 * Get user permissions grouped by module
 * @param {Object} user - User object with permissions
 * @returns {Object} - Permissions grouped by module
 */
export const getPermissionsByModule = (user) => {
  if (!user || !user.role || !user.role.permissions) {
    return {};
  }

  return user.role.permissions.reduce((acc, permission) => {
    const module = permission.module || 'general';
    if (!acc[module]) {
      acc[module] = [];
    }
    acc[module].push(permission);
    return acc;
  }, {});
};

/**
 * Check if user can perform a specific action on a resource
 * @param {string} action - Action (view, create, edit, delete, etc.)
 * @param {string} resource - Resource name (students, teachers, etc.)
 * @param {Object} user - User object with permissions
 * @returns {boolean} - True if user can perform the action
 */
export const canPerformAction = (action, resource, user) => {
  const permissionName = `${resource}.${action}`;
  return hasAnyPermission([permissionName], user);
};

/**
 * Get available menu items based on user permissions
 * @param {Object} user - User object with permissions
 * @returns {Array} - Array of menu items user can access
 */
export const getMenuItems = (user) => {
  const menuItems = [
    {
      name: 'Tableau de bord',
      href: '/dashboard',
      icon: 'HomeIcon',
      permission: null, // Everyone can access dashboard
    },
    {
      name: 'Élèves',
      href: '/students',
      icon: 'UserGroupIcon',
      permission: 'students.view',
    },
    {
      name: 'Enseignants',
      href: '/teachers',
      icon: 'AcademicCapIcon',
      permission: 'teachers.view',
    },
    {
      name: 'Classes',
      href: '/classes',
      icon: 'BuildingOfficeIcon',
      permission: 'classes.view',
    },
    {
      name: 'Matières',
      href: '/subjects',
      icon: 'BookOpenIcon',
      permission: 'subjects.view',
    },
    {
      name: 'Notes',
      href: '/grades',
      icon: 'ChartBarIcon',
      permission: 'grades.view',
    },
    {
      name: 'Emploi du temps',
      href: '/schedule',
      icon: 'CalendarIcon',
      permission: 'schedules.view',
    },
    {
      name: 'Finances',
      href: '/payments',
      icon: 'CurrencyDollarIcon',
      permission: 'payments.view',
      subItems: [
        { name: 'Paiements', href: '/payments', permission: 'payments.view' },
        { name: 'Factures', href: '/invoices', permission: 'invoices.view' },
      ],
    },
    {
      name: 'Transport',
      href: '/transport',
      icon: 'TruckIcon',
      permission: 'transport.view',
    },
    {
      name: 'Rapports',
      href: '/reports',
      icon: 'DocumentTextIcon',
      permission: 'reports.view',
    },
  ];

  return menuItems.filter(item => {
    if (!item.permission) return true;
    return hasAnyPermission([item.permission], user);
  });
};

/**
 * Permission constants for easy reference
 */
export const PERMISSIONS = {
  // Users
  USERS_VIEW: 'users.view',
  USERS_CREATE: 'users.create',
  USERS_EDIT: 'users.edit',
  USERS_DELETE: 'users.delete',

  // Students
  STUDENTS_VIEW: 'students.view',
  STUDENTS_CREATE: 'students.create',
  STUDENTS_EDIT: 'students.edit',
  STUDENTS_DELETE: 'students.delete',

  // Teachers
  TEACHERS_VIEW: 'teachers.view',
  TEACHERS_CREATE: 'teachers.create',
  TEACHERS_EDIT: 'teachers.edit',
  TEACHERS_DELETE: 'teachers.delete',

  // Parents
  PARENTS_VIEW: 'parents.view',
  PARENTS_CREATE: 'parents.create',
  PARENTS_EDIT: 'parents.edit',
  PARENTS_DELETE: 'parents.delete',

  // Classes
  CLASSES_VIEW: 'classes.view',
  CLASSES_CREATE: 'classes.create',
  CLASSES_EDIT: 'classes.edit',
  CLASSES_DELETE: 'classes.delete',

  // Subjects
  SUBJECTS_VIEW: 'subjects.view',
  SUBJECTS_CREATE: 'subjects.create',
  SUBJECTS_EDIT: 'subjects.edit',
  SUBJECTS_DELETE: 'subjects.delete',

  // Grades
  GRADES_VIEW: 'grades.view',
  GRADES_CREATE: 'grades.create',
  GRADES_EDIT: 'grades.edit',
  GRADES_DELETE: 'grades.delete',

  // Evaluations
  EVALUATIONS_VIEW: 'evaluations.view',
  EVALUATIONS_CREATE: 'evaluations.create',
  EVALUATIONS_EDIT: 'evaluations.edit',
  EVALUATIONS_DELETE: 'evaluations.delete',

  // Schedules
  SCHEDULES_VIEW: 'schedules.view',
  SCHEDULES_CREATE: 'schedules.create',
  SCHEDULES_EDIT: 'schedules.edit',
  SCHEDULES_DELETE: 'schedules.delete',

  // Finance
  FINANCE_VIEW: 'finance.view',
  FINANCE_CREATE: 'finance.create',
  FINANCE_EDIT: 'finance.edit',
  FINANCE_DELETE: 'finance.delete',

  // Payments
  PAYMENTS_VIEW: 'payments.view',
  PAYMENTS_CREATE: 'payments.create',
  PAYMENTS_EDIT: 'payments.edit',
  PAYMENTS_DELETE: 'payments.delete',

  // Invoices
  INVOICES_VIEW: 'invoices.view',
  INVOICES_CREATE: 'invoices.create',
  INVOICES_EDIT: 'invoices.edit',
  INVOICES_DELETE: 'invoices.delete',

  // Transport
  TRANSPORT_VIEW: 'transport.view',
  TRANSPORT_CREATE: 'transport.create',
  TRANSPORT_EDIT: 'transport.edit',
  TRANSPORT_DELETE: 'transport.delete',

  // Notifications
  NOTIFICATIONS_VIEW: 'notifications.view',
  NOTIFICATIONS_CREATE: 'notifications.create',
  NOTIFICATIONS_EDIT: 'notifications.edit',
  NOTIFICATIONS_DELETE: 'notifications.delete',

  // Messages
  MESSAGES_VIEW: 'messages.view',
  MESSAGES_CREATE: 'messages.create',
  MESSAGES_EDIT: 'messages.edit',
  MESSAGES_DELETE: 'messages.delete',

  // Reports
  REPORTS_VIEW: 'reports.view',
  REPORTS_EXPORT: 'reports.export',
};

/**
 * Role-based permission sets
 */
export const ROLE_PERMISSIONS = {
  admin: Object.values(PERMISSIONS),
  director: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.STUDENTS_CREATE,
    PERMISSIONS.STUDENTS_EDIT,
    PERMISSIONS.TEACHERS_VIEW,
    PERMISSIONS.TEACHERS_CREATE,
    PERMISSIONS.TEACHERS_EDIT,
    PERMISSIONS.PARENTS_VIEW,
    PERMISSIONS.CLASSES_VIEW,
    PERMISSIONS.CLASSES_CREATE,
    PERMISSIONS.CLASSES_EDIT,
    PERMISSIONS.SUBJECTS_VIEW,
    PERMISSIONS.GRADES_VIEW,
    PERMISSIONS.EVALUATIONS_VIEW,
    PERMISSIONS.SCHEDULES_VIEW,
    PERMISSIONS.FINANCE_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.INVOICES_VIEW,
    PERMISSIONS.TRANSPORT_VIEW,
    PERMISSIONS.NOTIFICATIONS_VIEW,
    PERMISSIONS.NOTIFICATIONS_CREATE,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ],
  teacher: [
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.CLASSES_VIEW,
    PERMISSIONS.SUBJECTS_VIEW,
    PERMISSIONS.GRADES_VIEW,
    PERMISSIONS.GRADES_CREATE,
    PERMISSIONS.GRADES_EDIT,
    PERMISSIONS.EVALUATIONS_VIEW,
    PERMISSIONS.EVALUATIONS_CREATE,
    PERMISSIONS.EVALUATIONS_EDIT,
    PERMISSIONS.SCHEDULES_VIEW,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.MESSAGES_CREATE,
    PERMISSIONS.REPORTS_VIEW,
  ],
  student: [
    PERMISSIONS.GRADES_VIEW,
    PERMISSIONS.SCHEDULES_VIEW,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.MESSAGES_CREATE,
    PERMISSIONS.TRANSPORT_VIEW,
  ],
  parent: [
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.GRADES_VIEW,
    PERMISSIONS.SCHEDULES_VIEW,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.INVOICES_VIEW,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.MESSAGES_CREATE,
    PERMISSIONS.TRANSPORT_VIEW,
    PERMISSIONS.REPORTS_VIEW,
  ],
  accountant: [
    PERMISSIONS.STUDENTS_VIEW,
    PERMISSIONS.FINANCE_VIEW,
    PERMISSIONS.FINANCE_CREATE,
    PERMISSIONS.FINANCE_EDIT,
    PERMISSIONS.PAYMENTS_VIEW,
    PERMISSIONS.PAYMENTS_CREATE,
    PERMISSIONS.PAYMENTS_EDIT,
    PERMISSIONS.INVOICES_VIEW,
    PERMISSIONS.INVOICES_CREATE,
    PERMISSIONS.INVOICES_EDIT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ],
};

export default {
  hasAnyPermission,
  hasAllPermissions,
  getPermissionsByModule,
  canPerformAction,
  getMenuItems,
  PERMISSIONS,
  ROLE_PERMISSIONS,
};
