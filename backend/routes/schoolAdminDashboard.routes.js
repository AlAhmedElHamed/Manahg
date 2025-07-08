/**
 * School Admin Dashboard Routes
 * Handles routing for school admin dashboard operations
 */

const express = require('express');
const router = express.Router();
const schoolAdminDashboardController = require('../controllers/schoolAdminDashboard.controller');
const teacherInvitationController = require('../controllers/teacherInvitation.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorization.middleware');

// Apply authentication middleware to all routes
router.use(authenticate);

// Apply school admin authorization to all routes
router.use(authorize(['school_admin', 'admin']));

/**
 * @route GET /api/school-admin/dashboard
 * @desc Get school admin dashboard overview
 * @access Private (School Admin)
 */
router.get('/dashboard', schoolAdminDashboardController.getDashboard);

/**
 * @route GET /api/school-admin/analytics
 * @desc Get school admin analytics
 * @access Private (School Admin)
 */
router.get('/analytics', schoolAdminDashboardController.getAnalytics);

/**
 * @route GET /api/school-admin/settings
 * @desc Get school admin settings
 * @access Private (School Admin)
 */
router.get('/settings', schoolAdminDashboardController.getSettings);

/**
 * @route PUT /api/school-admin/settings
 * @desc Update school settings
 * @access Private (School Admin)
 */
router.put('/settings', schoolAdminDashboardController.updateSettings);

/**
 * @route POST /api/school-admin/teachers/invite
 * @desc Invite teachers to join the school
 * @access Private (School Admin)
 */
router.post('/teachers/invite', async (req, res) => {
  try {
    // Get school ID from authenticated user
    const schoolId = req.user.school;
    
    if (!schoolId) {
      return res.status(400).json({ message: 'User is not associated with any school' });
    }
    
    // Handle single email or array of emails
    const { emails, email, departmentId, customMessage } = req.body;
    const emailList = emails || (email ? [email] : []);
    
    if (!emailList || emailList.length === 0) {
      return res.status(400).json({ message: 'At least one email address is required' });
    }
    
    const results = [];
    const errors = [];
    
    // Process each email invitation
    for (const emailAddress of emailList) {
      try {
        // Create a mock request object for the existing controller
        const mockReq = {
          params: { schoolId },
          body: {
            email: emailAddress,
            role: 'teacher',
            message: customMessage,
            permissions: []
          },
          user: req.user
        };
        
        // Create a mock response object to capture the result
        let responseData = null;
        let statusCode = 200;
        
        const mockRes = {
          status: (code) => {
            statusCode = code;
            return mockRes;
          },
          json: (data) => {
            responseData = data;
            return mockRes;
          }
        };
        
        // Call the existing teacher invitation controller
        await teacherInvitationController.createInvitation(mockReq, mockRes);
        
        if (statusCode === 201) {
          results.push({
            email: emailAddress,
            status: 'success',
            message: 'Invitation sent successfully'
          });
        } else {
          errors.push({
            email: emailAddress,
            status: 'error',
            message: responseData?.message || 'Failed to send invitation'
          });
        }
      } catch (error) {
        errors.push({
          email: emailAddress,
          status: 'error',
          message: error.message || 'Failed to send invitation'
        });
      }
    }
    
    return res.status(200).json({
      message: `Processed ${emailList.length} invitation(s)`,
      results,
      errors,
      summary: {
        total: emailList.length,
        successful: results.length,
        failed: errors.length
      }
    });
  } catch (error) {
    console.error('Error in teacher invitation:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;