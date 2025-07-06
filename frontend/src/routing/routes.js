import React from 'react';
import { Navigate } from 'react-router-dom';
import DebugRouteComponent from '../components/debug/DebugRouteComponent';
import { getRouteDebugConfig } from '../components/debug/routeDebugConfig';

// Import placeholder components
import {
  // Admin Dashboard Components
  AdminCourseManagement,
  AdminQuizManagement,
  AdminAssignmentManagement,
  AdminStudentManagement,
  AdminAccessAnalytics,
  AdminSubscriptionAnalytics,
  AdminSystemSettings,
  SecurityManagement,
  SystemConfiguration,
  IntegrationHub,
  
  // Instructor Dashboard Components
  InstructorCourseManagement,
  InstructorQuizManagement,
  InstructorAssignmentManagement,
  InstructorStudentManagement,
  InstructorAnalyticsDashboard,
  
  // Affiliate Dashboard Components
  AffiliateCommissionDashboard,
  AffiliateMarketingMaterials,
  AffiliateAnalyticsDashboard,
  
  // Student Dashboard Components
  StudentEnrolledCourses,
  StudentAssignmentsList,
  StudentLearningProgress,
  StudentCertificates,
  StudentOfficeHoursBooking,
  StudentMyBookings,
  StudentPeerReviewForm,
  StudentPeerReviews,
  StudentUserBadges,
  StudentUserPoints,
  StudentLeaderboard,
  StudentStudyGroupList,
  StudentStudyGroupDetail,
  StudentStudyGroupDiscussionDetail,
  StudentLiveSessionList,
  StudentLiveSessionRoom,
  StudentPortfolioManager,
  StudentAchievementList,
  StudentUserLevel,
  
  // School Dashboard Components
  SchoolCourseManagement,
  SchoolInstructorManagement,
  SchoolStudentManagement,
  SchoolAnalyticsDashboard,
  SchoolTeacherManagement,
  SchoolTeacherDetail,
  SchoolTeacherInvite,
  SchoolCourseDetail,
  SchoolCourseApproval,
  SchoolStudentDetail,
  SchoolStudentEnrollment,
  SchoolSettingsPanel,
  
  // Superadmin Dashboard Components
  SuperadminSystemSettings,
  SuperadminBillingAnalytics,
  
  // Shared Components
  UserProfilePage,
  UserSettingsPage,
  CoursePreviewGeneratorTool,
  CoursePreviewPage,
  CoursePublishingTool,
  ModuleManagerTool,
  LessonManagerTool,
  VideoProviderManagementPanel,
  InteractiveVideoPlayerDemoPage,
  ContentDripSchedulerTool,
  OfflineContentTool,
  ContentImportExportTool,
  CertificateVerificationTool,
  CertificateMarketplacePage,
  CertificateMarketplaceDetailPage,
  UserCertificateManagementTool,
  BatchCertificateGeneratorTool,
  DiscussionForumPage,
  DiscussionDetailPage,
  PeerReviewAssignmentTool
} from '../components/placeholders/PlaceholderComponents';

// Testing Components
import TranslationTester from '../components/testing/TranslationTester';

// Auth Components
import Login from '../components/auth/Login';
import Register from '../components/auth/Register';
import ForgotPassword from '../components/auth/ForgotPassword';
import ResetPassword from '../components/auth/ResetPassword';
import InvitationRegister from '../components/auth/InvitationRegister';
import AccountRecovery from '../components/auth/AccountRecovery';
import RecoverAccount from '../components/auth/RecoverAccount';
import VerificationSuccess from '../components/auth/VerificationSuccess';

// Layout Components
import RoleBasedRedirect from '../components/routing/RoleBasedRedirect';
import PrivateRoute from '../components/routing/PrivateRoute';

// Layout Components for different roles
import AdminLayout from '../components/layout/admin/AdminLayout';
import SaaSLayout from '../components/layout/saas/SaaSLayout';
import InstructorLayout from '../components/layout/instructor/InstructorLayout';
import StudentLayout from '../components/layout/student/StudentLayout';
import AffiliateLayout from '../components/layout/affiliate/AffiliateLayout';
import SchoolLayout from '../components/layout/school/SchoolLayout';

// Admin Components
import UserManagement from '../components/admin/UserManagement';
import RoleAssignment from '../components/admin/RoleAssignment';
import CourseReviewDashboard from '../components/admin/CourseReviewDashboard';
import CourseReview from '../components/admin/CourseReview';
import TranslationManagement from '../components/admin/TranslationManagement';
import CommissionConfig from '../components/admin/CommissionConfig';
import AccessManagement from '../components/admin/AccessManagement';
import RoleManagement from '../components/admin/RoleManagement';
import PermissionManagement from '../components/admin/PermissionManagement';
import AuditLogViewer from '../components/admin/AuditLogViewer';
import AccessAnalytics from '../components/admin/AccessAnalytics';
import SubscriptionAnalytics from '../components/admin/SubscriptionAnalytics';

// SaaS Admin Components
import SaaSAdminDashboard from '../components/admin/SaaSAdminDashboard';
import SubscriptionPlans from '../components/admin/SubscriptionPlans';
import UserRoles from '../components/admin/UserRoles';
import AdminBillingAnalytics from '../components/admin/BillingAnalytics';
import TenantManagement from '../components/admin/TenantManagement';
import SystemSettings from '../components/admin/SystemSettings';
// Import existing dashboard components for SaaS routes
import PlatformAnalytics from '../components/dashboards/admin/PlatformAnalytics';
import SalesInsights from '../components/dashboards/saas/insights/SalesInsights';
import RevenueInsights from '../components/dashboards/saas/insights/RevenueInsights';
import CourseInsights from '../components/dashboards/saas/insights/CourseInsights';
import StudentReportsInsights from '../components/dashboards/saas/insights/StudentReportsInsights';
import CourseReportsInsights from '../components/dashboards/saas/insights/CourseReportsInsights';
import FinancialInsights from '../components/dashboards/saas/insights/FinancialInsights';
import StudentEngagementInsights from '../components/dashboards/saas/insights/StudentEngagementInsights';
import SuperadminTenantManagement from '../components/dashboards/saas/tenants/SuperadminTenantManagement';
import SubscriptionManagement from '../components/dashboards/saas/subscriptions/SubscriptionManagement';
import BillingAnalytics from '../components/dashboards/saas/billing/BillingAnalytics';

// Role-specific Dashboards
import { AdminDashboard, InstructorDashboard, StudentDashboard, AffiliateDashboard, SuperAdminDashboard, SchoolDashboard } from '../components/dashboard/role-dashboards';

// Dashboard Home Components
import AdminDashboardHome from '../components/admin/AdminDashboardHome';
import InstructorDashboardHome from '../components/instructor/InstructorDashboardHome';
import AffiliateDashboardHome from '../components/affiliate/AffiliateDashboardHome';
import StudentDashboardHome from '../components/student/StudentDashboardHome';

// Profile and Settings Components
import UserProfile from '../components/profile/UserProfile';
import UserSettings from '../components/settings/UserSettings';

// School Components
import TeacherManagement from '../components/school/teachers/TeacherManagement';
import TeacherDetail from '../components/school/teachers/TeacherDetail';
import TeacherInvite from '../components/school/teachers/TeacherInvite';
import CourseDetail from '../components/school/courses/CourseDetail';
import CourseApproval from '../components/school/courses/CourseApproval';
import CourseManagement from '../components/school/courses/CourseManagement';
import StudentDetail from '../components/school/students/StudentDetail';
import StudentEnrollment from '../components/school/students/StudentEnrollment';
import StudentManagement from '../components/school/students/StudentManagement';
import SchoolSettings from '../components/school/settings/SchoolSettings';
import SchoolAnalytics from '../components/school/analytics/SchoolAnalytics';
import SchoolSubscriptionManagement from '../components/school/subscription/SubscriptionManagement';

// Course Components
import CoursePreviewGenerator from '../components/courses/CoursePreviewGenerator';
import CoursePreview from '../components/courses/CoursePreview';
import CoursePublishing from '../components/courses/CoursePublishing';
import ModuleManager from '../components/courses/ModuleManager';
import LessonManager from '../components/courses/LessonManager';

// Media Components
import VideoProviderManagement from '../pages/VideoProviderManagement';
import InteractiveVideoPlayerDemo from '../pages/InteractiveVideoPlayerDemo';
import ContentDripSchedulerPage from '../pages/ContentDripSchedulerPage';
import OfflineContentPage from '../pages/OfflineContentPage';
import ContentImportExportPage from '../pages/ContentImportExportPage';

// Certificate Components
import CertificateVerification from '../components/certificates/CertificateVerification';
import CertificateMarketplace from '../components/certificates/CertificateMarketplace';
import CertificateMarketplaceDetail from '../components/certificates/CertificateMarketplaceDetail';
import UserCertificateManagement from '../components/certificates/UserCertificateManagement';
import BatchCertificateGenerator from '../components/certificates/BatchCertificateGenerator';

// Marketplace Components
import MarketplaceHome from '../components/marketplace/MarketplaceHome';
import MarketplaceSearch from '../components/marketplace/MarketplaceSearch';
import MarketplaceItemDetail from '../components/marketplace/MarketplaceItemDetail';
import VendorDashboard from '../components/marketplace/vendor/VendorDashboard';

// Marketplace User Components
import Favorites from '../components/marketplace/user/Favorites';
import ShoppingCart from '../components/marketplace/user/ShoppingCart';
import PurchaseHistory from '../components/marketplace/user/PurchaseHistory';
import ItemComparison from '../components/marketplace/user/ItemComparison';
import ReviewsRatings from '../components/marketplace/user/ReviewsRatings';
import NotificationSystem from '../components/marketplace/user/NotificationSystem';

// Marketplace Admin Components
import MarketplaceAdminDashboard from '../components/marketplace/admin/AdminDashboard';
import UserManagementAdmin from '../components/marketplace/admin/UserManagement';
import ContentModeration from '../components/marketplace/admin/ContentModeration';

// Discussion Forum Components
import DiscussionForum from '../components/discussions/DiscussionForum';
import DiscussionDetail from '../components/discussions/DiscussionDetail';

// Peer Review Components
import PeerReviewAssignment from '../components/peerReviews/PeerReviewAssignment';

// Office Hours Components
import OfficeHoursManagement from '../components/instructor/OfficeHoursManagement';
import OfficeHoursBooking from '../components/student/OfficeHoursBooking';
import MyBookings from '../components/student/MyBookings';
import CourseStaffManagement from '../components/instructor/CourseStaffManagement';
import MyStaffAssignments from '../components/instructor/MyStaffAssignments';
import PeerReviewForm from '../components/peerReviews/PeerReviewForm';

// Gamification Components
import UserBadges from '../components/gamification/UserBadges';
import UserPoints from '../components/gamification/UserPoints';
import Leaderboard from '../components/gamification/Leaderboard';

// Study Group Components
import StudyGroupList from '../components/studyGroups/StudyGroupList';
import StudyGroupDetail from '../components/studyGroups/StudyGroupDetail';
import StudyGroupDiscussionDetail from '../components/studyGroups/DiscussionDetail';
import LiveSessionList from '../components/studyGroups/LiveSessionList';
import LiveSessionRoom from '../components/studyGroups/LiveSessionRoom';

// Portfolio Components
import PortfolioManager from '../components/portfolio/PortfolioManager';
import PublicPortfolio from '../components/portfolio/PublicPortfolio';

// Gamification Components
import AchievementList from '../components/gamification/AchievementList';
import UserLevel from '../components/gamification/UserLevel';

// Instructor Tools Components
import AIContentGenerator from '../components/instructor/AIContentGenerator';
import AIContentLibrary from '../components/instructor/AIContentLibrary';
import FeedbackTemplates from '../components/instructor/FeedbackTemplates';
import PersonalizedFeedbackGenerator from '../components/instructor/PersonalizedFeedbackGenerator';

// Mock data for development
const routes = [
    {
      path: '/',
      element: <RoleBasedRedirect />,
      exact: true
    },
    {
      path: '/login',
      element: <Login />,
      exact: true
    },
    {
      path: '/register',
      element: <Register />,
      exact: true
    },
    {
      path: '/forgot-password',
      element: <ForgotPassword />,
      exact: true
    },
    {
      path: '/reset-password/:token',
      element: <ResetPassword />,
      exact: true
    },
    {
      path: '/invitation/:token',
      element: <InvitationRegister />,
      exact: true
    },
    {
      path: '/recover-account',
      element: <AccountRecovery />,
      exact: true
    },
    {
      path: '/recover-account/:token',
      element: <RecoverAccount />,
      exact: true
    },
    {
      path: '/verify-success',
      element: <VerificationSuccess />,
      exact: true
    },
    {
      path: '/certificate/verify/:id',
      element: <CertificateVerification />,
      exact: true
    },
    {
      path: '/portfolio/:username',
      element: <PublicPortfolio />,
      exact: true
    },
    {
      path: '/admin/*',
      element: <PrivateRoute element={<AdminLayout />} requiredRole="admin" />,
      children: [
        {
          path: '',
          element: <AdminDashboardHome />,
          exact: true
        },
        {
          path: 'users',
          element: <UserManagement />,
          exact: true
        },
        {
          path: 'roles',
          element: <RoleAssignment />,
          exact: true
        },
        {
          path: 'course-reviews',
          element: <CourseReviewDashboard />,
          exact: true
        },
        {
          path: 'course-reviews/:id',
          element: <CourseReview />,
          exact: true
        },
        {
          path: 'translations',
          element: <TranslationManagement />,
          exact: true
        },
        {
          path: 'commissions',
          element: <CommissionConfig />,
          exact: true
        },
        {
          path: 'access',
          element: <AccessManagement />,
          exact: true
        },
        {
          path: 'role-management',
          element: <RoleManagement />,
          exact: true
        },
        {
          path: 'permissions',
          element: <PermissionManagement />,
          exact: true
        },
        {
          path: 'audit-logs',
          element: <AuditLogViewer />,
          exact: true
        },
        {
          path: 'access-analytics',
          element: <AccessAnalytics />,
          exact: true
        },
        {
          path: 'subscription-analytics',
          element: <SubscriptionAnalytics />,
          exact: true
        }
      ]
    },
    {
      path: '/saas-admin/*',
      element: <PrivateRoute element={<SaaSLayout />} requiredRole="superadmin" />,
      children: [
        {
          path: '',
          element: <SaaSAdminDashboard />,
          exact: true
        },
        {
          path: 'subscription-plans',
          element: <SubscriptionPlans />,
          exact: true
        },
        {
          path: 'user-roles',
          element: <UserRoles />,
          exact: true
        },
        {
          path: 'billing-analytics',
          element: <BillingAnalytics />,
          exact: true
        },
        {
          path: 'tenants',
          element: <TenantManagement />,
          exact: true
        },
        {
          path: 'system-settings',
          element: <SystemSettings />,
          exact: true
        },
        {
          path: 'access-management',
          element: <AccessManagement />,
          exact: true
        },
        {
          path: 'access',
          element: <AccessManagement />,
          exact: true
        },
        {
          path: 'subscriptions',
          element: <SubscriptionPlans />,
          exact: true
        },
        {
          path: 'settings',
          element: <SystemSettings />,
          exact: true
        },
        {
          path: 'monitoring',
          element: <SecurityManagement />,
          exact: true
        },
        {
          path: 'analytics',
          element: <PlatformAnalytics />,
          exact: true
        },
        {
          path: 'backups',
          element: <SystemConfiguration />,
          exact: true
        },
        {
          path: 'deployments',
          element: <SystemConfiguration />,
          exact: true
        },
        {
          path: 'integrations',
          element: <IntegrationHub />,
          exact: true
        },
        {
          path: 'support',
          element: <AdminSystemSettings />,
          exact: true
        }
      ]
    },
    {
      path: '/instructor/*',
      element: <PrivateRoute element={<InstructorLayout />} requiredRole="instructor" />,
      children: [
        {
          path: '',
          element: <InstructorDashboardHome />,
          exact: true
        },
        {
          path: 'office-hours',
          element: <OfficeHoursManagement />,
          exact: true
        },
        {
          path: 'course-staff',
          element: <CourseStaffManagement />,
          exact: true
        },
        {
          path: 'staff-assignments',
          element: <MyStaffAssignments />,
          exact: true
        },
        {
          path: 'ai-content-generator',
          element: <AIContentGenerator />,
          exact: true
        },
        {
          path: 'ai-content-library',
          element: <AIContentLibrary />,
          exact: true
        },
        {
          path: 'feedback-templates',
          element: <FeedbackTemplates />,
          exact: true
        },
        {
          path: 'personalized-feedback',
          element: <PersonalizedFeedbackGenerator />,
          exact: true
        }
      ]
    },
    {
      path: '/admin/dashboard',
      element: <PrivateRoute element={<AdminLayout />} requiredRole="admin" />,
      children: [
        {
          path: '',
          element: <AdminDashboard />,
          exact: true
        },
        {
          path: 'users',
          element: <UserManagement />,
          exact: true
        },
        {
          path: 'roles',
          element: <RoleManagement />,
          exact: true
        },
        {
          path: 'permissions',
          element: <PermissionManagement />,
          exact: true
        },
        {
          path: 'course-reviews',
          element: <CourseReviewDashboard />,
          exact: true
        },
        {
          path: 'translations',
          element: <TranslationManagement />,
          exact: true
        },
        {
          path: 'audit-logs',
          element: <AuditLogViewer />,
          exact: true
        },
        {
          path: 'analytics',
          element: <AccessAnalytics />,
          exact: true
        },
        {
          path: 'subscription-analytics',
          element: <SubscriptionAnalytics />,
          exact: true
        },
        {
          path: 'system-settings',
          element: <SystemSettings />,
          exact: true
        }
      ]
    },
    {
      path: '/instructor/dashboard',
      element: <PrivateRoute element={<InstructorLayout />} requiredRole="instructor" />,
      children: [
        {
          path: '',
          element: <InstructorDashboard />,
          exact: true
        },
        {
          path: 'courses',
          element: <InstructorCourseManagement />,
          exact: true
        },
        {
          path: 'quizzes',
          element: <InstructorQuizManagement />,
          exact: true
        },
        {
          path: 'assignments',
          element: <InstructorAssignmentManagement />,
          exact: true
        },
        {
          path: 'students',
          element: <InstructorStudentManagement />,
          exact: true
        },
        {
          path: 'analytics',
          element: <InstructorAnalyticsDashboard />,
          exact: true
        }
      ]
    },
    {
      path: '/affiliate/dashboard',
      element: <PrivateRoute element={<AffiliateLayout />} requiredRole="affiliate" />,
      children: [
        {
          path: '',
          element: <AffiliateDashboardHome />,
          exact: true
        },
        {
          path: 'commissions',
          element: <AffiliateCommissionDashboard />,
          exact: true
        },
        {
          path: 'marketing',
          element: <AffiliateMarketingMaterials />,
          exact: true
        },
        {
          path: 'analytics',
          element: <AffiliateAnalyticsDashboard />,
          exact: true
        }
      ]
    },
    {
      path: '/saas/*',
      element: <PrivateRoute element={<SaaSLayout />} requiredRole="superadmin" />,
      children: [
        {
          path: 'dashboard',
          element: <SuperAdminDashboard />,
          exact: true
        },
        {
          path: 'tenants',
          element: <SuperadminTenantManagement />,
          exact: true
        },
        {
          path: 'dashboard/tenants',
          element: <SuperadminTenantManagement />,
          exact: true
        },
        {
          path: 'dashboard/subscriptions',
          element: <SubscriptionManagement />,
          exact: true
        },
        {
          path: 'dashboard/billing',
          element: <BillingAnalytics />,
          exact: true
        },
        {
          path: 'dashboard/system',
          element: <SuperadminSystemSettings />,
          exact: true
        },
        {
          path: 'analytics/sales',
          element: <AdminAccessAnalytics />,
          exact: true
        },
        {
          path: 'analytics/students',
          element: <AdminSubscriptionAnalytics />,
          exact: true
        },
        {
          path: 'analytics/courses',
          element: <AdminAccessAnalytics />,
          exact: true
        },
        {
          path: 'insights/dashboard',
          element: <PlatformAnalytics />,
          exact: true
        },
        {
          path: 'insights/sales',
          element: <SalesInsights />,
          exact: true
        },
        {
          path: 'insights/student-engagement',
          element: <StudentEngagementInsights />,
          exact: true
        },
        {
          path: 'insights/revenue',
          element: <RevenueInsights />,
          exact: true
        },
        {
          path: 'insights/courses',
          element: <CourseInsights />,
          exact: true
        },
        {
          path: 'insights/student-reports',
          element: <StudentReportsInsights />,
          exact: true
        },
        {
          path: 'insights/course-reports',
          element: <CourseReportsInsights />,
          exact: true
        },
        {
          path: 'insights/financial',
          element: <FinancialInsights />,
          exact: true
        },
        {
          path: 'courses/all',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/courses/all')} />,
          exact: true
        },
        {
          path: 'courses/create',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/courses/create')} />,
          exact: true
        },
        {
          path: 'courses/management',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/courses/management')} />,
          exact: true
        },
        {
          path: 'courses/categories',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/courses/categories')} />,
          exact: true
        },
        {
          path: 'funnels/builder',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/funnels/builder')} />,
          exact: true
        },
        {
          path: 'funnels/analytics',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/funnels/analytics')} />,
          exact: true
        },
        {
          path: 'funnels/landing-pages',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/funnels/landing-pages')} />,
          exact: true
        },
        {
          path: 'users/all',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/users/all')} />,
          exact: true
        },
        {
          path: 'users/roles',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/users/roles')} />,
          exact: true
        },
        {
          path: 'users/permissions',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/users/permissions')} />,
          exact: true
        },
        {
          path: 'page-builder/all',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/page-builder/all')} />,
          exact: true
        },
        {
          path: 'page-builder/funnels',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/page-builder/funnels')} />,
          exact: true
        },
        {
          path: 'page-builder/create',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/page-builder/create')} />,
          exact: true
        },
        {
          path: 'page-builder/templates',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/page-builder/templates')} />,
          exact: true
        },
        {
          path: 'page-builder/landing-pages',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/page-builder/landing-pages')} />,
          exact: true
        },
        {
          path: 'settings',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/settings')} />,
          exact: true
        },
        {
          path: 'settings/general',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/settings/general')} />,
          exact: true
        },
        {
          path: 'settings/profile',
          element: <UserProfilePage />,
          exact: true
        },
        {
          path: 'settings/notifications',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/settings/notifications')} />,
          exact: true
        },
        {
          path: 'settings/security',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/settings/security')} />,
          exact: true
        },
        {
          path: 'settings/billing',
          element: <SuperadminBillingAnalytics />,
          exact: true
        },
        {
          path: 'tools/import-export',
          element: <ContentImportExportTool />,
          exact: true
        },
        {
          path: 'tools/system-status',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/tools/system-status')} />,
          exact: true
        },
        {
          path: 'tools/logs',
          element: <DebugRouteComponent {...getRouteDebugConfig('/saas/tools/logs')} />,
          exact: true
        },
        {
          path: 'subscriptions',
          element: <SubscriptionPlans />,
          exact: true
        },
        {
          path: 'access',
          element: <AccessManagement />,
          exact: true
        },
        {
          path: 'settings',
          element: <SystemSettings />,
          exact: true
        },
        {
          path: 'monitoring',
          element: <SecurityManagement />,
          exact: true
        },
        {
          path: 'analytics',
          element: <PlatformAnalytics />,
          exact: true
        },
        {
          path: 'backups',
          element: <SystemConfiguration />,
          exact: true
        },
        {
          path: 'deployments',
          element: <SystemConfiguration />,
          exact: true
        },
        {
          path: 'integrations',
          element: <IntegrationHub />,
          exact: true
        },
        {
          path: 'support',
          element: <AdminSystemSettings />,
          exact: true
        }
      ]
    },
    {
      path: '/school/dashboard',
      element: <PrivateRoute element={<SchoolLayout />} requiredRole="school" />,
      children: [
        {
          path: '',
          element: <SchoolDashboard />,
          exact: true
        },
        {
          path: 'courses',
          element: <SchoolCourseManagement />,
          exact: true
        },
        {
          path: 'instructors',
          element: <SchoolInstructorManagement />,
          exact: true
        },
        {
          path: 'students',
          element: <SchoolStudentManagement />,
          exact: true
        },
        {
          path: 'analytics',
          element: <SchoolAnalyticsDashboard />,
          exact: true
        }
      ]
    },
    {
      path: '/student/dashboard',
      element: <PrivateRoute element={<StudentLayout />} requiredRole="student" />,
      children: [
        {
          path: '',
          element: <StudentDashboardHome />,
          exact: true
        },
        {
          path: 'courses',
          element: <StudentEnrolledCourses />,
          exact: true
        },
        {
          path: 'assignments',
          element: <StudentAssignmentsList />,
          exact: true
        },
        {
          path: 'progress',
          element: <StudentLearningProgress />,
          exact: true
        },
        {
          path: 'certificates',
          element: <StudentCertificates />,
          exact: true
        }
      ]
    },
    {
      path: '/student/*',
      element: <PrivateRoute element={<StudentLayout />} requiredRole="student" />,
      children: [
        {
          path: '',
          element: <StudentDashboard />,
          exact: true
        },
        {
          path: 'office-hours',
          element: <StudentOfficeHoursBooking />,
          exact: true
        },
        {
          path: 'my-bookings',
          element: <StudentMyBookings />,
          exact: true
        },
        {
          path: 'peer-reviews/:id',
          element: <StudentPeerReviewForm />,
          exact: true
        },
        {
          path: 'my-peer-reviews',
          element: <StudentPeerReviews />,
          exact: true
        },
        {
          path: 'badges',
          element: <StudentUserBadges />,
          exact: true
        },
        {
          path: 'points',
          element: <StudentUserPoints />,
          exact: true
        },
        {
          path: 'leaderboard',
          element: <StudentLeaderboard />,
          exact: true
        },
        {
          path: 'study-groups',
          element: <StudentStudyGroupList />,
          exact: true
        },
        {
          path: 'study-groups/:id',
          element: <StudentStudyGroupDetail />,
          exact: true
        },
        {
          path: 'study-groups/:groupId/discussions/:discussionId',
          element: <StudentStudyGroupDiscussionDetail />,
          exact: true
        },
        {
          path: 'live-sessions',
          element: <StudentLiveSessionList />,
          exact: true
        },
        {
          path: 'live-sessions/:id',
          element: <StudentLiveSessionRoom />,
          exact: true
        },
        {
          path: 'portfolio',
          element: <StudentPortfolioManager />,
          exact: true
        },
        {
          path: 'achievements',
          element: <StudentAchievementList />,
          exact: true
        },
        {
          path: 'level',
          element: <StudentUserLevel />,
          exact: true
        }
      ]
    },
    {
      path: '/affiliate/*',
      element: <PrivateRoute element={<AffiliateLayout />} requiredRole="affiliate" />,
      children: [
        {
          path: '',
          element: <AffiliateDashboard />,
          exact: true
        }
      ]
    },
    {
      path: '/school/*',
      element: <PrivateRoute element={<SchoolLayout />} requiredRole="school_admin" />,
      children: [
        {
          path: '',
          element: <SchoolDashboard />,
          exact: true
        },
        {
          path: 'teachers',
          element: <TeacherManagement />,
          exact: true
        },
        {
          path: 'teachers/:id',
          element: <TeacherDetail />,
          exact: true
        },
        {
          path: 'teachers/invite',
          element: <TeacherInvite />,
          exact: true
        },
        {
          path: 'courses',
          element: <CourseManagement />,
          exact: true
        },
        {
          path: 'courses/:id',
          element: <CourseDetail />,
          exact: true
        },
        {
          path: 'courses/approval/:id',
          element: <CourseApproval />,
          exact: true
        },
        {
          path: 'students',
          element: <StudentManagement />,
          exact: true
        },
        {
          path: 'students/:id',
          element: <StudentDetail />,
          exact: true
        },
        {
          path: 'students/enroll',
          element: <StudentEnrollment />,
          exact: true
        },
        {
          path: 'analytics',
          element: <SchoolAnalytics />,
          exact: true
        },
        {
          path: 'settings',
          element: <SchoolSettings />,
          exact: true
        },
        {
          path: 'subscription',
          element: <SchoolSubscriptionManagement />,
          exact: true
        }
      ]
    },
    {
      path: '/profile',
      element: <PrivateRoute element={<UserProfilePage />} requiredRole="any" />,
      exact: true
    },
    {
      path: '/settings',
      element: <PrivateRoute element={<UserSettingsPage />} requiredRole="any" />,
      exact: true
    },
    {
      path: '/courses/preview-generator',
      element: <PrivateRoute element={<CoursePreviewGeneratorTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/courses/preview/:id',
      element: <CoursePreviewPage />,
      exact: true
    },
    {
      path: '/courses/publishing/:id',
      element: <PrivateRoute element={<CoursePublishingTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/courses/:courseId/modules',
      element: <PrivateRoute element={<ModuleManagerTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/courses/:courseId/modules/:moduleId/lessons',
      element: <PrivateRoute element={<LessonManagerTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/video-providers',
      element: <PrivateRoute element={<VideoProviderManagementPanel />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/interactive-video-demo',
      element: <InteractiveVideoPlayerDemoPage />,
      exact: true
    },
    {
      path: '/content-drip',
      element: <PrivateRoute element={<ContentDripSchedulerTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/offline-content',
      element: <PrivateRoute element={<OfflineContentTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/content-import-export',
      element: <PrivateRoute element={<ContentImportExportTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/marketplace',
      element: <MarketplaceHome />,
      exact: true
    },
    {
      path: '/marketplace/search',
      element: <MarketplaceSearch />,
      exact: true
    },
    {
      path: '/marketplace/items/:itemId',
      element: <MarketplaceItemDetail />,
      exact: true
    },
    {
      path: '/marketplace/vendor/dashboard',
      element: <PrivateRoute element={<VendorDashboard />} requiredRole="vendor" />,
      exact: true
    },
    {
      path: '/marketplace/admin/dashboard',
      element: <PrivateRoute element={<MarketplaceAdminDashboard />} requiredRole="admin" />,
      exact: true
    },
    {
      path: '/marketplace/admin/users',
      element: <PrivateRoute element={<UserManagementAdmin />} requiredRole="admin" />,
      exact: true
    },
    {
      path: '/marketplace/admin/moderation',
      element: <PrivateRoute element={<ContentModeration />} requiredRole="admin" />,
      exact: true
    },
    {
      path: '/marketplace/favorites',
      element: <PrivateRoute element={<Favorites />} />,
      exact: true
    },
    {
      path: '/marketplace/cart',
      element: <PrivateRoute element={<ShoppingCart />} />,
      exact: true
    },
    {
      path: '/marketplace/purchases',
      element: <PrivateRoute element={<PurchaseHistory />} />,
      exact: true
    },
    {
      path: '/marketplace/compare',
      element: <PrivateRoute element={<ItemComparison />} />,
      exact: true
    },
    {
      path: '/marketplace/items/:itemId/reviews',
      element: <ReviewsRatings />,
      exact: true
    },
    {
      path: '/notifications',
      element: <PrivateRoute element={<NotificationSystem />} />,
      exact: true
    },
    {
      path: '/certificates/marketplace',
      element: <CertificateMarketplacePage />,
      exact: true
    },
    {
      path: '/certificates/marketplace/:id',
      element: <CertificateMarketplaceDetailPage />,
      exact: true
    },
    {
      path: '/certificates/my-certificates',
      element: <PrivateRoute element={<UserCertificateManagementTool />} requiredRole="any" />,
      exact: true
    },
    {
      path: '/certificates/batch-generator',
      element: <PrivateRoute element={<BatchCertificateGeneratorTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/discussions',
      element: <PrivateRoute element={<DiscussionForumPage />} requiredRole="any" />,
      exact: true
    },
    {
      path: '/discussions/:id',
      element: <PrivateRoute element={<DiscussionDetailPage />} requiredRole="any" />,
      exact: true
    },
    {
      path: '/peer-review/:id',
      element: <PrivateRoute element={<PeerReviewAssignmentTool />} requiredRole="instructor" />,
      exact: true
    },
    {
      path: '/testing/translations',
      element: <TranslationTester />
    }
  ]

export default routes;
