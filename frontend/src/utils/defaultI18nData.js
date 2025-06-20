/**
 * Default i18n resources for the CourseFunnels application
 * 
 * This file provides standard i18n resources for the application.
 * It's designed to be used by i18n.js for consistent translations across the application.
 * 
 * DEPRECATED: This module is provided for backward compatibility only.
 * New code should use proper i18n translation files instead.
 */

// Create default i18n resources
export const defaultI18nResources = {
  en: {
    // Default English translations
    common: {
      buttons: {
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        create: 'Create',
        submit: 'Submit'
      },
      labels: {
        name: 'Name',
        email: 'Email',
        password: 'Password',
        description: 'Description',
        title: 'Title'
      },
      messages: {
        success: 'Operation successful',
        error: 'An error occurred',
        loading: 'Loading...',
        noData: 'No data available'
      }
    }
  },
  ar: {
    // Default Arabic translations
    common: {
      buttons: {
        save: 'حفظ',
        cancel: 'إلغاء',
        delete: 'حذف',
        edit: 'تعديل',
        create: 'إنشاء',
        submit: 'إرسال'
      },
      labels: {
        name: 'الاسم',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        description: 'الوصف',
        title: 'العنوان'
      },
      messages: {
        success: 'تمت العملية بنجاح',
        error: 'حدث خطأ',
        loading: 'جاري التحميل...',
        noData: 'لا توجد بيانات متاحة'
      }
    }
  }
};

// Export for use in defaultData.js
export default defaultI18nResources;
