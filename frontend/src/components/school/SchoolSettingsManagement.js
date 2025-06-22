import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaCog,
  FaSave,
  FaUndo,
  FaSpinner,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSchool,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaGlobe,
  FaImage,
  FaPalette,
  FaBell,
  FaShieldAlt,
  FaUsers,
  FaBook,
  FaGraduationCap,
  FaDollarSign,
  FaCalendarAlt,
  FaLanguage,
  FaCloudUploadAlt,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaDatabase,
  FaChartLine,
  FaFileAlt,
  FaLock,
  FaChalkboardTeacher
} from 'react-icons/fa';
import { getSchoolSettings, updateSchoolSettings } from '../../services/schoolService';

const SchoolSettingsManagement = () => {
  const { t } = useTranslation('settings');
  const [settings, setSettings] = useState({
    general: {
      schoolName: '',
      description: '',
      website: '',
      email: '',
      phone: '',
      address: '',
      logo: '',
      favicon: '',
      timezone: 'UTC',
      language: 'en',
      currency: 'USD'
    },
    branding: {
      primaryColor: '#3B82F6',
      secondaryColor: '#10B981',
      accentColor: '#F59E0B',
      logoPosition: 'left',
      customCSS: '',
      headerStyle: 'modern',
      footerText: ''
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      studentEnrollment: true,
      courseCompletion: true,
      paymentReceived: true,
      instructorApplications: true,
      systemMaintenance: true
    },
    security: {
      twoFactorAuth: false,
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: false
      },
      sessionTimeout: 30,
      loginAttempts: 5,
      ipWhitelist: [],
      sslRequired: true
    },
    enrollment: {
      autoApproval: false,
      requirePayment: true,
      allowGuestCheckout: true,
      maxStudentsPerCourse: 100,
      enrollmentDeadline: 7,
      refundPolicy: 'flexible',
      certificateGeneration: true
    },
    payment: {
      currency: 'USD',
      taxRate: 0,
      processingFee: 0,
      paymentMethods: {
        creditCard: true,
        paypal: true,
        bankTransfer: false,
        cryptocurrency: false
      },
      invoicePrefix: 'INV-',
      autoInvoicing: true
    },
    content: {
      allowDownloads: true,
      videoQuality: 'auto',
      maxFileSize: 100,
      allowedFileTypes: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'mp4', 'mp3'],
      contentProtection: true,
      watermark: false
    },
    analytics: {
      googleAnalytics: '',
      facebookPixel: '',
      trackingEnabled: true,
      dataRetention: 365,
      anonymizeIPs: true,
      cookieConsent: true
    }
  });
  const [activeTab, setActiveTab] = useState('general');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [originalSettings, setOriginalSettings] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const settingsData = await getSchoolSettings();
      const fetchedSettings = settingsData.data || settings;
      setSettings(fetchedSettings);
      setOriginalSettings(JSON.parse(JSON.stringify(fetchedSettings)));
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const handleNestedSettingChange = (section, parentField, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [parentField]: {
          ...prev[section][parentField],
          [field]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage('');
    
    try {
      await updateSchoolSettings(settings);
      setOriginalSettings(JSON.parse(JSON.stringify(settings)));
      setHasChanges(false);
      setSuccessMessage(t('save.success', 'Settings saved successfully'));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSettings = () => {
    if (window.confirm(t('reset.confirm', 'Are you sure you want to reset all changes?'))) {
      setSettings(JSON.parse(JSON.stringify(originalSettings)));
      setHasChanges(false);
    }
  };

  const tabs = [
    { id: 'general', name: t('tabs.general', 'General'), icon: FaSchool },
    { id: 'branding', name: t('tabs.branding', 'Branding'), icon: FaPalette },
    { id: 'notifications', name: t('tabs.notifications', 'Notifications'), icon: FaBell },
    { id: 'security', name: t('tabs.security', 'Security'), icon: FaShieldAlt },
    { id: 'enrollment', name: t('tabs.enrollment', 'Enrollment'), icon: FaUsers },
    { id: 'payment', name: t('tabs.payment', 'Payment'), icon: FaDollarSign },
    { id: 'content', name: t('tabs.content', 'Content'), icon: FaBook },
    { id: 'analytics', name: t('tabs.analytics', 'Analytics'), icon: FaChartLine }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
        <span className="ml-2">{t('loading', 'Loading settings...')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaExclamationTriangle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('error.title', 'Error')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchSettings}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaSchool className="inline mr-2" />
            {t('general.schoolName', 'School Name')}
          </label>
          <input
            type="text"
            value={settings.general.schoolName}
            onChange={(e) => handleSettingChange('general', 'schoolName', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={t('general.schoolNamePlaceholder', 'Enter school name...')}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaGlobe className="inline mr-2" />
            {t('general.website', 'Website')}
          </label>
          <input
            type="url"
            value={settings.general.website}
            onChange={(e) => handleSettingChange('general', 'website', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('general.description', 'Description')}
        </label>
        <textarea
          value={settings.general.description}
          onChange={(e) => handleSettingChange('general', 'description', e.target.value)}
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder={t('general.descriptionPlaceholder', 'Enter school description...')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaEnvelope className="inline mr-2" />
            {t('general.email', 'Email')}
          </label>
          <input
            type="email"
            value={settings.general.email}
            onChange={(e) => handleSettingChange('general', 'email', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="contact@school.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaPhone className="inline mr-2" />
            {t('general.phone', 'Phone')}
          </label>
          <input
            type="tel"
            value={settings.general.phone}
            onChange={(e) => handleSettingChange('general', 'phone', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="+1 (555) 123-4567"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FaMapMarkerAlt className="inline mr-2" />
          {t('general.address', 'Address')}
        </label>
        <textarea
          value={settings.general.address}
          onChange={(e) => handleSettingChange('general', 'address', e.target.value)}
          rows={2}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder={t('general.addressPlaceholder', 'Enter school address...')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaCalendarAlt className="inline mr-2" />
            {t('general.timezone', 'Timezone')}
          </label>
          <select
            value={settings.general.timezone}
            onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern Time</option>
            <option value="America/Chicago">Central Time</option>
            <option value="America/Denver">Mountain Time</option>
            <option value="America/Los_Angeles">Pacific Time</option>
            <option value="Europe/London">London</option>
            <option value="Europe/Paris">Paris</option>
            <option value="Asia/Tokyo">Tokyo</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaLanguage className="inline mr-2" />
            {t('general.language', 'Language')}
          </label>
          <select
            value={settings.general.language}
            onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="it">Italian</option>
            <option value="pt">Portuguese</option>
            <option value="zh">Chinese</option>
            <option value="ja">Japanese</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaDollarSign className="inline mr-2" />
            {t('general.currency', 'Currency')}
          </label>
          <select
            value={settings.general.currency}
            onChange={(e) => handleSettingChange('general', 'currency', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="USD">USD - US Dollar</option>
            <option value="EUR">EUR - Euro</option>
            <option value="GBP">GBP - British Pound</option>
            <option value="CAD">CAD - Canadian Dollar</option>
            <option value="AUD">AUD - Australian Dollar</option>
            <option value="JPY">JPY - Japanese Yen</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderBrandingSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('branding.primaryColor', 'Primary Color')}
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={settings.branding.primaryColor}
              onChange={(e) => handleSettingChange('branding', 'primaryColor', e.target.value)}
              className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={settings.branding.primaryColor}
              onChange={(e) => handleSettingChange('branding', 'primaryColor', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('branding.secondaryColor', 'Secondary Color')}
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={settings.branding.secondaryColor}
              onChange={(e) => handleSettingChange('branding', 'secondaryColor', e.target.value)}
              className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={settings.branding.secondaryColor}
              onChange={(e) => handleSettingChange('branding', 'secondaryColor', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('branding.accentColor', 'Accent Color')}
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={settings.branding.accentColor}
              onChange={(e) => handleSettingChange('branding', 'accentColor', e.target.value)}
              className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={settings.branding.accentColor}
              onChange={(e) => handleSettingChange('branding', 'accentColor', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FaImage className="inline mr-2" />
            {t('branding.logoPosition', 'Logo Position')}
          </label>
          <select
            value={settings.branding.logoPosition}
            onChange={(e) => handleSettingChange('branding', 'logoPosition', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="left">{t('branding.logoLeft', 'Left')}</option>
            <option value="center">{t('branding.logoCenter', 'Center')}</option>
            <option value="right">{t('branding.logoRight', 'Right')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('branding.headerStyle', 'Header Style')}
          </label>
          <select
            value={settings.branding.headerStyle}
            onChange={(e) => handleSettingChange('branding', 'headerStyle', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="modern">{t('branding.styleModern', 'Modern')}</option>
            <option value="classic">{t('branding.styleClassic', 'Classic')}</option>
            <option value="minimal">{t('branding.styleMinimal', 'Minimal')}</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('branding.footerText', 'Footer Text')}
        </label>
        <textarea
          value={settings.branding.footerText}
          onChange={(e) => handleSettingChange('branding', 'footerText', e.target.value)}
          rows={2}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder={t('branding.footerTextPlaceholder', 'Enter footer text...')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('branding.customCSS', 'Custom CSS')}
        </label>
        <textarea
          value={settings.branding.customCSS}
          onChange={(e) => handleSettingChange('branding', 'customCSS', e.target.value)}
          rows={6}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
          placeholder="/* Enter custom CSS here */"
        />
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{t('notifications.channels', 'Notification Channels')}</h3>
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.emailNotifications}
              onChange={(e) => handleSettingChange('notifications', 'emailNotifications', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaEnvelope className="mr-2 text-gray-600" />
            {t('notifications.email', 'Email Notifications')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.smsNotifications}
              onChange={(e) => handleSettingChange('notifications', 'smsNotifications', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaPhone className="mr-2 text-gray-600" />
            {t('notifications.sms', 'SMS Notifications')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.pushNotifications}
              onChange={(e) => handleSettingChange('notifications', 'pushNotifications', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaBell className="mr-2 text-gray-600" />
            {t('notifications.push', 'Push Notifications')}
          </label>
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{t('notifications.events', 'Event Notifications')}</h3>
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.studentEnrollment}
              onChange={(e) => handleSettingChange('notifications', 'studentEnrollment', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaUsers className="mr-2 text-gray-600" />
            {t('notifications.studentEnrollment', 'Student Enrollment')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.courseCompletion}
              onChange={(e) => handleSettingChange('notifications', 'courseCompletion', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaGraduationCap className="mr-2 text-gray-600" />
            {t('notifications.courseCompletion', 'Course Completion')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.paymentReceived}
              onChange={(e) => handleSettingChange('notifications', 'paymentReceived', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaDollarSign className="mr-2 text-gray-600" />
            {t('notifications.paymentReceived', 'Payment Received')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.instructorApplications}
              onChange={(e) => handleSettingChange('notifications', 'instructorApplications', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaChalkboardTeacher className="mr-2 text-gray-600" />
            {t('notifications.instructorApplications', 'Instructor Applications')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.notifications.systemMaintenance}
              onChange={(e) => handleSettingChange('notifications', 'systemMaintenance', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaCog className="mr-2 text-gray-600" />
            {t('notifications.systemMaintenance', 'System Maintenance')}
          </label>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{t('security.authentication', 'Authentication')}</h3>
        <div className="space-y-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.security.twoFactorAuth}
              onChange={(e) => handleSettingChange('security', 'twoFactorAuth', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaShieldAlt className="mr-2 text-gray-600" />
            {t('security.twoFactorAuth', 'Two-Factor Authentication')}
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.security.sslRequired}
              onChange={(e) => handleSettingChange('security', 'sslRequired', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <FaLock className="mr-2 text-gray-600" />
            {t('security.sslRequired', 'Require SSL/HTTPS')}
          </label>
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{t('security.passwordPolicy', 'Password Policy')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('security.minLength', 'Minimum Length')}
            </label>
            <input
              type="number"
              min="6"
              max="32"
              value={settings.security.passwordPolicy.minLength}
              onChange={(e) => handleNestedSettingChange('security', 'passwordPolicy', 'minLength', parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.security.passwordPolicy.requireUppercase}
                onChange={(e) => handleNestedSettingChange('security', 'passwordPolicy', 'requireUppercase', e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              {t('security.requireUppercase', 'Require Uppercase')}
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.security.passwordPolicy.requireLowercase}
                onChange={(e) => handleNestedSettingChange('security', 'passwordPolicy', 'requireLowercase', e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              {t('security.requireLowercase', 'Require Lowercase')}
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.security.passwordPolicy.requireNumbers}
                onChange={(e) => handleNestedSettingChange('security', 'passwordPolicy', 'requireNumbers', e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              {t('security.requireNumbers', 'Require Numbers')}
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.security.passwordPolicy.requireSpecialChars}
                onChange={(e) => handleNestedSettingChange('security', 'passwordPolicy', 'requireSpecialChars', e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              {t('security.requireSpecialChars', 'Require Special Characters')}
            </label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('security.sessionTimeout', 'Session Timeout (minutes)')}
          </label>
          <input
            type="number"
            min="5"
            max="480"
            value={settings.security.sessionTimeout}
            onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('security.loginAttempts', 'Max Login Attempts')}
          </label>
          <input
            type="number"
            min="3"
            max="10"
            value={settings.security.loginAttempts}
            onChange={(e) => handleSettingChange('security', 'loginAttempts', parseInt(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="school-settings-management p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('title', 'School Settings')}</h1>
            <p className="text-gray-600 mt-1">{t('subtitle', 'Configure your school settings and preferences')}</p>
          </div>
          <div className="flex items-center space-x-3">
            {hasChanges && (
              <button
                onClick={handleResetSettings}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 flex items-center"
              >
                <FaUndo className="mr-2" />
                {t('actions.reset', 'Reset')}
              </button>
            )}
            <button
              onClick={handleSaveSettings}
              disabled={isSaving || !hasChanges}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              {isSaving ? <FaSpinner className="animate-spin mr-2" /> : <FaSave className="mr-2" />}
              {t('actions.save', 'Save Settings')}
            </button>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
          <FaCheckCircle className="h-5 w-5 text-green-600 mr-3" />
          <span className="text-green-800">{successMessage}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <FaExclamationTriangle className="h-5 w-5 text-red-600 mr-3" />
          <span className="text-red-800">{error}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-lg shadow-md p-4">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-500'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent className="mr-3 h-4 w-4" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            {activeTab === 'general' && renderGeneralSettings()}
            {activeTab === 'branding' && renderBrandingSettings()}
            {activeTab === 'notifications' && renderNotificationSettings()}
            {activeTab === 'security' && renderSecuritySettings()}
            {/* Add other tab renderers as needed */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchoolSettingsManagement;