import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { EnvelopeIcon } from '../common/icons';
import AuthFooter from './AuthFooter';
import StyledInput from '../common/StyledInput';
import StyledButton from '../common/StyledButton';
import './ForgotPassword-dark.css';
import './AuthShared.css';

const ForgotPassword = () => {
  const { t, i18n } = useTranslation('auth');
  
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = e => {
    setEmail(e.target.value);
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setSuccess(false);
    
    // Validate email
    if (!email) {
      return setError(t('emailRequired'));
    }
    
    try {
      setLoading(true);
      
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      const body = JSON.stringify({ email });
      
      await axios.post('/api/auth/forgot-password', body, config);
      
      setSuccess(true);
      setEmail('');
      
    } catch (err) {
      setError(err.response?.data?.message || t('failedToSendResetLink'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page forgot-password-container">
      {/* Decorative elements */}
      <div className="auth-decoration decoration-top-left">
        <img src="https://picsum.photos/seed/email/80/80" alt="Email icon" style={{ width: '80px' }} />
      </div>
      <div className="auth-decoration decoration-bottom-right">
        <img src="https://picsum.photos/seed/lock/100/100" alt="Lock icon" style={{ width: '100px' }} />
      </div>
      
      <div className="auth-card forgot-password-card">
        <div className="auth-logo">
          <img src="https://cdn.salla.network/images/logo/logo-wide.svg" alt="courseFunnels" />
        </div>
        
        <h1 className="auth-title forgot-password-title">{t('resetPassword')}</h1>
        <p className="auth-subtitle instructions">{t('resetInstructions')}</p>
        
        {error && <div className="auth-alert auth-alert-danger">{error}</div>}
        {success && (
          <div className="auth-alert auth-alert-success">
            {t('resetLinkSent')}
          </div>
        )}
        
        <form onSubmit={onSubmit} className="auth-form">
          <StyledInput
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={onChange}
            placeholder={t('enterEmail')}
            required
            label={t('emailAddress')}
            icon={<EnvelopeIcon />}
          />
          
          <StyledButton 
            type="submit" 
            variant="primary" 
            size="medium" 
            fullWidth 
            disabled={loading}
          >
            {loading ? t('sending') : t('sendResetLink')}
          </StyledButton>
        </form>
        
        <div className="forgot-password-links">
          <p className="mt-3">
            {t('rememberPassword')} <Link to="/login" className="auth-link">{t('backToLogin')}</Link>
          </p>
          <p className="mt-2">
            {t('cantAccessEmail')} <Link to="/recover-account" className="auth-link">{t('tryOtherRecoveryOptions')}</Link>
          </p>
        </div>
      </div>
      
      <div className="auth-footer">
        <AuthFooter />
      </div>
    </div>
  );
};

export default ForgotPassword;
