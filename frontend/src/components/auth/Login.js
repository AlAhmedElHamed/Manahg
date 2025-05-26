import React, {useState, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import setAuthToken from '../../utils/setAuthToken';
import mockAuth from '../../utils/mockAuth';
import { UserIcon, EnvelopeIcon, LockIcon, GoogleIcon, EyeIcon, EyeSlashIcon } from '../common/icons';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const { email, password } = formData;

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    // Reset states
    setError('');
    setNeedsVerification(false);
    setResendSuccess(false);
    
    // Validate form
    if (!email || !password) {
      return setError('All fields are required');
    }
    
    try {
      setLoading(true);
      
      // Use our mockAuth helper for direct login
      const result = mockAuth.login(email, password);
      
      if (result.success) {
        console.log('Login successful, user role:', result.user.role);
        
        // Set auth token in axios headers
        setAuthToken(result.token);
        
        // Save user info to localStorage for persistence
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        
        // Determine the appropriate dashboard URL based on role
        let dashboardUrl = '/dashboard';
        switch (result.user.role) {
          case 'admin':
            dashboardUrl = '/dashboard/admin';
            break;
          case 'instructor':
            dashboardUrl = '/dashboard/instructor';
            break;
          case 'affiliate':
            dashboardUrl = '/dashboard/affiliate';
            break;
          case 'student':
          case 'user':
          case 'demo':
          default:
            dashboardUrl = '/dashboard/student';
            break;
        }
        
        console.log('Redirecting to:', dashboardUrl);
        
        // Navigate to role-specific dashboard after successful login
        navigate(dashboardUrl);
      } else {
        setError(result.message || 'Invalid credentials');
      }
      
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred');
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
      setError(err.response?.data?.message || 'Failed to resend verification email');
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
        <img src="https://picsum.photos/seed/tshirt/80/80" alt="T-shirt icon" style={{ width: '80px' }} />
      </div>
      <div className="decoration decoration-bottom-right">
        <img src="https://picsum.photos/seed/product/200/150" alt="Product card" style={{ width: '200px' }} />
      </div>
      <div className="decoration decoration-top-right">
        <img src="https://picsum.photos/seed/headphones/80/80" alt="Headphones" style={{ width: '80px' }} />
      </div>
      
      <div className="login-card">
        <div className="login-logo">
          <img src="https://picsum.photos/seed/lightfunnels/200/50" alt="LightFunnels" style={{ height: '40px' }} />
        </div>
        
        <h1 className="login-title">Login to your account</h1>
        <p className="login-subtitle">Please enter your login details to continue</p>
        
        {error && <div className="alert alert-danger">{error}</div>}
        {resendSuccess && <div className="alert alert-success">Verification email sent successfully! Please check your inbox.</div>}
        
        {needsVerification ? (
          <div className="verification-required">
            <div className="alert alert-warning">
              <p>Your email address has not been verified yet. Please check your inbox for the verification email.</p>
              <p>Didn't receive the email?</p>
              <button 
                onClick={handleResendVerification} 
                className="login-button"
                disabled={resendLoading}
              >
                {resendLoading ? 'Sending...' : 'Resend Verification Email'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="input-with-icon">
                <EnvelopeIcon className="input-icon" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={onChange}
                  placeholder="Enter email"
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-with-icon">
                <LockIcon className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={password}
                  onChange={onChange}
                  placeholder="Enter password"
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle" 
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            
            <Link to="/forgot-password" className="forgot-password">Forgot password?</Link>
            
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
            
            <div className="social-login">
              <p>Or login with</p>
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
            
            <div className="register-link">
              Don't have an account yet? <Link to="/register">Sign up now</Link>
            </div>
          </form>
        )}
      </div>
      
      <div className="login-footer">
        <div className="copyright">
          © CourseFunnels LTD. All rights reserved.
        </div>
        
        <div className="language-selector">
          <select>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </div>
        
        <div className="privacy-policy">
          <a href="/privacy-policy">Privacy policy</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
