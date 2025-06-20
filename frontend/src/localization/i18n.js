import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import English namespace translations
import commonEN from './locales/en/namespaces/common.json';
import authEN from './locales/en/namespaces/auth.json';
import dashboardEN from './locales/en/namespaces/dashboard.json';
import coursesEN from './locales/en/namespaces/courses.json';
import analyticsEN from './locales/en/namespaces/analytics.json';
import usersEN from './locales/en/namespaces/users.json';
import errorsEN from './locales/en/namespaces/errors.json';
import formsEN from './locales/en/namespaces/forms.json';
import notificationsEN from './locales/en/namespaces/notifications.json';
import paymentsEN from './locales/en/namespaces/payments.json';
import settingsEN from './locales/en/namespaces/settings.json';
import uiEN from './locales/en/namespaces/ui.json';
import adminEN from './locales/en/namespaces/admin.json';
import navbarEN from './locales/en/namespaces/navbar.json';
import affiliateEN from './locales/en/namespaces/affiliate.json';
import saasEN from './locales/en/namespaces/saas.json';
import instructorEN from './locales/en/namespaces/instructor.json';
import studentEN from './locales/en/namespaces/student.json';

// Import Arabic namespace translations
import commonAR from './locales/ar/namespaces/common.json';
import authAR from './locales/ar/namespaces/auth.json';
import dashboardAR from './locales/ar/namespaces/dashboard.json';
import coursesAR from './locales/ar/namespaces/courses.json';
import analyticsAR from './locales/ar/namespaces/analytics.json';
import usersAR from './locales/ar/namespaces/users.json';
import errorsAR from './locales/ar/namespaces/errors.json';
import formsAR from './locales/ar/namespaces/forms.json';
import notificationsAR from './locales/ar/namespaces/notifications.json';
import paymentsAR from './locales/ar/namespaces/payments.json';
import settingsAR from './locales/ar/namespaces/settings.json';
import uiAR from './locales/ar/namespaces/ui.json';
import adminAR from './locales/ar/namespaces/admin.json';
import navbarAR from './locales/ar/namespaces/navbar.json';
import affiliateAR from './locales/ar/namespaces/affiliate.json';
import saasAR from './locales/ar/namespaces/saas.json';
import instructorAR from './locales/ar/namespaces/instructor.json';
import studentAR from './locales/ar/namespaces/student.json';

// Default resources for i18next with namespaces (used as fallback if API fails)
const defaultResources = {
  en: {
    common: commonEN,
    auth: authEN,
    dashboard: dashboardEN,
    courses: coursesEN,
    analytics: analyticsEN,
    users: usersEN,
    errors: errorsEN,
    forms: formsEN,
    notifications: notificationsEN,
    payments: paymentsEN,
    settings: settingsEN,
    ui: uiEN,
    admin: adminEN,
    navbar: navbarEN,
    affiliate: affiliateEN,
    saas: saasEN,
    instructor: instructorEN,
    student: studentEN
  },
  ar: {
    common: commonAR,
    auth: authAR,
    dashboard: dashboardAR,
    courses: coursesAR,
    analytics: analyticsAR,
    users: usersAR,
    errors: errorsAR,
    forms: formsAR,
    notifications: notificationsAR,
    payments: paymentsAR,
    settings: settingsAR,
    ui: uiAR,
    admin: adminAR,
    navbar: navbarAR,
    affiliate: affiliateAR,
    saas: saasAR,
    instructor: instructorAR,
    student: studentAR
  }
};

// Initialize i18next
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: defaultResources,
    fallbackLng: 'en',
    debug: process.env.NODE_ENV === 'development',
    interpolation: {
      escapeValue: false // React already safes from XSS
    },
    react: {
      useSuspense: false
    }
  });

// Function to change the language
export const changeLanguage = async (lng) => {
  try {
    // Update document direction for RTL languages
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
    
    // Change the language in i18next
    await i18n.changeLanguage(lng);
    
    return true;
  } catch (error) {
    console.error('Error changing language:', error);
    return false;
  }
};

// Initialize language direction on load
const currentLng = i18n.language || window.localStorage.i18nextLng || 'en';
document.documentElement.dir = currentLng === 'ar' ? 'rtl' : 'ltr';

export default i18n;
