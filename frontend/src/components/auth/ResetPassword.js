import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './ResetPassword.css';

const ResetPassword = () => {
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
    level: 'Very Weak',
    color: '#dc3545'
  });
  
  
const validateToken = useCallback(async () => {
    try {
      // Validate the reset password token
      const response = await axios.get(`/api/auth/reset-password/${token}`);
      setEmail(response.data.email);
      setTokenValid(true);
    } catch (err) {
      setError('Invalid or expired token');
      setTokenValid(false);
    }
  }, [token]);
  
  const validateForm = useCallback(() => {
    // Clear previous errors
    setError('');
    
    // Check if passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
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
      let level, color;
      if (score < 30) {
        level = 'Very Weak';
        color = '#dc3545'; // Red
      } else if (score < 50) {
        level = 'Weak';
        color = '#fd7e14'; // Orange
      } else if (score < 70) {
        level = 'Moderate';
        color = '#ffc107'; // Yellow
      } else if (score < 90) {
        level = 'Strong';
        color = '#28a745'; // Green
      } else {
        level = 'Very Strong';
        color = '#20c997'; // Teal
      }
      
      setPasswordStrength({ score, level, color });
    } else {
      setPasswordStrength({
        score: 0,
        level: 'Very Weak',
        color: '#dc3545'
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
        setError(err.response?.data?.message || 'Failed to reset password');
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Show loading state while validating token
  if (validatingToken) {
    return (
      <div className="reset-password-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Validating reset link...</p>
        </div>
      </div>
    );
  }
  
  // Show error if token is invalid
  if (!tokenValid) {
    return (
      <div className="reset-password-container">
        <div className="reset-error">
          <div className="error-icon">❌</div>
          <h2>Invalid or Expired Link</h2>
          <p>{error}</p>
          <p>Please request a new password reset link.</p>
          <Link to="/forgot-password" className="btn btn-primary">
            Back to Forgot Password
          </Link>
        </div>
      </div>
    );
  }
  
  // Show success message
  if (success) {
    return (
      <div className="reset-password-container">
        <div className="reset-success">
          <div className="success-icon">✅</div>
          <h2>Password Reset Successful!</h2>
          <p>Your password has been successfully reset.</p>
          <p>You will be redirected to the login page in a few seconds...</p>
          <Link to="/login" className="btn btn-primary">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <h2>Reset Your Password</h2>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        {errors.length > 0 && (
          <div className="alert alert-danger">
            <p>Password does not meet the following requirements:</p>
            <ul>
              {errors.map((err, index) => (
                <li key={index}>{err}</li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="reset-info">
          <p>Setting a new password for: <strong>{userEmail}</strong></p>
        </div>
        
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={onChange}
              placeholder="Enter new password"
              required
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
                <div className="strength-text" style={{ color: passwordStrength.color }}>
                  Password Strength: {passwordStrength.level}
                </div>
              </div>
            )}
            
            <small className="form-text text-muted">
              Password must be at least 8 characters long, include uppercase and lowercase letters, 
              numbers, and special characters.
            </small>
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={onChange}
              placeholder="Confirm new password"
              required
            />
          </div>
          
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
        
        <div className="reset-footer">
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
