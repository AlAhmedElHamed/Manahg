const mongoose = require('mongoose');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const { validationResult } = require('express-validator');

// Get comprehensive course insights
exports.getCourseInsights = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { startDate, endDate } = req.query;

    // Validate course ID
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Build date filter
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

    // Get enrollment data
    const enrollmentFilter = { courseId, ...dateFilter };
    const enrollments = await Enrollment.find(enrollmentFilter);
    const totalEnrollments = enrollments.length;

    // Get completion data
    const completionData = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $group: {
          _id: null,
          completedCount: { $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] } },
          totalCount: { $sum: 1 },
          averageProgress: { $avg: "$progressPercentage" }
        }
      }
    ]);

    // Get quiz performance data
    const quizzes = await Quiz.find({ courseId });
    const quizIds = quizzes.map(quiz => quiz._id);
    
    const quizPerformance = await QuizAttempt.aggregate([
      { $match: { quizId: { $in: quizIds } } },
      { $group: {
          _id: "$quizId",
          averageScore: { $avg: "$score" },
          highestScore: { $max: "$score" },
          lowestScore: { $min: "$score" },
          attemptCount: { $sum: 1 }
        }
      },
      { $lookup: {
          from: "quizzes",
          localField: "_id",
          foreignField: "_id",
          as: "quizDetails"
        }
      },
      { $unwind: "$quizDetails" },
      { $project: {
          quizId: "$_id",
          quizTitle: "$quizDetails.title",
          averageScore: 1,
          highestScore: 1,
          lowestScore: 1,
          attemptCount: 1
        }
      }
    ]);

    // Get content engagement data
    const contentEngagement = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $group: {
          _id: "$lessonId",
          viewCount: { $sum: 1 },
          completionCount: { $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] } },
          averageTimeSpent: { $avg: "$timeSpentMinutes" }
        }
      },
      { $lookup: {
          from: "lessons",
          localField: "_id",
          foreignField: "_id",
          as: "lessonDetails"
        }
      },
      { $unwind: "$lessonDetails" },
      { $project: {
          lessonId: "$_id",
          lessonTitle: "$lessonDetails.title",
          viewCount: 1,
          completionCount: 1,
          completionRate: { 
            $cond: [
              { $eq: ["$viewCount", 0] }, 
              0, 
              { $divide: ["$completionCount", "$viewCount"] }
            ]
          },
          averageTimeSpent: 1
        }
      },
      { $sort: { viewCount: -1 } }
    ]);

    // Get student progress distribution
    const progressDistribution = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lte: ["$progressPercentage", 10] }, then: "0-10%" },
                { case: { $lte: ["$progressPercentage", 25] }, then: "11-25%" },
                { case: { $lte: ["$progressPercentage", 50] }, then: "26-50%" },
                { case: { $lte: ["$progressPercentage", 75] }, then: "51-75%" },
                { case: { $lte: ["$progressPercentage", 99] }, then: "76-99%" }
              ],
              default: "100%"
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Compile all insights
    const insights = {
      courseId,
      courseTitle: course.title,
      enrollmentData: {
        totalEnrollments,
        enrollmentTrend: enrollments.map(e => ({
          date: e.createdAt,
          count: 1
        }))
      },
      completionData: {
        completedCount: completionData.length > 0 ? completionData[0].completedCount : 0,
        totalCount: completionData.length > 0 ? completionData[0].totalCount : 0,
        completionRate: completionData.length > 0 ? (completionData[0].completedCount / completionData[0].totalCount) : 0,
        averageProgress: completionData.length > 0 ? completionData[0].averageProgress : 0
      },
      quizPerformance,
      contentEngagement,
      progressDistribution
    };

    res.status(200).json(insights);
  } catch (error) {
    console.error('Error fetching course insights:', error);
    res.status(500).json({ message: 'Error fetching course insights', error: error.message });
  }
};

// Get course engagement metrics
exports.getCourseEngagement = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { startDate, endDate, interval = 'day' } = req.query;

    // Validate course ID
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Build date filter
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

    // Define date grouping based on interval
    let dateGrouping;
    switch (interval) {
      case 'hour':
        dateGrouping = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
          hour: { $hour: "$createdAt" }
        };
        break;
      case 'week':
        dateGrouping = {
          year: { $year: "$createdAt" },
          week: { $week: "$createdAt" }
        };
        break;
      case 'month':
        dateGrouping = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" }
        };
        break;
      default: // day
        dateGrouping = {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" }
        };
    }

    // Get engagement metrics over time
    const engagementOverTime = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId), ...dateFilter } },
      { $group: {
          _id: dateGrouping,
          activeUsers: { $addToSet: "$userId" },
          lessonViews: { $sum: 1 },
          completedLessons: { $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] } },
          totalTimeSpent: { $sum: "$timeSpentMinutes" }
        }
      },
      { $project: {
          _id: 0,
          date: "$_id",
          activeUserCount: { $size: "$activeUsers" },
          lessonViews: 1,
          completedLessons: 1,
          totalTimeSpent: 1,
          averageTimePerUser: { 
            $cond: [
              { $eq: [{ $size: "$activeUsers" }, 0] }, 
              0, 
              { $divide: ["$totalTimeSpent", { $size: "$activeUsers" }] }
            ]
          }
        }
      },
      { $sort: { "date.year": 1, "date.month": 1, "date.day": 1, "date.hour": 1, "date.week": 1 } }
    ]);

    // Get user engagement segments
    const userEngagementSegments = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $group: {
          _id: "$userId",
          lessonViews: { $sum: 1 },
          completedLessons: { $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] } },
          totalTimeSpent: { $sum: "$timeSpentMinutes" },
          lastActivity: { $max: "$updatedAt" }
        }
      },
      { $project: {
          userId: "$_id",
          lessonViews: 1,
          completedLessons: 1,
          totalTimeSpent: 1,
          lastActivity: 1,
          engagementLevel: {
            $switch: {
              branches: [
                { case: { $gt: ["$totalTimeSpent", 120] }, then: "high" },
                { case: { $gt: ["$totalTimeSpent", 30] }, then: "medium" }
              ],
              default: "low"
            }
          },
          recencySegment: {
            $switch: {
              branches: [
                { case: { $gt: ["$lastActivity", { $subtract: [new Date(), 7 * 24 * 60 * 60 * 1000] }] }, then: "active" },
                { case: { $gt: ["$lastActivity", { $subtract: [new Date(), 30 * 24 * 60 * 60 * 1000] }] }, then: "recent" }
              ],
              default: "inactive"
            }
          }
        }
      },
      { $group: {
          _id: {
            engagementLevel: "$engagementLevel",
            recencySegment: "$recencySegment"
          },
          userCount: { $sum: 1 },
          averageTimeSpent: { $avg: "$totalTimeSpent" },
          averageCompletedLessons: { $avg: "$completedLessons" }
        }
      },
      { $project: {
          _id: 0,
          engagementLevel: "$_id.engagementLevel",
          recencySegment: "$_id.recencySegment",
          userCount: 1,
          averageTimeSpent: 1,
          averageCompletedLessons: 1
        }
      }
    ]);

    // Compile engagement metrics
    const engagementMetrics = {
      courseId,
      courseTitle: course.title,
      engagementOverTime,
      userEngagementSegments,
      engagementSummary: {
        totalActiveUsers: await Progress.distinct('userId', { courseId }).countDocuments(),
        averageTimeSpentPerSession: await Progress.aggregate([
          { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
          { $group: { _id: null, avgTime: { $avg: "$timeSpentMinutes" } } }
        ]).then(result => result.length > 0 ? result[0].avgTime : 0),
        totalLessonViews: await Progress.countDocuments({ courseId }),
        completionRate: await Progress.aggregate([
          { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
          { $group: { 
              _id: null, 
              completedCount: { $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] } },
              totalCount: { $sum: 1 }
            }
          },
          { $project: { 
              _id: 0,
              completionRate: { 
                $cond: [
                  { $eq: ["$totalCount", 0] }, 
                  0, 
                  { $divide: ["$completedCount", "$totalCount"] }
                ]
              }
            }
          }
        ]).then(result => result.length > 0 ? result[0].completionRate : 0)
      }
    };

    res.status(200).json(engagementMetrics);
  } catch (error) {
    console.error('Error fetching course engagement metrics:', error);
    res.status(500).json({ message: 'Error fetching course engagement metrics', error: error.message });
  }
};

// Get course completion analytics
exports.getCourseCompletion = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Validate course ID
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Get completion statistics
    const completionStats = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $group: {
          _id: null,
          totalStudents: { $addToSet: "$userId" },
          completedStudents: { 
            $addToSet: { 
              $cond: [
                { $eq: ["$progressPercentage", 100] },
                "$userId",
                null
              ]
            }
          },
          averageCompletionTime: { 
            $avg: { 
              $cond: [
                { $eq: ["$progressPercentage", 100] },
                { $subtract: ["$completedAt", "$startedAt"] },
                null
              ]
            }
          }
        }
      },
      { $project: {
          _id: 0,
          totalStudentCount: { $size: "$totalStudents" },
          completedStudentCount: { 
            $size: { 
              $filter: { 
                input: "$completedStudents", 
                as: "student", 
                cond: { $ne: ["$$student", null] } 
              } 
            } 
          },
          completionRate: { 
            $cond: [
              { $eq: [{ $size: "$totalStudents" }, 0] },
              0,
              { 
                $divide: [
                  { 
                    $size: { 
                      $filter: { 
                        input: "$completedStudents", 
                        as: "student", 
                        cond: { $ne: ["$$student", null] } 
                      } 
                    } 
                  },
                  { $size: "$totalStudents" }
                ]
              }
            ]
          },
          averageCompletionTimeMs: "$averageCompletionTime"
        }
      }
    ]);

    // Get completion time distribution
    const completionTimeDistribution = await Progress.aggregate([
      { $match: { 
          courseId: mongoose.Types.ObjectId(courseId),
          progressPercentage: 100,
          completedAt: { $exists: true },
          startedAt: { $exists: true }
        }
      },
      { $project: {
          userId: 1,
          completionTimeMs: { $subtract: ["$completedAt", "$startedAt"] },
          completionTimeDays: { 
            $divide: [
              { $subtract: ["$completedAt", "$startedAt"] },
              1000 * 60 * 60 * 24
            ]
          }
        }
      },
      { $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lte: ["$completionTimeDays", 1] }, then: "1 day or less" },
                { case: { $lte: ["$completionTimeDays", 7] }, then: "1-7 days" },
                { case: { $lte: ["$completionTimeDays", 14] }, then: "8-14 days" },
                { case: { $lte: ["$completionTimeDays", 30] }, then: "15-30 days" }
              ],
              default: "More than 30 days"
            }
          },
          count: { $sum: 1 },
          averageTimeMs: { $avg: "$completionTimeMs" }
        }
      },
      { $project: {
          _id: 0,
          timeRange: "$_id",
          count: 1,
          averageTimeDays: { $divide: ["$averageTimeMs", 1000 * 60 * 60 * 24] }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get module completion rates
    const moduleCompletionRates = await Progress.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $group: {
          _id: "$moduleId",
          totalStudents: { $addToSet: "$userId" },
          completedStudents: { 
            $addToSet: { 
              $cond: [
                { $eq: ["$completed", true] },
                "$userId",
                null
              ]
            }
          }
        }
      },
      { $lookup: {
          from: "modules",
          localField: "_id",
          foreignField: "_id",
          as: "moduleDetails"
        }
      },
      { $unwind: "$moduleDetails" },
      { $project: {
          _id: 0,
          moduleId: "$_id",
          moduleTitle: "$moduleDetails.title",
          totalStudentCount: { $size: "$totalStudents" },
          completedStudentCount: { 
            $size: { 
              $filter: { 
                input: "$completedStudents", 
                as: "student", 
                cond: { $ne: ["$$student", null] } 
              } 
            } 
          },
          completionRate: { 
            $cond: [
              { $eq: [{ $size: "$totalStudents" }, 0] },
              0,
              { 
                $divide: [
                  { 
                    $size: { 
                      $filter: { 
                        input: "$completedStudents", 
                        as: "student", 
                        cond: { $ne: ["$$student", null] } 
                      } 
                    } 
                  },
                  { $size: "$totalStudents" }
                ]
              }
            ]
          }
        }
      },
      { $sort: { completionRate: -1 } }
    ]);

    // Compile completion analytics
    const completionAnalytics = {
      courseId,
      courseTitle: course.title,
      completionStats: completionStats.length > 0 ? completionStats[0] : {
        totalStudentCount: 0,
        completedStudentCount: 0,
        completionRate: 0,
        averageCompletionTimeMs: 0
      },
      completionTimeDistribution,
      moduleCompletionRates
    };

    // Add human-readable average completion time
    if (completionStats.length > 0 && completionStats[0].averageCompletionTimeMs) {
      const avgTimeMs = completionStats[0].averageCompletionTimeMs;
      const days = Math.floor(avgTimeMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((avgTimeMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      completionAnalytics.completionStats.averageCompletionTime = `${days} days, ${hours} hours`;
    } else {
      completionAnalytics.completionStats.averageCompletionTime = "N/A";
    }

    res.status(200).json(completionAnalytics);
  } catch (error) {
    console.error('Error fetching course completion analytics:', error);
    res.status(500).json({ message: 'Error fetching course completion analytics', error: error.message });
  }
};

// Get course performance comparison
exports.getCourseComparison = async (req, res) => {
  try {
    const { courseIds } = req.query;
    
    if (!courseIds) {
      return res.status(400).json({ message: 'Course IDs are required' });
    }
    
    const courseIdArray = courseIds.split(',');
    
    // Validate course IDs
    const validIds = courseIdArray.every(id => mongoose.Types.ObjectId.isValid(id));
    if (!validIds) {
      return res.status(400).json({ message: 'Invalid course ID format' });
    }
    
    // Convert string IDs to ObjectIds
    const objectIds = courseIdArray.map(id => mongoose.Types.ObjectId(id));
    
    // Get courses
    const courses = await Course.find({ _id: { $in: objectIds } });
    
    if (courses.length === 0) {
      return res.status(404).json({ message: 'No courses found with the provided IDs' });
    }
    
    // Get enrollment counts
    const enrollmentCounts = await Enrollment.aggregate([
      { $match: { courseId: { $in: objectIds } } },
      { $group: {
          _id: "$courseId",
          enrollmentCount: { $sum: 1 }
        }
      }
    ]);
    
    // Get completion rates
    const completionRates = await Progress.aggregate([
      { $match: { courseId: { $in: objectIds } } },
      { $group: {
          _id: "$courseId",
          totalStudents: { $addToSet: "$userId" },
          completedStudents: { 
            $addToSet: { 
              $cond: [
                { $eq: ["$progressPercentage", 100] },
                "$userId",
                null
              ]
            }
          },
          averageProgress: { $avg: "$progressPercentage" }
        }
      },
      { $project: {
          _id: 1,
          totalStudentCount: { $size: "$totalStudents" },
          completedStudentCount: { 
            $size: { 
              $filter: { 
                input: "$completedStudents", 
                as: "student", 
                cond: { $ne: ["$$student", null] } 
              } 
            } 
          },
          completionRate: { 
            $cond: [
              { $eq: [{ $size: "$totalStudents" }, 0] },
              0,
              { 
                $divide: [
                  { 
                    $size: { 
                      $filter: { 
                        input: "$completedStudents", 
                        as: "student", 
                        cond: { $ne: ["$$student", null] } 
                      } 
                    } 
                  },
                  { $size: "$totalStudents" }
                ]
              }
            ]
          },
          averageProgress: 1
        }
      }
    ]);
    
    // Get average quiz scores
    const quizScores = await Quiz.aggregate([
      { $match: { courseId: { $in: objectIds } } },
      { $lookup: {
          from: "quizattempts",
          localField: "_id",
          foreignField: "quizId",
          as: "attempts"
        }
      },
      { $unwind: "$attempts" },
      { $group: {
          _id: "$courseId",
          averageScore: { $avg: "$attempts.score" },
          attemptCount: { $sum: 1 }
        }
      }
    ]);
    
    // Compile comparison data
    const comparisonData = courses.map(course => {
      const enrollmentData = enrollmentCounts.find(item => item._id.equals(course._id));
      const completionData = completionRates.find(item => item._id.equals(course._id));
      const quizData = quizScores.find(item => item._id.equals(course._id));
      
      return {
        courseId: course._id,
        courseTitle: course.title,
        enrollmentCount: enrollmentData ? enrollmentData.enrollmentCount : 0,
        completionRate: completionData ? completionData.completionRate : 0,
        averageProgress: completionData ? completionData.averageProgress : 0,
        averageQuizScore: quizData ? quizData.averageScore : 0,
        totalQuizAttempts: quizData ? quizData.attemptCount : 0
      };
    });
    
    res.status(200).json({
      courses: comparisonData,
      comparisonMetrics: {
        enrollmentRange: {
          min: Math.min(...comparisonData.map(c => c.enrollmentCount)),
          max: Math.max(...comparisonData.map(c => c.enrollmentCount)),
          average: comparisonData.reduce((sum, c) => sum + c.enrollmentCount, 0) / comparisonData.length
        },
        completionRateRange: {
          min: Math.min(...comparisonData.map(c => c.completionRate)),
          max: Math.max(...comparisonData.map(c => c.completionRate)),
          average: comparisonData.reduce((sum, c) => sum + c.completionRate, 0) / comparisonData.length
        },
        quizScoreRange: {
          min: Math.min(...comparisonData.filter(c => c.averageQuizScore > 0).map(c => c.averageQuizScore)),
          max: Math.max(...comparisonData.map(c => c.averageQuizScore)),
          average: comparisonData.reduce((sum, c) => sum + c.averageQuizScore, 0) / comparisonData.filter(c => c.averageQuizScore > 0).length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching course comparison:', error);
    res.status(500).json({ message: 'Error fetching course comparison', error: error.message });
  }
};
