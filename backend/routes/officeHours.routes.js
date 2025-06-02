const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Import controllers
const scheduleController = require('../controllers/officeHoursSchedule.controller');
const sessionController = require('../controllers/officeHoursSession.controller');
const bookingController = require('../controllers/sessionBooking.controller');

// Schedule routes
router.post('/schedules', auth, roleCheck(['instructor', 'admin']), scheduleController.createSchedule);
router.get('/schedules/instructor', auth, roleCheck(['instructor', 'admin']), scheduleController.getInstructorSchedules);
router.get('/schedules/course/:courseId', auth, scheduleController.getCourseSchedules);
router.get('/schedules/:scheduleId', auth, scheduleController.getScheduleById);
router.put('/schedules/:scheduleId', auth, roleCheck(['instructor', 'admin']), scheduleController.updateSchedule);
router.delete('/schedules/:scheduleId', auth, roleCheck(['instructor', 'admin']), scheduleController.deleteSchedule);

// Session routes
router.get('/sessions/instructor', auth, roleCheck(['instructor', 'admin']), sessionController.getInstructorSessions);
router.get('/sessions/schedule/:scheduleId', auth, sessionController.getScheduleSessions);
router.get('/sessions/available', auth, sessionController.getAvailableSessions);
router.get('/sessions/:sessionId', auth, sessionController.getSessionById);
router.put('/sessions/:sessionId', auth, roleCheck(['instructor', 'admin']), sessionController.updateSession);
router.post('/sessions/:sessionId/cancel', auth, roleCheck(['instructor', 'admin']), sessionController.cancelSession);

// Booking routes
router.post('/bookings', auth, bookingController.bookSession);
router.get('/bookings/student', auth, bookingController.getStudentBookings);
router.get('/bookings/instructor', auth, roleCheck(['instructor', 'admin']), bookingController.getInstructorBookings);
router.get('/bookings/:bookingId', auth, bookingController.getBookingById);
router.post('/bookings/:bookingId/cancel', auth, bookingController.cancelBooking);
router.post('/bookings/:bookingId/feedback', auth, bookingController.provideFeedback);

module.exports = router;
