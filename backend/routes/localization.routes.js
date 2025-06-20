const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');

/**
 * @route GET /api/localization/:language
 * @desc Get localization resources for a specific language
 * @access Public
 */
router.get('/:language', (req, res) => {
  try {
    const { language } = req.params;
    
    // Mock data for demonstration purposes
    // In a real implementation, this would come from a database or files
    const resources = {
      en: {
        translation: {
          common: {
            welcome: "Welcome to CourseFunnels",
            login: "Log In",
            signup: "Sign Up",
            logout: "Log Out",
            dashboard: "Dashboard",
            courses: "Courses",
            analytics: "Analytics",
            settings: "Settings",
            profile: "Profile"
          },
          errors: {
            general: "Something went wrong",
            notFound: "Resource not found",
            unauthorized: "Unauthorized access"
          }
        }
      },
      ar: {
        translation: {
          common: {
            welcome: "مرحبًا بك في CourseFunnels",
            login: "تسجيل الدخول",
            signup: "التسجيل",
            logout: "تسجيل الخروج",
            dashboard: "لوحة التحكم",
            courses: "الدورات",
            analytics: "التحليلات",
            settings: "الإعدادات",
            profile: "الملف الشخصي"
          },
          errors: {
            general: "حدث خطأ ما",
            notFound: "المورد غير موجود",
            unauthorized: "وصول غير مصرح به"
          }
        }
      }
    };

    if (!resources[language]) {
      return res.status(404).json({ message: `Localization resources for ${language} not found` });
    }

    res.json(resources[language]);
  } catch (error) {
    console.error(`Error fetching localization resources for ${req.params.language}:`, error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route GET /api/localization
 * @desc Get all available localization resources
 * @access Public
 */
router.get('/', (req, res) => {
  try {
    // Mock data for demonstration purposes
    const resources = {
      en: {
        translation: {
          common: {
            welcome: "Welcome to CourseFunnels",
            login: "Log In",
            signup: "Sign Up",
            logout: "Log Out"
          }
        }
      },
      ar: {
        translation: {
          common: {
            welcome: "مرحبًا بك في CourseFunnels",
            login: "تسجيل الدخول",
            signup: "التسجيل",
            logout: "تسجيل الخروج"
          }
        }
      }
    };

    res.json(resources);
  } catch (error) {
    console.error('Error fetching all localization resources:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route GET /api/localization/formats/:locale
 * @desc Get currency and date formatting configurations
 * @access Public
 */
router.get('/formats/:locale', (req, res) => {
  try {
    const { locale } = req.params;
    
    // Default formatting configurations
    const formatConfigs = {
      en: {
        currency: {
          currency: 'USD',
          symbol: '$',
          symbolPosition: 'before',
          thousandsSeparator: ',',
          decimalSeparator: '.',
          decimalPlaces: 2
        },
        date: {
          dateFormat: 'MM/DD/YYYY',
          timeFormat: 'h:mm A',
          dateTimeFormat: 'MM/DD/YYYY h:mm A',
          firstDayOfWeek: 0 // Sunday
        }
      },
      ar: {
        currency: {
          currency: 'SAR',
          symbol: 'ر.س',
          symbolPosition: 'after',
          thousandsSeparator: '٬',
          decimalSeparator: '٫',
          decimalPlaces: 2
        },
        date: {
          dateFormat: 'DD/MM/YYYY',
          timeFormat: 'h:mm A',
          dateTimeFormat: 'DD/MM/YYYY h:mm A',
          firstDayOfWeek: 6 // Saturday
        }
      }
    };

    const config = formatConfigs[locale] || formatConfigs.en;
    res.json(config);
  } catch (error) {
    console.error(`Error fetching format configurations for ${req.params.locale}:`, error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route PUT /api/localization/:language/:namespace/:key
 * @desc Update a translation key
 * @access Protected
 */
router.put('/:language/:namespace/:key', auth, (req, res) => {
  try {
    const { language, namespace, key } = req.params;
    const { value } = req.body;

    // In a real implementation, this would update the database or files
    // For now, just return success
    res.json({ success: true, message: `Updated ${language}.${namespace}.${key} to "${value}"` });
  } catch (error) {
    console.error(`Error updating translation:`, error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
