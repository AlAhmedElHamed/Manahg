import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import AuthFooter from './AuthFooter';
import './RecoverAccount.css';
 


const RecoverAccount = () => {
  const { t } = useTranslation('auth');
  const [activeMethod, setActiveMethod] = useState('email');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Form states
  const [email, setEmail] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [answers, setAnswers] = useState(['', '', '']);
  const [questions, setQuestions] = useState([
    t('question1Placeholder'),
    t('question2Placeholder'),
    t('question3Placeholder')
  ]);
  
  const handleMethodChange = (method) => {
    setActiveMethod(method);
    setStep(1);
    setSuccess('');
    setError('');
  };
  
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      return setError(t('pleaseEnterEmail'));
    }
    
    setStep(2);
  };
  
  const handleRecoveryEmailSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !recoveryEmail) {
      return setError(t('enterBothEmails'));
    }
    
    try {
      setLoading(true);
      setError('');
      
      await axios.post('/api/recovery/recover-with-email', { 
        email, 
        recoveryEmail 
      });
      
      setSuccess(t('recoveryEmailSent'));
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || t('accountRecoveryFailed'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleQuestionsSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || answers.some(a => !a)) {
      return setError(t('answerAllQuestions'));
    }
    
    try {
      setLoading(true);
      setError('');
      
      await axios.post('/api/recovery/recover-with-questions', { 
        email, 
        answers 
      });
      
      setSuccess(t('securityAnswersSubmitted'));
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || t('accountRecoveryFailed'));
    } finally {
      setLoading(false);
    }
  };
  
  const fetchSecurityQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      
      // In a real implementation, this would fetch the user's security questions
      // For this demo, we'll simulate it with a timeout
      setTimeout(() => {
        setQuestions([
          t('securityQuestion1'),
          t('securityQuestion2'),
          t('securityQuestion3')
        ]);
        setLoading(false);
        setStep(2);
      }, 1000);
    } catch (err) {
      setError(t('failedToRetrieveQuestions'));
      setLoading(false);
    }
  };
  
  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };
  
  return (
    <div className="recover-account-container">
      <h2>{t('accountRecovery')}</h2>
      <p className="recover-intro">
        {t('recoverAccountIntro')}
      </p>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <div className="recovery-methods">
        <button 
          className={`method-btn ${activeMethod === 'email' ? 'active' : ''}`}
          onClick={() => handleMethodChange('email')}
        >
          {t('recoveryEmail')}
        </button>
        <button 
          className={`method-btn ${activeMethod === 'questions' ? 'active' : ''}`}
          onClick={() => handleMethodChange('questions')}
        >
          {t('securityQuestions')}
        </button>
      </div>
      
      <div className="recovery-content">
        {activeMethod === 'email' && (
          <div className="recovery-method-content">
            <h3>{t('recoverWithBackupEmail')}</h3>
            
            {step === 1 && (
              <form onSubmit={handleEmailSubmit}>
                <div className="form-group">
                  <label htmlFor="email">{t('yourAccountEmail')}</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('enterAccountEmail')}
                    required
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? t('processing') : t('continue')}
                </button>
              </form>
            )}
            
            {step === 2 && (
              <form onSubmit={handleRecoveryEmailSubmit}>
                <div className="form-group">
                  <label htmlFor="recoveryEmail">{t('yourRecoveryEmail')}</label>
                  <input
                    type="email"
                    id="recoveryEmail"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder={t('enterRecoveryEmail')}
                    required
                  />
                  <small className="form-text text-muted">
                    {t('recoveryEmailHelp')}
                  </small>
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? t('recovering') : t('recoverAccount')}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  {t('common.back')}
                </button>
              </form>
            )}
            
            {step === 3 && (
              <div className="recovery-success">
                <div className="success-icon">✅</div>
                <h4>{t('recoveryEmailSentTitle')}</h4>
                <p>
                  {t('recoveryEmailSentMessage')}
                </p>
                <p>
                  {t('checkInboxForInstructions')}
                </p>
                <Link to="/login" className="btn btn-primary">
                  {t('backToLogin')}
                </Link>
              </div>
            )}
          </div>
        )}
        
        {activeMethod === 'questions' && (
          <div className="recovery-method-content">
            <h3>{t('recoverWithSecurityQuestions')}</h3>
            
            {step === 1 && (
              <form onSubmit={(e) => {
                e.preventDefault();
                fetchSecurityQuestions();
              }}>
                <div className="form-group">
                  <label htmlFor="securityEmail">{t('yourAccountEmail')}</label>
                  <input
                    type="email"
                    id="securityEmail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('enterAccountEmail')}
                    required
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? t('processing') : t('continue')}
                </button>
              </form>
            )}
            
            {step === 2 && (
              <form onSubmit={handleQuestionsSubmit}>
                <p className="questions-intro">
                  {t('answerSecurityQuestions')}
                </p>
                
                {questions.map((question, index) => (
                  <div className="form-group" key={index}>
                    <label htmlFor={`answer-${index}`}>{question}</label>
                    <input
                      type="text"
                      id={`answer-${index}`}
                      value={answers[index]}
                      onChange={(e) => handleAnswerChange(index, e.target.value)}
                      placeholder={t('yourAnswer')}
                      required
                    />
                  </div>
                ))}
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? t('verifying') : t('verifyAnswers')}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  {t('common.back')}
                </button>
              </form>
            )}
            
            {step === 3 && (
              <div className="recovery-success">
                <div className="success-icon">✅</div>
                <h4>{t('recoveryEmailSentTitle')}</h4>
                <p>
                  {t('securityAnswersSuccessMessage')}
                </p>
                <p>
                  {t('checkInboxForInstructions')}
                </p>
                <Link to="/login" className="btn btn-primary">
                  {t('backToLogin')}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
      
      <AuthFooter />
    </div>
  );
};

export default RecoverAccount;

