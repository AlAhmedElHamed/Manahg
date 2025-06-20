import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import { UserIcon, EnvelopeIcon, LockIcon, GoogleIcon, EyeIcon, EyeSlashIcon, CheckIcon } from '../common/icons';
import AuthFooter from './AuthFooter';
import './Register.css';

const Register = () => {
  const { t, i18n } = useTranslation('auth');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    level: t('passwordStrength.veryWeak'),
    color: '#dc3545'
  });

  const { name, email, password, confirmPassword } = formData;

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
      let level, color;
      if (score < 30) {
        level = t('passwordStrength.veryWeak');
        color = '#dc3545'; // Red
      } else if (score < 50) {
        level = t('passwordStrength.weak');
        color = '#fd7e14'; // Orange
      } else if (score < 70) {
        level = t('passwordStrength.moderate');
        color = '#ffc107'; // Yellow
      } else if (score < 90) {
        level = t('passwordStrength.strong');
        color = '#28a745'; // Green
      } else {
        level = t('passwordStrength.veryStrong');
        color = '#20c997'; // Teal
      }
      
      setPasswordStrength({ score, level, color });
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
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setErrors([]);
    setSuccess(false);
    setRegisteredEmail('');
    
    // Validate form
    if (!name || !email || !password || !confirmPassword) {
      return setError(t('allFieldsRequired'));
    }
    
    if (password !== confirmPassword) {
      return setError(t('passwordsDoNotMatch'));
    }
    
    try {
      setLoading(true);
      
      // Use our enhanced API service
      const res = await api.post('/api/auth/register', { name, email, password });
      
      setSuccess(true);
      setRegisteredEmail(email);
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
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
            <div className="form-group">
              <label htmlFor="name">{t('fullName')}</label>
              <div className="input-with-icon">
                <UserIcon className="input-icon" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={name}
                  onChange={onChange}
                  placeholder={t('enterFullName')}
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="email">{t('email')}</label>
              <div className="input-with-icon">
                <EnvelopeIcon className="input-icon" />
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
            </div>
            
            <div className="form-group">
              <label htmlFor="password">{t('password')}</label>
              <div className="input-with-icon">
                <LockIcon className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={password}
                  onChange={onChange}
                  placeholder={t('enterPassword')}
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle" 
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                >
                  {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
              <small className="form-text text-muted">
                {t('passwordStrength.label')}: <span style={{ color: passwordStrength.color }}>{passwordStrength.level}</span>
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
            
            <div className="form-group">
              <label htmlFor="confirmPassword">{t('confirmPassword')}</label>
              <div className="input-with-icon">
                <LockIcon className="input-icon" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={onChange}
                  placeholder={t('confirmYourPassword')}
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? t('hidePassword') : t('showPassword')}
                >
                  {showConfirmPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            
            <button type="submit" className="register-button" disabled={loading}>
              {loading ? t('creatingAccount') : t('createAccount')}
            </button>
            
            <div className="social-login">
              <p>{t('orRegisterWith')}</p>
              <div className="social-buttons">
                <button
                  type="button"
                  className="social-button google"
                  onClick={() => handleSocialLogin('google')}
                >
                  <GoogleIcon className="social-icon" />
                  Google
                </button>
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
