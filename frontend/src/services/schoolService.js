/**
 * School Service
 * 
 * This module provides methods for interacting with the school-related endpoints
 * of the CourseFunnels API.
 */

import apiClient from './apiClient';

/**
 * Get all teachers with optional filtering
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of teacher objects
 */
export const getTeachers = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/teachers', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching teachers:', error);
    return [];
  }
};

/**
 * Get teacher by ID
 * @param {string|number} id - Teacher ID
 * @returns {Promise<Object>} - Teacher object
 */
export const getTeacherById = async (id) => {
  try {
    const response = await apiClient.get(`/school/teachers/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching teacher ${id}:`, error);
    return null;
  }
};

/**
 * Create a new teacher
 * @param {Object} teacherData - Teacher data
 * @returns {Promise<Object>} - Created teacher object
 */
export const createTeacher = async (teacherData) => {
  try {
    const response = await apiClient.post('/school/teachers', teacherData);
    return response.data;
  } catch (error) {
    console.error('Error creating teacher:', error);
    throw error;
  }
};

/**
 * Update an existing teacher
 * @param {string|number} id - Teacher ID
 * @param {Object} teacherData - Updated teacher data
 * @returns {Promise<Object>} - Updated teacher object
 */
export const updateTeacher = async (id, teacherData) => {
  try {
    const response = await apiClient.put(`/school/teachers/${id}`, teacherData);
    return response.data;
  } catch (error) {
    console.error(`Error updating teacher ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a teacher
 * @param {string|number} id - Teacher ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteTeacher = async (id) => {
  try {
    await apiClient.delete(`/school/teachers/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting teacher ${id}:`, error);
    return false;
  }
};

/**
 * Get courses taught by a specific teacher
 * @param {string|number} teacherId - Teacher ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of course objects
 */
export const getCoursesByTeacherId = async (teacherId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/teachers/${teacherId}/courses`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching courses for teacher ${teacherId}:`, error);
    return [];
  }
};

/**
 * Get all students with optional filtering
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of student objects
 */
export const getStudents = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/students', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching students:', error);
    return [];
  }
};

/**
 * Get student by ID
 * @param {string|number} id - Student ID
 * @returns {Promise<Object>} - Student object
 */
export const getStudentById = async (id) => {
  try {
    const response = await apiClient.get(`/school/students/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching student ${id}:`, error);
    return null;
  }
};

/**
 * Create a new student
 * @param {Object} studentData - Student data
 * @returns {Promise<Object>} - Created student object
 */
export const createStudent = async (studentData) => {
  try {
    const response = await apiClient.post('/school/students', studentData);
    return response.data;
  } catch (error) {
    console.error('Error creating student:', error);
    throw error;
  }
};

/**
 * Update an existing student
 * @param {string|number} id - Student ID
 * @param {Object} studentData - Updated student data
 * @returns {Promise<Object>} - Updated student object
 */
export const updateStudent = async (id, studentData) => {
  try {
    const response = await apiClient.put(`/school/students/${id}`, studentData);
    return response.data;
  } catch (error) {
    console.error(`Error updating student ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a student
 * @param {string|number} id - Student ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteStudent = async (id) => {
  try {
    await apiClient.delete(`/school/students/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting student ${id}:`, error);
    return false;
  }
};

/**
 * Update subscription plan
 * @param {string} planId - Plan ID to update to
 * @param {string} billingCycle - Billing cycle ('monthly' or 'yearly')
 * @returns {Promise<Object>} - Updated subscription data
 */
export const updateSubscriptionPlan = async (planId, billingCycle = 'monthly') => {
  try {
    const response = await apiClient.post('/school/subscription/update', { 
      planId, 
      billingCycle 
    });
    return response.data;
  } catch (error) {
    console.error('Error updating subscription plan:', error);
    throw error;
  }
};

/**
 * Get all courses with optional filtering
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of course objects
 */
export const getCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/courses', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    return [];
  }
};

/**
 * Get course by ID
 * @param {string|number} id - Course ID
 * @returns {Promise<Object>} - Course object
 */
export const getCourseById = async (id) => {
  try {
    const response = await apiClient.get(`/school/courses/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching course ${id}:`, error);
    return null;
  }
};

/**
 * Create a new course
 * @param {Object} courseData - Course data
 * @returns {Promise<Object>} - Created course object
 */
export const createCourse = async (courseData) => {
  try {
    const response = await apiClient.post('/school/courses', courseData);
    return response.data;
  } catch (error) {
    console.error('Error creating course:', error);
    throw error;
  }
};

/**
 * Update an existing course
 * @param {string|number} id - Course ID
 * @param {Object} courseData - Updated course data
 * @returns {Promise<Object>} - Updated course object
 */
export const updateCourse = async (id, courseData) => {
  try {
    const response = await apiClient.put(`/school/courses/${id}`, courseData);
    return response.data;
  } catch (error) {
    console.error(`Error updating course ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a course
 * @param {string|number} id - Course ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteCourse = async (id) => {
  try {
    await apiClient.delete(`/school/courses/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting course ${id}:`, error);
    return false;
  }
};

/**
 * Enroll students in a course
 * @param {string|number} courseId - Course ID
 * @param {Array<string|number>} studentIds - Array of student IDs to enroll
 * @returns {Promise<Object>} - Enrollment result
 */
export const enrollStudentsInCourse = async (courseId, studentIds) => {
  try {
    const response = await apiClient.post(`/school/courses/${courseId}/enroll`, { studentIds });
    return response.data;
  } catch (error) {
    console.error(`Error enrolling students in course ${courseId}:`, error);
    throw error;
  }
};

/**
 * Unenroll students from a course
 * @param {string|number} courseId - Course ID
 * @param {Array<string|number>} studentIds - Array of student IDs to unenroll
 * @returns {Promise<Object>} - Unenrollment result
 */
export const unenrollStudentsFromCourse = async (courseId, studentIds) => {
  try {
    const response = await apiClient.post(`/school/courses/${courseId}/unenroll`, { studentIds });
    return response.data;
  } catch (error) {
    console.error(`Error unenrolling students from course ${courseId}:`, error);
    throw error;
  }
};

/**
 * Get students enrolled in a course
 * @param {string|number} courseId - Course ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of student objects
 */
export const getStudentsByCourseId = async (courseId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/courses/${courseId}/students`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching students for course ${courseId}:`, error);
    return [];
  }
};

/**
 * Get courses a student is enrolled in
 * @param {string|number} studentId - Student ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of course objects
 */
export const getCoursesByStudentId = async (studentId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/students/${studentId}/courses`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching courses for student ${studentId}:`, error);
    return [];
  }
};

/**
 * Approve a course
 * @param {string|number} courseId - Course ID
 * @returns {Promise<Object>} - Updated course object
 */
export const approveCourse = async (courseId) => {
  try {
    const response = await apiClient.post(`/school/courses/${courseId}/approve`);
    return response.data;
  } catch (error) {
    console.error(`Error approving course ${courseId}:`, error);
    throw error;
  }
};

/**
 * Reject a course
 * @param {string|number} courseId - Course ID
 * @param {string} reason - Rejection reason
 * @returns {Promise<Object>} - Updated course object
 */
export const rejectCourse = async (courseId, reason) => {
  try {
    const response = await apiClient.post(`/school/courses/${courseId}/reject`, { reason });
    return response.data;
  } catch (error) {
    console.error(`Error rejecting course ${courseId}:`, error);
    throw error;
  }
};

/**
 * Get all email templates
 * @returns {Promise<Array>} - Array of email template objects
 */
export const getEmailTemplates = async () => {
  try {
    const response = await apiClient.get('/school/email-templates');
    return response.data;
  } catch (error) {
    console.error('Error fetching email templates:', error);
    throw error;
  }
};

/**
 * Get email template by ID
 * @param {string} templateId - Email template ID
 * @returns {Promise<Object>} - Email template object
 */
export const getEmailTemplateById = async (templateId) => {
  try {
    const response = await apiClient.get(`/school/email-templates/${templateId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching email template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Save an email template
 * @param {Object} templateData - Email template data
 * @returns {Promise<Object>} - Saved template object
 */
export const saveEmailTemplate = async (templateData) => {
  try {
    let response;
    if (templateData.id) {
      // Update existing template
      response = await apiClient.put(`/school/email-templates/${templateData.id}`, templateData);
    } else {
      // Create new template
      response = await apiClient.post('/school/email-templates', templateData);
    }
    return response.data;
  } catch (error) {
    console.error('Error saving email template:', error);
    throw error;
  }
};

/**
 * Delete an email template
 * @param {string|number} templateId - Email template ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteEmailTemplate = async (templateId) => {
  try {
    await apiClient.delete(`/school/email-templates/${templateId}`);
    return true;
  } catch (error) {
    console.error(`Error deleting email template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Duplicate an email template
 * @param {string|number} templateId - Email template ID to duplicate
 * @returns {Promise<Object>} - Duplicated template object
 */
export const duplicateEmailTemplate = async (templateId) => {
  try {
    const response = await apiClient.post(`/school/email-templates/${templateId}/duplicate`);
    return response.data;
  } catch (error) {
    console.error(`Error duplicating email template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Get all email campaigns
 * @returns {Promise<Array>} - Array of email campaign objects
 */
export const getEmailCampaigns = async () => {
  try {
    const response = await apiClient.get('/school/email-campaigns');
    return response.data;
  } catch (error) {
    console.error('Error fetching email campaigns:', error);
    throw error;
  }
};

/**
 * Get email campaign by ID
 * @param {string|number} campaignId - Email campaign ID
 * @returns {Promise<Object>} - Campaign object
 */
export const getEmailCampaignById = async (campaignId) => {
  try {
    const response = await apiClient.get(`/school/email-campaigns/${campaignId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching email campaign ${campaignId}:`, error);
    throw error;
  }
};

/**
 * Create a new email campaign
 * @param {Object} campaignData - Email campaign data
 * @returns {Promise<Object>} - Created campaign object
 */
export const createEmailCampaign = async (campaignData) => {
  try {
    const response = await apiClient.post('/school/email-campaigns', campaignData);
    return response.data;
  } catch (error) {
    console.error('Error creating email campaign:', error);
    throw error;
  }
};

/**
 * Update an existing email campaign
 * @param {string|number} campaignId - Email campaign ID
 * @param {Object} campaignData - Updated campaign data
 * @returns {Promise<Object>} - Updated campaign object
 */
export const updateEmailCampaign = async (campaignId, campaignData) => {
  try {
    const response = await apiClient.put(`/school/email-campaigns/${campaignId}`, campaignData);
    return response.data;
  } catch (error) {
    console.error(`Error updating email campaign ${campaignId}:`, error);
    throw error;
  }
};

/**
 * Delete an email campaign
 * @param {string|number} campaignId - Email campaign ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteEmailCampaign = async (campaignId) => {
  try {
    await apiClient.delete(`/school/email-campaigns/${campaignId}`);
    return true;
  } catch (error) {
    console.error(`Error deleting email campaign ${campaignId}:`, error);
    throw error;
  }
};

/**
 * Duplicate an email campaign
 * @param {string|number} campaignId - Email campaign ID to duplicate
 * @returns {Promise<Object>} - Duplicated campaign object
 */
export const duplicateEmailCampaign = async (campaignId) => {
  try {
    const response = await apiClient.post(`/school/email-campaigns/${campaignId}/duplicate`);
    return response.data;
  } catch (error) {
    console.error(`Error duplicating email campaign ${campaignId}:`, error);
    throw error;
  }
};

/**
 * Send an email campaign immediately
 * @param {string|number} campaignId - Email campaign ID to send
 * @returns {Promise<Object>} - Updated campaign object
 */
export const sendEmailCampaign = async (campaignId) => {
  try {
    const response = await apiClient.post(`/school/email-campaigns/${campaignId}/send`);
    return response.data;
  } catch (error) {
    console.error(`Error sending email campaign ${campaignId}:`, error);
    throw error;
  }
};

/**
 * Get all email providers
 * @returns {Promise<Array>} - Array of email provider objects
 */
export const getEmailProviders = async () => {
  try {
    const response = await apiClient.get('/school/email-providers');
    return response.data;
  } catch (error) {
    console.error('Error fetching email providers:', error);
    throw error;
  }
};

/**
 * Test connection to an email provider
 * @param {string|number} providerId - Email provider ID to test
 * @returns {Promise<Object>} - Test result object with isVerified status
 */
export const testEmailProvider = async (providerId) => {
  try {
    const response = await apiClient.post(`/school/email-providers/${providerId}/test`);
    return response.data;
  } catch (error) {
    console.error(`Error testing email provider ${providerId}:`, error);
    throw error;
  }
};

/**
 * Create a new email provider
 * @param {Object} providerData - Email provider data
 * @returns {Promise<Object>} - Created provider object
 */
export const createEmailProvider = async (providerData) => {
  try {
    const response = await apiClient.post('/school/email-providers', providerData);
    return response.data;
  } catch (error) {
    console.error('Error creating email provider:', error);
    throw error;
  }
};

/**
 * Update an existing email provider
 * @param {string|number} providerId - Email provider ID
 * @param {Object} providerData - Updated provider data
 * @returns {Promise<Object>} - Updated provider object
 */
export const updateEmailProvider = async (providerId, providerData) => {
  try {
    const response = await apiClient.put(`/school/email-providers/${providerId}`, providerData);
    return response.data;
  } catch (error) {
    console.error(`Error updating email provider ${providerId}:`, error);
    throw error;
  }
};

/**
 * Delete an email provider
 * @param {string|number} providerId - Email provider ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteEmailProvider = async (providerId) => {
  try {
    await apiClient.delete(`/school/email-providers/${providerId}`);
    return true;
  } catch (error) {
    console.error(`Error deleting email provider ${providerId}:`, error);
    throw error;
  }
};

/**
 * Get email marketing dashboard data (summary of providers, campaigns, templates)
 * @returns {Promise<Object>} - Dashboard data object
 */
export const getEmailMarketingDashboardData = async () => {
  try {
    const response = await apiClient.get('/school/email-marketing/dashboard');
    return response.data;
  } catch (error) {
    console.error('Error fetching email marketing dashboard data:', error);
    throw error;
  }
};

// This function already exists above, so we don't need to redefine it

/**
 * Get subscriber lists for a specific email provider
 * @param {string} providerId - Email provider ID
 * @returns {Promise<Array>} - Array of subscriber list objects
 */
export const getProviderLists = async (providerId) => {
  try {
    const response = await apiClient.get(`/school/email-providers/${providerId}/lists`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching lists for provider ${providerId}:`, error);
    throw error;
  }
};

/**
 * Send a test email for a campaign
 * @param {string} campaignId - Email campaign ID
 * @param {Object} testData - Test email data
 * @param {string} testData.email - Email address to send test to
 * @returns {Promise<Object>} - Test result
 */
export const sendCampaignTestEmail = async (campaignId, testData) => {
  try {
    const response = await apiClient.post(`/school/email-campaigns/${campaignId}/test`, testData);
    return response.data;
  } catch (error) {
    console.error(`Error sending test email for campaign ${campaignId}:`, error);
    throw error;
  }
};

/**
 * Get email sending history
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of email history objects
 */
export const getEmailHistory = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/email-history', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching email history:', error);
    throw error;
  }
};

/**
 * Send a test email using a template
 * @param {string|number} templateId - Email template ID or null for default template
 * @param {Object} options - Additional options for the test email
 * @returns {Promise<Object>} - Result object
 */
export const sendTestEmail = async (templateId, options = {}) => {
  try {
    let response;
    
    if (templateId) {
      // Send test email with specific template
      response = await apiClient.post(`/school/email-templates/${templateId}/test`, options);
    } else {
      // Send test email with default template or current settings
      response = await apiClient.post('/school/email/test', { templateId, ...options });
    }
    
    return response.data;
  } catch (error) {
    console.error('Error sending test email:', error);
    throw error;
  }
};

/**
 * Get email settings
 * @returns {Promise<Object>} - Email settings object
 */
export const getEmailSettings = async () => {
  try {
    const response = await apiClient.get('/school/email/settings');
    return response.data;
  } catch (error) {
    console.error('Error fetching email settings:', error);
    throw error;
  }
};

/**
 * Update email settings
 * @param {Object} settings - Email settings object
 * @returns {Promise<Object>} - Updated settings object
 */
export const updateEmailSettings = async (settings) => {
  try {
    const response = await apiClient.put('/school/email/settings', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating email settings:', error);
    throw error;
  }
};



/**
 * Create a new calendar event
 * @param {Object} eventData - Event data object
 * @returns {Promise<Object>} - Created event object
 */
export const createSchoolEvent = async (eventData) => {
  try {
    const response = await apiClient.post('/school/calendar/events', eventData);
    return response.data;
  } catch (error) {
    console.error('Error creating school event:', error);
    throw error;
  }
};

/**
 * Update an existing calendar event
 * @param {string|number} eventId - Event ID
 * @param {Object} eventData - Updated event data
 * @returns {Promise<Object>} - Updated event object
 */
export const updateSchoolEvent = async (eventId, eventData) => {
  try {
    const response = await apiClient.put(`/school/calendar/events/${eventId}`, eventData);
    return response.data;
  } catch (error) {
    console.error('Error updating school event:', error);
    throw error;
  }
};

/**
 * Delete a calendar event
 * @param {string|number} eventId - Event ID
 * @returns {Promise<Object>} - Result object
 */
export const deleteSchoolEvent = async (eventId) => {
  try {
    const response = await apiClient.delete(`/school/calendar/events/${eventId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting school event:', error);
    throw error;
  }
};

/**
 * Get all batch jobs
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of batch job objects
 */
export const getBatchJobs = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/batch-jobs', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching batch jobs:', error);
    throw error;
  }
};

/**
 * Get batch job details by ID
 * @param {string|number} jobId - Batch job ID
 * @returns {Promise<Object>} - Batch job object with details
 */
export const getBatchJobDetails = async (jobId) => {
  try {
    const response = await apiClient.get(`/school/batch-jobs/${jobId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching batch job details for ${jobId}:`, error);
    throw error;
  }
};

/**
 * Retry a failed batch job
 * @param {string|number} jobId - Batch job ID
 * @returns {Promise<Object>} - Updated batch job object
 */
export const retryBatchJob = async (jobId) => {
  try {
    const response = await apiClient.post(`/school/batch-jobs/${jobId}/retry`);
    return response.data;
  } catch (error) {
    console.error(`Error retrying batch job ${jobId}:`, error);
    throw error;
  }
};

/**
 * Delete a batch job
 * @param {string|number} jobId - Batch job ID
 * @returns {Promise<Object>} - Result object
 */
export const deleteBatchJob = async (jobId) => {
  try {
    const response = await apiClient.delete(`/school/batch-jobs/${jobId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting batch job ${jobId}:`, error);
    throw error;
  }
};

/**
 * Download batch job results
 * @param {string|number} jobId - Batch job ID
 * @returns {Promise<Blob>} - File blob for download
 */
export const downloadBatchJobResults = async (jobId) => {
  try {
    const response = await apiClient.get(`/school/batch-jobs/${jobId}/download`, {
      responseType: 'blob'
    });
    
    // Create a download link and trigger it
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `batch-job-${jobId}-results.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return response.data;
  } catch (error) {
    console.error(`Error downloading batch job results for ${jobId}:`, error);
    throw error;
  }
};

/**
 * Process a bulk enrollment CSV file
 * @param {File} file - CSV file object
 * @returns {Promise<Object>} - Processing result with parsed data
 */
export const processBulkEnrollmentCsv = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/school/enrollments/process-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error processing bulk enrollment CSV:', error);
    throw error;
  }
};

/**
 * Get pending courses awaiting approval
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of pending course objects
 */
export const getPendingCourses = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/courses/pending', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching pending courses:', error);
    return [];
  }
};

/**
 * Get school information
 * @returns {Promise<Object>} - School information object
 */
export const getSchoolInfo = async () => {
  try {
    const response = await apiClient.get('/school/info');
    return response;
  } catch (error) {
    console.error('Error fetching school information:', error);
    return null;
  }
};

/**
 * Get event templates
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of event template objects
 */
export const getEventTemplates = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/calendar/templates', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching event templates:', error);
    throw error;
  }
};

/**
 * Create a new event template
 * @param {Object} templateData - Template data
 * @returns {Promise<Object>} - Created template object
 */
export const createEventTemplate = async (templateData) => {
  try {
    const response = await apiClient.post('/school/calendar/templates', templateData);
    return response.data;
  } catch (error) {
    console.error('Error creating event template:', error);
    throw error;
  }
};

/**
 * Update an existing event template
 * @param {string|number} templateId - Template ID
 * @param {Object} templateData - Updated template data
 * @returns {Promise<Object>} - Updated template object
 */
export const updateEventTemplate = async (templateId, templateData) => {
  try {
    const response = await apiClient.put(`/school/calendar/templates/${templateId}`, templateData);
    return response.data;
  } catch (error) {
    console.error(`Error updating event template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Delete an event template
 * @param {string|number} templateId - Template ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteEventTemplate = async (templateId) => {
  try {
    const response = await apiClient.delete(`/school/calendar/templates/${templateId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting event template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Duplicate an event template
 * @param {string|number} templateId - Template ID to duplicate
 * @returns {Promise<Object>} - Duplicated template object
 */
export const duplicateEventTemplate = async (templateId) => {
  try {
    const response = await apiClient.post(`/school/calendar/templates/${templateId}/duplicate`);
    return response.data;
  } catch (error) {
    console.error(`Error duplicating event template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Get school events for attendance tracking
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Array>} - Array of event objects
 */
export const getAttendanceEvents = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/attendance/events', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching attendance events:', error);
    throw error;
  }
};

/**
 * Get students for attendance tracking
 * @param {Object} params - Query parameters (class, group, etc.)
 * @returns {Promise<Array>} - Array of student objects
 */
export const getAttendanceStudents = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/attendance/students', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching students for attendance:', error);
    throw error;
  }
};

/**
 * Get attendance records for a specific event
 * @param {string|number} eventId - Event ID
 * @param {Object} params - Query parameters (filters, pagination, etc.)
 * @returns {Promise<Array>} - Array of attendance record objects
 */
export const getAttendanceRecords = async (eventId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/attendance/records/${eventId}`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching attendance records for event ${eventId}:`, error);
    throw error;
  }
};

/**
 * Update attendance status for a student
 * @param {string|number} recordId - Attendance record ID
 * @param {Object} data - Updated attendance data
 * @returns {Promise<Object>} - Updated attendance record
 */
export const updateAttendanceStatus = async (recordId, data) => {
  try {
    const response = await apiClient.put(`/school/attendance/records/${recordId}`, data);
    return response.data;
  } catch (error) {
    console.error(`Error updating attendance record ${recordId}:`, error);
    throw error;
  }
};

/**
 * Update attendance notes for a student
 * @param {string|number} recordId - Attendance record ID
 * @param {string} notes - Notes text
 * @returns {Promise<Object>} - Updated attendance record
 */
export const updateAttendanceNotes = async (recordId, notes) => {
  try {
    const response = await apiClient.put(`/school/attendance/records/${recordId}/notes`, { notes });
    return response.data;
  } catch (error) {
    console.error(`Error updating attendance notes for record ${recordId}:`, error);
    throw error;
  }
};

/**
 * Bulk update attendance status for multiple students
 * @param {string|number} eventId - Event ID
 * @param {Array<string|number>} studentIds - Array of student IDs
 * @param {string} status - New status ('present', 'absent', 'late')
 * @returns {Promise<Object>} - Result of bulk update
 */
export const bulkUpdateAttendanceStatus = async (eventId, studentIds, status) => {
  try {
    const response = await apiClient.put(`/school/attendance/bulk-update/${eventId}`, {
      studentIds,
      status
    });
    return response.data;
  } catch (error) {
    console.error(`Error bulk updating attendance for event ${eventId}:`, error);
    throw error;
  }
};

/**
 * Export attendance report
 * @param {Object} options - Export options (format, date range, etc.)
 * @returns {Promise<Blob>} - Report file blob
 */
export const exportAttendanceReport = async (options) => {
  try {
    const response = await apiClient.post('/school/attendance/export', options, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    console.error('Error exporting attendance report:', error);
    throw error;
  }
};

/**
 * Connect to a specific integration
 * @param {string} integration - Integration identifier
 * @param {Object} connectionData - Data required for connection
 * @returns {Promise<Object>} - Connection result
 */
export const connectIntegration = async (integration, connectionData) => {
  try {
    const response = await apiClient.post(`/school/integrations/${integration}/connect`, connectionData);
    return response.data;
  } catch (error) {
    console.error(`Error connecting to ${integration}:`, error);
    throw error;
  }
};

/**
 * Disconnect from a specific integration
 * @param {string} integration - Integration identifier
 * @returns {Promise<Object>} - Disconnection result
 */
export const disconnectIntegration = async (integration) => {
  try {
    const response = await apiClient.post(`/school/integrations/${integration}/disconnect`);
    return response.data;
  } catch (error) {
    console.error(`Error disconnecting from ${integration}:`, error);
    throw error;
  }
};

/**
 * Sync data with a specific integration
 * @param {string} integration - Integration identifier
 * @param {Object} syncOptions - Options for sync operation
 * @returns {Promise<Object>} - Sync result
 */
export const syncIntegration = async (integration, syncOptions = {}) => {
  try {
    const response = await apiClient.post(`/school/integrations/${integration}/sync`, syncOptions);
    return response.data;
  } catch (error) {
    console.error(`Error syncing with ${integration}:`, error);
    throw error;
  }
};

/**
 * Get school calendar events
 * @param {Object} params - Query parameters (date range, filters, etc.)
 * @returns {Promise<Array>} - Array of event objects
 */
export const getSchoolEvents = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/calendar/events', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching school events:', error);
    throw error;
  }
};

/**
 * Get classmates of a student
 * @param {string|number} studentId - Student ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of student objects
 */
export const getClassmates = async (studentId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/students/${studentId}/classmates`, { params });
    return response;
  } catch (error) {
    console.error(`Error fetching classmates for student ${studentId}:`, error);
    return { data: [] };
  }
};

/**
 * Invite teachers via email
 * @param {Object} inviteData - Invitation data
 * @param {Array<string>} inviteData.emails - Array of email addresses to invite
 * @param {string} inviteData.departmentId - Department ID (optional)
 * @param {string} inviteData.customMessage - Custom invitation message (optional)
 * @returns {Promise<Object>} - Invitation result
 */
export const inviteTeachers = async (inviteData) => {
  try {
    const response = await apiClient.post('/school-admin/teachers/invite', inviteData);
    return response.data;
  } catch (error) {
    console.error('Error inviting teachers:', error);
    throw error;
  }
};

/**
 * Process a CSV file containing teacher information for bulk invitation
 * @param {FormData} formData - Form data containing the CSV file
 * @returns {Promise<Object>} - Processing result
 */
export const processTeacherInviteCsv = async (formData) => {
  try {
    const response = await apiClient.post('/school-admin/teachers/invite/csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error processing teacher invite CSV:', error);
    throw error;
  }
};

/**
 * Get all departments
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of department objects
 */
export const getDepartments = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/departments', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching departments:', error);
    return [];
  }
};

/**
 * Create a new department
 * 
 * @param {Object} departmentData - Department data
 * @param {string} departmentData.name - Department name
 * @param {string} departmentData.description - Department description (optional)
 * @returns {Promise<Object>} - Created department object
 */
export const createDepartment = async (departmentData) => {
  try {
    const response = await apiClient.post('/school/departments', departmentData);
    return response.data;
  } catch (error) {
    console.error('Error creating department:', error);
    throw error;
  }
};

/**
 * Update a department
 * 
 * @param {string} departmentId - Department ID
 * @param {Object} departmentData - Department data
 * @param {string} departmentData.name - Department name
 * @param {string} departmentData.description - Department description (optional)
 * @returns {Promise<Object>} - Updated department object
 */
export const updateDepartment = async (departmentId, departmentData) => {
  try {
    const response = await apiClient.put(`/school/departments/${departmentId}`, departmentData);
    return response.data;
  } catch (error) {
    console.error('Error updating department:', error);
    throw error;
  }
};

/**
 * Delete a department
 * 
 * @param {string} departmentId - Department ID
 * @returns {Promise<Object>} - Response object
 */
export const deleteDepartment = async (departmentId) => {
  try {
    const response = await apiClient.delete(`/school/departments/${departmentId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting department:', error);
    throw error;
  }
};

/**
 * Get subscription information
 * @returns {Promise<Object>} - Subscription data
 */
export const getSubscriptionInfo = async () => {
  try {
    const response = await apiClient.get('/school/subscription');
    return response.data;
  } catch (error) {
    console.error('Error fetching subscription information:', error);
    throw error;
  }
};

/**
 * Get available subscription plans
 * @returns {Promise<Array>} - Array of subscription plan objects
 */
export const getSubscriptionPlans = async () => {
  try {
    const response = await apiClient.get('/school/subscription/plans');
    return response.data;
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    return [];
  }
};

/**
 * Change subscription plan
 * @param {string} planId - ID of the plan to change to
 * @returns {Promise<Object>} - Updated subscription data
 */
export const changeSubscriptionPlan = async (planId) => {
  try {
    const response = await apiClient.post('/school/subscription/change-plan', { planId });
    return response.data;
  } catch (error) {
    console.error('Error changing subscription plan:', error);
    throw error;
  }
};

/**
 * Get billing history
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of billing history objects
 */
export const getBillingHistory = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/subscription/billing-history', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching billing history:', error);
    return [];
  }
};

/**
 * Update payment method
 * @param {Object} paymentData - Payment method data
 * @returns {Promise<Object>} - Updated payment method data
 */
export const updatePaymentMethod = async (paymentData) => {
  try {
    const response = await apiClient.post('/school/billing/payment-method', paymentData);
    return response.data;
  } catch (error) {
    console.error('Error updating payment method:', error);
    throw error;
  }
};



/**
 * Download batch job results
 * @param {string|number} jobId - Batch job ID
 * @returns {Promise<Blob>} - File blob for download
 */
/**
 * Download invoice PDF
 * @param {string} invoiceId - ID of the invoice to download
 * @returns {Promise<Blob>} - PDF blob for download
 */
export const downloadInvoice = async (invoiceId) => {
  try {
    const response = await apiClient.get(`/school/subscription/invoice/${invoiceId}`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    console.error('Error downloading invoice:', error);
    throw error;
  }
};

/**
 * Get school settings
 * @returns {Promise<Object>} - School settings data
 */
export const getSchoolSettings = async () => {
  try {
    const response = await apiClient.get('/school/settings');
    return response.data;
  } catch (error) {
    console.error('Error fetching school settings:', error);
    throw error;
  }
};

/**
 * Update school profile settings
 * @param {Object} profileData - School profile data
 * @returns {Promise<Object>} - Updated school profile data
 */
export const updateSchoolProfile = async (profileData) => {
  try {
    const response = await apiClient.put('/school/settings/profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error updating school profile:', error);
    throw error;
  }
};

/**
 * Update school branding settings
 * @param {Object} brandingData - School branding data
 * @returns {Promise<Object>} - Updated school branding data
 */
export const updateSchoolBranding = async (brandingData) => {
  try {
    const response = await apiClient.put('/school/settings/branding', brandingData);
    return response.data;
  } catch (error) {
    console.error('Error updating school branding:', error);
    throw error;
  }
};

/**
 * Update notification preferences
 * @param {Object} notificationPreferences - Notification preferences data
 * @returns {Promise<Object>} - Updated notification preferences
 */
export const updateNotificationPreferences = async (notificationPreferences) => {
  try {
    const response = await apiClient.put('/school/settings/notifications', notificationPreferences);
    return response.data;
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    throw error;
  }
};

/**
 * Update integration settings
 * @param {Object} integrationData - Integration settings data
 * @returns {Promise<Object>} - Updated integration settings
 */
export const updateIntegrationSettings = async (integrationData) => {
  try {
    const response = await apiClient.put('/school/settings/integrations', integrationData);
    return response.data;
  } catch (error) {
    console.error('Error updating integration settings:', error);
    throw error;
  }
};

/**
 * Get all teacher resources
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of resource objects
 */
export const getTeacherResources = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/resources', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher resources:', error);
    return [];
  }
};

/**
 * Upload a teacher resource
 * @param {FormData} formData - Form data containing the resource file and metadata
 * @returns {Promise<Object>} - Uploaded resource data
 */
export const uploadTeacherResource = async (formData) => {
  try {
    const response = await apiClient.post('/school/resources', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading teacher resource:', error);
    throw error;
  }
};

/**
 * Delete a teacher resource
 * @param {string} resourceId - ID of the resource to delete
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteTeacherResource = async (resourceId) => {
  try {
    const response = await apiClient.delete(`/school/resources/${resourceId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting teacher resource ${resourceId}:`, error);
    throw error;
  }
};

/**
 * Get teacher seats information including usage and available seats
 * @returns {Promise<Object>} - Teacher seats information
 */
export const getTeacherSeats = async () => {
  try {
    const response = await apiClient.get('/school/subscription/teacher-seats');
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher seats information:', error);
    throw error;
  }
};

// Note: getTeachers is already defined at the top of the file

/**
 * Remove a teacher from the school
 * @param {string} teacherId - ID of the teacher to remove
 * @returns {Promise<Object>} - Removal result
 */
export const removeTeacher = async (teacherId) => {
  try {
    const response = await apiClient.delete(`/school/teachers/${teacherId}`);
    return response.data;
  } catch (error) {
    console.error(`Error removing teacher ${teacherId}:`, error);
    throw error;
  }
};

/**
 * Upgrade teacher seats subscription
 * @param {Object} upgradeData - Upgrade data
 * @param {number} upgradeData.additionalSeats - Number of additional seats to purchase
 * @returns {Promise<Object>} - Updated subscription information
 */
export const upgradeTeacherSeats = async (upgradeData) => {
  try {
    const response = await apiClient.post('/school/subscription/upgrade-seats', upgradeData);
    return response.data;
  } catch (error) {
    console.error('Error upgrading teacher seats:', error);
    throw error;
  }
};

/**
 * Update a teacher resource
 * @param {string} resourceId - ID of the resource to update
 * @param {Object} resourceData - Updated resource data
 * @returns {Promise<Object>} - Updated resource data
 */
export const updateTeacherResource = async (resourceId, resourceData) => {
  try {
    const response = await apiClient.put(`/school/resources/${resourceId}`, resourceData);
    return response.data;
  } catch (error) {
    console.error(`Error updating teacher resource ${resourceId}:`, error);
    throw error;
  }
};

/**
 * Get all users for resource sharing
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of user objects
 */
export const getUsersForResourceSharing = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/users/resource-sharing', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching users for resource sharing:', error);
    return [];
  }
};

/**
 * Get school analytics data
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - Analytics data object
 */
export const getSchoolAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/school/analytics', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching school analytics:', error);
    return null;
  }
};

/**
 * Get revenue analytics data
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - Revenue analytics data
 */
export const getRevenueAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/school/analytics/revenue', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    return null;
  }
};

/**
 * Get engagement analytics data
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - Engagement analytics data
 */
export const getEngagementAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/school/analytics/engagement', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching engagement analytics:', error);
    return null;
  }
};

/**
 * Get teacher performance analytics data
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - Teacher performance analytics data
 */
export const getTeacherPerformanceAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/school/analytics/teachers', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher performance analytics:', error);
    return null;
  }
};

/**
 * Get course popularity analytics data
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - Course popularity analytics data
 */
export const getCoursePopularityAnalytics = async (params = {}) => {
  try {
    const response = await apiClient.get('/api/school/analytics/courses', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching course popularity analytics:', error);
    return null;
  }
};

/**
 * Export analytics report
 * @param {Object} params - Export parameters (format, timeframe, filters, etc.)
 * @returns {Promise<Object>} - Export result with download URL or file data
 */
export const exportAnalyticsReport = async (params = {}) => {
  try {
    const response = await apiClient.post('/api/school/analytics/export', params, {
      responseType: params.format === 'pdf' ? 'blob' : 'json'
    });
    return response.data;
  } catch (error) {
    console.error('Error exporting analytics report:', error);
    throw error;
  }
};

/**
 * Get school dashboard statistics
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - School dashboard statistics
 */
export const getSchoolStats = async (params = {}) => {
  try {
    const response = await apiClient.get('/school-admin/dashboard', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching school stats:', error);
    return {
      overview: {
        teacherCount: 0,
        studentCount: 0,
        courseCount: 0,
        pendingInvitations: 0
      },
      recentActivity: {
        teachers: [],
        courses: []
      },
      subscription: {
        currentTeachers: 0,
        maxTeachers: 10,
        currentStudents: 0,
        maxStudents: 100,
        currentCourses: 0,
        maxCourses: 50,
        storageUsed: 0,
        maxStorage: 1000
      }
    };
  }
};

/**
 * Get recent activity for school dashboard
 * @param {Object} params - Query parameters (limit, offset, etc.)
 * @returns {Promise<Object>} - Recent activity data
 */
export const getRecentActivity = async (params = {}) => {
  try {
    const response = await apiClient.get('/school-admin/analytics', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return {
       teachers: {
         growth: { current: 0, previous: 0, percentage: 0 }
       },
       students: {
         growth: { current: 0, previous: 0, percentage: 0 }
       },
       courses: {
         growth: { current: 0, previous: 0, percentage: 0 },
         topPerforming: []
       }
     };
   }
 };

/**
 * Get instructor by ID (alias for getTeacherById)
 * @param {string|number} id - Instructor ID
 * @returns {Promise<Object>} - Instructor object
 */
export const getInstructorById = async (id) => {
  try {
    const response = await apiClient.get(`/school/instructors/${id}`);
    return response;
  } catch (error) {
    console.error(`Error fetching instructor ${id}:`, error);
    return null;
  }
};

/**
 * Get courses taught by a specific instructor
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Object>} - Courses data
 */
export const getInstructorCourses = async (instructorId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/instructors/${instructorId}/courses`, { params });
    return response;
  } catch (error) {
    console.error(`Error fetching courses for instructor ${instructorId}:`, error);
    return {
      data: []
    };
  }
};

/**
 * Get instructor statistics
 * @param {string|number} instructorId - Instructor ID
 * @param {Object} params - Query parameters (timeframe, filters, etc.)
 * @returns {Promise<Object>} - Instructor statistics
 */
export const getInstructorStats = async (instructorId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/instructors/${instructorId}/stats`, { params });
    return response;
  } catch (error) {
    console.error(`Error fetching stats for instructor ${instructorId}:`, error);
    return {
      data: {
        totalCourses: 0,
        totalStudents: 0,
        averageRating: 0,
        totalRevenue: 0,
        completionRate: 0,
        activeEnrollments: 0
      }
    };
  }
};

/**
 * Update instructor status
 * @param {string|number} instructorId - Instructor ID
 * @param {string} status - New status (active, inactive, suspended)
 * @returns {Promise<Object>} - Updated instructor object
 */
export const updateInstructorStatus = async (instructorId, status) => {
  try {
    const response = await apiClient.patch(`/school/instructors/${instructorId}/status`, { status });
    return response.data;
  } catch (error) {
    console.error(`Error updating instructor ${instructorId} status:`, error);
    throw error;
  }
};

/**
 * Verify a certificate by ID or QR code
 * @param {Object} params - Certificate verification parameters
 * @param {string} params.certificateId - Certificate ID to verify
 * @param {string} params.method - Verification method ('id' or 'qrcode')
 * @param {string} params.qrCodeData - QR code data (if method is 'qrcode')
 * @returns {Promise<Object>} - Certificate verification result
 */
export const verifyCertificate = async (params = {}) => {
  try {
    const response = await apiClient.post('/school/certificates/verify', params);
    return response.data;
  } catch (error) {
    console.error('Error verifying certificate:', error);
    throw error;
  }
};

/**
 * Get certificate verification history
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Number of records to return
 * @param {number} params.offset - Offset for pagination
 * @returns {Promise<Array>} - Certificate verification history
 */
export const getCertificateVerificationHistory = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/certificates/verification-history', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching certificate verification history:', error);
    return [];
  }
};

/**
 * Generate certificates in bulk
 * @param {Object} params - Bulk generation parameters
 * @param {string} params.courseId - Course ID to generate certificates for
 * @param {Array<string>} params.studentIds - Optional list of student IDs (if not provided, generates for all course students)
 * @param {string} params.templateId - Certificate template ID
 * @returns {Promise<Object>} - Bulk generation result
 */
export const generateBulkCertificates = async (params = {}) => {
  try {
    const response = await apiClient.post('/school/certificates/bulk-generate', params);
    return response.data;
  } catch (error) {
    console.error('Error generating bulk certificates:', error);
    throw error;
  }
};

/**
 * Get certificate templates
 * @param {Object} params - Query parameters
 * @returns {Promise<Array>} - Certificate templates
 */
export const getCertificateTemplates = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/certificates/templates', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching certificate templates:', error);
    return [];
  }
};

/**
 * Create a new certificate template
 * @param {Object} templateData - Template data
 * @returns {Promise<Object>} - Created template
 */
export const createCertificateTemplate = async (templateData) => {
  try {
    const response = await apiClient.post('/school/certificates/templates', templateData);
    return response.data;
  } catch (error) {
    console.error('Error creating certificate template:', error);
    throw error;
  }
};

/**
 * Update an existing certificate template
 * @param {string} templateId - Template ID
 * @param {Object} templateData - Updated template data
 * @returns {Promise<Object>} - Updated template
 */
export const updateCertificateTemplate = async (templateId, templateData) => {
  try {
    const response = await apiClient.put(`/school/certificates/templates/${templateId}`, templateData);
    return response.data;
  } catch (error) {
    console.error('Error updating certificate template:', error);
    throw error;
  }
};

/**
 * Delete a certificate template
 * @param {string} templateId - Template ID
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteCertificateTemplate = async (templateId) => {
  try {
    const response = await apiClient.delete(`/school/certificates/templates/${templateId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting certificate template:', error);
    throw error;
  }
};

/**
 * Duplicate a certificate template
 * @param {string} templateId - Template ID to duplicate
 * @param {Object} params - Additional parameters (e.g., new name)
 * @returns {Promise<Object>} - Duplicated template
 */
export const duplicateCertificateTemplate = async (templateId, params = {}) => {
  try {
    const response = await apiClient.post(`/school/certificates/templates/${templateId}/duplicate`, params);
    return response.data;
  } catch (error) {
    console.error('Error duplicating certificate template:', error);
    throw error;
  }
};

/**
 * Get all reports
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Object>} - Reports data with pagination info
 */
export const getReports = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/reports', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching reports:', error);
    return { data: [], total: 0, page: 1, limit: 10 };
  }
};

/**
 * Generate a new report
 * @param {Object} reportData - Report configuration data
 * @returns {Promise<Object>} - Generated report object
 */
export const generateReport = async (reportData) => {
  try {
    const response = await apiClient.post('/school/reports/generate', reportData);
    return response.data;
  } catch (error) {
    console.error('Error generating report:', error);
    throw error;
  }
};

/**
 * Delete a report
 * @param {string|number} reportId - Report ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteReport = async (reportId) => {
  try {
    await apiClient.delete(`/school/reports/${reportId}`);
    return true;
  } catch (error) {
    console.error(`Error deleting report ${reportId}:`, error);
    throw error;
  }
};

/**
 * Download a report file
 * @param {string|number} reportId - Report ID
 * @returns {Promise<Blob>} - Report file blob
 */
export const downloadReport = async (reportId) => {
  try {
    const response = await apiClient.get(`/school/reports/${reportId}/download`, {
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    
    // Get filename from response headers or use default
    const contentDisposition = response.headers['content-disposition'];
    let filename = 'report.pdf';
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }
    
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return response.data;
  } catch (error) {
    console.error(`Error downloading report ${reportId}:`, error);
    throw error;
  }
};

// ===== NOTIFICATION MANAGEMENT =====

/**
 * Get all notifications
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of notification objects
 */
export const getNotifications = async (params = {}) => {
  try {
    const response = await apiClient.get('/school/notifications', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
};

/**
 * Create a new notification
 * @param {Object} notificationData - Notification data
 * @returns {Promise<Object>} - Created notification object
 */
export const createNotification = async (notificationData) => {
  try {
    const response = await apiClient.post('/school/notifications', notificationData);
    return response.data;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Update an existing notification
 * @param {string|number} id - Notification ID
 * @param {Object} notificationData - Updated notification data
 * @returns {Promise<Object>} - Updated notification object
 */
export const updateNotification = async (id, notificationData) => {
  try {
    const response = await apiClient.put(`/school/notifications/${id}`, notificationData);
    return response.data;
  } catch (error) {
    console.error(`Error updating notification ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a notification
 * @param {string|number} id - Notification ID
 * @returns {Promise<boolean>} - Success status
 */
export const deleteNotification = async (id) => {
  try {
    await apiClient.delete(`/school/notifications/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting notification ${id}:`, error);
    return false;
  }
};

/**
 * Send a notification
 * @param {string|number} id - Notification ID
 * @param {Object} sendData - Send configuration data
 * @returns {Promise<Object>} - Send result
 */
export const sendNotification = async (id, sendData = {}) => {
  try {
    const response = await apiClient.post(`/school/notifications/${id}/send`, sendData);
    return response.data;
  } catch (error) {
    console.error(`Error sending notification ${id}:`, error);
    throw error;
  }
};

// ===== SCHOOL SETTINGS =====

/**
 * Update school settings
 * @param {Object} settingsData - Updated settings data
 * @returns {Promise<Object>} - Updated settings object
 */
export const updateSchoolSettings = async (settingsData) => {
  try {
    const response = await apiClient.put('/school/settings', settingsData);
    return response.data;
  } catch (error) {
    console.error('Error updating school settings:', error);
    throw error;
  }
};

// ===== STUDENT COURSE MANAGEMENT =====

/**
 * Get courses for a specific student
 * @param {string|number} studentId - Student ID
 * @param {Object} params - Query parameters (pagination, filters, etc.)
 * @returns {Promise<Array>} - Array of course objects
 */
export const getStudentCourses = async (studentId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/students/${studentId}/courses`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching courses for student ${studentId}:`, error);
    return [];
  }
};

/**
 * Update student status
 * @param {string|number} studentId - Student ID
 * @param {Object} statusData - Status update data
 * @returns {Promise<Object>} - Updated student object
 */
export const updateStudentStatus = async (studentId, statusData) => {
  try {
    const response = await apiClient.patch(`/school/students/${studentId}/status`, statusData);
    return response.data;
  } catch (error) {
    console.error(`Error updating student status ${studentId}:`, error);
    throw error;
  }
};

/**
 * Get student progress
 * @param {string|number} studentId - Student ID
 * @param {Object} params - Query parameters (course filters, etc.)
 * @returns {Promise<Object>} - Student progress data
 */
export const getStudentProgress = async (studentId, params = {}) => {
  try {
    const response = await apiClient.get(`/school/students/${studentId}/progress`, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching student progress ${studentId}:`, error);
    return {};
  }
};
