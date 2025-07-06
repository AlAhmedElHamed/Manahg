import React, {useState, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthService from '../../services/auth.service';
import api from '../../utils/api';
import { EnvelopeIcon, LockIcon, EyeIcon, EyeSlashIcon } from '../common/icons';
import ThemeSwitcher from '../common/ThemeSwitcher';
import { changeLanguage } from '../../localization/i18n';
import StyledInput from '../common/StyledInput';
import StyledButton from '../common/StyledButton';
import './Login.css';
import './Login-dark.css';
import './LoginCard.css';

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('auth');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const { email, password, rememberMe } = formData;

  const onChange = e => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setNeedsVerification(false);
    setResendSuccess(false);
    
    // Validate form
    if (!email || !password) {
      return setError(t('allFieldsRequired'));
    }
    
    try {
      setLoading(true);
      
      // Use AuthService for login
      const result = await AuthService.login(email, password, rememberMe);
      
      if (result.success) {
        console.log('Login successful, user role:', result.user.role);
        
        // Store user info in the appropriate storage based on rememberMe setting
        // (token is already stored in AuthService)
        const storageType = rememberMe ? localStorage : sessionStorage;
        storageType.setItem('user', JSON.stringify(result.user));
        storageType.setItem('currentUser', JSON.stringify(result.user));
        console.log(`User data stored in ${rememberMe ? 'localStorage' : 'sessionStorage'} (Remember Me: ${rememberMe})`);
        
        // Determine the appropriate dashboard URL based on role
        let dashboardUrl = '/dashboard';
        switch (result.user.role) {
          case 'superadmin':
            dashboardUrl = '/saas/dashboard';
            break;
          case 'admin':
            dashboardUrl = '/admin/dashboard';
            break;
          case 'school_admin':
            dashboardUrl = '/school/dashboard/';
            break;
          case 'instructor':
            dashboardUrl = '/instructor/dashboard';
            break;
          case 'affiliate':
            dashboardUrl = '/affiliate/dashboard';
            break;
          case 'student':
          case 'user':
          case 'demo':
          default:
            dashboardUrl = '/student/dashboard';
            break;
        }
        
        console.log('Redirecting to:', dashboardUrl);
        
        // Navigate to role-specific dashboard after successful login
        navigate(dashboardUrl);
      } else {
        setError(result.message || t('invalidCredentials'));
      }
      
    } catch (err) {
      console.error('Login error:', err);
      setError(t('unexpectedError'));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      setResendLoading(true);
      setResendSuccess(false);
      setError('');
      
      // Use our enhanced API service
      await api.post('/api/auth/resend-verification', { email });
      
      setResendSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || t('failedResendVerification'));
    } finally {
      setResendLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    window.location.href = `/api/auth/${provider}`;
  };

  return (
    <div className="login-page">
      {/* Decorative elements */}
      <div className="decoration decoration-top-left">
        <img src="https://picsum.photos/seed/tshirt/80/80" alt="T-shirt icon" />
      </div>
      <div className="decoration decoration-bottom-right">
        <img src="https://picsum.photos/seed/product/200/150" alt="Product card" />
      </div>
      <div className="decoration decoration-top-right">
        <img src="https://picsum.photos/seed/headphones/80/80" alt="Headphones" />
      </div>
      <div className="decoration decoration-bottom-left">
        <img src="https://picsum.photos/seed/shoes/200/150" alt="Shoes" />
      </div>
      
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo">
            <img src="https://cdn.salla.network/images/logo/logo-wide.svg" alt="CourseFunnels" />
          </div>
          
          <h1 className="login-title">{t('loginToAccount')}</h1>
          <p className="login-subtitle">{t('enterLoginDetails')}</p>
          
          {error && <div className="alert alert-danger">{error}</div>}
          {resendSuccess && <div className="alert alert-success">{t('verificationEmailSent')}</div>}
          
          {needsVerification ? (
            <div className="verification-required">
              <div className="alert alert-warning">
                <p>{t('emailNotVerified')}</p>
                <p>{t('didntReceiveEmail')}</p>
                <button 
                  onClick={handleResendVerification} 
                  className="login-button"
                  disabled={resendLoading}
                >
                  {resendLoading ? t('sending') : t('resendVerificationEmail')}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <StyledInput
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={onChange}
                placeholder={t('enterEmail')}
                required
                label={t('email')}
                icon={<EnvelopeIcon />}
              />
              
              <StyledInput
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={password}
                onChange={onChange}
                placeholder={t('enterPassword')}
                required
                label={t('password')}
                icon={<LockIcon />}
                togglePassword={() => setShowPassword(!showPassword)}
                showPassword={showPassword}
              />
              
              <div className="login-options">
                <div className="remember-me">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    name="rememberMe"
                    checked={rememberMe}
                    onChange={onChange}
                  />
                  <label htmlFor="rememberMe">{t('rememberMe')}</label>
                </div>
                <Link to="/forgot-password" className="forgot-password">{t('forgotPassword')}?</Link>
              </div>
              
              <StyledButton 
                type="submit" 
                variant="primary" 
                size="medium" 
                fullWidth 
                disabled={loading}
                className="login-button"
              >
                {loading ? t('loggingIn') : t('login')}
              </StyledButton>
              
              <div className="login-divider">
                <span>{t('orLoginWith')}</span>
              </div>
              
              <StyledButton
                type="button"
                variant="social"
                size="medium"
                fullWidth
                className="google-login-button"
                onClick={() => handleSocialLogin('google')}
                icon={<img src="https://img.icons8.com/?size=100&id=V5cGWnc9R4xj&format=png&color=000000" alt="Google" />}
              >
                {t('loginWithGoogle')}
              </StyledButton>
              
              <div className="register-link">
                {t('dontHaveAccount')} <Link to="/register">{t('signUpNow')}</Link>
              </div>
            </form>
          )}
        </div>
        
        <div className="login-footer">
          <div className="footer-left">
            © {t('copyright', { ns: 'common' })}
          </div>
          
          <div className="footer-right">
            <div className="language-selector">
              <select onChange={(e) => changeLanguage(e.target.value)} value={localStorage.getItem('i18nextLng') || 'en'}>
                <option value="en">{t('english', { ns: 'common' })}</option>
                <option value="ar">{t('arabic', { ns: 'common' })}</option>
              </select>
            </div>
            
            <ThemeSwitcher variant="icon" className="login-theme-switcher" />
            
            <div className="privacy-policy">
              <a href="/privacy-policy">{t('privacyPolicy', { ns: 'common' })}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
