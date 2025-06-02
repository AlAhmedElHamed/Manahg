const LearningAnalytics = require('../models/learningAnalytics.model');
const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');
const mongoose = require('mongoose');

/**
 * Get course content engagement heatmap
 */
exports.getCourseContentHeatmap = async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Get course structure (modules and lessons)
    const modules = await Module.find({ courseId })
      .sort({ order: 1 })
      .populate({
        path: 'lessons',
        options: { sort: { order: 1 } },
        select: '_id title type order'
      });

    // Prepare content structure for heatmap
    const contentStructure = modules.map(module => ({
      _id: module._id,
      title: module.title,
      order: module.order,
      lessons: module.lessons.map(lesson => ({
        _id: lesson._id,
        title: lesson.title,
        type: lesson.type,
        order: lesson.order,
        engagement: {
          viewCount: 0,
          avgTimeSpent: 0,
          completionRate: 0,
          viewDistribution: []
        }
      }))
    }));

    // Get content engagement data from learning analytics
    const contentEngagement = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $unwind: '$contentInteractions' },
      { 
        $group: {
          _id: '$contentInteractions.contentId',
          totalViews: { $sum: '$contentInteractions.viewCount' },
          totalTimeSpent: { $sum: '$contentInteractions.timeSpent' },
          completedCount: { 
            $sum: { 
              $cond: [{ $eq: ['$contentInteractions.completed', true] }, 1, 0] 
            } 
          },
          totalStudents: { $addToSet: '$studentId' }
        }
      },
      {
        $project: {
          totalViews: 1,
          avgTimeSpent: { $divide: ['$totalTimeSpent', { $size: '$totalStudents' }] },
          completionRate: { 
            $multiply: [
              { $divide: ['$completedCount', { $size: '$totalStudents' }] },
              100
            ]
          },
          uniqueViewers: { $size: '$totalStudents' }
        }
      }
    ]);

    // Create a map of content engagement data
    const engagementMap = {};
    contentEngagement.forEach(item => {
      engagementMap[item._id.toString()] = item;
    });

    // Get video segment heatmap data
    const videoSegmentHeatmap = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $unwind: '$contentInteractions' },
      { $match: { 'contentInteractions.contentType': 'video' } },
      { $unwind: { path: '$contentInteractions.videoInteractions.replayedSegments', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: {
            contentId: '$contentInteractions.contentId',
            startTime: '$contentInteractions.videoInteractions.replayedSegments.startTime'
          },
          endTime: { $first: '$contentInteractions.videoInteractions.replayedSegments.endTime' },
          replayCount: { $sum: '$contentInteractions.videoInteractions.replayedSegments.replayCount' }
        }
      },
      {
        $group: {
          _id: '$_id.contentId',
          segments: {
            $push: {
              startTime: '$_id.startTime',
              endTime: '$endTime',
              replayCount: '$replayCount'
            }
          }
        }
      }
    ]);

    // Create a map of video segment heatmap data
    const videoSegmentMap = {};
    videoSegmentHeatmap.forEach(item => {
      videoSegmentMap[item._id.toString()] = item.segments;
    });

    // Merge engagement data with content structure
    contentStructure.forEach(module => {
      module.lessons.forEach(lesson => {
        const engagement = engagementMap[lesson._id.toString()];
        if (engagement) {
          lesson.engagement = {
            viewCount: engagement.totalViews || 0,
            avgTimeSpent: Math.round(engagement.avgTimeSpent || 0),
            completionRate: Math.round(engagement.completionRate || 0),
            uniqueViewers: engagement.uniqueViewers || 0
          };

          // Add video segment data if available
          if (lesson.type === 'video' && videoSegmentMap[lesson._id.toString()]) {
            lesson.engagement.videoSegments = videoSegmentMap[lesson._id.toString()];
          }
        }
      });
    });

    // Get overall course engagement statistics
    const overallStats = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: null,
          avgEngagementTime: { $avg: '$engagementMetrics.totalTimeSpent' },
          avgCompletionPercentage: { $avg: '$progressMetrics.completionPercentage' },
          totalStudents: { $sum: 1 },
          activeStudents: {
            $sum: {
              $cond: [
                { $gt: ['$engagementMetrics.lastActive', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    res.status(200).json({
      contentStructure,
      overallStats: overallStats.length > 0 ? overallStats[0] : {
        avgEngagementTime: 0,
        avgCompletionPercentage: 0,
        totalStudents: 0,
        activeStudents: 0
      }
    });
  } catch (error) {
    console.error('Error getting course content heatmap:', error);
    res.status(500).json({ message: 'Failed to get course content heatmap', error: error.message });
  }
};

/**
 * Get lesson engagement details
 */
exports.getLessonEngagementDetails = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    
    // Validate course exists and user has access
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is instructor or admin
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to access this data' });
    }

    // Get lesson details
    const lesson = await Lesson.findOne({ _id: lessonId, courseId });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Get detailed engagement data for the lesson
    const engagementData = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $unwind: '$contentInteractions' },
      { $match: { 'contentInteractions.contentId': mongoose.Types.ObjectId(lessonId) } },
      {
        $project: {
          studentId: 1,
          viewCount: '$contentInteractions.viewCount',
          timeSpent: '$contentInteractions.timeSpent',
          lastAccessed: '$contentInteractions.lastAccessed',
          completed: '$contentInteractions.completed',
          videoInteractions: '$contentInteractions.videoInteractions'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student'
        }
      },
      {
        $project: {
          studentId: 1,
          student: { $arrayElemAt: ['$student', 0] },
          viewCount: 1,
          timeSpent: 1,
          lastAccessed: 1,
          completed: 1,
          videoInteractions: 1
        }
      },
      {
        $project: {
          studentId: 1,
          'student.firstName': 1,
          'student.lastName': 1,
          'student.email': 1,
          viewCount: 1,
          timeSpent: 1,
          lastAccessed: 1,
          completed: 1,
          videoInteractions: 1
        }
      }
    ]);

    // Get time-based engagement patterns
    const timePatterns = await LearningAnalytics.aggregate([
      { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
      { $unwind: '$contentInteractions' },
      { $match: { 'contentInteractions.contentId': mongoose.Types.ObjectId(lessonId) } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$contentInteractions.lastAccessed'
            }
          },
          count: { $sum: 1 },
          avgTimeSpent: { $avg: '$contentInteractions.timeSpent' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // For video lessons, get segment-level engagement
    let videoAnalytics = null;
    if (lesson.type === 'video') {
      videoAnalytics = await LearningAnalytics.aggregate([
        { $match: { courseId: mongoose.Types.ObjectId(courseId) } },
        { $unwind: '$contentInteractions' },
        { $match: { 
          'contentInteractions.contentId': mongoose.Types.ObjectId(lessonId),
          'contentInteractions.contentType': 'video'
        }},
        {
          $group: {
            _id: null,
            avgCompletionPercentage: { $avg: '$contentInteractions.videoInteractions.completionPercentage' },
            // Collect all replayed segments
            replayedSegments: { $push: '$contentInteractions.videoInteractions.replayedSegments' },
            // Collect all skipped segments
            skippedSegments: { $push: '$contentInteractions.videoInteractions.skippedSegments' },
            // Collect all speed changes
            speedChanges: { $push: '$contentInteractions.videoInteractions.speedChanges' }
          }
        }
      ]);

      if (videoAnalytics.length > 0) {
        // Process replayed segments to create a heatmap
        const allReplayedSegments = videoAnalytics[0].replayedSegments.flat().filter(Boolean);
        const segmentHeatmap = {};
        
        allReplayedSegments.forEach(segment => {
          if (!segment) return;
          
          const key = `${segment.startTime}-${segment.endTime}`;
          if (!segmentHeatmap[key]) {
            segmentHeatmap[key] = {
              startTime: segment.startTime,
              endTime: segment.endTime,
              replayCount: 0
            };
          }
          
          segmentHeatmap[key].replayCount += segment.replayCount || 1;
        });
        
        videoAnalytics[0].segmentHeatmap = Object.values(segmentHeatmap).sort((a, b) => a.startTime - b.startTime);
        
        // Process skipped segments
        const allSkippedSegments = videoAnalytics[0].skippedSegments.flat().filter(Boolean);
        const skipHeatmap = {};
        
        allSkippedSegments.forEach(segment => {
          if (!segment) return;
          
          const key = `${segment.startTime}-${segment.endTime}`;
          if (!skipHeatmap[key]) {
            skipHeatmap[key] = {
              startTime: segment.startTime,
              endTime: segment.endTime,
              skipCount: 0
            };
          }
          
          skipHeatmap[key].skipCount += 1;
        });
        
        videoAnalytics[0].skipHeatmap = Object.values(skipHeatmap).sort((a, b) => a.startTime - b.startTime);
        
        // Process speed changes to find patterns
        const allSpeedChanges = videoAnalytics[0].speedChanges.flat().filter(Boolean);
        const speedData = {};
        
        allSpeedChanges.forEach(change => {
          if (!change) return;
          
          if (!speedData[change.speed]) {
            speedData[change.speed] = 0;
          }
          
          speedData[change.speed] += 1;
        });
        
        videoAnalytics[0].speedDistribution = Object.entries(speedData).map(([speed, count]) => ({
          speed: parseFloat(speed),
          count
        })).sort((a, b) => a.speed - b.speed);
        
        // Clean up raw data to reduce response size
        delete videoAnalytics[0].replayedSegments;
        delete videoAnalytics[0].skippedSegments;
        delete videoAnalytics[0].speedChanges;
      }
    }

    res.status(200).json({
      lesson,
      engagementData,
      timePatterns,
      videoAnalytics: videoAnalytics && videoAnalytics.length > 0 ? videoAnalytics[0] : null,
      summary: {
        totalViews: engagementData.reduce((sum, item) => sum + (item.viewCount || 0), 0),
        uniqueViewers: engagementData.length,
        avgTimeSpent: engagementData.reduce((sum, item) => sum + (item.timeSpent || 0), 0) / Math.max(1, engagementData.length),
        completionRate: (engagementData.filter(item => item.completed).length / Math.max(1, engagementData.length)) * 100
      }
    });
  } catch (error) {
    console.error('Error getting lesson engagement details:', error);
    res.status(500).json({ message: 'Failed to get lesson engagement details', error: error.message });
  }
};
