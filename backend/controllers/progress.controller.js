const Progress = require('../models/progress.model');
const Course = require('../models/course.model');
const Module = require('../models/module.model');
const Lesson = require('../models/lesson.model');
const User = require('../models/user.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Certificate = require('../models/certificate.model');
 


/**
 * Progress Controller
 *const progressController = mockData.progress_controller_progressController;ull,
        nextActionId: nextItem ? nextItem.id : null
      };
      
      await progress.save();
      
      return progress;
    } catch (error) {
      console.error('Error updating learning path:', error);
      throw error;
    }
  },
  
  /**
   * Get progress statistics for a course (instructor view)
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Course progress statistics
   */
  getCourseProgressStats: async (req, res) => {
    try {
      const { courseId } = req.params;
      
      // Check if course exists and user is instructor
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user is instructor of the course
      if (course.instructorId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view course statistics' });
      }
      
      // Get all progress records for this course
      const progressRecords = await Progress.find({ courseId })
        .populate('userId', 'firstName lastName email');
      
      // Calculate statistics
      const totalStudents = progressRecords.length;
      const completedCount = progressRecords.filter(p => p.completionStatus === 'completed').length;
      const inProgressCount = progressRecords.filter(p => p.completionStatus === 'in_progress').length;
      const notStartedCount = progressRecords.filter(p => p.completionStatus === 'not_started').length;
      
      const averageProgress = totalStudents > 0
        ? progressRecords.reduce((sum, record) => sum + record.overallProgress, 0) / totalStudents
        : 0;
      
      // Get module completion statistics
      const moduleStats = [];
      
      if (course.modules && course.modules.length > 0) {
        for (const moduleId of course.modules) {
          const module = await Module.findById(moduleId);
          if (module) {
            const completedByCount = progressRecords.filter(p => 
              p.completedModules.some(cm => cm.moduleId.toString() === moduleId.toString())
            ).length;
            
            moduleStats.push({
              moduleId: moduleId,
              title: module.title,
              completedByCount,
              completionRate: totalStudents > 0 ? (completedByCount / totalStudents) * 100 : 0
            });
          }
        }
      }
      
      // Get quiz statistics
      const quizStats = [];
      
      if (course.quizzes && course.quizzes.length > 0) {
        for (const quizId of course.quizzes) {
          const quiz = await Quiz.findById(quizId);
          if (quiz) {
            const attemptedByCount = progressRecords.filter(p => 
              p.quizAttempts.some(qa => qa.quizId.toString() === quizId.toString())
            ).length;
            
            const passedByCount = progressRecords.filter(p => 
              p.quizAttempts.some(qa => 
                qa.quizId.toString() === quizId.toString() && qa.passed
              )
            ).length;
            
            quizStats.push({
              quizId: quizId,
              title: quiz.title,
              attemptedByCount,
              passedByCount,
              passRate: attemptedByCount > 0 ? (passedByCount / attemptedByCount) * 100 : 0
            });
          }
        }
      }
      
      // Get recent activity
      const recentActivity = await Progress.find({ courseId })
        .sort({ updatedAt: -1 })
        .limit(10)
     const stats = mockData.progress_controller_stats; completionStatus: activity.completionStatus
        }))
      };
      
      return res.status(200).json(stats);
    } catch (error) {
      console.error('Error getting course progress stats:', error);
      return res.status(500).json({ message: 'Error getting course progress stats', error: error.message });
    }
  },
  
  /**
   * Get student progress for all courses (student dashboard)
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Student progress for all courses
   */
  getStudentProgress: async (req, res) => {
    try {
      const userId = req.user._id;
      
      // Get progress for all courses
      const progressRecords = await Progress.find({ userId })
        .populate('courseId', 'title description thumbnail')
        .sort({ lastAccessDate: -1 });
      
      // Format the response
      const formattedProgress = await Promise.all(progressRecords.map(async (progress) => {
        // Get next lesson/quiz details if available
        let nextAction = null;
        
        if (progress.learningPath && progress.learningPath.nextActionId) {
          if (progress.learningPath.nextAction === 'lesson') {
            const lesson = await Lesson.findById(progress.learningPath.nextActionId);
            if (lesson) {
              nextAction = {
                type: 'lesson',
                id: lesson._id,
                title: lesson.title
              };
            }
          } else if (progress.learningPath.nextAction === 'quiz') {
            const quiz = await Quiz.findById(progress.learningPath.nextActionId);
            if (quiz) {
              nextAction = {
                type: 'quiz',
                id: quiz._id,
                title: quiz.title
              };
            }
          }
        }
        
        // Get recent achievements
        const recentAchievements = progress.achievements
          .sort((a, b) => new Date(b.awardedAt) - new Date(a.awardedAt))
          .slice(0, 3);
        
        return {
          courseId: progress.courseId._id,
          courseTitle: progress.courseId.title,
          courseDescription: progress.courseId.description,
          courseThumbnail: progress.courseId.thumbnail,
          enrollmentDate: progress.enrollmentDate,
          lastAccessDate: progress.lastAccessDate,
          overallProgress: progress.overallProgress,
          completionStatus: progress.completionStatus,
          nextAction,
          currentStep: progress.learningPath ? progress.learningPath.currentStep : 1,
          totalSteps: progress.learningPath ? progress.learningPath.totalSteps : 0,
          recentAchievements
        };
      }));
      
      return res.status(200).json(formattedProgress);
    } catch (error) {
      console.error('Error getting student progress:', error);
      return res.status(500).json({ message: 'Error getting student progress', error: error.message });
    }
  },
  
  /**
   * Get achievements for a student in a course
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Achievements list
   */
  getAchievements: async (req, res) => {
    try {
      const { courseId } = req.params;
      const userId = req.user._id;
      
      // Get progress record
      const progress = await Progress.findOne({ userId, courseId });
      
      if (!progress) {
        return res.status(404).json({ message: 'Progress not found' });
      }
      
      // Sort achievements by awarded date (newest first)
      const achievements = progress.achievements.sort(
        (a, b) => new Date(b.awardedAt) - new Date(a.awardedAt)
      );
      
      return res.status(200).json(achievements);
    } catch (error) {
      console.error('Error getting achievements:', error);
      return res.status(500).json({ message: 'Error getting achievements', error: error.message });
    }
  },
  
  /**
   * Add a quiz attempt to progress
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Updated progress
   */
  addQuizAttempt: async (req, res) => {
    try {
      const { courseId, quizId, attemptId, score, passed } = req.body;
      const userId = req.user._id;
      
      // Get progress record
      let progress = await Progress.findOne({ userId, courseId });
      
      if (!progress) {
        // Initialize progress if it doesn't exist
        progress = await progressController.initializeProgress({
          body: { courseId },
          user: { _id: userId },
          status: () => ({ json: () => ({}) })
        }, {
          status: () => ({ json: () => ({}) })
        });
      }
      
      // Add quiz attempt
      await progress.addQuizAttempt(quizId, attemptId, score, passed);
      
      // Add achievement if passed
      if (passed) {
        const quiz = await Quiz.findById(quizId);
        
        await progress.addAchievement({
          type: 'quiz_passed',
          title: 'Quiz Passed',
          description: `You've passed the quiz: ${quiz ? quiz.title : 'Quiz'}`,
          relatedId: quizId,
          icon: 'fas fa-check-circle'
        });
        
        // Add perfect score achievement if applicable
        if (score === 100) {
          await progress.addAchievement({
            type: 'perfect_quiz',
            title: 'Perfect Score',
            description: `You've achieved a perfect score on: ${quiz ? quiz.title : 'Quiz'}`,
            relatedId: quizId,
            icon: 'fas fa-award'
          });
        }
      }
      
      // Update overall progress
      const course = await Course.findById(courseId);
      await progress.updateOverallProgress(course);
      
      // Update learning path
      await progressController.updateLearningPath(progress, course);
      
      return res.status(200).json(progress);
    } catch (error) {
      console.error('Error adding quiz attempt:', error);
      return res.status(500).json({ message: 'Error adding quiz attempt', error: error.message });
    }
  },
  
  /**
   * Generate a learning path for a student
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Learning path
   */
  generateLearningPath: async (req, res) => {
    try {
      const { courseId } = req.params;
      const userId = req.user._id;
      
      // Get course and progress
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      let progress = await Progress.findOne({ userId, courseId });
      
      if (!progress) {
        // Initialize progress if it doesn't exist
        progress = await progressController.initializeProgress({
          body: { courseId },
          user: { _id: userId },
          status: () => ({ json: () => ({}) })
        }, {
          status: () => ({ json: () => ({}) })
        });
      }
      
      // Update learning path
      await progressController.updateLearningPath(progress, course);
      
      // Get detailed learning path with populated data
      const modules = await Module.find({ _id: { $in: course.modules } })
        .sort({ order: 1 })
        .populate({
          path: 'lessons',
          populate: {
            path: 'lessons',
            model: 'Lesson'
          }
        });
      
      const completedLessonIds = progress.completedLessons.map(cl => cl.lessonId.toString());
      const completedModuleIds = progress.completedModules.map(cm => cm.moduleId.toString());
      const completedQuizIds = progress.quizAttempts
        .filter(qa => qa.passed)
        .map(qa => qa.quizId.toString());
      
      // Build detailed learning path
      const learningPath = [];
      
      modules.forEach(module => {
        const moduleCompleted = compconst moduleItem = mockData.progress_controller_moduleItem;       completed: moduleCompleted,
          items: []
        };
        
        // Add lessons
        if (module.lessons && module.lessons.length > 0) {
          module.lessons.forEach(lesson => {
            const lessonCompleted = completedLessonIds.includes(lesson._id.toString());
            
            moduleItem.items.push({
              type: 'lesson',
              id: lesson._id,
              title: lesson.title,
              description: lesson.description,
              completed: lessonCompleted,
              order: lesson.order
            });
          });
        }
        
        // Add quizzes
        const moduleQuizzes = course.quizzes ? course.quizzes.filter(quiz => 
          quiz.moduleId && quiz.moduleId.toString() === module._id.toString()
        ) : [];
        
        moduleQuizzes.forEach(async quiz => {
          const quizData = await Quiz.findById(quiz._id);
          const quizCompleted = completedQuizIds.includes(quiz._id.toString());
          
          if (quizData) {
            moduleItem.items.push({
              type: 'quiz',
              id: quiz._id,
              title: quizData.title,
              description: quizData.description,
              completed: quizCompleted
            });
          }
        });
        
        learningPath.push(moduleItem);
const response = mockData.progress_controller_response;ess,
        completionStatus: progress.completionStatus
      };
      
      return res.status(200).json(response);
    } catch (error) {
      console.error('Error generating learning path:', error);
      return res.status(500).json({ message: 'Error generating learning path', error: error.message });
    }
  },
  
  /**
   * Get learning path visualization data
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Learning path data
   */
  getLearningPathData: async (req, res) => {
    try {
      const { courseId } = req.params;
      const userId = req.user._id;
      
      // Get progress record
      const progress = await Progress.findOne({ userId, courseId });
      
      if (!progress) {
        return res.status(404).json({ message: 'Progress not found' });
      }
      
      // Get course details
      const course = await Course.findById(courseId)
        .populate({
          path: 'modules',
          populate: {
            path: 'lessons',
            model: 'Lesson'
          }
        });
      
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Get completed lessons
      const completedLessonIds = progress.completedLessons.map(cl => cl.lessonId.toString());
      
      // Build learning path nodes
      const nodes = [];
      let currentNodeIndex = 0;
      
      course.modules.forEach((module, moduleIndex) => {
        // Check if module is completed
        const moduleCompleted = progress.completedModules.some(cm => 
          cm.moduleId.toString() === module._id.toString()
        );
        
        // Check if module is available (previous module completed or first module)
        const moduleAvailable = moduleIndex === 0 || 
          progress.completedModules.some(cm => 
            cm.moduleId.toString() === course.modules[moduleIndex - 1]._id.toStriconst moduleNode = mockData.progress_controller_moduleNode;ex - 1]._id.toString()
            )
          }] : []
        };
        
        // Add achievements related to this module
        moduleNode.achievements = progress.achievements
          .filter(a => a.relatedId && a.relatedId.toString() === module._id.toString())
          .map(a => ({
            id: a._id,
            title: a.title,
            description: a.description,
            icon: a.icon,
            unlocked: true,
            dateUnlocked: a.awardedAt
          }));
        
        // Add module-specific next steps
        if (!moduleCompleted && moduleAvailable) {
          const incompleteLessons = module.lessons.filter(lesson => 
            !completedLessonIds.includes(lesson._id.toString())
          );
          
          if (incompleteLessons.length > 0) {
            moduleNode.nextSteps = `Continue with the lesson "${incompleteLessons[0].title}" to progress in this module.`;
          }
        } else if (moduleCompleted) {
          moduleNode.nextSteps = 'You have completed this module. Move on to the next module or review the content.';
        } else {
          moduleNode.nextSteps = 'Complete the previous module to unlock this content.';
        }
        
        nodes.push(moduleNode);
        
        // Update current node index if this is the active module
        if (!moduleCompleted && moduleAvailable) {
          currentNodeIndex = nodes.length - 1;
        }
      });
      
      // Prepare response data
      const learningPathData = {
        title: course.title,
        description: course.description,
        currentNodeIndex,
        nodes,
        overallProgress: progress.overallProgress
      };
      
      return res.status(200).json(learningPathData);
    } catch (error) {
      console.error('Error getting learning path data:', error);
      return res.status(500).json({ message: 'Error getting learning path data', error: error.message });
    }
  },
  
  /**
   * Get user achievements
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Achievements data
   */
  getUserAchievements: async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Check if user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if requesting user has permission to view this user's achievements
      if (req.user._id.toString() !== userId && !req.user.isAdmin) {
        return res.status(403).json({ message: 'Unauthorized to view these achievements' });
      }
      
      // Get all progress records for the user
      const progressRecords = await Progress.find({ userId })
        .populate('courseId', 'title description');
      
      // Collect all achievements
      const achievements = [];
      
      // Deconst achievementCategories = mockData.progress_controller_achievementCategories;        progress: 0,
          unlocked: false
        }
      };
      
      // Process achievements from all progress records
      progressRecords.forEach(progress => {
        // Add course-specific achievements
        progress.achievements.forEach(achievement => {
          achievements.push({
            id: achievement._id,
            title: achievement.title,
            description: achievement.description,
            category: achievement.type,
            icon: achievement.icon,
            unlocked: true,
            dateUnlocked: achievement.awardedAt,
            courseTitle: progress.courseId ? progress.courseId.title : 'Unknown Course'
          });
        });
        
        // Update progress for global achievements
        if (progress.completionStatus === 'completed') {
          achievementCategories.course_completion.progress += 1;
        }
        
        // Count perfect quizzes
        const perfectQuizzes = progress.quizAttempts.filter(attempt => attempt.score === 100);
        achievementCategories.quiz_master.progress += perfectQuizzes.length;
        
        // Calculate total learning time
        const totalTimeSpent = progress.completedLessons.reduce((total, lesson) => total + (lesson.timeSpent || 0), 0);
        achievementCategories.engagement_champion.progress += totalTimeSpent / 60; // Convert to hours
      });
      
      // Check if global achievements are unlocked
      if (progressRecords.length > 0 && achievementCategories.course_completion.progress === progressRecords.length) {
        achievementCategories.course_completion.unlocked = true;
        achievementCategories.course_completion.dateUnlocked = new Date();
      } else if (progressRecords.length > 0) {
        achievementCategories.course_completion.progress = 
          (achievementCategories.course_completion.progress / progressRecords.length) * 100;
      }
      
      if (achievementCategories.quiz_master.progress >= 5) {
        achievementCategories.quiz_master.unlocked = true;
        achievementCategories.quiz_master.dateUnlocked = new Date();
      } else {
        achievementCategories.quiz_master.progress = (achievementCategories.quiz_master.progress / 5) * 100;
      }
      
      // Calculate streak (simplified for this implementation)
      const streak = 3; // Placeholder - would need to calculate from actual access logs
      if (streak >= 7) {
        achievementCategories.learning_streak.unlocked = true;
        achievementCategories.learning_streak.dateUnlocked = new Date();
      } else {
        achievementCategories.learning_streak.progress = (streak / 7) * 100;
      }
      
      if (achievementCategories.engagement_champion.progress >= 10) {
        achievementCategories.engagement_champion.unlocked = true;
        achievementCategories.engagement_champion.dateUnlocked = new Date();
      } else {
        achievementCategories.engagement_champion.progress = 
          (achievementCategories.engagement_champion.progress / 10) * 100;
      }
      
      // Add global achievements to the list
      Object.values(achievementCategories).forEach(achievement => {
        achievements.push({
          id: achievement.category,
          title: achievement.title,
          description: achievement.description,
          category: achievement.category,
          icon: achievement.icon,
          unlocked: achievement.unlocked,
          dateUnlocked: achievement.dateUnlocked,
          progress: achievement.progress,
          courseTitle: 'Global Achievement'
        });
      });
      
      return res.status(200).json(achievements);
    } catch (error) {
      console.error('Error getting user achievements:', error);
      return res.status(500).json({ message: 'Error getting user achievements', error: error.message });
    }
  },
  
  /**
   * Award an achievement to a user
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Updated progress with new achievement
   */
  awardAchievement: async (req, res) => {
    try {
      const { courseId } = req.params;
      const { achievementType, title, description, icon, relatedId } = req.body;
      const userId = req.user._id;
      
      // Get progress record
      const progress = await Progress.findOne({ userId, courseId });
      
      if (!progress) {
        return res.status(404).json({ message: 'Progress not found' });
      }
      
      // Check if achievement already exists
      const existingAchievement = progress.achievements.find(a => 
        a.type === achievementType && a.relatedId && a.relatedId.toString() === (relatedId || '').toString()
      );
      
      if (existingAchievement) {
        return res.status(400).json({ message: 'Achievement already awarded' });
      }
      
      // Add achievement
      progress.achievements.push({
        type: achievementType,
        title,
        description,
        awardedAt: new Date(),
        relatedId,
        icon: icon || 'fas fa-trophy'
      });
      
      await progress.save();
      
      return res.status(200).json(progress);
    } catch (error) {
      console.error('Error awarding achievement:', error);
      return res.status(500).json({ message: 'Error awarding achievement', error: error.message });
    }
  },
  
  /**
   * Generate progress report for a user
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Progress report data
   */
  generateProgressReport: async (req, res) => {
    try {
      const { userId, courseId } = req.query;
      const { dateRange = 'month' } = req.query;
      
      // Check if user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if requesting user has permission to view this user's progress
      if (req.user._id.toString() !== userId && !req.user.isAdmin) {
        return res.status(403).json({ message: 'Unauthorized to view this progress report' });
      }
      
      // Get date range for report
      const endDate = new Date();
      let startDate;
      
      switch (dateRange) {
        case 'week':
          startDate = new Date();
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate = new Date();
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'year':
          startDate = new Date();
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate = new Date();
          startDate.setMonth(startDate.getMonth() - 1);
      }
      
      // Prepare query for progress records
      const progressQuery = { userId };
      if (courseId) {
        progressQuery.courseId = courseId;
      }
      
      // Get progress records
      const progressRecords = await Progress.find(progressQuery)
        .populate('courseId', 'title description')
        .populate('userId', 'firstName lastName email')
        .populate('completedLessons.lessonId', 'title')
        .populate('completedModules.moduleId', 'title')
        .populate('quizAttemconst reportData = mockData.progress_controller_reportData;     recentAchievements: [],
        recommendations: []
      };
      
      // Generate activity data labels based on date range
      const activityLabels = [];
      const activityValues = [];
      
      if (dateRange === 'week') {
        // Daily labels for a week
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          activityLabels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
          activityValues.push(0);
        }
      } else if (dateRange === 'month') {
        // Weekly labels for a month
        for (let i = 0; i < 4; i++) {
          const weekStart = new Date();
          weekStart.setDate(weekStart.getDate() - (i * 7) - 21);
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekEnd.getDate() + 6);
          activityLabels.push(`Week ${i+1}`);
          activityValues.push(0);
        }
      } else {
        // Monthly labels for a year
        for (let i = 11; i >= 0; i--) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          activityLabels.push(date.toLocaleDateString('en-US', { month: 'short' }));
          activityValues.push(0);
        }
      }
      
      reportData.activityData.labels = activityLabels;
      reportData.activityData.values = activityValues;
      
      // Process progress records
      progressRecords.forEach(progress => {
        // Add course to the list
        reportData.courses.push({
          id: progress.courseId._id,
          title: progress.courseId.title,
          progress: progress.overallProgress,
          status: progress.completionStatus,
          lastActivity: progress.lastAccessDate
        });
        
        // Update summary data
        if (progress.completionStatus === 'completed') {
          reportData.summary.coursesCompleted += 1;
        }
        
        reportData.summary.lessonsCompleted += progress.completedLessons.length;
        
        // Calculate total hours spent
        const totalMinutes = progress.completedLessons.reduce((total, lesson) => {
          return total + (lesson.timeSpent || 0);
        }, 0);
        
        reportData.summary.totalHours += Math.round(totalMinutes / 60 * 10) / 10; // Round to 1 decimal place
        
        // Count achievements
        reportData.summary.achievementsEarned += progress.achievements.length;
        
        // Add recent achievements
        progress.achievements.forEach(achievement => {
          if (achievement.awardedAt >= startDate) {
            reportData.recentAchievements.push({
              id: achievement._id,
              title: achievement.title,
              description: achievement.description,
              icon: achievement.icon,
              dateEarned: achievement.awardedAt,
              courseTitle: progress.courseId.title
            });
          }
        });
        
        // Update activity data
        progress.completedLessons.forEach(lesson => {
          if (lesson.completedAt >= startDate && lesson.completedAt <= endDate) {
            // Find the appropriate time bucket for this activity
            let index;
            if (dateRange === 'week') {
              // Daily buckets
              const dayDiff = Math.floor((endDate - lesson.completedAt) / (1000 * 60 * 60 * 24));
              index = Math.min(dayDiff, 6);
            } else if (dateRange === 'month') {
              // Weekly buckets
              const weekDiff = Math.floor((endDate - lesson.completedAt) / (1000 * 60 * 60 * 24 * 7));
              index = Math.min(weekDiff, 3);
            } else {
              // Monthly buckets
              const monthDiff = endDate.getMonth() - lesson.completedAt.getMonth() + 
                (endDate.getFullYear() - lesson.completedAt.getFullYear()) * 12;
              index = Math.min(monthDiff, 11);
            }
            
            // Add time spent to the appropriate bucket
            if (index >= 0 && index < activityValues.length) {
              activityValues[index] += lesson.timeSpent || 0;
            }
          }
        });
        
        // Add to progress data for chart
        reportData.progressData.labels.push(progress.courseId.title);
        reportData.progressData.values.push(progress.overallProgress);
      });
      
      // Update activity data in report
      reportData.activityData.values = activityValues;
      
      // Sort courses by last activity
      reportData.courses.sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
      
      // Sort recent achievements by date
      reportData.recentAchievements.sort((a, b) => new Date(b.dateEarned) - new Date(a.dateEarned));
      
      // Limit recent achievements to 5
      reportData.recentAchievements = reportData.recentAchievements.slice(0, 5);
      
      // Generate recommendations
      const inProgressCourses = progressRecords.filter(p => p.completionStatus === 'in_progress');
      
      if (inProgressCourses.length > 0) {
        // Find the course with the highest progress but not completed
        const mostProgressCourse = inProgressCourses.reduce((prev, current) => {
          return (prev.overallProgress > current.overallProgress) ? prev : current;
        });
        
        reportData.recommendations.push({
          type: 'course',
          title: 'Continue Your Progress',
          description: `You're making great progress in "${mostProgressCourse.courseId.title}". Keep going to complete the course!`
        });
      }
      
      if (reportData.summary.lessonsCompleted < 5) {
        reportData.recommendations.push({
          type: 'resource',
          title: 'Get Started with More Lessons',
          description: 'Complete more lessons to track your progress and earn achievements.'
        });
      }
      
      if (reportData.summary.achievementsEarned < 3) {
        reportData.recommendations.push({
          type: 'achievement',
          title: 'Earn More Achievements',
          description: 'Complete courses and quizzes to unlock more achievements and track your learning milestones.'
        });
      }
      
      return res.status(200).json(reportData);
    } catch (error) {
      console.error('Error generating progress report:', error);
      return res.status(500).json({ message: 'Error generating progress report', error: error.message });
    }
  },

  /**
   * Get detailed progress for a student
   * @route GET /api/student/progress/detailed
   * @desc Get comprehensive progress data for student
   * @access Private (Student)
   */
  getDetailedProgress: async (req, res) => {
    try {
      const userId = req.user.id;
      const { courseId, includeAnalytics = true } = req.query;

      // Build filter
      const filter = { userId };
      if (courseId) filter.courseId = courseId;

      // Get progress records with populated data
      const progressRecords = await Progress.find(filter)
        .populate({
          path: 'courseId',
          select: 'title description thumbnail instructor modules duration estimatedHours',
          populate: {
            path: 'instructor',
            select: 'firstName lastName'
          }
        })
        .populate('completedLessons.lessonId', 'title duration type')
        .populate('quizAttempts.quizId', 'title maxScore passingScore')
        .sort({ lastAccessed: -1 })
        .lean();

      // Calculate detailed analytics for each course
      const detailedProgress = await Promise.all(
        progressRecords.map(async (progress) => {
          const courseAnalytics = includeAnalytics ? 
            await this._calculateDetailedCourseAnalytics(progress) : null;

          return {
            courseId: progress.courseId._id,
            courseTitle: progress.courseId.title,
            courseDescription: progress.courseId.description,
            courseThumbnail: progress.courseId.thumbnail,
            instructor: progress.courseId.instructor,
            progress: {
              overall: {
                percentage: progress.overallProgress || 0,
                status: progress.completionStatus,
                timeSpent: progress.timeSpent || 0,
                lastAccessed: progress.lastAccessed,
                startedAt: progress.startedAt,
                completedAt: progress.completedAt
              },
              lessons: {
                completed: progress.completedLessons?.length || 0,
                total: progress.totalLessons || 0,
                details: progress.completedLessons?.map(lesson => ({
                  lessonId: lesson.lessonId._id,
                  title: lesson.lessonId.title,
                  duration: lesson.lessonId.duration,
                  type: lesson.lessonId.type,
                  completedAt: lesson.completedAt,
                  timeSpent: lesson.timeSpent || 0
                })) || []
              },
              modules: {
                completed: progress.completedModules?.length || 0,
                total: progress.totalModules || 0,
                details: progress.completedModules?.map(module => ({
                  moduleId: module.moduleId,
                  completedAt: module.completedAt,
                  progress: module.progress || 0
                })) || []
              },
              quizzes: {
                attempted: progress.quizAttempts?.length || 0,
                passed: progress.quizAttempts?.filter(q => q.passed)?.length || 0,
                details: progress.quizAttempts?.map(attempt => ({
                  quizId: attempt.quizId._id,
                  title: attempt.quizId.title,
                  score: attempt.score,
                  maxScore: attempt.quizId.maxScore,
                  passingScore: attempt.quizId.passingScore,
                  passed: attempt.passed,
                  attemptedAt: attempt.attemptedAt,
                  timeSpent: attempt.timeSpent || 0
                })) || []
              },
              certificates: progress.certificates || [],
              achievements: progress.achievements || []
            },
            analytics: courseAnalytics,
            nextSteps: {
              nextLesson: progress.nextLessonId,
              recommendedActions: await this._getRecommendedActions(progress),
              estimatedTimeToComplete: this._estimateTimeToComplete(progress)
            }
          };
        })
      );

      // Calculate overall student analytics
      const overallAnalytics = includeAnalytics ? {
        totalCourses: progressRecords.length,
        completedCourses: progressRecords.filter(p => p.completionStatus === 'completed').length,
        inProgressCourses: progressRecords.filter(p => p.completionStatus === 'in_progress').length,
        totalTimeSpent: progressRecords.reduce((sum, p) => sum + (p.timeSpent || 0), 0),
        averageProgress: progressRecords.length > 0 ? 
          progressRecords.reduce((sum, p) => sum + (p.overallProgress || 0), 0) / progressRecords.length : 0,
        totalCertificates: progressRecords.reduce((sum, p) => sum + (p.certificates?.length || 0), 0),
        totalAchievements: progressRecords.reduce((sum, p) => sum + (p.achievements?.length || 0), 0),
        learningStreak: await this._calculateLearningStreak(userId),
        weeklyGoalProgress: await this._calculateWeeklyGoalProgress(userId)
      } : null;

      res.json({
        success: true,
        data: {
          courses: detailedProgress,
          analytics: overallAnalytics,
          generatedAt: new Date()
        }
      });

    } catch (error) {
      console.error('Error getting detailed progress:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve detailed progress',
        error: error.message
      });
    }
  },

  // Helper methods for detailed progress
  _calculateDetailedCourseAnalytics: async function(progress) {
    return {
      completionRate: progress.overallProgress || 0,
      timeEfficiency: this._calculateTimeEfficiency(progress),
      learningVelocity: this._calculateLearningVelocity(progress),
      strongAreas: await this._identifyStrongAreas(progress),
      improvementAreas: await this._identifyImprovementAreas(progress),
      predictedCompletionDate: this._predictCompletionDate(progress)
    };
  },

  _calculateTimeEfficiency: function(progress) {
    const expectedTime = progress.courseId.estimatedHours * 60; // Convert to minutes
    const actualTime = progress.timeSpent || 0;
    return expectedTime > 0 ? (expectedTime / actualTime) * 100 : 0;
  },

  _calculateLearningVelocity: function(progress) {
    const daysSinceStart = progress.startedAt ? 
      Math.ceil((new Date() - new Date(progress.startedAt)) / (1000 * 60 * 60 * 24)) : 1;
    return (progress.overallProgress || 0) / daysSinceStart;
  },

  _identifyStrongAreas: async function(progress) {
    // Analyze quiz performance and lesson completion times
    const strongQuizzes = progress.quizAttempts?.filter(q => 
      q.passed && (q.score / q.quizId.maxScore) > 0.8
    ) || [];
    return strongQuizzes.map(q => q.quizId.title);
  },

  _identifyImprovementAreas: async function(progress) {
    // Analyze areas where student struggled
    const weakQuizzes = progress.quizAttempts?.filter(q => 
      !q.passed || (q.score / q.quizId.maxScore) < 0.6
    ) || [];
    return weakQuizzes.map(q => q.quizId.title);
  },

  _predictCompletionDate: function(progress) {
    const remainingProgress = 100 - (progress.overallProgress || 0);
    const velocity = this._calculateLearningVelocity(progress);
    if (velocity > 0) {
      const daysToComplete = remainingProgress / velocity;
      const completionDate = new Date();
      completionDate.setDate(completionDate.getDate() + Math.ceil(daysToComplete));
      return completionDate;
    }
    return null;
  },

  _getRecommendedActions: async function(progress) {
    const actions = [];
    
    if (progress.overallProgress < 25) {
      actions.push('Focus on completing the foundational modules');
    } else if (progress.overallProgress < 75) {
      actions.push('Continue with the current learning pace');
    } else {
      actions.push('Prepare for final assessments and certification');
    }
    
    return actions;
  },

  _calculateLearningStreak: async function(userId) {
    // Calculate consecutive days of learning activity
    const recentProgress = await Progress.find({ userId })
      .sort({ lastAccessed: -1 })
      .limit(30)
      .lean();
    
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      
      const hasActivity = recentProgress.some(p => {
        const accessDate = new Date(p.lastAccessed);
        return accessDate.toDateString() === checkDate.toDateString();
      });
      
      if (hasActivity) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  },

  _calculateWeeklyGoalProgress: async function(userId) {
    // Calculate progress towards weekly learning goals
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    const weeklyProgress = await Progress.find({
      userId,
      lastAccessed: { $gte: weekStart }
    }).lean();
    
    const weeklyTimeSpent = weeklyProgress.reduce((sum, p) => {
      const sessionTime = p.lastAccessed >= weekStart ? (p.timeSpent || 0) : 0;
      return sum + sessionTime;
    }, 0);
    
    const weeklyGoal = 300; // 5 hours in minutes
    return {
      current: weeklyTimeSpent,
      goal: weeklyGoal,
      percentage: Math.min(100, (weeklyTimeSpent / weeklyGoal) * 100)
    };
  },

  _estimateTimeToComplete: function(progress) {
    const remainingProgress = 100 - (progress.overallProgress || 0);
    const courseHours = progress.courseId.estimatedHours || 10;
    const remainingHours = (remainingProgress / 100) * courseHours;
    return Math.ceil(remainingHours * 60); // Return in minutes
  }
};

module.exports = progressController;
