import React from 'react';
import { useTranslation } from 'react-i18next';
import ThemeSwitcher from '../common/ThemeSwitcher';
import './AuthFooter.css';

const AuthFooter = () => {
  const { t, i18n } = useTranslation('common');
  
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('i18nextLng', lng);
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lng;
  };

  return (
    <div className="auth-footer">
      <div className="footer-left">
        © {t('copyright')}
      </div>
      
      <div className="footer-right">
        <div className="language-selector">
          <select onChange={(e) => changeLanguage(e.target.value)} value={localStorage.getItem('i18nextLng') || 'en'}>
            <option value="en">{t('english')}</option>
            <option value="ar">{t('arabic')}</option>
          </select>
        </div>
        
        <ThemeSwitcher variant="icon" className="auth-theme-switcher" />
        
        <div className="privacy-policy">
          <a href="/privacy-policy">{t('privacyPolicy')}</a>
        </div>
      </div>
    </div>
  );
};

export default AuthFooter;

