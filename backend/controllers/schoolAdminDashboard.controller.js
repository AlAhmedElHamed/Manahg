/**
 * School Admin Dashboard Controller
 * Handles school admin dashboard operations and analytics
 */

const School = require('../models/school.model');
const SchoolSubscription = require('../models/schoolSubscription.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const TeacherInvitation = require('../models/teacherInvitation.model');
const { errorHandler } = require('../utils/errorHandler');

/**
 * Get school admin dashboard overview
 * @route GET /api/school-admin/dashboard
 * @access Private (School Admin)
 */
exports.getDashboard = async (req, res) => {
  try {
    const schoolId = req.user.school;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'User is not associated with any school' });
    }

    const school = await School.findById(schoolId)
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

    // Get current counts
    const teacherCount = await User.countDocuments({ 
      school: schoolId, 
      $or: [{ role: 'instructor' }, { schoolRole: 'teacher' }]
    });
    
    const studentCount = await User.countDocuments({ 
      school: schoolId, 
      $or: [{ role: 'student' }, { schoolRole: 'student' }]
    });
    
    const courseCount = await Course.countDocuments({ school: schoolId });
    const publishedCourseCount = await Course.countDocuments({ 
      school: schoolId, 
      isPublished: true 
    });

    // Get pending invitations
    const pendingInvitations = await TeacherInvitation.countDocuments({
      school: schoolId,
      status: 'pending'
    });

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentStudents = await User.countDocuments({ 
      school: schoolId, 
      $or: [{ role: 'student' }, { schoolRole: 'student' }],
      createdAt: { $gte: thirtyDaysAgo }
    });

    const recentCourses = await Course.countDocuments({ 
      school: schoolId, 
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Get subscription usage if available
    let subscriptionUsage = null;
    if (school.subscription) {
      const subscription = await SchoolSubscription.findById(school.subscription)
        .populate('tier');
      
      if (subscription) {
        subscriptionUsage = {
          tier: subscription.tier.name,
          status: subscription.status,
          endDate: subscription.endDate,
          teachers: {
            current: teacherCount,
            max: subscription.limits.maxTeachers,
            percentage: subscription.limits.maxTeachers > 0 
              ? Math.round((teacherCount / subscription.limits.maxTeachers) * 100)
              : 0
          },
          students: {
            current: studentCount,
            max: subscription.limits.maxStudents,
            percentage: subscription.limits.maxStudents > 0 
              ? Math.round((studentCount / subscription.limits.maxStudents) * 100)
              : 0
          },
          courses: {
            current: courseCount,
            max: subscription.limits.maxCourses,
            percentage: subscription.limits.maxCourses > 0 
              ? Math.round((courseCount / subscription.limits.maxCourses) * 100)
              : 0
          },
          storage: {
            current: subscription.usage?.currentStorage || 0,
            max: subscription.limits.maxStorage,
            percentage: subscription.limits.maxStorage > 0 
              ? Math.round(((subscription.usage?.currentStorage || 0) / subscription.limits.maxStorage) * 100)
              : 0
          }
        };
      }
    }

    // Get recent teachers (last 5)
    const recentTeachers = await User.find({ 
      school: schoolId, 
      $or: [{ role: 'instructor' }, { schoolRole: 'teacher' }]
    })
    .select('firstName lastName email avatar createdAt')
    .sort({ createdAt: -1 })
    .limit(5);

    // Get recent courses (last 5)
    const recentCoursesList = await Course.find({ school: schoolId })
      .populate('instructor', 'firstName lastName')
      .select('title thumbnail isPublished enrollmentCount createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      school: {
        name: school.name,
        description: school.description,
        status: school.status
      },
      overview: {
        teacherCount,
        studentCount,
        courseCount,
        publishedCourseCount,
        pendingInvitations,
        recentStudents,
        recentCourses
      },
      subscriptionUsage,
      recentActivity: {
        teachers: recentTeachers,
        courses: recentCoursesList
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school admin analytics
 * @route GET /api/school-admin/analytics
 * @access Private (School Admin)
 */
exports.getAnalytics = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const { period = 'month' } = req.query;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'User is not associated with any school' });
    }

    const school = await School.findById(schoolId);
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

    // Get growth metrics
    const teacherGrowth = await User.aggregate([
      {
        $match: {
          school: schoolId,
          $or: [{ role: 'instructor' }, { schoolRole: 'teacher' }],
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const studentGrowth = await User.aggregate([
      {
        $match: {
          school: schoolId,
          $or: [{ role: 'student' }, { schoolRole: 'student' }],
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const courseGrowth = await Course.aggregate([
      {
        $match: {
          school: schoolId,
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Get top performing courses
    const topCourses = await Course.find({ school: schoolId })
      .populate('instructor', 'firstName lastName')
      .select('title enrollmentCount rating revenue')
      .sort({ enrollmentCount: -1 })
      .limit(10);

    return res.status(200).json({
      period,
      dateRange: { startDate, endDate },
      growth: {
        teachers: teacherGrowth,
        students: studentGrowth,
        courses: courseGrowth
      },
      topCourses
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Get school admin settings
 * @route GET /api/school-admin/settings
 * @access Private (School Admin)
 */
exports.getSettings = async (req, res) => {
  try {
    const schoolId = req.user.school;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'User is not associated with any school' });
    }

    const school = await School.findById(schoolId)
      .populate({
        path: 'subscription',
        populate: {
          path: 'tier',
          model: 'SchoolSubscriptionTier'
        }
      })
      .populate('primaryAdmin', 'firstName lastName email')
      .populate('admins', 'firstName lastName email');

    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }

    return res.status(200).json({
      school: {
        _id: school._id,
        name: school.name,
        description: school.description,
        contactEmail: school.contactEmail,
        status: school.status,
        settings: school.settings,
        primaryAdmin: school.primaryAdmin,
        admins: school.admins,
        subscription: school.subscription,
        createdAt: school.createdAt,
        updatedAt: school.updatedAt
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update school settings
 * @route PUT /api/school-admin/settings
 * @access Private (School Admin)
 */
exports.updateSettings = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const { name, description, contactEmail, settings } = req.body;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'User is not associated with any school' });
    }

    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ message: 'School not found' });
    }

    // Update allowed fields
    if (name) school.name = name;
    if (description) school.description = description;
    if (contactEmail) school.contactEmail = contactEmail;
    if (settings) school.settings = { ...school.settings, ...settings };
    
    school.updatedAt = new Date();
    await school.save();

    return res.status(200).json({
      message: 'School settings updated successfully',
      school: {
        _id: school._id,
        name: school.name,
        description: school.description,
        contactEmail: school.contactEmail,
        settings: school.settings
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};