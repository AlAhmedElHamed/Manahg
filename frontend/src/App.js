import React, {useEffect} from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useRoutes } from 'react-router-dom';
import './App.css';
import './styles/main.css';
import './styles/theme.css';
import './styles/body-themes.css';
import './styles/dark-theme-consolidated.css'; // Comprehensive dark theme styling
import './styles/theme-override.css'; // Force theme styles to be applied

// Import layout component styles
import './components/layout/base/BaseLayout.css';
import './components/layout/base/SidebarBase.css';
import './components/layout/base/HeaderBase.css';

// Import role-specific layout styles
import './components/layout/saas/SaaSLayout.css';

import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import setAuthToken from './utils/setAuthToken';

// Accessibility Components
import { SkipNavigation, AnnouncementProvider, AccessibilityAudit } from './components/common/accessibility';

// Import centralized routes configuration
import routes from './routing/routes';

// Import role-specific layouts
import AdminLayout from './components/layout/admin/AdminLayout';
import SaaSLayout from './components/layout/saas/SaaSLayout';
import InstructorLayout from './components/layout/instructor/InstructorLayout';
import StudentLayout from './components/layout/student/StudentLayout';
import AffiliateLayout from './components/layout/affiliate/AffiliateLayout';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import InvitationRegister from './components/auth/InvitationRegister';
import AccountRecovery from './components/auth/AccountRecovery';
import RecoverAccount from './components/auth/RecoverAccount';
import VerificationSuccess from './components/auth/VerificationSuccess';

// Admin Components
import UserManagement from './components/admin/UserManagement';
import RoleAssignment from './components/admin/RoleAssignment';
import CourseReviewDashboard from './components/admin/CourseReviewDashboard';
import CourseReview from './components/admin/CourseReview';
import TranslationManagement from './components/admin/TranslationManagement';
import CommissionConfig from './components/admin/CommissionConfig';
// AdminDashboard removed - using SaaS Admin only
import SaaSAdminDashboard from './components/admin/SaaSAdminDashboard';
import AccessManagement from './components/admin/AccessManagement';
import RoleManagement from './components/admin/RoleManagement';
import PermissionManagement from './components/admin/PermissionManagement';
import AuditLogViewer from './components/admin/AuditLogViewer';
import AccessAnalytics from './components/admin/AccessAnalytics';
import SubscriptionAnalytics from './components/admin/SubscriptionAnalytics';
import SubscriptionPlans from './components/admin/SubscriptionPlans';
import UserRoles from './components/admin/UserRoles';
import BillingAnalytics from './components/admin/BillingAnalytics';
import TenantManagement from './components/admin/TenantManagement';
import SystemSettings from './components/admin/SystemSettings';

// Course Components
import CoursePreviewGenerator from './components/courses/CoursePreviewGenerator';
import CoursePreview from './components/courses/CoursePreview';
import CoursePublishing from './components/courses/CoursePublishing';
import ModuleManager from './components/courses/ModuleManager';
import LessonManager from './components/courses/LessonManager';
import DripContentScheduler from './components/courses/DripContentScheduler';
import ContentNotifications from './components/courses/ContentNotifications';

// Quiz Components
import QuizManager from './components/quiz/QuizManager';
import QuizEditor from './components/quiz/QuizEditor';
import QuizPreview from './components/quiz/QuizPreview';
import QuizTaker from './components/quiz/QuizTaker';
import QuizResults from './components/quiz/QuizResults';
import CertificateViewer from './components/quiz/CertificateViewer';
import CertificateVerification from './components/certificates/CertificateVerification';
import AiEssayGradingSettings from './components/aiEssayGrading/AiEssayGradingSettings';
import AiEssayGradingReview from './components/aiEssayGrading/AiEssayGradingReview';
import CertificateMarketplace from './components/certificates/CertificateMarketplace';
import CertificateMarketplaceDetail from './components/certificates/CertificateMarketplaceDetail';
import CourseProgress from './components/progress/CourseProgress';
import CourseProgressStats from './components/progress/CourseProgressStats';
import LearningPathVisualizer from './components/progress/LearningPathVisualizer';
import AchievementDisplay from './components/progress/AchievementDisplay';
import ProgressReport from './components/progress/ProgressReport';

// Progress Tracking Components
import StudentProgress from './components/progress/StudentProgress';

// Media Components
import MediaLibraryPage from './pages/MediaLibraryPage';
import VideoProviderManagement from './pages/VideoProviderManagement';

// Template and Landing Page Components
import TemplateGalleryPage from './pages/TemplateGalleryPage';
import LandingPageEditor from './pages/LandingPageEditor';
import LandingPagesListPage from './pages/LandingPagesListPage';
import PageEditor from './components/editor/PageEditor';

// Funnel Components
import FunnelsListPage from './pages/FunnelsListPage';
import FunnelFlowEditor from './components/funnels/FunnelFlowEditor';
import FunnelAnalytics from './components/funnels/FunnelAnalytics';

// Affiliate Components
import AffiliateProgram from './components/affiliate/AffiliateProgram';
import CommissionStructure from './components/affiliate/CommissionStructure';
import TrackingLinkGenerator from './components/affiliate/TrackingLinkGenerator';
import AffiliateAnalytics from './components/affiliate/AffiliateAnalytics';
import AffiliatePayments from './components/affiliate/AffiliatePayments';

// Payment Components
import PaymentMethodsPage from './pages/PaymentMethodsPage';
import AddPaymentMethodPage from './pages/AddPaymentMethodPage';
import SubscriptionPage from './pages/SubscriptionPage';

// Settings Components
import SettingsPage from './pages/SettingsPage';

// Demo Components
import FormatDemo from './components/demo/FormatDemo';

// Analytics Components
import AnalyticsDashboard from './pages/AnalyticsDashboard';

// Community Components
import CommunityPage from './pages/community/CommunityPage';
import ForumPage from './pages/community/ForumPage';
import MessagingPage from './pages/community/MessagingPage';
import GroupsPage from './pages/community/GroupsPage';
import QAPage from './pages/community/QAPage';
import SharingPage from './pages/community/SharingPage';

// New Page Components
import AppsPage from './pages/AppsPage';
import CoursesPage from './pages/CoursesPage';
import BundlesPage from './pages/BundlesPage';
import OrdersPage from './pages/OrdersPage';
import ContactsPage from './pages/ContactsPage';
import OffersPage from './pages/OffersPage';
import IntegrationsPage from './pages/IntegrationsPage';

// Dashboard Components
import Dashboard from './components/dashboard/Dashboard';
import { AdminDashboard, InstructorDashboard, StudentDashboard, AffiliateDashboard, SuperAdminDashboard } from './components/dashboard/role-dashboards';

// Layout Components
import NotFound from './components/layout/NotFound';
import PrivateRoute from './components/routing/PrivateRoute';
import RoleBasedRedirect from './components/routing/RoleBasedRedirect';

// AppRoutes component to render routes using the useRoutes hook
const AppRoutes = () => {
  // Replace layout placeholders with actual layout components
  const processedRoutes = routes.map(route => {
    // Skip routes that don't need layout replacement
    if (!route.element || typeof route.element.type !== 'function') {
      return route;
    }

    // Check if the route element is a placeholder layout and replace it
    const elementType = route.element.type.name;
    if (elementType === 'AdminLayout') {
      return { ...route, element: <AdminLayout /> };
    } else if (elementType === 'SaaSLayout') {
      return { ...route, element: <SaaSLayout /> };
    } else if (elementType === 'InstructorLayout') {
      return { ...route, element: <InstructorLayout /> };
    } else if (elementType === 'StudentLayout') {
      return { ...route, element: <StudentLayout /> };
    } else if (elementType === 'AffiliateLayout') {
      return { ...route, element: <AffiliateLayout /> };
    }
    
    return route;
  });

  return useRoutes(processedRoutes);
};

function App() {
  useEffect(() => {
    // Check for token in localStorage and set auth token header
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      console.log('Token found in localStorage, setting auth headers');
    }
  }, []);

  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <AnnouncementProvider>
            <Router>
              <div className="App">
                <SkipNavigation links={[
                  { href: '#main-content', label: 'Skip to main content' },
                  { href: '#navigation', label: 'Skip to navigation' }
                ]} />
                <AccessibilityAudit enabled={process.env.NODE_ENV === 'development'} />
                <AppRoutes />

              </div>
            </Router>
          </AnnouncementProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
