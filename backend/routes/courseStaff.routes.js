const express = require('express');
const router = express.Router();
const courseStaffController = require('../controllers/courseStaff.controller');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Routes for managing course staff (co-instructors and teaching assistants)

// Invite staff to a course
router.post('/courses/:courseId/staff', auth, roleCheck(['instructor', 'admin']), courseStaffController.inviteStaff);

// Get all staff for a course
router.get('/courses/:courseId/staff', auth, courseStaffController.getCourseStaff);

// Get courses where user is staff
router.get('/staff/courses', auth, courseStaffController.getUserStaffCourses);

// Get staff details
router.get('/staff/:staffId', auth, courseStaffController.getStaffDetails);

// Update staff permissions
router.put('/staff/:staffId', auth, roleCheck(['instructor', 'admin']), courseStaffController.updateStaffPermissions);

// Accept staff invitation
router.post('/staff/:staffId/accept', auth, courseStaffController.acceptInvitation);

// Decline staff invitation
router.post('/staff/:staffId/decline', auth, courseStaffController.declineInvitation);

// Remove staff from course
router.delete('/staff/:staffId', auth, courseStaffController.removeStaff);

module.exports = router;
