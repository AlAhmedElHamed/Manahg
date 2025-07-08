import axios from 'axios';
import { getAuthToken } from '../utils/auth';

/**
 * Comprehensive Analytics Service for Phase 5 Integration
 * Handles all analytics and reporting features across the platform
 */
class AnalyticsService {
  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
      timeout: 30000,
    });

    // Request interceptor for authentication
    this.api.interceptors.request.use(
      (config) => {
        const token = getAuthToken();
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
        console.error('Analytics API Error:', error);
        if (error.response?.status === 401) {
          // Handle token expiration
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Retry mechanism for failed requests
  async retryRequest(requestFn, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
  }

  // ==================== ADMIN ANALYTICS ====================

  /**
   * Get platform-wide analytics for admin dashboard
   */
  async getPlatformAnalytics(params = {}) {
    return this.retryRequest(async () => {
      console.log('Fetching admin dashboard stats...');
      try {
        // Use the correct admin dashboard stats endpoint
        const response = await this.api.get('/api/admin/dashboard/stats', { params });
        
        console.log('Successfully fetched admin dashboard stats');
        return response.data;
      } catch (err) {
        console.error('Failed to fetch admin dashboard stats:', err);
        // Return mock data to prevent UI breaking
        return {
          success: true,
          data: {
            totalUsers: 0,
            newUsersThisMonth: 0,
            totalSubscriptions: 0,
            subscriptionRevenue: 0,
            totalRevenue: 0,
            revenueGrowth: 0,
            monthlyRevenue: [],
            planDistribution: []
          },
          message: 'Mock data - API endpoint unavailable'
        };
      }
    });
  }

  /**
   * Get custom reports for admin
   */
  async getCustomReports(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/admin/reports/custom', { params });
      return response.data;
    });
  }

  /**
   * Create custom report
   */
  async createCustomReport(reportData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/admin/reports/custom', reportData);
      return response.data;
    });
  }

  /**
   * Get system performance metrics
   */
  async getSystemPerformance(params = {}) {
    return this.retryRequest(async () => {
      try {
        console.log('Fetching system health metrics...');
        // Use the correct admin dashboard system health endpoint
        const response = await this.api.get('/api/admin/dashboard/system-health', { params });
        console.log('Successfully fetched system health');
        return response.data;
      } catch (err) {
        console.error('Error fetching system health metrics:', err);
        // Return mock data to prevent UI breaking
        return {
          success: true,
          data: {
            serverStatus: 'unknown',
            databaseStatus: 'unknown',
            errorCount: 0,
            securityAlerts: 0,
            uptime: 0,
            averageResponseTime: 0
          },
          message: 'Mock system health data - API endpoint unavailable'
        };
      }
    });
  }

  /**
   * Get user engagement analytics (recent activity)
   */
  async getUserEngagementAnalytics(params = {}) {
    return this.retryRequest(async () => {
      try {
        console.log('Fetching recent activity analytics...');
        // Use the correct admin dashboard recent activity endpoint
        const response = await this.api.get('/api/admin/dashboard/recent-activity', { params });
        console.log('Successfully fetched recent activity');
        return response.data;
      } catch (err) {
        console.error('Error fetching recent activity:', err);
        // Return mock data to prevent UI breaking
        return {
          success: true,
          data: {
            activeUsers: 0,
            recentActivities: [],
            userGrowthRate: 0
          },
          message: 'Mock recent activity data - API endpoint unavailable'
        };
      }
    });
  }

  /**
   * Get revenue analytics for admin (included in dashboard stats)
   */
  async getAdminRevenueAnalytics(params = {}) {
    return this.retryRequest(async () => {
      try {
        console.log('Fetching admin revenue analytics...');
        // Revenue data is included in the main dashboard stats endpoint
        const response = await this.api.get('/api/admin/dashboard/stats', { params });
        console.log('Successfully fetched admin revenue analytics');
        return {
          success: true,
          data: {
            totalRevenue: response.data?.totalRevenue || 0,
            monthlyRevenue: response.data?.monthlyRevenue || [],
            revenueGrowth: response.data?.revenueGrowth || 0,
            revenueByTier: response.data?.revenueByTier || []
          }
        };
      } catch (err) {
        console.error('Error fetching admin revenue analytics:', err);
        // Return mock data to prevent UI breaking
        return {
          success: true,
          data: {
            totalRevenue: 0,
            monthlyRevenue: [],
            revenueGrowth: 0,
            revenueByTier: []
          },
          message: 'Mock revenue data - API endpoint unavailable'
        };
      }
    });
  }

  // ==================== INSTRUCTOR ANALYTICS ====================

  /**
   * Get instructor dashboard analytics
   */
  async getInstructorAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/analytics/dashboard/${instructorId}`, { params });
      return response.data;
    });
  }

  /**
   * Get course performance analytics
   */
  async getCourseAnalytics(courseId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/analytics/courses/${courseId}`, { params });
      return response.data;
    });
  }

  /**
   * Get student engagement analytics for instructor
   */
  async getStudentEngagementAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/analytics/engagement/${instructorId}`, { params });
      return response.data;
    });
  }

  /**
   * Get assessment analytics
   */
  async getAssessmentAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/analytics/assessments/${instructorId}`, { params });
      return response.data;
    });
  }

  /**
   * Get marketing analytics for instructor
   */
  async getMarketingAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/analytics/${instructorId}`, { params });
      return response.data;
    });
  }

  // ==================== STUDENT ANALYTICS ====================

  /**
   * Get student progress analytics
   */
  async getStudentProgressAnalytics(studentId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/student/analytics/progress/${studentId}`, { params });
      return response.data;
    });
  }

  /**
   * Get student achievement analytics
   */
  async getStudentAchievements(studentId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/student/achievements/badges/${studentId}`, { params });
      return response.data;
    });
  }

  /**
   * Get student learning analytics
   */
  async getStudentLearningAnalytics(studentId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/student/analytics/learning/${studentId}`, { params });
      return response.data;
    });
  }

  // ==================== SCHOOL ANALYTICS ====================

  /**
   * Get school-wide analytics
   */
  async getSchoolAnalytics(schoolId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/school/analytics/${schoolId}`, { params });
      return response.data;
    });
  }

  /**
   * Get school revenue analytics
   */
  async getSchoolRevenueAnalytics(schoolId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/school/analytics/revenue/${schoolId}`, { params });
      return response.data;
    });
  }

  /**
   * Get teacher performance analytics
   */
  async getTeacherPerformanceAnalytics(schoolId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/school/analytics/teachers/${schoolId}`, { params });
      return response.data;
    });
  }

  // ==================== MARKETPLACE ANALYTICS ====================

  /**
   * Get marketplace analytics
   */
  async getMarketplaceAnalytics(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/marketplace/analytics', { params });
      return response.data;
    });
  }

  /**
   * Get vendor analytics
   */
  async getVendorAnalytics(vendorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/marketplace/vendors/${vendorId}/analytics`, { params });
      return response.data;
    });
  }

  /**
   * Get product analytics
   */
  async getProductAnalytics(productId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/marketplace/products/${productId}/analytics`, { params });
      return response.data;
    });
  }

  // ==================== AFFILIATE ANALYTICS ====================

  /**
   * Get affiliate analytics
   */
  async getAffiliateAnalytics(affiliateId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/affiliate/analytics/${affiliateId}`, { params });
      return response.data;
    });
  }

  /**
   * Get affiliate recruitment analytics
   */
  async getAffiliateRecruitmentAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/affiliate-recruitment/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  // ==================== REPORTING & EXPORT ====================

  /**
   * Export analytics report
   */
  async exportReport(reportType, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.post(`/analytics/export/${reportType}`, params, {
        responseType: 'blob'
      });
      return response.data;
    });
  }

  /**
   * Generate custom report
   */
  async generateCustomReport(reportConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/reports/generate', reportConfig);
      return response.data;
    });
  }

  /**
   * Schedule report generation
   */
  async scheduleReport(scheduleConfig) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/reports/schedule', scheduleConfig);
      return response.data;
    });
  }

  // ==================== REAL-TIME ANALYTICS ====================

  /**
   * Get real-time dashboard data
   */
  async getRealTimeAnalytics(dashboardType, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/realtime/${dashboardType}`, { params });
      return response.data;
    });
  }

  /**
   * Get live user activity
   */
  async getLiveUserActivity(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/realtime/users', { params });
      return response.data;
    });
  }

  // ==================== PREDICTIVE ANALYTICS ====================

  /**
   * Get predictive analytics
   */
  async getPredictiveAnalytics(type, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/predictive/${type}`, { params });
      return response.data;
    });
  }

  /**
   * Get trend analysis
   */
  async getTrendAnalysis(metric, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/trends/${metric}`, { params });
      return response.data;
    });
  }

  // ==================== SEO & MARKETING ANALYTICS ====================

  /**
   * Get SEO analytics
   */
  async getSEOAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/seo/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  /**
   * Get social media analytics
   */
  async getSocialMediaAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/social-media/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  /**
   * Get promotion analytics
   */
  async getPromotionAnalytics(instructorId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/instructor/marketing/promotions/${instructorId}/analytics`, { params });
      return response.data;
    });
  }

  // ==================== CONVERSION TRACKING ====================

  /**
   * Get conversion tracking data
   */
  async getConversionTracking(params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get('/analytics/conversion-tracking', { params });
      return response.data;
    });
  }

  /**
   * Track conversion event
   */
  async trackConversion(conversionData) {
    return this.retryRequest(async () => {
      const response = await this.api.post('/analytics/conversion-tracking/track', conversionData);
      return response.data;
    });
  }

  // ==================== A/B TESTING ANALYTICS ====================

  /**
   * Get A/B test analytics
   */
  async getABTestAnalytics(testId, params = {}) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/ab-testing/${testId}`, { params });
      return response.data;
    });
  }

  /**
   * Get A/B test results
   */
  async getABTestResults(testId) {
    return this.retryRequest(async () => {
      const response = await this.api.get(`/analytics/ab-testing/${testId}/results`);
      return response.data;
    });
  }
}

const analyticsService = new AnalyticsService();

export { analyticsService };
export default analyticsService;