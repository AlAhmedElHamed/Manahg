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
 * Handles all operations related to student progress tracking
 */
const progressController = {
  /**
   * Initialize progress tracking for a student in a course
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Progress object
   */
  initializeProgress: async (req, res) => {
    try {
      const { courseId } = req.body;
      const userId = req.user._id;
      
      // Check if course exists
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      // Check if user is enrolled in the course
      const isEnrolled = await Course.findOne({
        _id: courseId,
        'enrollments.userId': userId
      });
      
      if (!isEnrolled) {
        return res.status(403).json({ message: 'User is not enrolled in this course' });
      }
      
      // Check if progress already exists
      let progress = await Progress.findOne({ userId, courseId });
      
      if (progress) {
        return res.status(200).json(progress);
      }
      
      // Calculate total steps for learning path
      let totalSteps = 0;
      let nextAction = '';
      let nextActionId = null;
      
      if (course.modules && course.modules.length > 0) {
        totalSteps = course.modules.reduce((total, module) => {
          return total + (module.lessons ? module.lessons.length : 0);
        }, 0);
        
        // Set next action to first lesson of first module
        if (course.modules[0] && course.modules[0].lessons && course.modules[0].lessons.length > 0) {
          nextAction = 'lesson';
          nextActionId = course.modules[0].lessons[0];
        } else {
          nextAction = 'module';
          nextActionId = course.modules[0]._id;
        }
      }
      
      // Create new progress record
      progress = new Progress({
        userId,
        courseId,
        enrollmentDate: new Date(),
        lastAccessDate: new Date(),
        completedLessons: [],
        completedModules: [],
        quizAttempts: [],
        achievements: [],
        overallProgress: 0,
        completionStatus: 'not_started',
        learningPath: {
          currentStep: 1,
          totalSteps,
          nextAction,
          nextActionId
        }
      });
      
      // Add 'course_started' achievement
      progress.achievements.push({
        type: 'course_started',
        title: 'Course Started',
        description: `You've started the course: ${course.title}`,
        awardedAt: new Date(),
        relatedId: courseId,
        icon: 'fas fa-flag-checkered'
      });
      
      await progress.save();
      
      return res.status(201).json(progress);
    } catch (error) {
      console.error('Error initializing progress:', error);
      return res.status(500).json({ message: 'Error initializing progress', error: error.message });
    }
  },
  
  /**
   * Get progress for a student in a course
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Progress object
   */
  getProgress: async (req, res) => {
    try {
      const { courseId } = req.params;
      const userId = req.user._id;
      
      // Check if progress exists
      const progress = await Progress.findOne({ userId, courseId })
        .populate('userId', 'firstName lastName email')
        .populate('courseId', 'title description')
        .populate('completedLessons.lessonId', 'title')
        .populate('completedModules.moduleId', 'title')
        .populate('quizAttempts.quizId', 'title')
        .populate('certificateId');
      
      if (!progress) {
        return res.status(404).json({ message: 'Progress not found' });
      }
      
      // Update last access date
      progress.lastAccessDate = new Date();
      await progress.save();
      
      return res.status(200).json(progress);
    } catch (error) {
      console.error('Error getting progress:', error);
      return res.status(500).json({ message: 'Error getting progress', error: error.message });
    }
  },
  
  /**
   * Mark a lesson as completed
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} Updated progress object
   */
  completeLesson: async (req, res) => {
    try {
      const { courseId, lessonId } = req.params;
      const { timeSpent } = req.body;
      const userId = req.user._id;
      
      // Check if course and lesson exist
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }
      
      const lesson = await Lesson.findById(lessonId);
      if (!lesson) {
        return res.status(404).json({ message: 'Lesson not found' });
      }
      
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
      
      // Mark lesson as completed
      await progress.completeLesson(lessonId, timeSpent || 0);
      
      // Check if this completes a module
      const module = await Module.findOne({ 'lessons': lessonId });
      
      if (module) {
        // Get all lessons in this module
        const moduleLessons = module.lessons || [];
        
        // Check if all lessons in the module are completed
        const completedLessonIds = progress.completedLessons.map(cl => cl.lessonId.toString());
        const allLessonsCompleted = moduleLessons.every(lessonId => 
          completedLessonIds.includes(lessonId.toString())
        );
        
        if (allLessonsCompleted) {
          // Mark module as completed
          await progress.completeModule(module._id);
          
          // Add achievement for completing module
          await progress.addAchievement({
            type: 'module_completed',
            title: 'Module Completed',
            description: `You've completed the module: ${module.title}`,
            relatedId: module._id,
            icon: 'fas fa-book'
          });
        }
      }
      
      // Update overall progress
      await progress.updateOverallProgress(course);
      
      // Check if this completes the course
      if (progress.completionStatus === 'completed') {
        // Add achievement for completing course
        await progress.addAchievement({
          type: 'course_completed',
          title: 'Course Completed',
          description: `Congratulations! You've completed the course: ${course.title}`,
          relatedId: courseId,
          icon: 'fas fa-graduation-cap'
        });
      }
      
      // Update learning path
      const updatedProgress = await Progress.findOne({ userId, courseId })
        .populate('userId', 'firstName lastName email')
        .populate('courseId', 'title description')
        .populate('completedLessons.lessonId', 'title')
        .populate('completedModules.moduleId', 'title')
        .populate('quizAttempts.quizId', 'title');
      
      // Calculate next action for learning path
      await progressController.updateLearningPath(updatedProgress, course);
      
      return res.status(200).json(updatedProgress);
    } catch (error) {
      console.error('Error completing lesson:', error);
      return res.status(500).json({ message: 'Error completing lesson', error: error.message });
    }
  },
  
  /**
   * Update learning path for a student
   * @param {Object} progress - Progress object
   * @param {Object} course - Course object
   * @returns {Object} Updated progress object
   */
  updateLearningPath: async (progress, course) => {
    try {
      // Get all modules and lessons in order
      const modules = await Module.find({ _id: { $in: course.modules } })
        .sort({ order: 1 })
        .populate({
          path: 'lessons',
          options: { sort: { order: 1 } }
        });
      
      // Flatten into a sequence of lessons
      const lessonSequence = [];
      modules.forEach(module => {
        if (module.lessons && module.lessons.length > 0) {
          module.lessons.forEach(lesson => {
            lessonSequence.push({
              type: 'lesson',
              id: lesson._id,
              moduleId: module._id,
              title: lesson.title
            });
          });
        }
        
        // Add quizzes at the end of each module if they exist
        const moduleQuizzes = course.quizzes ? course.quizzes.filter(quiz => 
          quiz.moduleId && quiz.moduleId.toString() === module._id.toString()
        ) : [];
        
        moduleQuizzes.forEach(quiz => {
          lessonSequence.push({
            type: 'quiz',
            id: quiz._id,
            moduleId: module._id,
            title: quiz.title
          });
        });
      });
      
      // Find the current position in the sequence
      const completedLessonIds = progress.completedLessons.map(cl => cl.lessonId.toString());
      const completedQuizIds = progress.quizAttempts
        .filter(qa => qa.passed)
        .map(qa => qa.quizId.toString());
      
      let currentStep = 1;
      let nextItem = null;
      
      for (let i = 0; i < lessonSequence.length; i++) {
        const item = lessonSequence[i];
        
        if (item.type === 'lesson' && !completedLessonIds.includes(item.id.toString())) {
          nextItem = item;
          currentStep = i + 1;
          break;
        } else if (item.type === 'quiz' && !completedQuizIds.includes(item.id.toString())) {
          nextItem = item;
          currentStep = i + 1;
          break;
        }
      }
      
      // If no next item found, course is completed
      if (!nextItem && lessonSequence.length > 0) {
        currentStep = lessonSequence.length;
        progress.completionStatus = 'completed';
      }
      
      // Update learning path
      progress.learningPath = {
        currentStep,
        totalSteps: lessonSequence.length,
        nextAction: nextItem ? nextItem.type : null,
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
        .populate('userId', 'firstName lastName email');
      
      const stats = {
        totalStudents,
        completedCount,
        inProgressCount,
        notStartedCount,
        completionRate: totalStudents > 0 ? (completedCount / totalStudents) * 100 : 0,
        averageProgress,
        moduleStats,
        quizStats,
        recentActivity: recentActivity.map(activity => ({
          userId: activity.userId,
          lastAccessDate: activity.lastAccessDate,
          overallProgress: activity.overallProgress,
          completionStatus: activity.completionStatus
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
        const moduleCompleted = completedModuleIds.includes(module._id.toString());
        
        const moduleItem = {
          type: 'module',
          id: module._id,
          title: module.title,
          description: module.description,
          completed: moduleCompleted,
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
      });
      
      // Add current position information
      const response = {
        learningPath,
        currentPosition: {
          currentStep: progress.learningPath.currentStep,
          totalSteps: progress.learningPath.totalSteps,
          nextAction: progress.learningPath.nextAction,
          nextActionId: progress.learningPath.nextActionId
        },
        overallProgress: progress.overallProgress,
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
            cm.moduleId.toString() === course.modules[moduleIndex - 1]._id.toString()
          );
        
        // Create module node
        const moduleNode = {
          id: module._id,
          title: module.title,
          description: module.description,
          type: 'module',
          completed: moduleCompleted,
          available: moduleAvailable,
          lessons: module.lessons.map(lesson => ({
            id: lesson._id,
            title: lesson.title,
            type: lesson.type || 'content',
            duration: lesson.duration || '10 min',
            completed: completedLessonIds.includes(lesson._id.toString())
          })),
          prerequisites: moduleIndex > 0 ? [{
            id: course.modules[moduleIndex - 1]._id,
            title: course.modules[moduleIndex - 1].title,
            completed: progress.completedModules.some(cm => 
              cm.moduleId.toString() === course.modules[moduleIndex - 1]._id.toString()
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
      
      // Define achievement categories and their progress calculation
      const achievementCategories = {
        course_completion: {
          title: 'Course Master',
          description: 'Complete all courses you are enrolled in',
          icon: 'fa-graduation-cap',
          category: 'course_completion',
          progress: 0,
          unlocked: false
        },
        quiz_master: {
          title: 'Quiz Master',
          description: 'Score 100% on 5 quizzes',
          icon: 'fa-question-circle',
          category: 'quiz',
          progress: 0,
          unlocked: false
        },
        learning_streak: {
          title: 'Learning Streak',
          description: 'Access courses for 7 consecutive days',
          icon: 'fa-fire',
          category: 'streak',
          progress: 0,
          unlocked: false
        },
        engagement_champion: {
          title: 'Engagement Champion',
          description: 'Spend over 10 hours learning',
          icon: 'fa-comments',
          category: 'engagement',
          progress: 0,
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
        .populate('quizAttempts.quizId', 'title');
      
      // Prepare report data
      const reportData = {
        userInfo: {
          id: user._id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email
        },
        summary: {
          coursesCompleted: 0,
          lessonsCompleted: 0,
          totalHours: 0,
          achievementsEarned: 0
        },
        courses: [],
        activityData: {
          labels: [],
          values: []
        },
        progressData: {
          labels: [],
          values: []
        },
        recentAchievements: [],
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
  }
};

module.exports = progressController;
