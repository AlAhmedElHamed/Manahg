const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const StudentReport = require('../models/studentReport.model');
const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const QuizAttempt = require('../models/quizAttempt.model');

// Get all student reports with filtering and pagination
exports.getStudentReports = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract query parameters
    const { 
      schoolId, 
      studentId, 
      reportType, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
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
    
    if (reportType) {
      filter.reportType = reportType;
    }
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // Set up pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Set up sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const reports = await StudentReport.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('studentId', 'firstName lastName email')
      .populate('schoolId', 'name')
      .populate('generatedBy', 'firstName lastName');

    // Get total count for pagination
    const totalReports = await StudentReport.countDocuments(filter);

    res.status(200).json({
      reports,
      pagination: {
        total: totalReports,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalReports / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching student reports:', error);
    res.status(500).json({ message: 'Error fetching student reports', error: error.message });
  }
};

// Get a specific student report by ID
exports.getStudentReportById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }

    const report = await StudentReport.findById(id)
      .populate('studentId', 'firstName lastName email profileImage')
      .populate('schoolId', 'name')
      .populate('generatedBy', 'firstName lastName')
      .populate('courses.courseId', 'title description');

    if (!report) {
      return res.status(404).json({ message: 'Student report not found' });
    }

    // Check if user has access to this report
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== report.schoolId._id.toString()) {
        return res.status(403).json({ message: 'You do not have permission to access this report' });
      }
    }

    res.status(200).json(report);
  } catch (error) {
    console.error('Error fetching student report:', error);
    res.status(500).json({ message: 'Error fetching student report', error: error.message });
  }
};

// Generate a new student report
exports.generateStudentReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      schoolId, 
      studentId, 
      reportType, 
      period, 
      startDate, 
      endDate 
    } = req.body;

    // Validate IDs
    if (!mongoose.Types.ObjectId.isValid(schoolId) || !mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid school or student ID' });
    }

    // Check if student exists
    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Set date range
    const dateRange = {
      startDate: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Default to last 30 days
      endDate: endDate ? new Date(endDate) : new Date()
    };

    // Get student enrollments
    const enrollments = await Enrollment.find({
      studentId,
      createdAt: { $lte: dateRange.endDate }
    }).populate('courseId', 'title description');

    if (enrollments.length === 0) {
      return res.status(404).json({ message: 'No course enrollments found for this student' });
    }

    const courseIds = enrollments.map(enrollment => enrollment.courseId._id);

    // Get progress data for all enrolled courses
    const progressData = await Progress.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(studentId),
          courseId: { $in: courseIds },
          updatedAt: { $gte: dateRange.startDate, $lte: dateRange.endDate }
        }
      },
      {
        $group: {
          _id: "$courseId",
          averageProgress: { $avg: "$progressPercentage" },
          completed: { $max: { $cond: [{ $eq: ["$progressPercentage", 100] }, true, false] } },
          completionDate: { $max: { $cond: [{ $eq: ["$progressPercentage", 100] }, "$updatedAt", null] } },
          timeSpent: { $sum: "$timeSpentMinutes" },
          lastActivity: { $max: "$updatedAt" }
        }
      }
    ]);

    // Get quiz performance data
    const quizData = await QuizAttempt.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(studentId),
          createdAt: { $gte: dateRange.startDate, $lte: dateRange.endDate }
        }
      },
      {
        $lookup: {
          from: "quizzes",
          localField: "quizId",
          foreignField: "_id",
          as: "quiz"
        }
      },
      {
        $unwind: "$quiz"
      },
      {
        $group: {
          _id: "$quiz.courseId",
          quizAverage: { $avg: "$score" },
          quizCount: { $sum: 1 }
        }
      }
    ]);

    // Compile course data
    const courses = enrollments.map(enrollment => {
      const courseId = enrollment.courseId._id;
      const progress = progressData.find(p => p._id.equals(courseId)) || {};
      const quiz = quizData.find(q => q._id && q._id.equals(courseId)) || {};
      
      return {
        courseId,
        courseTitle: enrollment.courseId.title,
        enrollmentDate: enrollment.createdAt,
        progress: progress.averageProgress || 0,
        completed: progress.completed || false,
        completionDate: progress.completionDate || null,
        timeSpent: progress.timeSpent || 0,
        lastActivity: progress.lastActivity || enrollment.createdAt,
        grades: {
          quizAverage: quiz.quizAverage || 0,
          assignmentAverage: 0, // Would need assignment data
          overallGrade: quiz.quizAverage || 0 // Simplified for now
        }
      };
    });

    // Calculate overall metrics
    const totalCourses = courses.length;
    const completedCourses = courses.filter(c => c.completed).length;
    const averageProgress = courses.reduce((sum, course) => sum + course.progress, 0) / totalCourses;
    const totalTimeSpent = courses.reduce((sum, course) => sum + course.timeSpent, 0);
    const averageGrade = courses.reduce((sum, course) => sum + course.grades.overallGrade, 0) / totalCourses;
    
    // Calculate engagement score (simplified algorithm)
    const now = new Date();
    const recentActivityWeight = 0.4;
    const progressWeight = 0.3;
    const timeSpentWeight = 0.3;
    
    let engagementScore = 0;
    courses.forEach(course => {
      const daysSinceLastActivity = (now - new Date(course.lastActivity)) / (1000 * 60 * 60 * 24);
      const recencyScore = Math.max(0, 100 - (daysSinceLastActivity * 5)); // 0-100, lower for older activity
      const progressScore = course.progress; // 0-100
      const timeSpentScore = Math.min(100, (course.timeSpent / 60) * 10); // 0-100, 10 hours = 100%
      
      const courseEngagement = (recencyScore * recentActivityWeight) + 
                              (progressScore * progressWeight) + 
                              (timeSpentScore * timeSpentWeight);
      engagementScore += courseEngagement;
    });
    engagementScore = engagementScore / totalCourses;
    
    // Determine activity trend
    const activityTrend = 'stable'; // Would need historical data to determine trend
    
    // Generate recommendations (simplified)
    const recommendations = {
      areas: [],
      suggestions: []
    };
    
    if (averageProgress < 30) {
      recommendations.areas.push({
        area: 'Course Progress',
        description: 'Student is falling behind in course completion',
        severity: 'high'
      });
      recommendations.suggestions.push('Set up a progress check-in with the student');
      recommendations.suggestions.push('Provide additional resources for challenging topics');
    }
    
    if (averageGrade < 70) {
      recommendations.areas.push({
        area: 'Academic Performance',
        description: 'Student is struggling with assessments',
        severity: 'medium'
      });
      recommendations.suggestions.push('Offer additional practice quizzes');
      recommendations.suggestions.push('Consider one-on-one tutoring sessions');
    }
    
    if (engagementScore < 50) {
      recommendations.areas.push({
        area: 'Engagement',
        description: 'Student shows low engagement with course materials',
        severity: 'medium'
      });
      recommendations.suggestions.push('Send an engagement reminder email');
      recommendations.suggestions.push('Make course content more interactive');
    }
    
    // Create the report
    const reportData = {
      schoolId,
      studentId,
      reportType,
      period: period || 'custom',
      dateRange,
      courses,
      metrics: {
        totalCourses,
        completedCourses,
        averageProgress,
        totalTimeSpent,
        averageGrade,
        engagementScore,
        activityTrend
      },
      recommendations,
      generatedBy: req.user._id
    };
    
    const report = new StudentReport(reportData);
    await report.save();
    
    res.status(201).json(report);
  } catch (error) {
    console.error('Error generating student report:', error);
    res.status(500).json({ message: 'Error generating student report', error: error.message });
  }
};

// Update a student report
exports.updateStudentReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }

    // Find the report
    const report = await StudentReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Student report not found' });
    }

    // Check if user has permission to update
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== report.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to update this report' });
      }
    }

    // Update allowed fields
    if (updateData.recommendations) {
      report.recommendations = updateData.recommendations;
    }

    // Add other fields that should be updatable
    
    report.updatedAt = Date.now();
    await report.save();

    res.status(200).json(report);
  } catch (error) {
    console.error('Error updating student report:', error);
    res.status(500).json({ message: 'Error updating student report', error: error.message });
  }
};

// Delete a student report
exports.deleteStudentReport = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }

    // Find the report
    const report = await StudentReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Student report not found' });
    }

    // Check if user has permission to delete
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== report.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to delete this report' });
      }
    }

    await StudentReport.findByIdAndDelete(id);
    res.status(200).json({ message: 'Student report deleted successfully' });
  } catch (error) {
    console.error('Error deleting student report:', error);
    res.status(500).json({ message: 'Error deleting student report', error: error.message });
  }
};

// Get student performance summary
exports.getStudentPerformanceSummary = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    // Check if student exists
    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if user has permission to view this student's data
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== student.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to view this student data' });
      }
    }

    // Set date range
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else if (startDate) {
      dateFilter.createdAt = { $gte: new Date(startDate) };
    } else if (endDate) {
      dateFilter.createdAt = { $lte: new Date(endDate) };
    }

    // Get enrollments
    const enrollments = await Enrollment.find({
      studentId,
      ...dateFilter
    }).populate('courseId', 'title');

    // Get progress data
    const progressData = await Progress.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(studentId),
          ...dateFilter
        }
      },
      {
        $group: {
          _id: "$courseId",
          averageProgress: { $avg: "$progressPercentage" },
          timeSpent: { $sum: "$timeSpentMinutes" },
          lastActivity: { $max: "$updatedAt" }
        }
      }
    ]);

    // Get quiz performance
    const quizPerformance = await QuizAttempt.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(studentId),
          ...dateFilter
        }
      },
      {
        $group: {
          _id: "$quizId",
          averageScore: { $avg: "$score" },
          attempts: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "quizzes",
          localField: "_id",
          foreignField: "_id",
          as: "quizDetails"
        }
      },
      {
        $unwind: "$quizDetails"
      },
      {
        $group: {
          _id: "$quizDetails.courseId",
          quizAverage: { $avg: "$averageScore" },
          quizCount: { $sum: 1 },
          totalAttempts: { $sum: "$attempts" }
        }
      }
    ]);

    // Calculate overall metrics
    const overallProgress = progressData.length > 0 
      ? progressData.reduce((sum, course) => sum + course.averageProgress, 0) / progressData.length 
      : 0;
    
    const overallQuizScore = quizPerformance.length > 0
      ? quizPerformance.reduce((sum, course) => sum + course.quizAverage, 0) / quizPerformance.length
      : 0;
    
    const totalTimeSpent = progressData.reduce((sum, course) => sum + course.timeSpent, 0);
    
    // Get activity by day for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const activityByDay = await Progress.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(studentId),
          updatedAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$updatedAt" },
            month: { $month: "$updatedAt" },
            day: { $dayOfMonth: "$updatedAt" }
          },
          timeSpent: { $sum: "$timeSpentMinutes" },
          lessonCount: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          date: {
            $dateFromParts: {
              year: "$_id.year",
              month: "$_id.month",
              day: "$_id.day"
            }
          },
          timeSpent: 1,
          lessonCount: 1
        }
      },
      {
        $sort: { date: 1 }
      }
    ]);

    // Compile performance summary
    const performanceSummary = {
      student: {
        id: student._id,
        name: `${student.firstName} ${student.lastName}`,
        email: student.email
      },
      enrollments: enrollments.map(enrollment => ({
        courseId: enrollment.courseId._id,
        courseTitle: enrollment.courseId.title,
        enrollmentDate: enrollment.createdAt,
        progress: progressData.find(p => p._id && p._id.equals(enrollment.courseId._id))?.averageProgress || 0,
        quizAverage: quizPerformance.find(q => q._id && q._id.equals(enrollment.courseId._id))?.quizAverage || 0
      })),
      overallMetrics: {
        enrolledCourses: enrollments.length,
        overallProgress,
        overallQuizScore,
        totalTimeSpent,
        averageTimePerCourse: enrollments.length > 0 ? totalTimeSpent / enrollments.length : 0
      },
      activityByDay
    };

    res.status(200).json(performanceSummary);
  } catch (error) {
    console.error('Error fetching student performance summary:', error);
    res.status(500).json({ message: 'Error fetching student performance summary', error: error.message });
  }
};
