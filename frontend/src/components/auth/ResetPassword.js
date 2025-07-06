import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { LockIcon } from '../common/icons';
import AuthFooter from './AuthFooter';
import StyledInput from '../common/StyledInput';
import StyledButton from '../common/StyledButton';
import './ResetPassword.css';
import './ResetPassword-dark.css';
import './AuthShared.css';

const ResetPassword = () => {
  const { t, i18n } = useTranslation('auth');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validatingToken, setValidatingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [email, setEmail] = useState('');
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    level: t('passwordStrength.veryWeak'),
    color: '#dc3545',
    strengthClass: 'password-strength-very-weak'
  });
  
  
const validateToken = useCallback(async () => {
    try {
      // Validate the reset password token
      const response = await axios.get(`/api/auth/reset-password/${token}`);
      setEmail(response.data.email);
      setTokenValid(true);
    } catch (err) {
      setError(t('invalidOrExpiredToken'));
      setTokenValid(false);
    }
  }, [token]);
  
  const validateForm = useCallback(() => {
    // Clear previous errors
    setError('');
    
    // Check if passwords match
    if (password !== confirmPassword) {
      setError(t('passwordsDoNotMatch'));
      return false;
    }
    
    return true;
  }, [password, confirmPassword]);
  
  const { token } = useParams();
  const navigate = useNavigate();
  
  // Validate token on component mount
  useEffect(() => {
    
    
    validateToken();
  }, [token, validateToken]);
  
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
        color: '#dc3545',
        strengthClass: 'password-strength-very-weak'
      });
    }
  }, [password]);
  
  const onChange = e => {
    const { name, value } = e.target;
    if (name === 'password') {
      setPassword(value);
    } else if (name === 'confirmPassword') {
      setConfirmPassword(value);
    }
    
    // Clear errors when user types
    setError('');
    setErrors([]);
  };
  
  
  
  const onSubmit = async e => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      const body = JSON.stringify({ password }, [validateForm]);
      
      await axios.post(`/api/auth/reset-password/${token}`, body, config);
      
      setSuccess(true);
      setPassword('');
      setConfirmPassword('');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setError(err.response?.data?.message || t('failedToResetPassword'));
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Show loading state while validating token
  if (validatingToken) {
    return (
      <div className="auth-page reset-password-container">
        <div className="auth-card loading-spinner">
          <div className="spinner"></div>
          <p>{t('validatingResetLink')}</p>
        </div>
      </div>
    );
  }
  
  // Show error if token is invalid
  if (!tokenValid) {
    return (
      <div className="auth-page reset-password-container">
        <div className="auth-card reset-error">
          <div className="error-icon">❌</div>
          <h2 className="auth-title">{t('invalidOrExpiredLink')}</h2>
          <p>{error}</p>
          <p>{t('requestNewResetLink')}</p>
          <StyledButton 
            type="button" 
            variant="primary" 
            size="medium" 
            fullWidth 
            as={Link}
            to="/forgot-password"
          >
            {t('backToForgotPassword')}
          </StyledButton>
        </div>
      </div>
    );
  }
  
  // Show success message
  if (success) {
    return (
      <div className="auth-page reset-password-container">
        <div className="auth-card reset-success">
          <div className="success-icon">✅</div>
          <h2 className="auth-title">{t('passwordResetSuccessful')}</h2>
          <p>{t('passwordResetSuccess')}</p>
          <p>{t('redirectToLogin')}</p>
          <StyledButton 
            type="button" 
            variant="primary" 
            size="medium" 
            fullWidth 
            as={Link}
            to="/login"
          >
            {t('goToLogin')}
          </StyledButton>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page reset-password-container">
      {/* Decorative elements */}
      <div className="auth-decoration decoration-top-left">
        <img src="https://picsum.photos/seed/lock/80/80" alt="Lock icon" style={{ width: '80px' }} />
      </div>
      <div className="auth-decoration decoration-bottom-right">
        <img src="https://picsum.photos/seed/security/100/100" alt="Security icon" style={{ width: '100px' }} />
      </div>
      
      <div className="auth-card reset-password-card">
        <div className="auth-logo">
          <img src="https://cdn.salla.network/images/logo/logo-wide.svg" alt="courseFunnels" />
        </div>
        
        <h1 className="auth-title">{t('resetPassword')}</h1>
        <p className="auth-subtitle">{t('createNewPassword')}</p>
        
        {error && <div className="auth-alert auth-alert-danger">{error}</div>}
        
        {errors.length > 0 && (
          <div className="auth-alert auth-alert-danger">
            <p>{t('passwordRequirements')}</p>
            <ul>
              {errors.map((err, index) => (
                <li key={index}>{err}</li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="reset-info">
          <p>{t('settingNewPasswordFor')} <strong>{userEmail}</strong></p>
        </div>
        
        <form onSubmit={onSubmit} className="auth-form">
          <div className="form-group">
            <StyledInput
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={onChange}
              placeholder={t('enterNewPassword')}
              required
              label={t('newPassword')}
              icon={<LockIcon />}
            />
            
            {/* Password strength meter */}
            {password && (
              <div className="password-strength">
                <div className="strength-meter">
                  <div 
                    className="strength-meter-fill" 
                    style={{ 
                      width: `${passwordStrength.score}%`,
                      backgroundColor: passwordStrength.color
                    }}
                  ></div>
                </div>
                <div className="strength-text password-strength-indicator">
                  <span>{t('passwordStrength.label')}:</span> <span className={passwordStrength.strengthClass} style={{ fontWeight: 'bold' }}>{passwordStrength.level}</span>
                </div>
              </div>
            )}
            
            <small className="form-text text-muted">
              {t('passwordRequirementsHint')}
            </small>
          </div>
          
          <StyledInput
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={confirmPassword}
            onChange={onChange}
            placeholder={t('confirmNewPassword')}
            required
            label={t('confirmPassword')}
            icon={<LockIcon />}
          />
          
          <StyledButton 
            type="submit" 
            variant="primary" 
            size="medium" 
            fullWidth 
            disabled={loading}
          >
            {loading ? t('resetting') : t('resetPassword')}
          </StyledButton>
        </form>
        
        <div className="reset-links">
          <Link to="/login" className="auth-link">{t('backToLogin')}</Link>
        </div>
      </div>
      
      <div className="auth-footer">
        <AuthFooter />
      </div>
    </div>
  );
};

export default ResetPassword;
