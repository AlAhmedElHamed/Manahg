import React, {useEffect, useState, useCallback} from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthFooter from './AuthFooter';

const SocialAuthSuccess = () => {
  const { t } = useTranslation('auth');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    // Get token from URL query parameters
    const params = new URLSearchParams(location.search);
    const token = params.get('token');

    if (token) {
      // Store token in localStorage
      localStorage.setItem('token', token);
      setLoading(false);
    } else {
      setError(t('authFailedNoToken'));
      setLoading(false);
    }
  }, [location]);

  if (loading) {
    return (
      <div className="social-auth-success-container">
        <div className="auth-content">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>{t('completingAuthentication')}</p>
          </div>
          <AuthFooter />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="social-auth-success-container">
        <div className="auth-content">
          <div className="error-message">
            <h2>{t('authenticationError')}</h2>
            <p>{error}</p>
            <Link to="/login" className="btn btn-primary">
              {t('returnToLogin')}
            </Link>
          </div>
          <AuthFooter />
        </div>
      </div>
    );
  }

  return (
    <div className="social-auth-success-container">
      <div className="auth-content">
        <div className="success-card">
          <div className="success-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h2>{t('authenticationSuccessful')}</h2>
          <p>{t('socialLoginSuccess')}</p>
          <div className="action-buttons">
            <Link to="/dashboard" className="btn btn-primary">
              {t('goToDashboard')}
            </Link>
          </div>
        </div>
        <AuthFooter />
      </div>
    </div>
  );
};

export default SocialAuthSuccess;

