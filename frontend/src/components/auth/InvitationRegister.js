import React, {useState, useEffect, useCallback} from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './InvitationRegister.css';

const InvitationRegister = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [invitation, setInvitation] = useState(null);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });

  
const verifyToken = useCallback(async () => {
    try {
      // Verify the invitation token
      const response = await axios.get(`/api/admin/invitations/verify/${token}`);
      setInvitation(response.data);
    } catch (err) {
      setError('Invalid or expired invitation link');
    }
  }, [token]);
  
  const { password, confirmPassword } = formData;

  // Verify invitation token
  useEffect(() => {
    
    
    if (token) {
      verifyToken();
    } else {
      setError('Invalid invitation link');
      setLoading(false);
    }
  }, [token, verifyToken]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  // Submit form to accept invitation
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }
    
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Accept invitation and create account
      const response = await axios.post(`/api/admin/invitations/accept/${token}`, {
        password
      });
      
      setSuccess(true);
      
      // Redirect to login page after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="invitation-register-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Verifying invitation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="invitation-register-container">
        <div className="invitation-error">
          <div className="error-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#dc3545" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h2>Invitation Error</h2>
          <p>{error}</p>
          <p>Please contact the person who invited you or try again with a valid invitation link.</p>
          <Link to="/login" className="btn btn-primary">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="invitation-register-container">
        <div className="invitation-success">
          <div className="success-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h2>Account Created Successfully!</h2>
          <p>Your account has been created and you can now log in to CourseFunnels.</p>
          <p>Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="invitation-register-container">
      <div className="invitation-register-card">
        <div className="invitation-header">
          <h2>Accept Invitation</h2>
          <p>You've been invited to join CourseFunnels as a <strong>{invitation?.role}</strong>.</p>
        </div>
        
        <div className="invitation-details">
          <div className="detail-item">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{invitation?.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email:</span>
            <span className="detail-value">{invitation?.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Role:</span>
            <span className="detail-value role-badge role-{invitation?.role}">{invitation?.role}</span>
          </div>
        </div>
        
        <form className="invitation-form" onSubmit={handleSubmit}>
          <p className="form-instruction">Create a password to complete your registration:</p>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter a secure password"
              required
            />
            <small className="form-text text-muted">Password must be at least 6 characters</small>
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={handleChange}
              className="form-control"
              placeholder="Confirm your password"
              required
            />
          </div>
          
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div className="invitation-footer">
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  );
};

export default InvitationRegister;
