const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quiz.controller');
const quizAttemptController = require('../controllers/quizAttempt.controller');
const certificateController = require('../controllers/certificate.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;

// Quiz management routes
router.post('/courses/:courseId/quizzes', authenticate, quizController.createQuiz);
router.get('/courses/:courseId/quizzes', authenticate, quizController.getCourseQuizzes);
router.get('/courses/:courseId/modules/:moduleId/quizzes', authenticate, quizController.getModuleQuizzes);
router.get('/courses/:courseId/modules/:moduleId/lessons/:lessonId/quizzes', authenticate, quizController.getLessonQuizzes);
router.get('/quizzes/:quizId', authenticate, quizController.getQuiz);
router.put('/quizzes/:quizId', authenticate, quizController.updateQuiz);
router.delete('/quizzes/:quizId', authenticate, quizController.deleteQuiz);

// Quiz question management routes
router.post('/quizzes/:quizId/questions', authenticate, quizController.addQuestion);
router.put('/quizzes/:quizId/questions/:questionId', authenticate, quizController.updateQuestion);
router.delete('/quizzes/:quizId/questions/:questionId', authenticate, quizController.deleteQuestion);

// Quiz status management
router.put('/quizzes/:quizId/status', authenticate, quizController.updateQuizStatus);

// Certificate settings
router.put('/quizzes/:quizId/certificate', authenticate, quizController.updateCertificateSettings);

// Quiz attempt routes
router.post('/quizzes/:quizId/attempts', authenticate, quizAttemptController.startQuizAttempt);
router.post('/attempts/:attemptId/questions/:questionId/answers', authenticate, quizAttemptController.submitAnswer);
router.post('/attempts/:attemptId/complete', authenticate, quizAttemptController.completeQuizAttempt);
router.get('/quizzes/:quizId/attempts', authenticate, quizAttemptController.getUserQuizAttempts);
router.get('/attempts/:attemptId', authenticate, quizAttemptController.getQuizAttempt);

// Quiz grading routes (instructor only)
router.put('/attempts/:attemptId/questions/:questionId/grade', authenticate, quizAttemptController.gradeQuestion);
router.get('/quizzes/:quizId/all-attempts', authenticate, quizAttemptController.getAllQuizAttempts);
router.get('/quizzes/:quizId/analytics', authenticate, quizAttemptController.getQuizAnalytics);

// Certificate routes
router.post('/attempts/:attemptId/generate-certificate', authenticate, certificateController.generateCertificate);
router.get('/certificates/:certificateId', authenticate, certificateController.getCertificate);
router.get('/user/certificates', authenticate, certificateController.getUserCertificates);
router.get('/courses/:courseId/certificates', authenticate, certificateController.getCourseCertificates);
router.get('/certificates/:certificateId/verify', certificateController.verifyCertificate);
router.put('/certificates/:certificateId/revoke', authenticate, certificateController.revokeCertificate);
router.get('/certificates/:certificateId/download', authenticate, certificateController.downloadCertificate);

module.exports = router;

