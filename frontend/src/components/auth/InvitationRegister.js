import React, {useState, useEffect, useCallback} from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import AuthFooter from './AuthFooter';
import './InvitationRegister.css';

const InvitationRegister = () => {
  const { t, i18n } = useTranslation('auth');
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
      setError(t('invalidOrExpiredInvitation'));
    }
  }, [token]);
  
  const { password, confirmPassword } = formData;

  // Verify invitation token
  useEffect(() => {
    
    
    if (token) {
      verifyToken();
    } else {
      setError(t('invalidInvitationLink'));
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
      return setError(t('passwordsDoNotMatch'));
    }
    
    if (password.length < 6) {
      return setError(t('passwordMinLength'));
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
      setError(err.response?.data?.message || t('failedToCreateAccount'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="invitation-register-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>{t('verifyingInvitation')}</p>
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
          <h2>{t('invitationError')}</h2>
          <p>{error}</p>
          <p>{t('contactInviter')}</p>
          <Link to="/login" className="btn btn-primary">
            {t('goToLogin')}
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
          <h2>{t('accountCreatedSuccessfully')}</h2>
          <p>{t('accountCreatedMessage')}</p>
          <p>{t('redirectingToLogin')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="invitation-register-container">
      <div className="invitation-register-card">
        <div className="invitation-header">
          <h2>{t('acceptInvitation')}</h2>
          <p>{t('invitedToJoinAs', { role: invitation?.role })}</p>
        </div>
        
        <div className="invitation-details">
          <div className="detail-item">
            <span className="detail-label">{t('name')}:</span>
            <span className="detail-value">{invitation?.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">{t('email')}:</span>
            <span className="detail-value">{invitation?.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">{t('role')}:</span>
            <span className="detail-value role-badge role-{invitation?.role}">{invitation?.role}</span>
          </div>
        </div>
        
        <form className="invitation-form" onSubmit={handleSubmit}>
          <p className="form-instruction">{t('createPasswordToComplete')}</p>
          
          <div className="form-group">
            <label htmlFor="password">{t('password')}</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={handleChange}
              className="form-control"
              placeholder={t('enterSecurePassword')}
              required
            />
            <small className="form-text text-muted">{t('passwordMinLengthHint')}</small>
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">{t('confirmPassword')}</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={handleChange}
              className="form-control"
              placeholder={t('confirmYourPassword')}
              required
            />
          </div>
          
          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? t('creatingAccount') : t('createAccount')}
          </button>
        </form>
        
        <AuthFooter />
      </div>
    </div>
  );
};

export default InvitationRegister;

