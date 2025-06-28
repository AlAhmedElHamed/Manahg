import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { EnvelopeIcon, UserIcon, LockIcon, KeyIcon } from '../common/icons';
import AuthFooter from './AuthFooter';
import StyledInput from '../common/StyledInput';
import StyledButton from '../common/StyledButton';
import './AccountRecovery.css';
import './AccountRecovery.dark.css';
import './AuthShared.css';


const AccountRecovery = () => {
  const { t, i18n } = useTranslation('auth');
  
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
      setError(t('failedToLoadSecurityQuestions'));
    }
  }, [t]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);
  
  // Fetch security questions on component mount
  useEffect(() => {
    fetchSecurityQuestions();
  }, [fetchSecurityQuestions]);
  
  // Reset success and error messages when tab changes
  useEffect(() => {
    setSuccess('');
    setError('');
  }, [activeTab]);
  
  
  
  const handleRecoveryEmailSubmit = async (e) => {
    e.preventDefault();
    
    if (!recoveryEmail) {
      return setError(t('enterRecoveryEmail'));
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-recovery-email', { email: recoveryEmail });
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || t('failedToSetupRecoveryEmail'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleRecoveryPhoneSubmit = async (e) => {
    e.preventDefault();
    
    if (!recoveryPhone) {
      return setError(t('enterRecoveryPhone'));
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-recovery-phone', { phone: recoveryPhone });
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || t('failedToSetupRecoveryPhone'));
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
        return setError(t('selectAllQuestionsAndAnswers'));
      }
    }
    
    // Check for duplicate questions
    const questionSet = new Set(selectedQuestions.map(q => q.question));
    if (questionSet.size !== selectedQuestions.length) {
      return setError(t('selectDifferentQuestions'));
    }
    
    try {
      setLoading(true);
      setError('');
      
      const res = await axios.post('/api/recovery/setup-security-questions', { 
        questions: selectedQuestions 
      });
      
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || t('failedToSetupSecurityQuestions'));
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
      setError(err.response?.data?.message || t('failedToSetup2FA'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleVerifyTwoFactor = async (e) => {
    e.preventDefault();
    
    if (!verificationCode) {
      return setError(t('enterVerificationCode'));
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
      setError(err.response?.data?.message || t('failedToVerify2FA'));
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
      setError(err.response?.data?.message || t('failedToDisable2FA'));
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="auth-page account-recovery-container">
      {/* Decorative elements */}
      <div className="auth-decoration decoration-top-left">
        <img src="https://picsum.photos/seed/shield/80/80" alt="Shield icon" style={{ width: '80px' }} />
      </div>
      
      <div className="auth-decoration decoration-bottom-right">
        <img src="https://picsum.photos/seed/key/100/100" alt="Key icon" style={{ width: '100px' }} />
      </div>
      
      <div className="auth-card account-recovery-card">
        <div className="auth-logo">
          <img src="https://cdn.salla.network/images/logo/logo-wide.svg" alt="courseFunnels" />
        </div>
        
        <h1 className="auth-title">{t('accountRecoveryOptions')}</h1>
        <p className="auth-subtitle recovery-intro">
          {t('recoveryOptionsDescription')}
        </p>
        
        {error && <div className="auth-alert auth-alert-danger">{error}</div>}
        {success && <div className="auth-alert auth-alert-success">{success}</div>}
      
      <div className="recovery-tabs">
        <button 
          className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
          onClick={() => handleTabChange('email')}
        >
          <EnvelopeIcon className="tab-icon" />
          {t('recoveryEmail')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'phone' ? 'active' : ''}`}
          onClick={() => handleTabChange('phone')}
        >
          <UserIcon className="tab-icon" />
          {t('recoveryPhone')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`}
          onClick={() => handleTabChange('questions')}
        >
          <LockIcon className="tab-icon" />
          {t('securityQuestions')}
        </button>
        <button 
          className={`tab-btn ${activeTab === '2fa' ? 'active' : ''}`}
          onClick={() => handleTabChange('2fa')}
        >
          <KeyIcon className="tab-icon" />
          {t('twoFactorAuth')}
        </button>
      </div>
      
      <div className="recovery-content">
        {activeTab === 'email' && (
          <div className="recovery-tab-content">
            <h3>{t('setupRecoveryEmail')}</h3>
            <p>{t('recoveryEmailDescription')}</p>
            
            <form onSubmit={handleRecoveryEmailSubmit} className="auth-form">
              <StyledInput
                type="email"
                id="recoveryEmail"
                name="recoveryEmail"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder={t('enterRecoveryEmailPlaceholder')}
                required
                label={t('recoveryEmail')}
                icon={<EnvelopeIcon />}
                hint={t('recoveryEmailHint')}
              />
              
              <StyledButton 
                type="submit" 
                variant="primary" 
                size="medium" 
                fullWidth 
                disabled={loading}
              >
                {loading ? t('saving') : t('saveRecoveryEmail')}
              </StyledButton>
            </form>
          </div>
        )}
        
        {activeTab === 'phone' && (
          <div className="recovery-tab-content">
            <h3>{t('setupRecoveryPhone')}</h3>
            <p>{t('recoveryPhoneDescription')}</p>
            
            <form onSubmit={handleRecoveryPhoneSubmit} className="auth-form">
              <StyledInput
                type="tel"
                id="recoveryPhone"
                name="recoveryPhone"
                value={recoveryPhone}
                onChange={(e) => setRecoveryPhone(e.target.value)}
                placeholder={t('enterRecoveryPhonePlaceholder')}
                required
                label={t('recoveryPhone')}
                icon={<UserIcon />}
                hint={t('recoveryPhoneHint')}
              />
              
              <StyledButton 
                type="submit" 
                variant="primary" 
                size="medium" 
                fullWidth 
                disabled={loading}
              >
                {loading ? t('saving') : t('saveRecoveryPhone')}
              </StyledButton>
            </form>
          </div>
        )}
        
        {activeTab === 'questions' && (
          <div className="recovery-tab-content">
            <h3>{t('setupSecurityQuestions')}</h3>
            <p>{t('securityQuestionsDescription')}</p>
            
            <form onSubmit={handleSecurityQuestionsSubmit}>
              {selectedQuestions.map((q, index) => (
                <div className="form-group security-question" key={index}>
                  <label htmlFor={`question-${index}`}>{t('securityQuestion')} {index + 1}</label>
                  <select
                    id={`question-${index}`}
                    value={q.question}
                    onChange={(e) => handleSecurityQuestionChange(index, 'question', e.target.value)}
                    required
                  >
                    <option value="">{t('selectQuestion')}</option>
                    {securityQuestions.map((question, i) => (
                      <option key={i} value={question}>
                        {question}
                      </option>
                    ))}
                  </select>
                  
                  <label htmlFor={`answer-${index}`}>{t('yourAnswer')}</label>
                  <input
                    type="text"
                    id={`answer-${index}`}
                    value={q.answer}
                    onChange={(e) => handleSecurityQuestionChange(index, 'answer', e.target.value)}
                    placeholder={t('enterAnswerPlaceholder')}
                    required
                  />
                </div>
              ))}
              
              <StyledButton 
                type="submit" 
                variant="primary" 
                size="medium" 
                fullWidth 
                disabled={loading}
              >
                {loading ? t('saving') : t('saveSecurityQuestions')}
              </StyledButton>
            </form>
          </div>
        )}
        
        {activeTab === '2fa' && (
          <div className="recovery-tab-content">
            <h3>{t('setup2FA')}</h3>
            <p>{t('twoFactorDescription')}</p>
            
            {qrCode ? (
              <div className="two-factor-setup">
                <h4>{t('scanQRCode')}</h4>
                <p>{t('scanQRCodeInstructions')}</p>
                <div className="qr-code">
                  <img src={qrCode} alt="QR Code for 2FA" />
                </div>
                
                <div className="manual-setup">
                  <h4>{t('manualSetup')}</h4>
                  <p>{t('manualSetupInstructions')}</p>
                  <div className="secret-key">{secret}</div>
                </div>
                
                <form onSubmit={handleVerifyTwoFactor} className="verify-form">
                  <div className="form-group">
                    <label htmlFor="verificationCode">{t('verificationCode')}</label>
                    <input
                      type="text"
                      id="verificationCode"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder={t('enter6DigitCode')}
                      required
                    />
                  </div>
                  
                  <StyledButton 
                    type="submit" 
                    variant="primary" 
                    size="medium" 
                    fullWidth 
                    disabled={loading}
                  >
                    {loading ? t('verifying') : t('verifySetup')}
                  </StyledButton>
                </form>
              </div>
            ) : (
              <form onSubmit={handleTwoFactorSetup}>
                <div className="form-group">
                  <label htmlFor="twoFactorMethod">{t('authenticationMethod')}</label>
                  <select
                    id="twoFactorMethod"
                    value={twoFactorMethod}
                    onChange={(e) => setTwoFactorMethod(e.target.value)}
                    required
                  >
                    <option value="email">{t('email')}</option>
                    <option value="phone">{t('sms')}</option>
                    <option value="app">{t('authenticatorApp')}</option>
                  </select>
                </div>
                
                <StyledButton 
                  type="submit" 
                  variant="primary" 
                  size="medium" 
                  fullWidth 
                  disabled={loading}
                  className="mb-3"
                >
                  {loading ? t('settingUp') : t('setup2FA')}
                </StyledButton>
                
                <StyledButton 
                  type="button" 
                  variant="outline" 
                  size="medium" 
                  fullWidth 
                  onClick={handleDisableTwoFactor}
                  disabled={loading}
                >
                  {t('disable2FA')}
                </StyledButton>
              </form>
            )}
          </div>
        )}
      </div>
      
      <div className="recovery-links">
        <Link to="/dashboard" className="auth-link">{t('common.backToDashboard')}</Link>
      </div>
      </div>
      
      <div className="auth-footer">
        <AuthFooter />
      </div>
    </div>
  );
};

export default AccountRecovery;

