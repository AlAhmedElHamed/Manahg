/**
 * Cross-School Data Isolation Middleware
 * Ensures data from different schools remains properly isolated
 */

const School = require('../models/school.model');
const User = require('../models/user.model');
const { multiLevelAccess } = require('./index');

/**
 * Middleware to enforce school data isolation
 * This middleware adds school filtering to database queries
 * @returns {Function} - Express middleware function
 */
exports.enforceSchoolDataIsolation = () => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users can access all data
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        // Set a flag to indicate cross-school access is allowed
        req.crossSchoolAccess = true;
        return next();
      }
      
      // If user has no school, they can only access their own data
      if (!req.user.school) {
        // Add user ID filter to the request query
        req.query = {
          ...req.query,
          user: req.user._id
        };
        req.crossSchoolAccess = false;
        return next();
      }
      
      // Add school filter to the request query
      req.query = {
        ...req.query,
        school: req.user.school
      };
      
      // Set a flag to indicate cross-school access is not allowed
      req.crossSchoolAccess = false;
      
      // Continue with the request
      return next();
    } catch (error) {
      console.error('School data isolation error:', error);
      res.status(500).json({ message: 'Server error during school data isolation' });
    }
  };
};

/**
 * Middleware to enforce data isolation for specific models
 * @param {String} modelName - Name of the model to apply data isolation to
 * @returns {Function} - Express middleware function
 */
exports.enforceModelDataIsolation = (modelName) => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users can access all data
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        return next();
      }
      
      // Get the model-specific field to filter by
      const modelFilters = {
        'Course': 'school',
        'Lesson': 'course.school',
        'Quiz': 'course.school',
        'User': 'school',
        'School': '_id',
        'SchoolSubscription': 'school',
        'TeacherInvitation': 'school',
        'Enrollment': 'course.school',
        'Achievement': 'school',
        'UserLevel': 'user.school',
        'LiveStudySession': 'school',
        'AIContent': 'school',
        'Portfolio': 'user.school',
        'ProctoringSession': 'quiz.course.school',
        'QuestionBank': 'school',
        'StudyGroup': 'school'
      };
      
      const filterField = modelFilters[modelName];
      
      if (!filterField) {
        // If model is not in the list, continue without filtering
        return next();
      }
      
      // If user has no school, they can only access their own data
      if (!req.user.school) {
        // For user-specific models, add user filter
        if (['User', 'UserLevel', 'Portfolio'].includes(modelName)) {
          req.query = {
            ...req.query,
            user: req.user._id
          };
        } else if (modelName === 'Course') {
          // For courses, allow access to enrolled courses
          req.query = {
            ...req.query,
            $or: [
              { instructor: req.user._id },
              { enrolledStudents: req.user._id }
            ]
          };
        } else {
          // For other models, deny access
          return res.status(403).json({ 
            message: 'You do not have access to this resource without a school affiliation'
          });
        }
        return next();
      }
      
      // Add school filter to the request query based on the model
      if (filterField.includes('.')) {
        // Handle nested fields (e.g., 'course.school')
        const [parentField, childField] = filterField.split('.');
        req.query = {
          ...req.query,
          [`${parentField}.${childField}`]: req.user.school
        };
      } else {
        // Handle direct fields (e.g., 'school')
        req.query = {
          ...req.query,
          [filterField]: req.user.school
        };
      }
      
      // Continue with the request
      return next();
    } catch (error) {
      console.error(`${modelName} data isolation error:`, error);
      res.status(500).json({ message: `Server error during ${modelName} data isolation` });
    }
  };
};

/**
 * Middleware to validate cross-school references
 * Prevents creating resources that reference data from other schools
 * @returns {Function} - Express middleware function
 */
exports.validateCrossSchoolReferences = () => {
  return async (req, res, next) => {
    try {
      // If no user is attached to the request, deny access
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }
      
      // Admin users can create cross-school references
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        return next();
      }
      
      // If user has no school, they can only reference their own data
      if (!req.user.school) {
        return next();
      }
      
      // Check for school ID in request body
      if (req.body.school && req.body.school.toString() !== req.user.school.toString()) {
        return res.status(403).json({ 
          message: 'You cannot create resources for other schools'
        });
      }
      
      // Check for course ID in request body
      if (req.body.course) {
        const Course = require('../models/course.model');
        const course = await Course.findById(req.body.course);
        
        if (!course) {
          return res.status(404).json({ message: 'Course not found' });
        }
        
        if (course.school && course.school.toString() !== req.user.school.toString()) {
          return res.status(403).json({ 
            message: 'You cannot reference courses from other schools'
          });
        }
      }
      
      // Check for user ID in request body (for adding users to schools)
      if (req.body.user) {
        const User = require('../models/user.model');
        const user = await User.findById(req.body.user);
        
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        // Allow adding users without a school
        if (user.school && user.school.toString() !== req.user.school.toString()) {
          return res.status(403).json({ 
            message: 'You cannot reference users from other schools'
          });
        }
      }
      
      // Continue with the request
      return next();
    } catch (error) {
      console.error('Cross-school reference validation error:', error);
      res.status(500).json({ message: 'Server error during cross-school reference validation' });
    }
  };
};

/**
 * Middleware to filter response data based on school
 * Removes data from other schools in the response
 * @returns {Function} - Express middleware function
 */
exports.filterResponseBySchool = () => {
  return (req, res, next) => {
    // Store the original res.json function
    const originalJson = res.json;
    
    // Override the res.json function
    res.json = function(data) {
      // If no user is attached to the request, return data as is
      if (!req.user) {
        return originalJson.call(this, data);
      }
      
      // Admin users can access all data
      if (req.user.role === 'admin' || req.user.role === 'platform_manager') {
        return originalJson.call(this, data);
      }
      
      // If user has no school, only return their own data
      if (!req.user.school) {
        // Filter arrays
        if (Array.isArray(data)) {
          data = data.filter(item => {
            // Keep items owned by the user
            if (item.user && item.user.toString() === req.user._id.toString()) {
              return true;
            }
            
            // Keep items where the user is the instructor
            if (item.instructor && item.instructor.toString() === req.user._id.toString()) {
              return true;
            }
            
            // For students, keep courses they're enrolled in
            if (req.user.role === 'student' && 
                item.enrolledStudents && 
                item.enrolledStudents.some(id => id.toString() === req.user._id.toString())) {
              return true;
            }
            
            // Remove items from other schools
            return false;
          });
        }
        
        return originalJson.call(this, data);
      }
      
      // Filter arrays by school
      if (Array.isArray(data)) {
        data = data.filter(item => {
          // Keep items from the user's school
          if (item.school && item.school.toString() === req.user.school.toString()) {
            return true;
          }
          
          // Keep items where the course is from the user's school
          if (item.course && item.course.school && 
              item.course.school.toString() === req.user.school.toString()) {
            return true;
          }
          
          // Keep items owned by the user
          if (item.user && item.user.toString() === req.user._id.toString()) {
            return true;
          }
          
          // Remove items from other schools
          return false;
        });
      }
      
      // Return the filtered data
      return originalJson.call(this, data);
    };
    
    next();
  };
};

// Export all middleware functions
module.exports = exports;
