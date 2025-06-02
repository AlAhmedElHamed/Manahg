/**
 * Access Control Utility
 * Helper functions for role-based access control and permission checks
 */

const { PERMISSION_LEVELS } = require('../middleware/multiLevelAccess');

/**
 * Check if a user has a minimum permission level
 * @param {Object} user - User object
 * @param {Number} requiredLevel - Required permission level
 * @returns {Boolean} - Whether the user has the required permission level
 */
const hasPermissionLevel = (user, requiredLevel) => {
  if (!user) return false;
  
  const role = user.role || 'guest';
  const userLevel = PERMISSION_LEVELS[role] || 0;
  
  return userLevel >= requiredLevel;
};

/**
 * Check if a user belongs to a specific school
 * @param {Object} user - User object
 * @param {String} schoolId - School ID to check
 * @returns {Boolean} - Whether the user belongs to the school
 */
const belongsToSchool = (user, schoolId) => {
  if (!user || !schoolId) return false;
  
  // Admin users have access to all schools
  if (user.role === 'admin') return true;
  
  return user.school && user.school.toString() === schoolId.toString();
};

/**
 * Check if a user has a specific permission
 * @param {Object} user - User object
 * @param {String} permission - Permission to check
 * @returns {Boolean} - Whether the user has the permission
 */
const hasPermission = (user, permission) => {
  if (!user) return false;
  
  // Admin users have all permissions
  if (user.role === 'admin') return true;
  
  // Check user's explicit permissions array if available
  if (user.permissions && user.permissions.includes(permission)) {
    return true;
  }
  
  // Role-based permissions
  const rolePermissions = {
    'admin': ['*'], // Admin has all permissions
    'platform_manager': [
      'manage:schools', 'view:platform:analytics', 
      'manage:content', 'manage:users'
    ],
    'content_reviewer': [
      'view:schools', 'view:content', 
      'approve:content', 'reject:content'
    ],
    'instructor': [
      'manage:own:courses', 'manage:own:content',
      'view:own:analytics', 'view:own:students'
    ],
    'student': [
      'view:enrolled:courses', 'view:own:progress',
      'submit:assignments', 'participate:discussions'
    ]
  };
  
  const userRolePermissions = rolePermissions[user.role] || [];
  
  return userRolePermissions.includes('*') || userRolePermissions.includes(permission);
};

/**
 * Check if a user has a specific school permission
 * @param {Object} user - User object
 * @param {String} permission - Permission to check
 * @param {String} schoolId - School ID to check
 * @returns {Boolean} - Whether the user has the school permission
 */
const hasSchoolPermission = (user, permission, schoolId) => {
  if (!user || !schoolId) return false;
  
  // Admin users have all permissions
  if (user.role === 'admin') return true;
  
  // Check if user belongs to the school
  if (!belongsToSchool(user, schoolId)) return false;
  
  // School-specific permission mapping
  const schoolRolePermissions = {
    'school_admin': ['*'], // School admin has all school permissions
    'school_manager': [
      'manage:school:teachers', 'manage:school:students', 
      'view:school:analytics', 'manage:school:courses'
    ],
    'department_head': [
      'manage:school:teachers', 'view:school:students', 
      'view:school:analytics', 'manage:school:courses'
    ],
    'lead_teacher': [
      'view:school:teachers', 'view:school:students', 
      'manage:school:courses'
    ],
    'teacher': [
      'view:school:teachers', 'view:school:students', 
      'view:school:courses', 'manage:own:courses'
    ]
  };
  
  // Get permissions for the user's school role
  const userPermissions = schoolRolePermissions[user.schoolRole] || [];
  
  // Check if the user has the required permission
  if (userPermissions.includes('*') || userPermissions.includes(permission)) {
    return true;
  }
  
  // Check user's explicit permissions array if available
  if (user.permissions && user.permissions.includes(permission)) {
    return true;
  }
  
  return false;
};

/**
 * Check if a user has hierarchical access to a resource
 * @param {Object} user - User object
 * @param {Object} resourceOwner - Resource owner object
 * @returns {Boolean} - Whether the user has hierarchical access
 */
const hasHierarchicalAccess = (user, resourceOwner) => {
  if (!user || !resourceOwner) return false;
  
  // Admin users have access to all resources
  if (user.role === 'admin') return true;
  
  // If user is the owner, grant access
  if (user._id.toString() === resourceOwner._id.toString()) {
    return true;
  }
  
  // Get user's permission level
  const userLevel = PERMISSION_LEVELS[user.role] || 0;
  const ownerLevel = PERMISSION_LEVELS[resourceOwner.role] || 0;
  
  // Check if user has higher permission level than the owner
  if (userLevel > ownerLevel) {
    // If both users are in the same school, grant access
    if (user.school && resourceOwner.school && 
        user.school.toString() === resourceOwner.school.toString()) {
      return true;
    }
    
    // School admins can access resources from their school
    if (user.role === 'school_admin' && 
        resourceOwner.school && user.school && 
        resourceOwner.school.toString() === user.school.toString()) {
      return true;
    }
  }
  
  return false;
};

/**
 * Check if a user can access a course
 * @param {Object} user - User object
 * @param {Object} course - Course object
 * @returns {Boolean} - Whether the user can access the course
 */
const canAccessCourse = (user, course) => {
  if (!user || !course) return false;
  
  // Admin users have access to all courses
  if (user.role === 'admin') return true;
  
  // Course instructor can access their own course
  if (course.instructor && user._id.toString() === course.instructor.toString()) {
    return true;
  }
  
  // Check if course belongs to user's school
  if (course.school && user.school && 
      course.school.toString() === user.school.toString()) {
    
    // School admins and managers can access all school courses
    if (['school_admin', 'school_manager', 'department_head'].includes(user.schoolRole)) {
      return true;
    }
    
    // Teachers can access courses in their school
    if (user.schoolRole === 'teacher' || user.schoolRole === 'lead_teacher') {
      return true;
    }
  }
  
  // Students can access courses they are enrolled in
  if (user.role === 'student' && course.enrolledStudents && 
      course.enrolledStudents.some(id => id.toString() === user._id.toString())) {
    return true;
  }
  
  // Public courses can be accessed by anyone
  if (course.isPublic) {
    return true;
  }
  
  return false;
};

module.exports = {
  hasPermissionLevel,
  belongsToSchool,
  hasPermission,
  hasSchoolPermission,
  hasHierarchicalAccess,
  canAccessCourse
};
