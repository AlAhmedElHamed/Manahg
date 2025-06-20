import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import AuthFooter from './AuthFooter';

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
    <div className="forgot-password-container">
      <h2>{t('resetPassword')}</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {success && (
        <div className="alert alert-success">
          {t('resetLinkSent')}
        </div>
      )}
      
      <p className="instructions">
        {t('resetInstructions')}
      </p>
      
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="email">{t('emailAddress')}</label>
          <input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={onChange}
            placeholder={t('enterEmail')}
            required
          />
        </div>
        
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? t('sending') : t('sendResetLink')}
        </button>
      </form>
      
      <div className="forgot-password-links">
        <p className="mt-3">
          {t('rememberPassword')} <Link to="/login">{t('backToLogin')}</Link>
        </p>
        <p className="mt-2">
          {t('cantAccessEmail')} <Link to="/recover-account">{t('tryOtherRecoveryOptions')}</Link>
        </p>
      </div>
      
      <AuthFooter />
    </div>
  );
};

export default ForgotPassword;
