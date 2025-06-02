const School = require('../models/school.model');
const SchoolSubscription = require('../models/schoolSubscription.model');
const SchoolSubscriptionTier = require('../models/schoolSubscriptionTier.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const { errorHandler } = require('../utils/errorHandler');
const schoolEventService = require('../services/schoolEvent.service');

/**
 * Create a new school
 * @route POST /api/schools
 * @access Private (Admin, Platform Owner)
 */
exports.createSchool = async (req, res) => {
  try {
    const { name, description, contactEmail, primaryAdminId, subscriptionTierId } = req.body;
    
    // Validate primary admin exists
    const primaryAdmin = await User.findById(primaryAdminId);
    if (!primaryAdmin) {
      return res.status(400).json({ message: 'Primary admin user not found' });
    }
    
    // Create the school
    const school = new School({
      name,
      description,
      contactEmail,
      primaryAdmin: primaryAdminId,
      admins: [primaryAdminId]
    });
    
    // If subscription tier is provided, create a subscription
    if (subscriptionTierId) {
      const tier = await SchoolSubscriptionTier.findById(subscriptionTierId);
      if (!tier) {
        return res.status(400).json({ message: 'Subscription tier not found' });
      }
      
      // Calculate end date (1 month from now)
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);
      
      // Create subscription
      const subscription = new SchoolSubscription({
        school: school._id,
        tier: tier._id,
        status: 'active',
        paymentMethod: 'credit_card', // Default
        price: tier.monthlyPrice,
        billingCycle: 'monthly',
        endDate,
        limits: {
          maxTeachers: tier.limits.maxTeachers,
          maxStudents: tier.limits.maxStudents,
          maxCourses: tier.limits.maxCourses,
          maxStorage: tier.limits.maxStorage
        }
      });
      
      await subscription.save();
      school.subscription = subscription._id;
    }
    
    await school.save();
    
    // Update primary admin user
    primaryAdmin.school = school._id;
    primaryAdmin.isSchoolAdmin = true;
    primaryAdmin.schoolRole = 'admin';
    primaryAdmin.role = 'school_admin';
    
    // Add school admin permissions
    const schoolAdminPermissions = [
      'manage:school',
      'manage:school:teachers',
      'manage:school:students',
      'manage:school:courses',
      'view:school:analytics',
      'manage:school:settings',
      'manage:school:subscription'
    ];
    
    primaryAdmin.permissions = [...new Set([...primaryAdmin.permissions, ...schoolAdminPermissions])];
    await primaryAdmin.save();
    
    // Trigger school created webhook event
    await schoolEventService.schoolCreated(school);
    
    return res.status(201).json({ 
      message: 'School created successfully',
      school
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get all schools
 * @route GET /api/schools
 * @access Private (Admin)
 */
exports.getAllSchools = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    const query = {};
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }
    
    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { contactEmail: { $regex: search, $options: 'i' } }
      ];
    }
    
    const schools = await School.find(query)
      .populate('primaryAdmin', 'name email')
      .populate('subscription')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const count = await School.countDocuments(query);
    
    return res.status(200).json({
      schools,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalCount: count
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school by ID
 * @route GET /api/schools/:id
 * @access Private (Admin, School Admin)
 */
exports.getSchoolById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const school = await School.findById(id)
      .populate('primaryAdmin', 'name email')
      .populate('admins', 'name email')
      .populate({
        path: 'subscription',
        populate: {
          path: 'tier',
          model: 'SchoolSubscriptionTier'
        }
      });
    
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    return res.status(200).json(school);
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update school
 * @route PUT /api/schools/:id
 * @access Private (Admin, School Admin)
 */
exports.updateSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    delete updateData.primaryAdmin;
    delete updateData.subscription;
    delete updateData.stats;
    delete updateData.createdAt;
    
    // Get the school before update to track changes
    const oldSchool = await School.findById(id);
    if (!oldSchool) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    const school = await School.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    // Track what fields were changed
    const changes = {};
    Object.keys(updateData).forEach(key => {
      if (JSON.stringify(oldSchool[key]) !== JSON.stringify(school[key])) {
        changes[key] = {
          from: oldSchool[key],
          to: school[key]
        };
      }
    });
    
    // Trigger school updated webhook event if there were changes
    if (Object.keys(changes).length > 0) {
      await schoolEventService.schoolUpdated(school, changes);
    }
    
    return res.status(200).json({ 
      message: 'School updated successfully',
      school
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Delete school
 * @route DELETE /api/schools/:id
 * @access Private (Admin)
 */
exports.deleteSchool = async (req, res) => {
  try {
    const { id } = req.params;
    
    const school = await School.findById(id);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Update all users associated with this school
    await User.updateMany(
      { school: id },
      { $set: { school: null, isSchoolAdmin: false, schoolRole: null } }
    );
    
    // Update all courses associated with this school
    await Course.updateMany(
      { school: id },
      { $set: { school: null, schoolApproved: false } }
    );
    
    // Delete school subscription
    if (school.subscription) {
      await SchoolSubscription.findByIdAndDelete(school.subscription);
    }
    
    // Delete the school
    await School.findByIdAndDelete(id);
    
    return res.status(200).json({ message: 'School deleted successfully' });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school teachers
 * @route GET /api/schools/:id/teachers
 * @access Private (Admin, School Admin)
 */
exports.getSchoolTeachers = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, search } = req.query;
    
    const query = { 
      school: id,
      $or: [
        { role: 'instructor' },
        { schoolRole: 'teacher' }
      ]
    };
    
    // Search by name or email
    if (search) {
      query.$and = [
        {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      ];
    }
    
    const teachers = await User.find(query)
      .select('name email avatar bio createdAt lastLogin')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ name: 1 });
    
    const count = await User.countDocuments(query);
    
    return res.status(200).json({
      teachers,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalCount: count
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school students
 * @route GET /api/schools/:id/students
 * @access Private (Admin, School Admin)
 */
exports.getSchoolStudents = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, search } = req.query;
    
    const query = { 
      school: id,
      $or: [
        { role: 'student' },
        { schoolRole: 'student' }
      ]
    };
    
    // Search by name or email
    if (search) {
      query.$and = [
        {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      ];
    }
    
    const students = await User.find(query)
      .select('name email avatar createdAt lastLogin')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ name: 1 });
    
    const count = await User.countDocuments(query);
    
    return res.status(200).json({
      students,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalCount: count
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school courses
 * @route GET /api/schools/:id/courses
 * @access Private (Admin, School Admin)
 */
exports.getSchoolCourses = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, search, approved } = req.query;
    
    const query = { school: id };
    
    // Filter by approval status
    if (approved !== undefined) {
      query.schoolApproved = approved === 'true';
    }
    
    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const courses = await Course.find(query)
      .populate('instructor', 'name email avatar')
      .select('title description price thumbnail enrollmentCount rating isPublished createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const count = await Course.countDocuments(query);
    
    return res.status(200).json({
      courses,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalCount: count
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Add teacher to school
 * @route POST /api/schools/:id/teachers
 * @access Private (Admin, School Admin)
 */
exports.addTeacherToSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, email } = req.body;
    
    const school = await School.findById(id);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Check if school has teacher capacity
    if (school.subscription) {
      const subscription = await SchoolSubscription.findById(school.subscription)
        .populate('tier');
      
      if (subscription && !subscription.hasTeacherCapacity(subscription.usage.currentTeachers)) {
        return res.status(400).json({ 
          message: 'School has reached maximum teacher capacity. Please upgrade your subscription.'
        });
      }
    }
    
    let user;
    
    // Find user by ID or email
    if (userId) {
      user = await User.findById(userId);
    } else if (email) {
      user = await User.findOne({ email });
    }
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is already associated with a school
    if (user.school) {
      return res.status(400).json({ message: 'User is already associated with a school' });
    }
    
    // Update user
    user.school = school._id;
    user.schoolRole = 'teacher';
    
    // Add teacher permissions
    const teacherPermissions = [
      'create:course',
      'edit:course',
      'view:course',
      'create:content',
      'edit:content'
    ];
    
    user.permissions = [...new Set([...user.permissions, ...teacherPermissions])];
    await user.save();
    
    // Update school subscription usage
    if (school.subscription) {
      await SchoolSubscription.findByIdAndUpdate(
        school.subscription,
        { $inc: { 'usage.currentTeachers': 1 } }
      );
    }
    
    // Update school stats
    await School.findByIdAndUpdate(
      id,
      { $inc: { 'stats.totalTeachers': 1 } }
    );
    
    // Trigger teacher added webhook event
    await schoolEventService.teacherAdded(school, user);
    
    return res.status(200).json({ 
      message: 'Teacher added to school successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Remove teacher from school
 * @route DELETE /api/schools/:id/teachers/:userId
 * @access Private (Admin, School Admin)
 */
exports.removeTeacherFromSchool = async (req, res) => {
  try {
    const { id, userId } = req.params;
    
    const school = await School.findById(id);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if user is associated with this school
    if (!user.school || user.school.toString() !== id) {
      return res.status(400).json({ message: 'User is not associated with this school' });
    }
    
    // Update user
    user.school = null;
    user.schoolRole = null;
    await user.save();
    
    // Update school subscription usage
    if (school.subscription) {
      await SchoolSubscription.findByIdAndUpdate(
        school.subscription,
        { $inc: { 'usage.currentTeachers': -1 } }
      );
    }
    
    // Update school stats
    await School.findByIdAndUpdate(
      id,
      { $inc: { 'stats.totalTeachers': -1 } }
    );
    
    // Trigger teacher removed webhook event
    await schoolEventService.teacherRemoved(school, user);
    
    return res.status(200).json({ message: 'Teacher removed from school successfully' });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update teacher role in school
 * @route PUT /api/schools/:id/teachers/:userId/role
 * @access Private (Admin, School Admin)
 */
exports.updateTeacherRole = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const { role } = req.body;
    
    // Validate role
    const validRoles = ['teacher', 'lead_teacher', 'department_head', 'curriculum_developer'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }
    
    const school = await School.findById(id);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    const teacher = await User.findById(userId);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    // Check if user is associated with this school
    if (!teacher.school || teacher.school.toString() !== id) {
      return res.status(400).json({ message: 'Teacher is not associated with this school' });
    }
    
    // Store old role for event tracking
    const oldRole = teacher.schoolRole;
    
    // Update teacher role
    teacher.schoolRole = role;
    await teacher.save();
    
    // Trigger teacher role changed webhook event
    await schoolEventService.teacherRoleChanged(school, teacher, oldRole, role);
    
    return res.status(200).json({
      message: 'Teacher role updated successfully',
      teacher: {
        _id: teacher._id,
        name: `${teacher.firstName} ${teacher.lastName}`,
        email: teacher.email,
        role: teacher.schoolRole
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update teacher permissions in school
 * @route PUT /api/schools/:id/teachers/:userId/permissions
 * @access Private (Admin, School Admin)
 */
exports.updateTeacherPermissions = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const { permissions } = req.body;
    
    // Validate permissions
    if (!Array.isArray(permissions)) {
      return res.status(400).json({ message: 'Permissions must be an array' });
    }
    
    const school = await School.findById(id);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    const teacher = await User.findById(userId);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    // Check if user is associated with this school
    if (!teacher.school || teacher.school.toString() !== id) {
      return res.status(400).json({ message: 'Teacher is not associated with this school' });
    }
    
    // Store old permissions for event tracking
    const oldPermissions = [...teacher.permissions];
    
    // Update teacher permissions
    teacher.permissions = permissions;
    await teacher.save();
    
    // Trigger teacher permissions updated webhook event
    await schoolEventService.teacherPermissionsUpdated(school, teacher, oldPermissions, permissions);
    
    return res.status(200).json({
      message: 'Teacher permissions updated successfully',
      teacher: {
        _id: teacher._id,
        name: `${teacher.firstName} ${teacher.lastName}`,
        email: teacher.email,
        permissions: teacher.permissions
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school analytics
 * @route GET /api/schools/:id/analytics
 * @access Private (Admin, School Admin)
 */
exports.getSchoolAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const { period = 'month' } = req.query;
    
    const school = await School.findById(id);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }
    
    // Get date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }
    
    // Get counts
    const teacherCount = await User.countDocuments({ 
      school: id, 
      $or: [{ role: 'instructor' }, { schoolRole: 'teacher' }]
    });
    
    const studentCount = await User.countDocuments({ 
      school: id, 
      $or: [{ role: 'student' }, { schoolRole: 'student' }]
    });
    
    const courseCount = await Course.countDocuments({ school: id });
    
    // Get new students in period
    const newStudents = await User.countDocuments({ 
      school: id, 
      $or: [{ role: 'student' }, { schoolRole: 'student' }],
      createdAt: { $gte: startDate, $lte: endDate }
    });
    
    // Get new courses in period
    const newCourses = await Course.countDocuments({ 
      school: id, 
      createdAt: { $gte: startDate, $lte: endDate }
    });
    
    // Get subscription usage
    let subscriptionUsage = null;
    if (school.subscription) {
      const subscription = await SchoolSubscription.findById(school.subscription)
        .populate('tier');
      
      if (subscription) {
        subscriptionUsage = {
          teachers: {
            current: subscription.usage.currentTeachers,
            max: subscription.limits.maxTeachers,
            percentage: subscription.limits.maxTeachers > 0 
              ? (subscription.usage.currentTeachers / subscription.limits.maxTeachers) * 100 
              : 0
          },
          students: {
            current: subscription.usage.currentStudents,
            max: subscription.limits.maxStudents,
            percentage: subscription.limits.maxStudents > 0 
              ? (subscription.usage.currentStudents / subscription.limits.maxStudents) * 100 
              : 0
          },
          courses: {
            current: subscription.usage.currentCourses,
            max: subscription.limits.maxCourses,
            percentage: subscription.limits.maxCourses > 0 
              ? (subscription.usage.currentCourses / subscription.limits.maxCourses) * 100 
              : 0
          },
          storage: {
            current: subscription.usage.currentStorage,
            max: subscription.limits.maxStorage,
            percentage: subscription.limits.maxStorage > 0 
              ? (subscription.usage.currentStorage / subscription.limits.maxStorage) * 100 
              : 0
          }
        };
      }
    }
    
    return res.status(200).json({
      overview: {
        teacherCount,
        studentCount,
        courseCount,
        newStudents,
        newCourses
      },
      subscriptionUsage,
      period
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};
