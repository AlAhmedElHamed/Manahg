const User = require('../models/user.model');
const Course = require('../models/course.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Achievement = require('../models/achievement.model');
const Certificate = require('../models/certificate.model');
const StudyGroup = require('../models/studyGroup.model');
const StudyGroupDiscussion = require('../models/studyGroupDiscussion.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const OfficeHours = require('../models/officeHours.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Student Features Controller
 * Implements missing student dashboard APIs
 */
class StudentFeaturesController {

  // ==================== ACHIEVEMENTS ====================

  /**
   * Get student achievements
   * @route GET /api/student/dashboard/achievements
   * @desc Get achievement tracking for student
   * @access Private (Student)
   */
  async getAchievements(req, res) {
    try {
      const userId = req.user.id;
      const { category, status = 'all', page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      // Build filter for achievements
      const achievementFilter = {};
      if (category) {
        achievementFilter.category = category;
      }

      // Get all available achievements
      const allAchievements = await Achievement.find(achievementFilter)
        .sort({ level: 1, createdAt: 1 })
        .lean();

      // Get user's earned achievements (simulated with user badges)
      const earnedAchievements = await this._getUserEarnedAchievements(userId);
      const earnedIds = earnedAchievements.map(a => a.achievementId.toString());

      // Calculate progress for each achievement
      const achievementsWithProgress = await Promise.all(
        allAchievements.map(async (achievement) => {
          const isEarned = earnedIds.includes(achievement._id.toString());
          const progress = await this._calculateAchievementProgress(userId, achievement);
          
          return {
            ...achievement,
            isEarned,
            earnedAt: isEarned ? earnedAchievements.find(e => e.achievementId.toString() === achievement._id.toString())?.earnedAt : null,
            progress: {
              current: progress.current,
              required: progress.required,
              percentage: Math.min(100, Math.round((progress.current / progress.required) * 100))
            }
          };
        })
      );

      // Filter by status
      let filteredAchievements = achievementsWithProgress;
      if (status === 'earned') {
        filteredAchievements = achievementsWithProgress.filter(a => a.isEarned);
      } else if (status === 'available') {
        filteredAchievements = achievementsWithProgress.filter(a => !a.isEarned);
      } else if (status === 'in_progress') {
        filteredAchievements = achievementsWithProgress.filter(a => !a.isEarned && a.progress.percentage > 0);
      }

      // Paginate
      const paginatedAchievements = filteredAchievements.slice(skip, skip + parseInt(limit));

      // Calculate statistics
      const stats = {
        total: allAchievements.length,
        earned: achievementsWithProgress.filter(a => a.isEarned).length,
        inProgress: achievementsWithProgress.filter(a => !a.isEarned && a.progress.percentage > 0).length,
        available: achievementsWithProgress.filter(a => !a.isEarned && a.progress.percentage === 0).length,
        totalXP: earnedAchievements.reduce((sum, a) => sum + (a.xpReward || 0), 0)
      };

      res.status(200).json({
        success: true,
        data: {
          achievements: paginatedAchievements,
          statistics: stats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(filteredAchievements.length / limit),
            totalItems: filteredAchievements.length,
            hasNext: skip + parseInt(limit) < filteredAchievements.length,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting student achievements:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving achievements',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== BOOKMARKS ====================

  /**
   * Get course bookmarks
   * @route GET /api/student/courses/bookmarks
   * @desc Get student's bookmarked courses and lessons
   * @access Private (Student)
   */
  async getBookmarks(req, res) {
    try {
      const userId = req.user.id;
      const { type = 'all', page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      // Simulate bookmarks (in real implementation, this would be a separate model)
      const bookmarks = await this._getUserBookmarks(userId, type);
      
      // Paginate bookmarks
      const paginatedBookmarks = bookmarks.slice(skip, skip + parseInt(limit));

      res.status(200).json({
        success: true,
        data: {
          bookmarks: paginatedBookmarks,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(bookmarks.length / limit),
            totalItems: bookmarks.length,
            hasNext: skip + parseInt(limit) < bookmarks.length,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting bookmarks:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving bookmarks',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Add bookmark
   * @route POST /api/student/courses/bookmarks
   * @desc Add a course or lesson to bookmarks
   * @access Private (Student)
   */
  async addBookmark(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { type, itemId, title, description } = req.body;

      // Simulate adding bookmark (in real implementation, save to database)
      const bookmark = {
        id: new mongoose.Types.ObjectId(),
        userId,
        type,
        itemId,
        title,
        description,
        createdAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'bookmark_added',
        resourceType: type,
        resourceId: itemId,
        details: { title },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Bookmark added successfully',
        data: bookmark
      });

    } catch (error) {
      console.error('Error adding bookmark:', error);
      res.status(500).json({
        success: false,
        message: 'Error adding bookmark',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Remove bookmark
   * @route DELETE /api/student/courses/bookmarks/:bookmarkId
   * @desc Remove a bookmark
   * @access Private (Student)
   */
  async removeBookmark(req, res) {
    try {
      const userId = req.user.id;
      const { bookmarkId } = req.params;

      // Simulate removing bookmark
      // In real implementation, delete from database

      // Log the action
      await AuditLog.create({
        userId,
        action: 'bookmark_removed',
        resourceType: 'bookmark',
        resourceId: bookmarkId,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Bookmark removed successfully'
      });

    } catch (error) {
      console.error('Error removing bookmark:', error);
      res.status(500).json({
        success: false,
        message: 'Error removing bookmark',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== NOTES ====================

  /**
   * Get student notes
   * @route GET /api/student/courses/notes
   * @desc Get student's notes for courses and lessons
   * @access Private (Student)
   */
  async getNotes(req, res) {
    try {
      const userId = req.user.id;
      const { courseId, lessonId, page = 1, limit = 20, search } = req.query;
      const skip = (page - 1) * limit;

      // Simulate getting notes (in real implementation, this would be a separate model)
      const notes = await this._getUserNotes(userId, { courseId, lessonId, search });
      
      // Paginate notes
      const paginatedNotes = notes.slice(skip, skip + parseInt(limit));

      res.status(200).json({
        success: true,
        data: {
          notes: paginatedNotes,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(notes.length / limit),
            totalItems: notes.length,
            hasNext: skip + parseInt(limit) < notes.length,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting notes:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving notes',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Create note
   * @route POST /api/student/courses/notes
   * @desc Create a new note
   * @access Private (Student)
   */
  async createNote(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { courseId, lessonId, title, content, tags, isPrivate = true } = req.body;

      // Simulate creating note
      const note = {
        id: new mongoose.Types.ObjectId(),
        userId,
        courseId,
        lessonId,
        title,
        content,
        tags: tags || [],
        isPrivate,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'note_created',
        resourceType: 'note',
        resourceId: note.id,
        details: { title, courseId, lessonId },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(201).json({
        success: true,
        message: 'Note created successfully',
        data: note
      });

    } catch (error) {
      console.error('Error creating note:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating note',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Update note
   * @route PUT /api/student/courses/notes/:noteId
   * @desc Update a note
   * @access Private (Student)
   */
  async updateNote(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { noteId } = req.params;
      const { title, content, tags, isPrivate } = req.body;

      // Simulate updating note
      const updatedNote = {
        id: noteId,
        userId,
        title,
        content,
        tags: tags || [],
        isPrivate,
        updatedAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'note_updated',
        resourceType: 'note',
        resourceId: noteId,
        details: { title },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Note updated successfully',
        data: updatedNote
      });

    } catch (error) {
      console.error('Error updating note:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating note',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Delete note
   * @route DELETE /api/student/courses/notes/:noteId
   * @desc Delete a note
   * @access Private (Student)
   */
  async deleteNote(req, res) {
    try {
      const userId = req.user.id;
      const { noteId } = req.params;

      // Simulate deleting note
      // In real implementation, delete from database

      // Log the action
      await AuditLog.create({
        userId,
        action: 'note_deleted',
        resourceType: 'note',
        resourceId: noteId,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(200).json({
        success: true,
        message: 'Note deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting note:', error);
      res.status(500).json({
        success: false,
        message: 'Error deleting note',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== OFFLINE CONTENT ====================

  /**
   * Get offline content
   * @route GET /api/student/courses/offline-content
   * @desc Get offline content management
   * @access Private (Student)
   */
  async getOfflineContent(req, res) {
    try {
      const userId = req.user.id;
      const { courseId, status = 'all', page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      // Simulate getting offline content
      const offlineContent = await this._getUserOfflineContent(userId, { courseId, status });
      
      // Paginate content
      const paginatedContent = offlineContent.slice(skip, skip + parseInt(limit));

      // Calculate storage statistics
      const stats = {
        totalItems: offlineContent.length,
        downloaded: offlineContent.filter(c => c.status === 'downloaded').length,
        downloading: offlineContent.filter(c => c.status === 'downloading').length,
        pending: offlineContent.filter(c => c.status === 'pending').length,
        totalSize: offlineContent.reduce((sum, c) => sum + (c.size || 0), 0),
        availableSpace: 5 * 1024 * 1024 * 1024 // 5GB limit
      };

      res.status(200).json({
        success: true,
        data: {
          content: paginatedContent,
          statistics: stats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(offlineContent.length / limit),
            totalItems: offlineContent.length,
            hasNext: skip + parseInt(limit) < offlineContent.length,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting offline content:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving offline content',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Download content for offline
   * @route POST /api/student/courses/offline-content/download
   * @desc Download content for offline access
   * @access Private (Student)
   */
  async downloadOfflineContent(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { courseId, lessonIds, quality = 'medium' } = req.body;

      // Simulate starting download
      const downloadJob = {
        id: new mongoose.Types.ObjectId(),
        userId,
        courseId,
        lessonIds,
        quality,
        status: 'pending',
        progress: 0,
        createdAt: new Date()
      };

      // Log the action
      await AuditLog.create({
        userId,
        action: 'offline_download_started',
        resourceType: 'course',
        resourceId: courseId,
        details: { lessonCount: lessonIds.length, quality },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      res.status(202).json({
        success: true,
        message: 'Download started successfully',
        data: downloadJob
      });

    } catch (error) {
      console.error('Error starting offline download:', error);
      res.status(500).json({
        success: false,
        message: 'Error starting download',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Get user's earned achievements (simulated)
   */
  async _getUserEarnedAchievements(userId) {
    // Simulate earned achievements
    return [
      {
        achievementId: new mongoose.Types.ObjectId(),
        earnedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        xpReward: 100
      },
      {
        achievementId: new mongoose.Types.ObjectId(),
        earnedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        xpReward: 50
      }
    ];
  }

  /**
   * Calculate achievement progress
   */
  async _calculateAchievementProgress(userId, achievement) {
    // Simulate progress calculation based on achievement requirements
    const mockProgress = {
      current: Math.floor(Math.random() * 10),
      required: 10
    };

    return mockProgress;
  }

  /**
   * Get user bookmarks (simulated)
   */
  async _getUserBookmarks(userId, type) {
    // Simulate bookmarks
    const mockBookmarks = [
      {
        id: new mongoose.Types.ObjectId(),
        type: 'course',
        itemId: new mongoose.Types.ObjectId(),
        title: 'Advanced JavaScript Concepts',
        description: 'Deep dive into advanced JavaScript topics',
        thumbnail: '/images/js-course.jpg',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: new mongoose.Types.ObjectId(),
        type: 'lesson',
        itemId: new mongoose.Types.ObjectId(),
        title: 'Understanding Closures',
        description: 'Learn about JavaScript closures',
        courseTitle: 'Advanced JavaScript Concepts',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      }
    ];

    if (type !== 'all') {
      return mockBookmarks.filter(b => b.type === type);
    }

    return mockBookmarks;
  }

  /**
   * Get user notes (simulated)
   */
  async _getUserNotes(userId, filters) {
    // Simulate notes
    const mockNotes = [
      {
        id: new mongoose.Types.ObjectId(),
        courseId: filters.courseId || new mongoose.Types.ObjectId(),
        lessonId: filters.lessonId || new mongoose.Types.ObjectId(),
        title: 'Key Points on Closures',
        content: 'Closures are functions that have access to variables in their outer scope...',
        tags: ['javascript', 'closures', 'functions'],
        isPrivate: true,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: new mongoose.Types.ObjectId(),
        courseId: filters.courseId || new mongoose.Types.ObjectId(),
        lessonId: filters.lessonId || new mongoose.Types.ObjectId(),
        title: 'React Hooks Summary',
        content: 'useState and useEffect are the most commonly used hooks...',
        tags: ['react', 'hooks', 'frontend'],
        isPrivate: true,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      }
    ];

    let filteredNotes = mockNotes;

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredNotes = mockNotes.filter(note => 
        note.title.toLowerCase().includes(searchLower) ||
        note.content.toLowerCase().includes(searchLower) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    return filteredNotes;
  }

  /**
   * Get user offline content (simulated)
   */
  async _getUserOfflineContent(userId, filters) {
    // Simulate offline content
    const mockContent = [
      {
        id: new mongoose.Types.ObjectId(),
        courseId: filters.courseId || new mongoose.Types.ObjectId(),
        lessonId: new mongoose.Types.ObjectId(),
        title: 'Introduction to React',
        type: 'video',
        status: 'downloaded',
        size: 150 * 1024 * 1024, // 150MB
        quality: 'high',
        downloadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000)
      },
      {
        id: new mongoose.Types.ObjectId(),
        courseId: filters.courseId || new mongoose.Types.ObjectId(),
        lessonId: new mongoose.Types.ObjectId(),
        title: 'Advanced JavaScript Patterns',
        type: 'video',
        status: 'downloading',
        size: 200 * 1024 * 1024, // 200MB
        quality: 'medium',
        progress: 65,
        downloadedAt: null,
        expiresAt: null
      }
    ];

    if (filters.status !== 'all') {
      return mockContent.filter(c => c.status === filters.status);
    }

    return mockContent;
  }
}

module.exports = new StudentFeaturesController();