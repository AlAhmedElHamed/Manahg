import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './AccountRecovery.css';

const AccountRecovery = () => {
  const [activeTab, setActiveTab] = useState('email');
  const [securityQuestions, setSecurityQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Form states
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryPhone, setRecoveryPhone] = useState('');
  const [selectedQuestions, setSelectedQuestions] = useState([
    { question: '', answer: '' },
    { question: '', answer: '' },
    { question: '', answer: '' }
  ]);
  const [twoFactorMethod, setTwoFactorMethod] = useState('email');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  
  const fetchSecurityQuestions = useCallback(async () => {
    try {
      const res = await axios.get('/api/recovery/security-questions');
      setSecurityQuestions(res.data.questions);
    } catch (err) {
      setError('Failed to load security questions');
    }
  }, []);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);
  
  // Fetch security questions on component mount
  useEffect(() => {
    fetchSecurityQuestions();
  }, []);
  
  // Reset success and error messages when tab changes
  useEffect(() => {
    setSuccess('');
    setError('');
  }, [activeTab]);
  
  
  
  const handleRecoveryEmailSubmit = async (e) => {
    e.preventDefault();
    
    if (!recoveryEmail) {
      return setError('Please enter a recovery email');
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-recovery-email', { email: recoveryEmail });
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set up recovery email');
    } finally {
      setLoading(false);
    }
  };
  
  const handleRecoveryPhoneSubmit = async (e) => {
    e.preventDefault();
    
    if (!recoveryPhone) {
      return setError('Please enter a recovery phone number');
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-recovery-phone', { phone: recoveryPhone });
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set up recovery phone');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSecurityQuestionChange = (index, field, value) => {
    const updatedQuestions = [...selectedQuestions];
    updatedQuestions[index] = {
      ...updatedQuestions[index],
      [field]: value
    };
    setSelectedQuestions(updatedQuestions);
  };
  
  const handleSecurityQuestionsSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all questions have answers
    for (const q of selectedQuestions) {
      if (!q.question || !q.answer) {
        return setError('Please select all questions and provide answers');
      }
    }
    
    // Check for duplicate questions
    const questionSet = new Set(selectedQuestions.map(q => q.question));
    if (questionSet.size !== selectedQuestions.length) {
      return setError('Please select different questions for each entry');
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-security-questions', { 
        questions: selectedQuestions 
      });
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set up security questions');
    } finally {
      setLoading(false);
    }
  };
  
  const handleTwoFactorSetup = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-2fa', { method: twoFactorMethod });
      
      if (res.data.qrCodeUrl) {
        setQrCode(res.data.qrCodeUrl);
      }
      
      if (res.data.secret) {
        setSecret(res.data.secret);
      }
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set up two-factor authentication');
    } finally {
      setLoading(false);
    }
  };
  
  const handleVerifyTwoFactor = async (e) => {
    e.preventDefault();
    
    if (!verificationCode) {
      return setError('Please enter the verification code');
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/verify-2fa-setup', { token: verificationCode });
      
      setSuccess(res.data.message);
      setQrCode('');
      setSecret('');
      setVerificationCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify two-factor authentication');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDisableTwoFactor = async () => {
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/disable-2fa');
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to disable two-factor authentication');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="account-recovery-container">
      <h2>Account Recovery Options</h2>
      <p className="recovery-intro">
        Set up recovery options to help you regain access to your account if you get locked out.
      </p>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <div className="recovery-tabs">
        <button 
          className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
          onClick={() => handleTabChange('email')}
        >
          Recovery Email
        </button>
        <button 
          className={`tab-btn ${activeTab === 'phone' ? 'active' : ''}`}
          onClick={() => handleTabChange('phone')}
        >
          Recovery Phone
        </button>
        <button 
          className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`}
          onClick={() => handleTabChange('questions')}
        >
          Security Questions
        </button>
        <button 
          className={`tab-btn ${activeTab === '2fa' ? 'active' : ''}`}
          onClick={() => handleTabChange('2fa')}
        >
          Two-Factor Auth
        </button>
      </div>
      
      <div className="recovery-content">
        {activeTab === 'email' && (
          <div className="recovery-tab-content">
            <h3>Set Up Recovery Email</h3>
            <p>Add a secondary email address that can be used to recover your account.</p>
            
            <form onSubmit={handleRecoveryEmailSubmit}>
              <div className="form-group">
                <label htmlFor="recoveryEmail">Recovery Email</label>
                <input
                  type="email"
                  id="recoveryEmail"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="Enter recovery email"
                  required
                />
                <small className="form-text text-muted">
                  This email should be different from your primary account email.
                </small>
              </div>
              
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Recovery Email'}
              </button>
            </form>
          </div>
        )}
        
        {activeTab === 'phone' && (
          <div className="recovery-tab-content">
            <h3>Set Up Recovery Phone</h3>
            <p>Add a phone number that can be used to recover your account.</p>
            
            <form onSubmit={handleRecoveryPhoneSubmit}>
              <div className="form-group">
                <label htmlFor="recoveryPhone">Recovery Phone</label>
                <input
                  type="tel"
                  id="recoveryPhone"
                  value={recoveryPhone}
                  onChange={(e) => setRecoveryPhone(e.target.value)}
                  placeholder="Enter recovery phone number"
                  required
                />
                <small className="form-text text-muted">
                  Enter your phone number with country code (e.g., +1 555 123 4567).
                </small>
              </div>
              
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Recovery Phone'}
              </button>
            </form>
          </div>
        )}
        
        {activeTab === 'questions' && (
          <div className="recovery-tab-content">
            <h3>Set Up Security Questions</h3>
            <p>Choose security questions and provide answers that you'll remember.</p>
            
            <form onSubmit={handleSecurityQuestionsSubmit}>
              {selectedQuestions.map((q, index) => (
                <div className="form-group security-question" key={index}>
                  <label htmlFor={`question-${index}`}>Security Question {index + 1}</label>
                  <select
                    id={`question-${index}`}
                    value={q.question}
                    onChange={(e) => handleSecurityQuestionChange(index, 'question', e.target.value)}
                    required
                  >
                    <option value="">Select a question</option>
                    {securityQuestions.map((question, i) => (
                      <option key={i} value={question}>
                        {question}
                      </option>
                    ))}
                  </select>
                  
                  <label htmlFor={`answer-${index}`}>Your Answer</label>
                  <input
                    type="text"
                    id={`answer-${index}`}
                    value={q.answer}
                    onChange={(e) => handleSecurityQuestionChange(index, 'answer', e.target.value)}
                    placeholder="Enter your answer"
                    required
                  />
                </div>
              ))}
              
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Security Questions'}
              </button>
            </form>
          </div>
        )}
        
        {activeTab === '2fa' && (
          <div className="recovery-tab-content">
            <h3>Set Up Two-Factor Authentication</h3>
            <p>Add an extra layer of security to your account with two-factor authentication.</p>
            
            {qrCode ? (
              <div className="two-factor-setup">
                <h4>Scan QR Code</h4>
                <p>Scan this QR code with your authenticator app:</p>
                <div className="qr-code">
                  <img src={qrCode} alt="QR Code for 2FA" />
                </div>
                
                <div className="manual-setup">
                  <h4>Manual Setup</h4>
                  <p>If you can't scan the QR code, enter this code manually in your app:</p>
                  <div className="secret-key">{secret}</div>
                </div>
                
                <form onSubmit={handleVerifyTwoFactor} className="verify-form">
                  <div className="form-group">
                    <label htmlFor="verificationCode">Verification Code</label>
                    <input
                      type="text"
                      id="verificationCode"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="Enter the 6-digit code"
                      required
                    />
                  </div>
                  
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Verifying...' : 'Verify Setup'}
                  </button>
                </form>
              </div>
            ) : (
              <form onSubmit={handleTwoFactorSetup}>
                <div className="form-group">
                  <label htmlFor="twoFactorMethod">Authentication Method</label>
                  <select
                    id="twoFactorMethod"
                    value={twoFactorMethod}
                    onChange={(e) => setTwoFactorMethod(e.target.value)}
                    required
                  >
                    <option value="email">Email</option>
                    <option value="phone">SMS</option>
                    <option value="app">Authenticator App</option>
                  </select>
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Setting Up...' : 'Set Up Two-Factor Authentication'}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-danger" 
                  onClick={handleDisableTwoFactor}
                  disabled={loading}
                >
                  Disable Two-Factor Authentication
                </button>
              </form>
            )}
          </div>
        )}
      </div>
      
      <div className="recovery-footer">
        <Link to="/dashboard" className="btn btn-outline">Back to Dashboard</Link>
      </div>
    </div>
  );
};

export default AccountRecovery;
