const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const StudentEngagement = require('../models/studentEngagement.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Progress = require('../models/progress.model');
const Enrollment = require('../models/enrollment.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Comment = require('../models/comment.model');
const ForumPost = require('../models/forumPost.model');

// Get student engagement data with filtering and pagination
exports.getStudentEngagements = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract query parameters
    const { 
      schoolId, 
      studentId, 
      courseId, 
      engagementLevel,
      startDate, 
      endDate, 
      period = 'daily',
      page = 1, 
      limit = 10,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Apply school filter based on user role
    if (req.user.role === 'superadmin' || req.user.role === 'admin') {
      if (schoolId) {
        filter.schoolId = schoolId;
      }
    } else {
      // For schoolAdmin and instructors, limit to their school
      filter.schoolId = req.user.schoolId;
    }

    if (studentId) {
      filter.studentId = studentId;
    }

    if (courseId) {
      filter.courseId = courseId;
    }

    if (engagementLevel) {
      filter.engagementLevel = engagementLevel;
    }

    if (period) {
      filter.period = period;
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.date.$lte = new Date(endDate);
      }
    }

    // Set up pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Set up sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const engagements = await StudentEngagement.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('schoolId', 'name')
      .populate('studentId', 'firstName lastName email')
      .populate('courseId', 'title');

    // Get total count for pagination
    const totalEngagements = await StudentEngagement.countDocuments(filter);

    res.status(200).json({
      engagements,
      pagination: {
        total: totalEngagements,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalEngagements / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching student engagements:', error);
    res.status(500).json({ message: 'Error fetching student engagements', error: error.message });
  }
};

// Get student engagement by ID
exports.getStudentEngagementById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid engagement ID' });
    }

    const engagement = await StudentEngagement.findById(id)
      .populate('schoolId', 'name')
      .populate('studentId', 'firstName lastName email profilePicture')
      .populate('courseId', 'title slug thumbnail');

    if (!engagement) {
      return res.status(404).json({ message: 'Student engagement not found' });
    }

    // Check if user has permission to view
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.role === 'schoolAdmin' && req.user.schoolId.toString() !== engagement.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
      }
      
      if (req.user.role === 'instructor') {
        // Check if instructor teaches this course
        const course = await Course.findById(engagement.courseId);
        if (!course || course.instructorId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
        }
      }
      
      if (req.user.role === 'student' && req.user._id.toString() !== engagement.studentId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
      }
    }

    res.status(200).json(engagement);
  } catch (error) {
    console.error('Error fetching student engagement:', error);
    res.status(500).json({ message: 'Error fetching student engagement', error: error.message });
  }
};

// Get student engagement summary
exports.getStudentEngagementSummary = async (req, res) => {
  try {
    const { studentId, courseId, period = 'weekly', limit = 4 } = req.query;
    
    if (!studentId || !courseId) {
      return res.status(400).json({ message: 'Student ID and Course ID are required' });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid Student ID or Course ID' });
    }

    // Check if user has permission to view
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.role === 'schoolAdmin') {
        // Check if student belongs to school admin's school
        const student = await User.findById(studentId);
        if (!student || student.schoolId.toString() !== req.user.schoolId.toString()) {
          return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
        }
      }
      
      if (req.user.role === 'instructor') {
        // Check if instructor teaches this course
        const course = await Course.findById(courseId);
        if (!course || course.instructorId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
        }
      }
      
      if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
        return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
      }
    }

    // Get the student and course info
    const [student, course] = await Promise.all([
      User.findById(studentId, 'firstName lastName email profilePicture'),
      Course.findById(courseId, 'title slug thumbnail')
    ]);

    if (!student || !course) {
      return res.status(404).json({ message: 'Student or course not found' });
    }

    // Get recent engagement data
    const recentEngagements = await StudentEngagement.find({
      studentId,
      courseId,
      period
    })
    .sort({ date: -1 })
    .limit(parseInt(limit));

    // Calculate overall engagement metrics
    const overallEngagement = await StudentEngagement.aggregate([
      {
        $match: {
          studentId: mongoose.Types.ObjectId(studentId),
          courseId: mongoose.Types.ObjectId(courseId)
        }
      },
      {
        $group: {
          _id: null,
          averageEngagementScore: { $avg: '$engagementScore' },
          totalTimeSpent: { $sum: '$metrics.timeSpentMinutes' },
          totalSessions: { $sum: '$metrics.sessionsCount' },
          totalContentInteractions: { $sum: '$metrics.contentInteractions' },
          totalCompletedLessons: { $sum: '$metrics.completedLessons' },
          lastActivity: { $max: '$lastActivity' }
        }
      }
    ]);

    // Get progress data
    const progress = await Progress.findOne({
      studentId,
      courseId
    });

    // Compile summary data
    const summary = {
      student: student,
      course: course,
      overallEngagement: overallEngagement.length > 0 ? {
        averageEngagementScore: Math.round(overallEngagement[0].averageEngagementScore),
        engagementLevel: StudentEngagement.getEngagementLevel(overallEngagement[0].averageEngagementScore),
        totalTimeSpent: overallEngagement[0].totalTimeSpent,
        totalSessions: overallEngagement[0].totalSessions,
        totalContentInteractions: overallEngagement[0].totalContentInteractions,
        totalCompletedLessons: overallEngagement[0].totalCompletedLessons,
        lastActivity: overallEngagement[0].lastActivity
      } : null,
      progress: progress ? {
        progressPercentage: progress.progressPercentage,
        completedLessons: progress.completedLessons,
        totalLessons: progress.totalLessons,
        completedModules: progress.completedModules,
        totalModules: progress.totalModules
      } : null,
      recentEngagements: recentEngagements
    };

    res.status(200).json(summary);
  } catch (error) {
    console.error('Error fetching student engagement summary:', error);
    res.status(500).json({ message: 'Error fetching student engagement summary', error: error.message });
  }
};

// Get course engagement overview
exports.getCourseEngagementOverview = async (req, res) => {
  try {
    const { courseId, period = 'weekly', startDate, endDate } = req.query;
    
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid Course ID' });
    }

    // Check if user has permission to view
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.role === 'schoolAdmin') {
        // Check if course belongs to school admin's school
        const course = await Course.findById(courseId);
        if (!course || course.schoolId.toString() !== req.user.schoolId.toString()) {
          return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
        }
      }
      
      if (req.user.role === 'instructor') {
        // Check if instructor teaches this course
        const course = await Course.findById(courseId);
        if (!course || course.instructorId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'You do not have permission to view this engagement data' });
        }
      }
    }

    // Build date filter
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) {
        dateFilter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.date.$lte = new Date(endDate);
      }
    }

    // Get course info
    const course = await Course.findById(courseId, 'title slug thumbnail');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Get enrollment count
    const enrollmentCount = await Enrollment.countDocuments({
      courseId,
      status: 'active'
    });

    // Get engagement metrics aggregated by engagement level
    const engagementByLevel = await StudentEngagement.aggregate([
      {
        $match: {
          courseId: mongoose.Types.ObjectId(courseId),
          period,
          ...dateFilter
        }
      },
      {
        $group: {
          _id: '$engagementLevel',
          count: { $sum: 1 },
          averageScore: { $avg: '$engagementScore' }
        }
      },
      {
        $sort: { 
          _id: 1 // Sort by engagement level
        }
      }
    ]);

    // Calculate engagement distribution percentages
    const totalEngagements = engagementByLevel.reduce((sum, level) => sum + level.count, 0);
    const engagementDistribution = engagementByLevel.map(level => ({
      level: level._id,
      count: level.count,
      percentage: totalEngagements > 0 ? (level.count / totalEngagements) * 100 : 0,
      averageScore: Math.round(level.averageScore)
    }));

    // Get average engagement metrics
    const averageMetrics = await StudentEngagement.aggregate([
      {
        $match: {
          courseId: mongoose.Types.ObjectId(courseId),
          period,
          ...dateFilter
        }
      },
      {
        $group: {
          _id: null,
          averageEngagementScore: { $avg: '$engagementScore' },
          averageTimeSpent: { $avg: '$metrics.timeSpentMinutes' },
          averageSessions: { $avg: '$metrics.sessionsCount' },
          averageContentInteractions: { $avg: '$metrics.contentInteractions' },
          averageCompletedLessons: { $avg: '$metrics.completedLessons' },
          averageVideoCompletionRate: { $avg: '$metrics.averageVideoCompletionRate' }
        }
      }
    ]);

    // Get most engaged content
    const mostEngagedContent = await StudentEngagement.aggregate([
      {
        $match: {
          courseId: mongoose.Types.ObjectId(courseId),
          period,
          ...dateFilter
        }
      },
      { $unwind: '$contentEngagement' },
      {
        $group: {
          _id: {
            contentId: '$contentEngagement.contentId',
            contentType: '$contentEngagement.contentType',
            contentTitle: '$contentEngagement.contentTitle'
          },
          totalTimeSpent: { $sum: '$contentEngagement.timeSpentMinutes' },
          totalInteractions: { $sum: '$contentEngagement.interactionCount' },
          completionCount: { 
            $sum: { $cond: ['$contentEngagement.completed', 1, 0] }
          }
        }
      },
      {
        $sort: { totalInteractions: -1 }
      },
      {
        $limit: 5
      }
    ]);

    // Format most engaged content
    const topContent = mostEngagedContent.map(item => ({
      contentId: item._id.contentId,
      contentType: item._id.contentType,
      contentTitle: item._id.contentTitle,
      totalTimeSpent: item.totalTimeSpent,
      totalInteractions: item.totalInteractions,
      completionCount: item.completionCount
    }));

    // Get engagement trend over time
    const engagementTrend = await StudentEngagement.aggregate([
      {
        $match: {
          courseId: mongoose.Types.ObjectId(courseId),
          period,
          ...dateFilter
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          averageEngagementScore: { $avg: '$engagementScore' },
          totalStudents: { $addToSet: '$studentId' }
        }
      },
      {
        $project: {
          date: '$_id',
          averageEngagementScore: 1,
          activeStudents: { $size: '$totalStudents' },
          _id: 0
        }
      },
      {
        $sort: { date: 1 }
      }
    ]);

    // Compile overview data
    const overview = {
      course,
      enrollmentCount,
      engagementDistribution,
      averageMetrics: averageMetrics.length > 0 ? {
        engagementScore: Math.round(averageMetrics[0].averageEngagementScore),
        engagementLevel: StudentEngagement.getEngagementLevel(averageMetrics[0].averageEngagementScore),
        timeSpentMinutes: Math.round(averageMetrics[0].averageTimeSpent),
        sessionsCount: Math.round(averageMetrics[0].averageSessions),
        contentInteractions: Math.round(averageMetrics[0].averageContentInteractions),
        completedLessons: Math.round(averageMetrics[0].averageCompletedLessons),
        videoCompletionRate: Math.round(averageMetrics[0].averageVideoCompletionRate)
      } : null,
      topEngagedContent: topContent,
      engagementTrend
    };

    res.status(200).json(overview);
  } catch (error) {
    console.error('Error fetching course engagement overview:', error);
    res.status(500).json({ message: 'Error fetching course engagement overview', error: error.message });
  }
};

// Track student engagement
exports.trackStudentEngagement = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      schoolId,
      studentId,
      courseId,
      date = new Date(),
      period = 'daily',
      metrics,
      activityBreakdown,
      contentEngagement
    } = req.body;

    // Check if record already exists for this student, course, date, and period
    let engagement = await StudentEngagement.findOne({
      schoolId,
      studentId,
      courseId,
      date: new Date(date),
      period
    });

    if (engagement) {
      // Update existing record
      // Merge metrics
      const updatedMetrics = {};
      for (const [key, value] of Object.entries(metrics)) {
        updatedMetrics[`metrics.${key}`] = value;
      }

      // Calculate engagement score
      const engagementScore = StudentEngagement.calculateEngagementScore(metrics);
      const engagementLevel = StudentEngagement.getEngagementLevel(engagementScore);

      // Update engagement
      engagement = await StudentEngagement.findByIdAndUpdate(
        engagement._id,
        {
          $set: {
            ...updatedMetrics,
            engagementScore,
            engagementLevel,
            lastActivity: new Date(),
            updatedAt: new Date()
          },
          $push: {
            activityBreakdown: { $each: activityBreakdown || [] },
            contentEngagement: { $each: contentEngagement || [] }
          }
        },
        { new: true }
      );
    } else {
      // Create new record
      // Calculate engagement score
      const engagementScore = StudentEngagement.calculateEngagementScore(metrics);
      const engagementLevel = StudentEngagement.getEngagementLevel(engagementScore);

      // Create engagement
      engagement = new StudentEngagement({
        schoolId,
        studentId,
        courseId,
        date,
        period,
        metrics,
        engagementScore,
        engagementLevel,
        activityBreakdown: activityBreakdown || [],
        contentEngagement: contentEngagement || [],
        lastActivity: new Date()
      });

      await engagement.save();
    }

    res.status(200).json(engagement);
  } catch (error) {
    console.error('Error tracking student engagement:', error);
    res.status(500).json({ message: 'Error tracking student engagement', error: error.message });
  }
};

// Generate student engagement report
exports.generateEngagementReport = async (req, res) => {
  try {
    const { studentId, courseId, startDate, endDate } = req.query;
    
    if (!studentId || !courseId) {
      return res.status(400).json({ message: 'Student ID and Course ID are required' });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid Student ID or Course ID' });
    }

    // Check if user has permission to view
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.role === 'schoolAdmin') {
        // Check if student belongs to school admin's school
        const student = await User.findById(studentId);
        if (!student || student.schoolId.toString() !== req.user.schoolId.toString()) {
          return res.status(403).json({ message: 'You do not have permission to generate this report' });
        }
      }
      
      if (req.user.role === 'instructor') {
        // Check if instructor teaches this course
        const course = await Course.findById(courseId);
        if (!course || course.instructorId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ message: 'You do not have permission to generate this report' });
        }
      }
      
      if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
        return res.status(403).json({ message: 'You do not have permission to generate this report' });
      }
    }

    // Build date filter
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) {
        dateFilter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.date.$lte = new Date(endDate);
      }
    }

    // Get student and course info
    const [student, course] = await Promise.all([
      User.findById(studentId, 'firstName lastName email profilePicture'),
      Course.findById(courseId, 'title slug thumbnail instructorId')
    ]);

    if (!student || !course) {
      return res.status(404).json({ message: 'Student or course not found' });
    }

    // Get instructor info
    const instructor = await User.findById(course.instructorId, 'firstName lastName');

    // Get engagement data
    const engagements = await StudentEngagement.find({
      studentId,
      courseId,
      ...dateFilter
    }).sort({ date: 1 });

    if (engagements.length === 0) {
      return res.status(404).json({ message: 'No engagement data found for this student and course' });
    }

    // Get progress data
    const progress = await Progress.findOne({
      studentId,
      courseId
    });

    // Get quiz attempts
    const quizAttempts = await QuizAttempt.find({
      studentId,
      courseId
    }).sort({ createdAt: -1 });

    // Calculate engagement metrics
    const totalEngagementTime = engagements.reduce((sum, engagement) => sum + engagement.metrics.timeSpentMinutes, 0);
    const totalSessions = engagements.reduce((sum, engagement) => sum + engagement.metrics.sessionsCount, 0);
    const totalContentInteractions = engagements.reduce((sum, engagement) => sum + engagement.metrics.contentInteractions, 0);
    const totalCompletedLessons = engagements.reduce((sum, engagement) => sum + engagement.metrics.completedLessons, 0);
    
    // Calculate average engagement score
    const averageEngagementScore = engagements.reduce((sum, engagement) => sum + engagement.engagementScore, 0) / engagements.length;
    const overallEngagementLevel = StudentEngagement.getEngagementLevel(averageEngagementScore);

    // Calculate engagement trend
    const engagementTrend = engagements.map(engagement => ({
      date: engagement.date,
      score: engagement.engagementScore,
      level: engagement.engagementLevel
    }));

    // Get activity breakdown
    const activityBreakdown = {};
    engagements.forEach(engagement => {
      engagement.activityBreakdown.forEach(activity => {
        if (!activityBreakdown[activity.activityType]) {
          activityBreakdown[activity.activityType] = {
            count: 0,
            timeSpentMinutes: 0
          };
        }
        activityBreakdown[activity.activityType].count += activity.count;
        activityBreakdown[activity.activityType].timeSpentMinutes += activity.timeSpentMinutes;
      });
    });

    // Get most engaged content
    const contentEngagementMap = new Map();
    engagements.forEach(engagement => {
      engagement.contentEngagement.forEach(content => {
        const key = `${content.contentId}-${content.contentType}`;
        if (!contentEngagementMap.has(key)) {
          contentEngagementMap.set(key, {
            contentId: content.contentId,
            contentType: content.contentType,
            contentTitle: content.contentTitle,
            timeSpentMinutes: 0,
            interactionCount: 0,
            completed: content.completed
          });
        }
        
        const existingContent = contentEngagementMap.get(key);
        existingContent.timeSpentMinutes += content.timeSpentMinutes;
        existingContent.interactionCount += content.interactionCount;
        existingContent.completed = existingContent.completed || content.completed;
      });
    });

    const mostEngagedContent = Array.from(contentEngagementMap.values())
      .sort((a, b) => b.interactionCount - a.interactionCount)
      .slice(0, 5);

    // Generate recommendations based on engagement data
    const generateRecommendations = () => {
      const recommendations = [];
      
      // Low engagement recommendations
      if (averageEngagementScore < 30) {
        recommendations.push('Engagement level is low. Consider reaching out to the student to offer support.');
        recommendations.push('Suggest setting up a regular study schedule to improve course participation.');
      }
      
      // Medium engagement recommendations
      else if (averageEngagementScore < 60) {
        recommendations.push('Engagement is moderate. Encourage participation in discussion forums to boost engagement.');
        recommendations.push('Recommend reviewing course materials more regularly to maintain progress.');
      }
      
      // Content-specific recommendations
      if (mostEngagedContent.length > 0) {
        const favoriteContentType = mostEngagedContent[0].contentType;
        recommendations.push(`Student shows preference for ${favoriteContentType} content. Consider providing more resources of this type.`);
      }
      
      // Progress recommendations
      if (progress && progress.progressPercentage < 50) {
        recommendations.push('Course progress is below 50%. Suggest breaking down remaining content into smaller, manageable goals.');
      }
      
      // Quiz performance recommendations
      if (quizAttempts.length > 0) {
        const averageScore = quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / quizAttempts.length;
        if (averageScore < 70) {
          recommendations.push('Quiz performance could be improved. Recommend additional study materials for challenging topics.');
        }
      }
      
      return recommendations;
    };

    // Compile report data
    const report = {
      student,
      course,
      instructor,
      reportGeneratedAt: new Date(),
      dateRange: {
        startDate: startDate || engagements[0].date,
        endDate: endDate || engagements[engagements.length - 1].date
      },
      overallEngagement: {
        score: Math.round(averageEngagementScore),
        level: overallEngagementLevel,
        totalEngagementTime,
        totalSessions,
        totalContentInteractions,
        totalCompletedLessons,
        lastActivity: engagements[engagements.length - 1].lastActivity
      },
      progress: progress ? {
        progressPercentage: progress.progressPercentage,
        completedLessons: progress.completedLessons,
        totalLessons: progress.totalLessons,
        completedModules: progress.completedModules,
        totalModules: progress.totalModules
      } : null,
      quizPerformance: quizAttempts.length > 0 ? {
        attemptsCount: quizAttempts.length,
        averageScore: quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / quizAttempts.length,
        highestScore: Math.max(...quizAttempts.map(attempt => attempt.score)),
        lowestScore: Math.min(...quizAttempts.map(attempt => attempt.score))
      } : null,
      engagementTrend,
      activityBreakdown: Object.entries(activityBreakdown).map(([type, data]) => ({
        activityType: type,
        count: data.count,
        timeSpentMinutes: data.timeSpentMinutes
      })),
      mostEngagedContent,
      recommendations: generateRecommendations()
    };

    res.status(200).json(report);
  } catch (error) {
    console.error('Error generating engagement report:', error);
    res.status(500).json({ message: 'Error generating engagement report', error: error.message });
  }
};

// Delete student engagement record
exports.deleteStudentEngagement = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid engagement ID' });
    }

    // Find the engagement
    const engagement = await StudentEngagement.findById(id);
    if (!engagement) {
      return res.status(404).json({ message: 'Student engagement not found' });
    }

    // Check if user has permission to delete
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.role === 'schoolAdmin' && req.user.schoolId.toString() !== engagement.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to delete this engagement data' });
      }
    }

    await StudentEngagement.findByIdAndDelete(id);
    res.status(200).json({ message: 'Student engagement deleted successfully' });
  } catch (error) {
    console.error('Error deleting student engagement:', error);
    res.status(500).json({ message: 'Error deleting student engagement', error: error.message });
  }
};
