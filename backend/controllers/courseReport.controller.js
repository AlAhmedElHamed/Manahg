const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const CourseReport = require('../models/courseReport.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Order = require('../models/order.model');

// Get all course reports with filtering and pagination
exports.getCourseReports = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract query parameters
    const { 
      schoolId, 
      courseId, 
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

    if (courseId) {
      filter.courseId = courseId;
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
    const reports = await CourseReport.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('courseId', 'title description')
      .populate('schoolId', 'name')
      .populate('generatedBy', 'firstName lastName');

    // Get total count for pagination
    const totalReports = await CourseReport.countDocuments(filter);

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
    console.error('Error fetching course reports:', error);
    res.status(500).json({ message: 'Error fetching course reports', error: error.message });
  }
};

// Get a specific course report by ID
exports.getCourseReportById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }

    const report = await CourseReport.findById(id)
      .populate('courseId', 'title description')
      .populate('schoolId', 'name')
      .populate('generatedBy', 'firstName lastName')
      .populate('completionMetrics.moduleCompletionRates.moduleId', 'title')
      .populate('engagementMetrics.contentEngagement.lessonId', 'title')
      .populate('performanceMetrics.quizPerformance.quizId', 'title');

    if (!report) {
      return res.status(404).json({ message: 'Course report not found' });
    }

    // Check if user has access to this report
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== report.schoolId._id.toString()) {
        return res.status(403).json({ message: 'You do not have permission to access this report' });
      }
    }

    res.status(200).json(report);
  } catch (error) {
    console.error('Error fetching course report:', error);
    res.status(500).json({ message: 'Error fetching course report', error: error.message });
  }
};

// Create a new course report
exports.createCourseReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract data from request body
    const { 
      schoolId, 
      courseId, 
      reportType, 
      period, 
      dateRange,
      enrollmentMetrics,
      completionMetrics,
      engagementMetrics,
      performanceMetrics,
      revenueMetrics,
      notes
    } = req.body;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user has permission to create report for this school
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== schoolId) {
        return res.status(403).json({ message: 'You do not have permission to create reports for this school' });
      }
    }

    // Create new report
    const newReport = new CourseReport({
      schoolId,
      courseId,
      reportType,
      period,
      dateRange,
      enrollmentMetrics,
      completionMetrics,
      engagementMetrics,
      performanceMetrics,
      revenueMetrics,
      notes,
      generatedBy: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Save report to database
    await newReport.save();

    res.status(201).json({
      message: 'Course report created successfully',
      report: newReport
    });
  } catch (error) {
    console.error('Error creating course report:', error);
    res.status(500).json({ message: 'Error creating course report', error: error.message });
  }
};

// Update an existing course report
exports.updateCourseReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }

    // Find report
    const report = await CourseReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Course report not found' });
    }

    // Check if user has permission to update this report
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== report.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to update this report' });
      }
    }

    // Update report fields
    const updateFields = {};
    
    // Only update fields that are provided in the request
    const allowedFields = [
      'reportType', 'period', 'dateRange', 'enrollmentMetrics',
      'completionMetrics', 'engagementMetrics', 'performanceMetrics',
      'revenueMetrics', 'notes'
    ];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });
    
    // Always update the updatedAt field
    updateFields.updatedAt = new Date();

    // Update report in database
    const updatedReport = await CourseReport.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Course report updated successfully',
      report: updatedReport
    });
  } catch (error) {
    console.error('Error updating course report:', error);
    res.status(500).json({ message: 'Error updating course report', error: error.message });
  }
};

// Delete a course report
exports.deleteCourseReport = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid report ID' });
    }

    // Find report
    const report = await CourseReport.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Course report not found' });
    }

    // Check if user has permission to delete this report
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== report.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to delete this report' });
      }
    }

    // Delete report
    await CourseReport.findByIdAndDelete(id);

    res.status(200).json({ message: 'Course report deleted successfully' });
  } catch (error) {
    console.error('Error deleting course report:', error);
    res.status(500).json({ message: 'Error deleting course report', error: error.message });
  }
};

// Generate a course report automatically based on course data
exports.generateCourseReport = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { courseId, reportType, period, startDate, endDate } = req.body;

    // Validate inputs
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user has permission to generate report for this course
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== course.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to generate reports for this course' });
      }
    }

    // Parse dates
    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    if (isNaN(parsedStartDate.getTime()) || isNaN(parsedEndDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    if (parsedEndDate < parsedStartDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Generate report data based on course activity
    const reportData = await generateReportData(courseId, reportType, parsedStartDate, parsedEndDate);

    // Create new report
    const newReport = new CourseReport({
      schoolId: course.schoolId,
      courseId,
      reportType,
      period,
      dateRange: {
        startDate: parsedStartDate,
        endDate: parsedEndDate
      },
      ...reportData,
      generatedBy: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Save report to database
    await newReport.save();

    res.status(201).json({
      message: 'Course report generated successfully',
      report: newReport
    });
  } catch (error) {
    console.error('Error generating course report:', error);
    res.status(500).json({ message: 'Error generating course report', error: error.message });
  }
};

// Get course report summary statistics
exports.getCourseReportSummary = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user has permission to view reports for this course
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== course.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to view reports for this course' });
      }
    }

    // Get latest report for this course
    const latestReport = await CourseReport.findOne({ courseId })
      .sort({ createdAt: -1 })
      .populate('courseId', 'title description');

    // Get summary statistics
    const enrollmentCount = await Enrollment.countDocuments({ courseId });
    const completionCount = await Enrollment.countDocuments({ courseId, status: 'completed' });
    const completionRate = enrollmentCount > 0 ? (completionCount / enrollmentCount) * 100 : 0;

    // Get average quiz score
    const quizAttempts = await QuizAttempt.find({ courseId });
    let averageScore = 0;
    if (quizAttempts.length > 0) {
      const totalScore = quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0);
      averageScore = totalScore / quizAttempts.length;
    }

    // Get revenue data if available
    const orders = await Order.find({ 'items.courseId': courseId });
    let totalRevenue = 0;
    if (orders.length > 0) {
      orders.forEach(order => {
        const courseItems = order.items.filter(item => item.courseId.toString() === courseId.toString());
        courseItems.forEach(item => {
          totalRevenue += item.price;
        });
      });
    }

    res.status(200).json({
      course: {
        _id: course._id,
        title: course.title,
        description: course.description
      },
      summary: {
        enrollmentCount,
        completionCount,
        completionRate: parseFloat(completionRate.toFixed(2)),
        averageScore: parseFloat(averageScore.toFixed(2)),
        totalRevenue: parseFloat(totalRevenue.toFixed(2))
      },
      latestReport
    });
  } catch (error) {
    console.error('Error fetching course report summary:', error);
    res.status(500).json({ message: 'Error fetching course report summary', error: error.message });
  }
};

// Helper function to generate report data
async function generateReportData(courseId, reportType, startDate, endDate) {
  // Initialize report data object
  const reportData = {
    enrollmentMetrics: {},
    completionMetrics: {},
    engagementMetrics: {},
    performanceMetrics: {},
    revenueMetrics: {}
  };

  // Get course enrollments within date range
  const enrollments = await Enrollment.find({
    courseId,
    createdAt: { $gte: startDate, $lte: endDate }
  });

  // Calculate enrollment metrics
  reportData.enrollmentMetrics = {
    totalEnrollments: enrollments.length,
    newEnrollments: enrollments.length,
    enrollmentTrend: 'stable', // This would need more data to determine accurately
    enrollmentByDay: []
  };

  // Group enrollments by day
  const enrollmentsByDay = {};
  enrollments.forEach(enrollment => {
    const dateKey = enrollment.createdAt.toISOString().split('T')[0];
    if (!enrollmentsByDay[dateKey]) {
      enrollmentsByDay[dateKey] = 0;
    }
    enrollmentsByDay[dateKey]++;
  });

  // Convert to array format
  for (const [date, count] of Object.entries(enrollmentsByDay)) {
    reportData.enrollmentMetrics.enrollmentByDay.push({
      date: new Date(date),
      count
    });
  }

  // Get all enrollments for the course (including those outside date range)
  const allEnrollments = await Enrollment.find({ courseId });
  const completedEnrollments = allEnrollments.filter(e => e.status === 'completed');

  // Calculate completion metrics
  reportData.completionMetrics = {
    totalStudents: allEnrollments.length,
    completedStudents: completedEnrollments.length,
    completionRate: allEnrollments.length > 0 ? 
      (completedEnrollments.length / allEnrollments.length) * 100 : 0,
    averageCompletionTime: 0, // Would need to calculate from progress data
    moduleCompletionRates: []
  };

  // Get course modules
  const course = await Course.findById(courseId).populate('modules');
  if (course && course.modules) {
    // Calculate module completion rates
    for (const module of course.modules) {
      const progress = await Progress.find({ 
        courseId, 
        'moduleProgress.moduleId': module._id 
      });
      
      const completedModule = progress.filter(p => {
        const moduleProgress = p.moduleProgress.find(mp => 
          mp.moduleId.toString() === module._id.toString());
        return moduleProgress && moduleProgress.completed;
      });
      
      const completionRate = progress.length > 0 ? 
        (completedModule.length / progress.length) * 100 : 0;
      
      reportData.completionMetrics.moduleCompletionRates.push({
        moduleId: module._id,
        moduleTitle: module.title,
        completionRate
      });
    }
  }

  // Calculate engagement metrics if report type includes engagement
  if (reportType === 'engagement' || reportType === 'comprehensive') {
    // This would require more detailed tracking data
    reportData.engagementMetrics = {
      averageTimeSpent: 0, // Would need session tracking data
      averageSessionsPerStudent: 0,
      contentEngagement: []
    };
    
    // If we had lesson view data, we could populate this
    if (course && course.modules) {
      for (const module of course.modules) {
        if (module.lessons) {
          for (const lesson of module.lessons) {
            // This is a placeholder - real implementation would use actual view data
            reportData.engagementMetrics.contentEngagement.push({
              lessonId: lesson._id,
              lessonTitle: lesson.title,
              viewCount: 0, // Would need actual view count data
              completionRate: 0 // Would need actual completion data
            });
          }
        }
      }
    }
  }

  // Calculate performance metrics if report type includes performance
  if (reportType === 'performance' || reportType === 'comprehensive') {
    // Get quiz attempts within date range
    const quizAttempts = await QuizAttempt.find({
      courseId,
      createdAt: { $gte: startDate, $lte: endDate }
    }).populate('quizId', 'title');
    
    // Calculate average scores
    let totalScore = 0;
    quizAttempts.forEach(attempt => {
      totalScore += attempt.score;
    });
    
    const averageScore = quizAttempts.length > 0 ? totalScore / quizAttempts.length : 0;
    
    // Group attempts by quiz
    const quizPerformance = [];
    const quizMap = new Map();
    
    quizAttempts.forEach(attempt => {
      const quizId = attempt.quizId._id.toString();
      if (!quizMap.has(quizId)) {
        quizMap.set(quizId, {
          quizId: attempt.quizId._id,
          quizTitle: attempt.quizId.title,
          attempts: 0,
          averageScore: 0,
          totalScore: 0
        });
      }
      
      const quizData = quizMap.get(quizId);
      quizData.attempts++;
      quizData.totalScore += attempt.score;
      quizData.averageScore = quizData.totalScore / quizData.attempts;
    });
    
    quizMap.forEach(quiz => {
      quizPerformance.push({
        quizId: quiz.quizId,
        quizTitle: quiz.quizTitle,
        attempts: quiz.attempts,
        averageScore: quiz.averageScore
      });
    });
    
    reportData.performanceMetrics = {
      averageScore,
      quizPerformance,
      gradeDistribution: {
        aPlus: 0,
        a: 0,
        aMinus: 0,
        bPlus: 0,
        b: 0,
        bMinus: 0,
        cPlus: 0,
        c: 0,
        cMinus: 0,
        d: 0,
        f: 0
      }
    };
    
    // Calculate grade distribution
    quizAttempts.forEach(attempt => {
      const score = attempt.score;
      if (score >= 97) reportData.performanceMetrics.gradeDistribution.aPlus++;
      else if (score >= 93) reportData.performanceMetrics.gradeDistribution.a++;
      else if (score >= 90) reportData.performanceMetrics.gradeDistribution.aMinus++;
      else if (score >= 87) reportData.performanceMetrics.gradeDistribution.bPlus++;
      else if (score >= 83) reportData.performanceMetrics.gradeDistribution.b++;
      else if (score >= 80) reportData.performanceMetrics.gradeDistribution.bMinus++;
      else if (score >= 77) reportData.performanceMetrics.gradeDistribution.cPlus++;
      else if (score >= 73) reportData.performanceMetrics.gradeDistribution.c++;
      else if (score >= 70) reportData.performanceMetrics.gradeDistribution.cMinus++;
      else if (score >= 60) reportData.performanceMetrics.gradeDistribution.d++;
      else reportData.performanceMetrics.gradeDistribution.f++;
    });
  }

  // Calculate revenue metrics if report type includes revenue
  if (reportType === 'revenue' || reportType === 'comprehensive') {
    // Get orders containing this course within date range
    const orders = await Order.find({
      'items.courseId': courseId,
      createdAt: { $gte: startDate, $lte: endDate }
    });
    
    let totalRevenue = 0;
    let salesCount = 0;
    
    // Calculate revenue from course sales
    orders.forEach(order => {
      const courseItems = order.items.filter(item => 
        item.courseId.toString() === courseId.toString());
      
      courseItems.forEach(item => {
        totalRevenue += item.price;
        salesCount++;
      });
    });
    
    // Calculate revenue by day
    const revenueByDay = {};
    orders.forEach(order => {
      const dateKey = order.createdAt.toISOString().split('T')[0];
      if (!revenueByDay[dateKey]) {
        revenueByDay[dateKey] = 0;
      }
      
      const courseItems = order.items.filter(item => 
        item.courseId.toString() === courseId.toString());
      
      courseItems.forEach(item => {
        revenueByDay[dateKey] += item.price;
      });
    });
    
    // Convert to array format
    const revenueByDayArray = [];
    for (const [date, amount] of Object.entries(revenueByDay)) {
      revenueByDayArray.push({
        date: new Date(date),
        amount
      });
    }
    
    reportData.revenueMetrics = {
      totalRevenue,
      salesCount,
      averageOrderValue: salesCount > 0 ? totalRevenue / salesCount : 0,
      revenueByDay: revenueByDayArray
    };
  }

  return reportData;
}
