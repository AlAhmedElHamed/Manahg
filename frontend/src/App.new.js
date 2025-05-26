import React, { useEffect } from 'react';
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
