import axios from 'axios';

class CommunicationService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for auth
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Retry mechanism for failed requests
  async retryRequest(requestFn, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  }

  // ==================== ANNOUNCEMENTS ====================

  // Get all announcements for instructor
  async getAnnouncements(instructorId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/api/instructor/communication/announcements`, {
        params: filters
      });
      return response.data;
    });
  }

  // Get instructor's courses for announcement targeting
  async getInstructorCourses(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/api/courses`, {
        params: { instructor: instructorId }
      });
      return response.data;
    });
  }

  // Create new announcement
  async createAnnouncement(instructorId, announcementData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/api/instructor/communication/announcements`, announcementData);
      return response.data;
    });
  }

  // Update announcement
  async updateAnnouncement(instructorId, announcementId, announcementData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/api/instructor/communication/announcements/${announcementId}`, announcementData);
      return response.data;
    });
  }

  // Delete announcement
  async deleteAnnouncement(instructorId, announcementId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/api/instructor/communication/announcements/${announcementId}`);
      return response.data;
    });
  }

  // Publish announcement
  async publishAnnouncement(instructorId, announcementId) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/api/instructor/communication/announcements/${announcementId}/send`);
      return response.data;
    });
  }

  // Get announcement analytics
  async getAnnouncementAnalytics(instructorId, announcementId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/announcements/${announcementId}/analytics`);
      return response.data;
    });
  }

  // ==================== MESSAGING SYSTEM ====================

  // Get conversations for instructor
  async getConversations(instructorId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/conversations`, {
        params: filters
      });
      return response.data;
    });
  }

  // Get conversation messages
  async getConversationMessages(conversationId, page = 1, limit = 50) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/conversations/${conversationId}/messages`, {
        params: { page, limit }
      });
      return response.data;
    });
  }

  // Send message
  async sendMessage(conversationId, messageData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/conversations/${conversationId}/messages`, messageData);
      return response.data;
    });
  }

  // Create new conversation
  async createConversation(instructorId, conversationData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructors/${instructorId}/conversations`, conversationData);
      return response.data;
    });
  }

  // Mark conversation as read
  async markConversationAsRead(conversationId) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/conversations/${conversationId}/mark-read`);
      return response.data;
    });
  }

  // Archive conversation
  async archiveConversation(conversationId) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/conversations/${conversationId}/archive`);
      return response.data;
    });
  }

  // ==================== BULK MESSAGING ====================

  // Send bulk message to course students
  async sendBulkMessage(instructorId, bulkMessageData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructors/${instructorId}/bulk-messages`, bulkMessageData);
      return response.data;
    });
  }

  // Get bulk message templates
  async getBulkMessageTemplates(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/message-templates`);
      return response.data;
    });
  }

  // Create message template
  async createMessageTemplate(instructorId, templateData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructors/${instructorId}/message-templates`, templateData);
      return response.data;
    });
  }

  // ==================== AUTOMATED MESSAGING ====================

  // Get automated message rules
  async getAutomatedMessages(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/automated-messages`);
      return response.data;
    });
  }

  // Get available triggers for automated messages
  async getAutomatedMessageTriggers() {
    return this.retryRequest(async () => {
      const response = await this.api.get('/automated-messages/triggers');
      return response.data;
    });
  }

  // Create automated message rule
  async createAutomatedMessage(instructorId, automationData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructors/${instructorId}/automated-messages`, automationData);
      return response.data;
    });
  }

  // Update automated message rule
  async updateAutomatedMessage(instructorId, automationId, automationData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructors/${instructorId}/automated-messages/${automationId}`, automationData);
      return response.data;
    });
  }

  // Delete automated message rule
  async deleteAutomatedMessage(instructorId, automationId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/instructors/${instructorId}/automated-messages/${automationId}`);
      return response.data;
    });
  }

  // Toggle automated message rule
  async toggleAutomatedMessage(instructorId, automationId, enabled) {
    return this.retryRequest(async () => {
      const response = await this.api.patch(`/instructors/${instructorId}/automated-messages/${automationId}/toggle`, {
        enabled
      });
      return response.data;
    });
  }

  // Get automated message analytics
  async getAutomatedMessageAnalytics(instructorId, automationId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/automated-messages/${automationId}/analytics`);
      return response.data;
    });
  }

  // ==================== NOTIFICATIONS ====================

  // Get user notifications
  async getNotifications(userId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/users/${userId}/notifications`, {
        params: filters
      });
      return response.data;
    });
  }

  // Mark notification as read
  async markNotificationAsRead(notificationId) {
    return this.retryRequest(async () => {
      const response = await this.api.patch(`/notifications/${notificationId}/read`);
      return response.data;
    });
  }

  // Mark all notifications as read
  async markAllNotificationsAsRead(userId) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/users/${userId}/notifications/mark-all-read`);
      return response.data;
    });
  }

  // Delete notification
  async deleteNotification(notificationId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/notifications/${notificationId}`);
      return response.data;
    });
  }

  // Get notification preferences
  async getNotificationPreferences(userId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/users/${userId}/notification-preferences`);
      return response.data;
    });
  }

  // Update notification preferences
  async updateNotificationPreferences(userId, preferences) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/users/${userId}/notification-preferences`, preferences);
      return response.data;
    });
  }

  // ==================== FORUM MODERATION ====================

  // Get forum posts for moderation
  async getForumPostsForModeration(instructorId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/forum-moderation`, {
        params: filters
      });
      return response.data;
    });
  }

  // Moderate forum post
  async moderateForumPost(postId, action, reason = '') {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/forum/posts/${postId}/moderate`, {
        action,
        reason
      });
      return response.data;
    });
  }

  // Get moderation history
  async getModerationHistory(instructorId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/moderation-history`, {
        params: filters
      });
      return response.data;
    });
  }

  // ==================== WEBINAR SCHEDULING ====================

  // Get webinars for instructor
  async getWebinars(instructorId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/webinars`, {
        params: filters
      });
      return response.data;
    });
  }

  // Create webinar
  async createWebinar(instructorId, webinarData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructors/${instructorId}/webinars`, webinarData);
      return response.data;
    });
  }

  // Update webinar
  async updateWebinar(instructorId, webinarId, webinarData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructors/${instructorId}/webinars/${webinarId}`, webinarData);
      return response.data;
    });
  }

  // Delete webinar
  async deleteWebinar(instructorId, webinarId) {
    return this.retryRequest(async () => {
      const response = await this.api.delete(`/instructors/${instructorId}/webinars/${webinarId}`);
      return response.data;
    });
  }

  // Get webinar attendees
  async getWebinarAttendees(webinarId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/webinars/${webinarId}/attendees`);
      return response.data;
    });
  }

  // Send webinar invitations
  async sendWebinarInvitations(webinarId, invitationData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/webinars/${webinarId}/invitations`, invitationData);
      return response.data;
    });
  }

  // ==================== OFFICE HOURS ====================

  // Get office hours schedules
  async getOfficeHoursSchedules(instructorId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/office-hours`);
      return response.data;
    });
  }

  // Create office hours schedule
  async createOfficeHoursSchedule(instructorId, scheduleData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/instructors/${instructorId}/office-hours`, scheduleData);
      return response.data;
    });
  }

  // Update office hours schedule
  async updateOfficeHoursSchedule(instructorId, scheduleId, scheduleData) {
    return this.retryRequest(async () => {
      const response = await this.api.put(`/instructors/${instructorId}/office-hours/${scheduleId}`, scheduleData);
      return response.data;
    });
  }

  // Get office hours bookings
  async getOfficeHoursBookings(instructorId, filters = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructors/${instructorId}/office-hours-bookings`, {
        params: filters
      });
      return response.data;
    });
  }

  // Book office hours session (for students)
  async bookOfficeHoursSession(sessionId, bookingData) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/office-hours/${sessionId}/book`, bookingData);
      return response.data;
    });
  }

  // Cancel office hours booking
  async cancelOfficeHoursBooking(bookingId, reason = '') {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/office-hours-bookings/${bookingId}/cancel`, {
        reason
      });
      return response.data;
    });
  }
}

export default new CommunicationService();