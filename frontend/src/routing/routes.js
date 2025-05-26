import React from 'react';
import { Navigate } from 'react-router-dom';

// Auth Components
import Login from '../components/auth/Login';
import Register from '../components/auth/Register';
import ForgotPassword from '../components/auth/ForgotPassword';
import ResetPassword from '../components/auth/ResetPassword';
import InvitationRegister from '../components/auth/InvitationRegister';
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
import BillingAnalytics from '../components/admin/BillingAnalytics';
import TenantManagement from '../components/admin/TenantManagement';
import SystemSettings from '../components/admin/SystemSettings';

// Role-specific Dashboards
import { AdminDashboard, InstructorDashboard, StudentDashboard, AffiliateDashboard, SuperAdminDashboard, SchoolDashboard } from '../components/dashboard/role-dashboards';

// School Components
import TeacherManagement from '../components/school/teachers/TeacherManagement';
import TeacherDetail from '../components/school/teachers/TeacherDetail';
import TeacherInvite from '../components/school/teachers/TeacherInvite';
import CourseManagement from '../components/school/courses/CourseManagement';
import CourseDetail from '../components/school/courses/CourseDetail';
import CourseApproval from '../components/school/courses/CourseApproval';
import StudentManagement from '../components/school/students/StudentManagement';
import StudentDetail from '../components/school/students/StudentDetail';
import StudentEnrollment from '../components/school/students/StudentEnrollment';
import SchoolAnalytics from '../components/school/analytics/SchoolAnalytics';
import SchoolSettings from '../components/school/settings/SchoolSettings';
import SubscriptionManagement from '../components/school/subscription/SubscriptionManagement';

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
import CertificateVerification from '../components/quiz/CertificateVerification';

// Note: Layout components are already imported above

/**
 * Centralized route configuration for the application
 * - Organized by role/access level
 * - Uses new URL structure
 * - Includes redirects from old URLs
 */
const routes = [
  // Default redirects
  {
    path: '/',
    element: <Navigate to="/login" replace />
  },
  
  // Public routes
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />
  },
  {
    path: '/reset-password/:token',
    element: <ResetPassword />
  },
  {
    path: '/invitation/:token',
    element: <InvitationRegister />
  },
  {
    path: '/recover-account',
    element: <RecoverAccount />
  },
  {
    path: '/verification-success',
    element: <VerificationSuccess />
  },
  {
    path: '/course-preview/:courseId/:token',
    element: <CoursePreview />
  },
  {
    path: '/certificates/verify/:verificationCode',
    element: <CertificateVerification />
  },
  {
    path: '/certificates/verify',
    element: <CertificateVerification />
  },
  
  // Role-based redirect
  {
    path: '/dashboard',
    element: (
      <PrivateRoute>
        <RoleBasedRedirect />
      </PrivateRoute>
    )
  },
  
  // Legacy URL redirects
  {
    path: '/dashboard/:role/*',
    element: <RoleBasedRedirect />
  },
  {
    path: '/admin/dashboard',
    element: <Navigate to="/admin/dashboard" replace />
  },
  {
    path: '/admin/saas/*',
    element: <Navigate to="/saas/*" replace />
  },
  
  // Admin routes
  {
    path: '/admin',
    element: (
      <PrivateRoute requiredRole="admin">
        <AdminLayout />
      </PrivateRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <AdminDashboard />
      },
      {
        path: 'users',
        element: <UserManagement />
      },
      {
        path: 'roles',
        element: <RoleManagement />
      },
      {
        path: 'permissions',
        element: <PermissionManagement />
      },
      {
        path: 'audit-logs',
        element: <AuditLogViewer />
      },
      {
        path: 'access-analytics',
        element: <AccessAnalytics />
      },
      {
        path: 'subscriptions',
        element: <SubscriptionAnalytics />
      },
      {
        path: 'role-assignment',
        element: <RoleAssignment />
      },
      {
        path: 'course-reviews',
        element: <CourseReviewDashboard />
      },
      {
        path: 'course-review/:courseId',
        element: <CourseReview />
      },
      {
        path: 'translations',
        element: <TranslationManagement />
      },
      {
        path: 'commission-config',
        element: <CommissionConfig />
      },
      {
        path: '*',
        element: <Navigate to="/admin/dashboard" replace />
      }
    ]
  },
  
  // SaaS Admin routes
  {
    path: '/saas',
    element: (
      <PrivateRoute requiredRole="superadmin">
        <SaaSLayout />
      </PrivateRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <SuperAdminDashboard />
      },
      {
        path: 'subscriptions',
        element: <SubscriptionPlans />
      },
      {
        path: 'roles',
        element: <UserRoles />
      },
      {
        path: 'billing',
        element: <BillingAnalytics />
      },
      {
        path: 'access',
        element: <AccessManagement />
      },
      {
        path: 'tenants',
        element: <TenantManagement />
      },
      {
        path: 'settings',
        element: <SystemSettings />
      },
      {
        path: '*',
        element: <Navigate to="/saas/dashboard" replace />
      }
    ]
  },
  
  // Instructor routes
  {
    path: '/instructor',
    element: (
      <PrivateRoute requiredRole="instructor">
        <InstructorLayout />
      </PrivateRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <InstructorDashboard />
      },
      {
        path: 'courses',
        element: <CoursePublishing />
      },
      {
        path: 'courses/create',
        element: <ModuleManager />
      },
      {
        path: 'courses/:courseId/preview-generator',
        element: <CoursePreviewGenerator />
      },
      {
        path: 'courses/:courseId/modules',
        element: <ModuleManager />
      },
      {
        path: 'courses/:courseId/modules/:moduleId/lessons',
        element: <LessonManager />
      },
      {
        path: 'videos',
        element: <VideoProviderManagement />
      },
      {
        path: 'videos/interactive-player',
        element: <InteractiveVideoPlayerDemo />
      },
      {
        path: 'videos/interactive-player/:lessonId',
        element: <InteractiveVideoPlayerDemo />
      },
      {
        path: 'content-dripping',
        element: <ContentDripSchedulerPage />
      },
      {
        path: 'content-dripping/:courseId',
        element: <ContentDripSchedulerPage />
      },
      {
        path: 'content-import-export',
        element: <ContentImportExportPage />
      },
      {
        path: 'courses/:courseId/content-dripping',
        element: <ContentDripSchedulerPage />
      },
      {
        path: '*',
        element: <Navigate to="/instructor/dashboard" replace />
      }
    ]
  },
  
  // Student routes
  {
    path: '/student',
    element: (
      <PrivateRoute requiredRole={['student', 'user']}>
        <StudentLayout />
      </PrivateRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <StudentDashboard />
      },
      {
        path: 'offline-content',
        element: <OfflineContentPage />
      },
      {
        path: 'courses/:courseId/offline-content',
        element: <OfflineContentPage />
      },
      // Add other student routes here
      {
        path: '*',
        element: <Navigate to="/student/dashboard" replace />
      }
    ]
  },
  
  // Affiliate routes
  {
    path: '/affiliate',
    element: (
      <PrivateRoute requiredRole="affiliate">
        <AffiliateLayout />
      </PrivateRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <AffiliateDashboard />
      },
      // Add other affiliate routes here
      {
        path: '*',
        element: <Navigate to="/affiliate/dashboard" replace />
      }
    ]
  },
  
  // School routes
  {
    path: '/school',
    element: (
      <PrivateRoute requiredRole="school">
        <SchoolLayout />
      </PrivateRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <SchoolDashboard />
      },
      {
        path: 'teachers',
        element: <TeacherManagement />
      },
      {
        path: 'teachers/invite',
        element: <TeacherInvite />
      },
      {
        path: 'teachers/:id',
        element: <TeacherDetail />
      },
      {
        path: 'courses',
        element: <CourseManagement />
      },
      {
        path: 'courses/approval',
        element: <CourseApproval />
      },
      {
        path: 'courses/:id',
        element: <CourseDetail />
      },
      {
        path: 'students',
        element: <StudentManagement />
      },
      {
        path: 'students/:id',
        element: <StudentDetail />
      },
      {
        path: 'students/enroll',
        element: <StudentEnrollment />
      },
      {
        path: 'students/:id/enroll',
        element: <StudentEnrollment />
      },
      {
        path: 'students/enrollments',
        element: <StudentManagement />
      },
      {
        path: 'analytics',
        element: <SchoolAnalytics />
      },
      {
        path: 'settings',
        element: <SchoolSettings />
      },
      {
        path: 'subscription',
        element: <SubscriptionManagement />
      },
      {
        path: 'calendar',
        element: <div>School Calendar (Coming Soon)</div>
      },
      {
        path: 'certificates',
        element: <div>Certificate Management (Coming Soon)</div>
      },
      {
        path: 'resources',
        element: <div>Resource Management (Coming Soon)</div>
      },
      {
        path: '*',
        element: <Navigate to="/school/dashboard" replace />
      }
    ]
  },
  
  // Catch-all route
  {
    path: '*',
    element: <Navigate to="/login" replace />
  }
];

export default routes;
