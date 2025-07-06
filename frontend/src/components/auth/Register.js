import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import { UserIcon, EnvelopeIcon, LockIcon, GoogleIcon, EyeIcon, EyeSlashIcon, CheckIcon, KeyIcon } from '../common/icons';
import AuthFooter from './AuthFooter';
import StyledInput from '../common/StyledInput';
import StyledButton from '../common/StyledButton';
import './Register.css';
import './Register-dark.css';
import './AuthShared.css';

const Register = () => {
  const { t, i18n } = useTranslation('auth');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    invitationCode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [earlyAccessEnabled, setEarlyAccessEnabled] = useState(false);
  const [invitationCodeError, setInvitationCodeError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    level: t('passwordStrength.veryWeak'),
    color: '#dc3545', // Red
    strengthClass: 'password-strength-very-weak'
  });

  const { name, email, password, confirmPassword, invitationCode } = formData;

  // Check if early access mode is enabled
  useEffect(() => {
    const checkEarlyAccessStatus = async () => {
      try {
        const res = await api.get('/api/early-access/status');
        setEarlyAccessEnabled(res.data.data.enabled);
      } catch (err) {
        console.error('Error checking early access status:', err);
        // Default to disabled if there's an error
        setEarlyAccessEnabled(false);
      }
    };
    
    checkEarlyAccessStatus();
  }, []);

  // Calculate password strength whenever password changes
  useEffect(() => {
    if (password) {
      // Simple password strength calculation
      let score = 0;
      
      // Length check (up to 40 points)
      score += Math.min(password.length * 4, 40);
      
      // Character variety
      if (/[A-Z]/.test(password)) score += 10; // Uppercase
      if (/[a-z]/.test(password)) score += 10; // Lowercase
      if (/\d/.test(password)) score += 10;    // Numbers
      if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 15; // Special chars
      
      // Set strength level based on score
      let level, color, strengthClass;
      if (score < 30) {
        level = t('passwordStrength.veryWeak');
        color = '#dc3545'; // Red
        strengthClass = 'password-strength-very-weak';
      } else if (score < 50) {
        level = t('passwordStrength.weak');
        color = '#fd7e14'; // Orange
        strengthClass = 'password-strength-weak';
      } else if (score < 70) {
        level = t('passwordStrength.moderate');
        color = '#ffc107'; // Yellow
        strengthClass = 'password-strength-moderate';
      } else if (score < 90) {
        level = t('passwordStrength.strong');
        color = '#28a745'; // Green
        strengthClass = 'password-strength-strong';
      } else {
        level = t('passwordStrength.veryStrong');
        color = '#20c997'; // Teal
        strengthClass = 'password-strength-very-strong';
      }
      
      setPasswordStrength({ score, level, color, strengthClass });
    } else {
      setPasswordStrength({
        score: 0,
        level: t('passwordStrength.veryWeak'),
        color: '#dc3545'
      });
    }
  }, [password]);

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    
    // Clear errors when user types
    setError('');
    setErrors([]);
    
    // Clear invitation code error when user types in that field
    if (e.target.name === 'invitationCode') {
      setInvitationCodeError('');
    }
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setErrors([]);
    setInvitationCodeError('');
    setSuccess(false);
    setRegisteredEmail('');
    
    // Validate form
    if (!name || !email || !password || !confirmPassword) {
      return setError(t('allFieldsRequired'));
    }
    
    if (password !== confirmPassword) {
      return setError(t('passwordsDoNotMatch'));
    }
    
    // Validate invitation code if early access is enabled
    if (earlyAccessEnabled && !invitationCode) {
      return setInvitationCodeError(t('invitationCodeRequired'));
    }
    
    try {
      setLoading(true);
      
      // If early access is enabled, verify the invitation code first
      if (earlyAccessEnabled) {
        try {
          const verifyRes = await api.get(`/api/early-access/verify-code/${invitationCode}`);
          
          if (!verifyRes.data.success) {
            setLoading(false);
            return setInvitationCodeError(verifyRes.data.message || t('invalidInvitationCode'));
          }
        } catch (err) {
          setLoading(false);
          return setInvitationCodeError(err.response?.data?.message || t('invalidInvitationCode'));
        }
      }
      
      // Use our enhanced API service
      const res = await api.post('/api/auth/register', { 
        name, 
        email, 
        password,
        ...(earlyAccessEnabled && { invitationCode })
      });
      
      setSuccess(true);
      setRegisteredEmail(email);
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        invitationCode: ''
      });
      
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setError(err.response?.data?.message || t('registrationFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    window.location.href = `/api/auth/${provider}`;
  };

  return (
    <div className="register-page">
      {/* Decorative elements */}
      <div className="decoration decoration-top-left">
        <img src="https://picsum.photos/seed/tshirt/80/80" alt="T-shirt icon" style={{ width: '80px' }} />
      </div>
      <div className="decoration decoration-bottom-right">
        <img src="https://picsum.photos/seed/product/200/150" alt="Product card" style={{ width: '200px' }} />
      </div>
      <div className="decoration decoration-top-right">
        <img src="https://picsum.photos/seed/headphones/80/80" alt="Headphones" style={{ width: '80px' }} />
      </div>
      
      <div className="register-card">
        <div className="register-logo">
          <img src="https://cdn.salla.network/images/logo/logo-wide.svg" alt="courseFunnels" style={{ height: '40px' }} />
        </div>
        
        <h1 className="register-title">{t('createAccount')}</h1>
        <p className="register-subtitle">{t('enterDetailsToRegister')}</p>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        {errors.length > 0 && (
          <div className="alert alert-danger">
            <p>{t('passwordRequirements')}</p>
            <ul>
              {errors.map((err, index) => (
                <li key={index}>{err}</li>
              ))}
            </ul>
          </div>
        )}
        
        {success ? (
          <div className="verification-instructions">
            <div className="alert alert-success">
              <h4>{t('registrationSuccessful')}</h4>
              <p>{t('verificationEmailSentTo')} <strong>{registeredEmail}</strong>.</p>
              <p>{t('checkInboxForVerification')}</p>
              <p>{t('checkSpamFolder')}</p>
            </div>
            <Link to="/login" className="register-button">{t('goToLogin')}</Link>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <StyledInput
              type="text"
              id="name"
              name="name"
              value={name}
              onChange={onChange}
              placeholder={t('enterFullName')}
              required
              label={t('fullName')}
              icon={<UserIcon />}
            />
            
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
            
            <div className="form-group">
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
              <small className="form-text password-strength-indicator">
                <span>{t('passwordStrength.label')}:</span> <span className={passwordStrength.strengthClass} style={{ fontWeight: 'bold' }}>{passwordStrength.level}</span>
              </small>
              <div className="password-strength-meter">
                <div 
                  className="password-strength-meter-bar" 
                  style={{ 
                    width: `${passwordStrength.score}%`,
                    backgroundColor: passwordStrength.color
                  }}
                ></div>
              </div>
            </div>
            
            <StyledInput
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={onChange}
              placeholder={t('confirmYourPassword')}
              required
              label={t('confirmPassword')}
              icon={<LockIcon />}
              togglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
              showPassword={showConfirmPassword}
            />
            
            {earlyAccessEnabled && (
              <div className="form-group">
                <StyledInput
                  type="text"
                  id="invitationCode"
                  name="invitationCode"
                  value={invitationCode}
                  onChange={onChange}
                  placeholder={t('enterInvitationCode')}
                  required
                  label={
                    <>
                      {t('invitationCode')}
                      <span className="tooltip-container">
                        <span className="tooltip-icon">?</span>
                        <span className="tooltip-text">
                          {t('invitationCodeTooltip', 'Early access users are required to provide feedback to guarantee continued access to the platform, As you Agree you agree to our terms and conditions.')}
                        </span>
                      </span>
                    </>
                  }
                  icon={<KeyIcon />}
                />
                {invitationCodeError && (
                  <div className="error-message">{invitationCodeError}</div>
                )}
                <small className="form-text text-muted">
                  {t('invitationCodeHelp')} <Link to="/early-access">{t('applyForEarlyAccess')}</Link>
                </small>
              </div>
            )}
            
            <StyledButton 
              type="submit" 
              variant="primary" 
              size="medium" 
              fullWidth 
              disabled={loading}
              className="register-button"
            >
              {loading ? t('creatingAccount') : t('createAccount')}
            </StyledButton>
            
            <div className="social-login">
              <p>{t('orRegisterWith')}</p>
              <div className="social-buttons">
                <StyledButton
                  type="button"
                  variant="social"
                  size="medium"
                  onClick={() => handleSocialLogin('google')}
                  icon={<GoogleIcon className="social-icon" />}
                  className="social-button google"
                >
                  Google
                </StyledButton>
              </div>
            </div>
            
            <div className="login-link">
              {t('alreadyHaveAccount')} <Link to="/login">{t('signIn')}</Link>
            </div>
          </form>
        )}
      </div>
      
      <AuthFooter />
    </div>
  );
};

export default Register;
