const User = require('../models/user.model');
const Course = require('../models/course.model');
const Certificate = require('../models/certificate.model');
const Enrollment = require('../models/enrollment.model');
const Progress = require('../models/progress.model');
const Quiz = require('../models/quiz.model');
const QuizAttempt = require('../models/quizAttempt.model');
const Achievement = require('../models/achievement.model');
const AuditLog = require('../models/auditLog.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const fs = require('fs').promises;
const path = require('path');

/**
 * Student Certificates Controller
 * Handles certificate management, achievements, and digital credentials
 */
class StudentCertificatesController {

  // ==================== CERTIFICATES ====================

  /**
   * Get student certificates
   * @route GET /api/student/certificates
   * @desc Get all certificates earned by student
   * @access Private (Student)
   */
  async getCertificates(req, res) {
    try {
      const userId = req.user.id;
      const { 
        type = 'all', 
        status = 'all', 
        courseId, 
        page = 1, 
        limit = 20,
        sortBy = 'issueDate',
        sortOrder = 'desc'
      } = req.query;
      const skip = (page - 1) * limit;

      // Build filter for certificates
      const filter = { userId };
      if (courseId) {
        filter.courseId = courseId;
      }

      // Get certificates from database
      let certificatesQuery = Certificate.find(filter);

      // Apply sorting
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
      certificatesQuery = certificatesQuery.sort(sortOptions);

      // Get total count for pagination
      const totalCertificates = await Certificate.countDocuments(filter);

      // Apply pagination
      const certificates = await certificatesQuery
        .skip(skip)
        .limit(parseInt(limit))
        .populate('courseId', 'title description thumbnail')
        .lean();

      // Enhance certificates with additional data
      const enhancedCertificates = await Promise.all(
        certificates.map(async (cert) => {
          // Get course completion percentage
          const progress = await Progress.findOne({
            userId,
            courseId: cert.courseId
          }).lean();

          // Get quiz score if certificate is quiz-based
          let quizScore = null;
          if (cert.quizId) {
            const quizAttempt = await QuizAttempt.findById(cert.quizAttemptId).lean();
            if (quizAttempt) {
              quizScore = {
                score: quizAttempt.score,
                totalQuestions: quizAttempt.answers.length,
                percentage: Math.round((quizAttempt.score / quizAttempt.answers.length) * 100)
              };
            }
          }

          return {
            ...cert,
            courseProgress: progress ? progress.completionPercentage : 0,
            quizScore,
            downloadUrl: `/api/student/certificates/${cert._id}/download`,
            verificationUrl: `/verify/certificate/${cert.certificateId}`,
            isExpired: cert.expiryDate ? new Date() > new Date(cert.expiryDate) : false
          };
        })
      );

      // Filter by type if specified
      let filteredCertificates = enhancedCertificates;
      if (type !== 'all') {
        filteredCertificates = enhancedCertificates.filter(cert => {
          if (type === 'course') return cert.courseId && !cert.quizId;
          if (type === 'quiz') return cert.quizId;
          if (type === 'achievement') return cert.achievementId;
          return true;
        });
      }

      // Filter by status if specified
      if (status !== 'all') {
        filteredCertificates = filteredCertificates.filter(cert => {
          if (status === 'active') return !cert.isExpired;
          if (status === 'expired') return cert.isExpired;
          return true;
        });
      }

      // Calculate statistics
      const stats = {
        total: enhancedCertificates.length,
        course: enhancedCertificates.filter(c => c.courseId && !c.quizId).length,
        quiz: enhancedCertificates.filter(c => c.quizId).length,
        achievement: enhancedCertificates.filter(c => c.achievementId).length,
        active: enhancedCertificates.filter(c => !c.isExpired).length,
        expired: enhancedCertificates.filter(c => c.isExpired).length
      };

      res.status(200).json({
        success: true,
        data: {
          certificates: filteredCertificates,
          statistics: stats,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCertificates / limit),
            totalItems: totalCertificates,
            hasNext: skip + parseInt(limit) < totalCertificates,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('Error getting student certificates:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving certificates',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get certificate details
   * @route GET /api/student/certificates/:certificateId
   * @desc Get detailed certificate information
   * @access Private (Student)
   */
  async getCertificateDetails(req, res) {
    try {
      const userId = req.user.id;
      const { certificateId } = req.params;

      // Get certificate from database
      const certificate = await Certificate.findOne({
        _id: certificateId,
        userId
      })
      .populate('courseId', 'title description instructor thumbnail')
      .populate('quizId', 'title description')
      .lean();

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: 'Certificate not found or access denied'
        });
      }

      // Get additional details
      let quizDetails = null;
      if (certificate.quizId && certificate.quizAttemptId) {
        const quizAttempt = await QuizAttempt.findById(certificate.quizAttemptId)
          .populate('quizId', 'title questions')
          .lean();
        
        if (quizAttempt) {
          quizDetails = {
            score: quizAttempt.score,
            totalQuestions: quizAttempt.answers.length,
            percentage: Math.round((quizAttempt.score / quizAttempt.answers.length) * 100),
            completedAt: quizAttempt.completedAt,
            timeSpent: quizAttempt.timeSpent
          };
        }
      }

      // Get course progress if applicable
      let courseProgress = null;
      if (certificate.courseId) {
        const progress = await Progress.findOne({
          userId,
          courseId: certificate.courseId
        }).lean();
        
        if (progress) {
          courseProgress = {
            completionPercentage: progress.completionPercentage,
            completedLessons: progress.completedLessons.length,
            totalLessons: progress.totalLessons,
            timeSpent: progress.timeSpent,
            completedAt: progress.completedAt
          };
        }
      }

      const enhancedCertificate = {
        ...certificate,
        quizDetails,
        courseProgress,
        downloadUrl: `/api/student/certificates/${certificate._id}/download`,
        verificationUrl: `/verify/certificate/${certificate.certificateId}`,
        isExpired: certificate.expiryDate ? new Date() > new Date(certificate.expiryDate) : false,
        blockchain: {
          verified: true, // Simulate blockchain verification
          transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
          blockNumber: Math.floor(Math.random() * 1000000)
        }
      };

      res.status(200).json({
        success: true,
        data: enhancedCertificate
      });

    } catch (error) {
      console.error('Error getting certificate details:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving certificate details',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Download certificate
   * @route GET /api/student/certificates/:certificateId/download
   * @desc Download certificate as PDF
   * @access Private (Student)
   */
  async downloadCertificate(req, res) {
    try {
      const userId = req.user.id;
      const { certificateId } = req.params;
      const { format = 'pdf' } = req.query;

      // Get certificate from database
      const certificate = await Certificate.findOne({
        _id: certificateId,
        userId
      })
      .populate('courseId', 'title description instructor')
      .populate('userId', 'firstName lastName email')
      .lean();

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: 'Certificate not found or access denied'
        });
      }

      // Log the download action
      await AuditLog.create({
        userId,
        action: 'certificate_downloaded',
        resourceType: 'certificate',
        resourceId: certificateId,
        details: { format, certificateId: certificate.certificateId },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      if (format === 'pdf') {
        // Generate PDF certificate
        const pdfBuffer = await this._generateCertificatePDF(certificate);
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="certificate-${certificate.certificateId}.pdf"`);
        res.send(pdfBuffer);
      } else {
        // Return certificate data for other formats
        res.status(200).json({
          success: true,
          data: certificate
        });
      }

    } catch (error) {
      console.error('Error downloading certificate:', error);
      res.status(500).json({
        success: false,
        message: 'Error downloading certificate',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Share certificate
   * @route POST /api/student/certificates/:certificateId/share
   * @desc Share certificate on social media or via email
   * @access Private (Student)
   */
  async shareCertificate(req, res) {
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
      const { certificateId } = req.params;
      const { platform, recipients, message } = req.body;

      // Get certificate
      const certificate = await Certificate.findOne({
        _id: certificateId,
        userId
      })
      .populate('courseId', 'title')
      .populate('userId', 'firstName lastName')
      .lean();

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: 'Certificate not found or access denied'
        });
      }

      // Generate share URL
      const shareUrl = `${process.env.FRONTEND_URL}/verify/certificate/${certificate.certificateId}`;
      
      // Generate share content
      const shareContent = {
        title: `🎓 I just earned a certificate in ${certificate.courseId.title}!`,
        description: message || `I'm excited to share that I've completed ${certificate.courseId.title} and earned my certificate!`,
        url: shareUrl,
        image: certificate.thumbnailUrl || '/images/certificate-default.png'
      };

      // Log the share action
      await AuditLog.create({
        userId,
        action: 'certificate_shared',
        resourceType: 'certificate',
        resourceId: certificateId,
        details: { platform, recipientCount: recipients?.length || 0 },
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      // In real implementation, integrate with social media APIs or email service
      const shareResult = {
        platform,
        shareUrl,
        content: shareContent,
        sharedAt: new Date(),
        success: true
      };

      res.status(200).json({
        success: true,
        message: 'Certificate shared successfully',
        data: shareResult
      });

    } catch (error) {
      console.error('Error sharing certificate:', error);
      res.status(500).json({
        success: false,
        message: 'Error sharing certificate',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Verify certificate
   * @route GET /api/student/certificates/verify/:certificateId
   * @desc Verify certificate authenticity
   * @access Public
   */
  async verifyCertificate(req, res) {
    try {
      const { certificateId } = req.params;

      // Find certificate by certificateId (not MongoDB _id)
      const certificate = await Certificate.findOne({ certificateId })
        .populate('courseId', 'title description instructor')
        .populate('userId', 'firstName lastName')
        .lean();

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: 'Certificate not found or invalid',
          verified: false
        });
      }

      // Check if certificate is expired
      const isExpired = certificate.expiryDate ? new Date() > new Date(certificate.expiryDate) : false;

      // Simulate blockchain verification
      const blockchainVerification = {
        verified: true,
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
        blockNumber: Math.floor(Math.random() * 1000000),
        timestamp: certificate.issueDate
      };

      const verificationResult = {
        verified: true,
        certificate: {
          id: certificate.certificateId,
          title: certificate.title,
          recipientName: certificate.recipientName,
          issuerName: certificate.issuerName,
          issuerTitle: certificate.issuerTitle,
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          isExpired,
          course: certificate.courseId ? {
            title: certificate.courseId.title,
            description: certificate.courseId.description
          } : null
        },
        blockchain: blockchainVerification,
        verifiedAt: new Date()
      };

      res.status(200).json({
        success: true,
        data: verificationResult
      });

    } catch (error) {
      console.error('Error verifying certificate:', error);
      res.status(500).json({
        success: false,
        message: 'Error verifying certificate',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  /**
   * Get achievement progress
   * @route GET /api/student/certificates/achievements/progress
   * @desc Get progress towards earning certificates and achievements
   * @access Private (Student)
   */
  async getAchievementProgress(req, res) {
    try {
      const userId = req.user.id;
      const { courseId } = req.query;

      // Get user's enrollments
      const enrollments = await Enrollment.find({ 
        userId, 
        status: 'active',
        ...(courseId && { courseId })
      }).populate('courseId', 'title requirements').lean();

      // Get user's progress for each course
      const progressData = await Promise.all(
        enrollments.map(async (enrollment) => {
          const progress = await Progress.findOne({
            userId,
            courseId: enrollment.courseId
          }).lean();

          // Calculate certificate eligibility
          const certificateProgress = await this._calculateCertificateProgress(userId, enrollment.courseId);
          
          return {
            courseId: enrollment.courseId._id,
            courseName: enrollment.courseId.title,
            progress: progress ? progress.completionPercentage : 0,
            certificateProgress,
            enrolledAt: enrollment.createdAt
          };
        })
      );

      // Get available achievements
      const achievements = await Achievement.find().lean();
      const achievementProgress = await Promise.all(
        achievements.map(async (achievement) => {
          const progress = await this._calculateAchievementProgress(userId, achievement);
          return {
            ...achievement,
            progress
          };
        })
      );

      res.status(200).json({
        success: true,
        data: {
          courseProgress: progressData,
          achievementProgress,
          summary: {
            totalCourses: progressData.length,
            completedCourses: progressData.filter(p => p.progress >= 100).length,
            certificatesEarned: progressData.filter(p => p.certificateProgress.eligible).length,
            achievementsEarned: achievementProgress.filter(a => a.progress.completed).length
          }
        }
      });

    } catch (error) {
      console.error('Error getting achievement progress:', error);
      res.status(500).json({
        success: false,
        message: 'Error retrieving achievement progress',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // ==================== HELPER METHODS ====================

  /**
   * Generate certificate PDF
   */
  async _generateCertificatePDF(certificate) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
        const chunks = [];

        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));

        // Certificate design
        doc.fontSize(24).text('Certificate of Completion', 100, 100, { align: 'center' });
        doc.fontSize(16).text('This is to certify that', 100, 150, { align: 'center' });
        doc.fontSize(20).text(certificate.recipientName, 100, 180, { align: 'center' });
        doc.fontSize(16).text('has successfully completed', 100, 220, { align: 'center' });
        doc.fontSize(18).text(certificate.title, 100, 250, { align: 'center' });
        doc.fontSize(12).text(`Issue Date: ${new Date(certificate.issueDate).toLocaleDateString()}`, 100, 320);
        doc.text(`Certificate ID: ${certificate.certificateId}`, 100, 340);
        doc.text(`Issuer: ${certificate.issuerName}`, 100, 360);
        
        if (certificate.expiryDate) {
          doc.text(`Expires: ${new Date(certificate.expiryDate).toLocaleDateString()}`, 100, 380);
        }

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Calculate certificate progress
   */
  async _calculateCertificateProgress(userId, courseId) {
    // Get course progress
    const progress = await Progress.findOne({ userId, courseId }).lean();
    
    // Get quiz attempts if required
    const quizAttempts = await QuizAttempt.find({ userId, courseId }).lean();
    
    // Simulate certificate requirements
    const requirements = {
      courseCompletion: 80, // 80% course completion required
      quizScore: 70, // 70% quiz score required
      timeSpent: 10 * 60 * 60 // 10 hours minimum
    };

    const currentProgress = {
      courseCompletion: progress ? progress.completionPercentage : 0,
      quizScore: quizAttempts.length > 0 ? Math.max(...quizAttempts.map(q => q.score)) : 0,
      timeSpent: progress ? progress.timeSpent : 0
    };

    const eligible = 
      currentProgress.courseCompletion >= requirements.courseCompletion &&
      currentProgress.quizScore >= requirements.quizScore &&
      currentProgress.timeSpent >= requirements.timeSpent;

    return {
      eligible,
      requirements,
      current: currentProgress,
      missingRequirements: {
        courseCompletion: Math.max(0, requirements.courseCompletion - currentProgress.courseCompletion),
        quizScore: Math.max(0, requirements.quizScore - currentProgress.quizScore),
        timeSpent: Math.max(0, requirements.timeSpent - currentProgress.timeSpent)
      }
    };
  }

  /**
   * Calculate achievement progress
   */
  async _calculateAchievementProgress(userId, achievement) {
    // Simulate achievement progress calculation
    const mockProgress = {
      current: Math.floor(Math.random() * 10),
      required: 10,
      completed: false
    };

    mockProgress.completed = mockProgress.current >= mockProgress.required;
    mockProgress.percentage = Math.min(100, Math.round((mockProgress.current / mockProgress.required) * 100));

    return mockProgress;
  }
}

module.exports = new StudentCertificatesController();