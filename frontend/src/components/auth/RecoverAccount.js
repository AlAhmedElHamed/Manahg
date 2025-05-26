import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './RecoverAccount.css';

const RecoverAccount = () => {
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
    'Question 1 will appear here',
    'Question 2 will appear here',
    'Question 3 will appear here'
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
      return setError('Please enter your email address');
    }
    
    setStep(2);
  };
  
  const handleRecoveryEmailSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !recoveryEmail) {
      return setError('Please enter both email addresses');
    }
    
    try {
      setLoading(true);
      setError('');
      
      await axios.post('/api/recovery/recover-with-email', { 
        email, 
        recoveryEmail 
      });
      
      setSuccess('If the information provided is correct, you will receive password reset instructions via email.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Account recovery failed');
    } finally {
      setLoading(false);
    }
  };
  
  const handleQuestionsSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || answers.some(a => !a)) {
      return setError('Please answer all security questions');
    }
    
    try {
      setLoading(true);
      setError('');
      
      await axios.post('/api/recovery/recover-with-questions', { 
        email, 
        answers 
      });
      
      setSuccess('If the answers are correct, you will receive password reset instructions via email.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Account recovery failed');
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
          'What was the name of your first pet?',
          'In what city were you born?',
          'What was your childhood nickname?'
        ]);
        setLoading(false);
        setStep(2);
      }, 1000);
    } catch (err) {
      setError('Failed to retrieve security questions');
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
      <h2>Account Recovery</h2>
      <p className="recover-intro">
        Recover access to your account using one of the methods below.
      </p>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <div className="recovery-methods">
        <button 
          className={`method-btn ${activeMethod === 'email' ? 'active' : ''}`}
          onClick={() => handleMethodChange('email')}
        >
          Recovery Email
        </button>
        <button 
          className={`method-btn ${activeMethod === 'questions' ? 'active' : ''}`}
          onClick={() => handleMethodChange('questions')}
        >
          Security Questions
        </button>
      </div>
      
      <div className="recovery-content">
        {activeMethod === 'email' && (
          <div className="recovery-method-content">
            <h3>Recover with Backup Email</h3>
            
            {step === 1 && (
              <form onSubmit={handleEmailSubmit}>
                <div className="form-group">
                  <label htmlFor="email">Your Account Email</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your account email"
                    required
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Processing...' : 'Continue'}
                </button>
              </form>
            )}
            
            {step === 2 && (
              <form onSubmit={handleRecoveryEmailSubmit}>
                <div className="form-group">
                  <label htmlFor="recoveryEmail">Your Recovery Email</label>
                  <input
                    type="email"
                    id="recoveryEmail"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="Enter your recovery email"
                    required
                  />
                  <small className="form-text text-muted">
                    Enter the recovery email you previously set up for this account.
                  </small>
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Recovering...' : 'Recover Account'}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  Back
                </button>
              </form>
            )}
            
            {step === 3 && (
              <div className="recovery-success">
                <div className="success-icon">✅</div>
                <h4>Recovery Email Sent</h4>
                <p>
                  If the information you provided is correct, we've sent instructions 
                  to both your primary and recovery email addresses.
                </p>
                <p>
                  Please check your inbox and follow the instructions to reset your password.
                </p>
                <Link to="/login" className="btn btn-primary">
                  Back to Login
                </Link>
              </div>
            )}
          </div>
        )}
        
        {activeMethod === 'questions' && (
          <div className="recovery-method-content">
            <h3>Recover with Security Questions</h3>
            
            {step === 1 && (
              <form onSubmit={(e) => {
                e.preventDefault();
                fetchSecurityQuestions();
              }}>
                <div className="form-group">
                  <label htmlFor="securityEmail">Your Account Email</label>
                  <input
                    type="email"
                    id="securityEmail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your account email"
                    required
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Processing...' : 'Continue'}
                </button>
              </form>
            )}
            
            {step === 2 && (
              <form onSubmit={handleQuestionsSubmit}>
                <p className="questions-intro">
                  Please answer your security questions below:
                </p>
                
                {questions.map((question, index) => (
                  <div className="form-group" key={index}>
                    <label htmlFor={`answer-${index}`}>{question}</label>
                    <input
                      type="text"
                      id={`answer-${index}`}
                      value={answers[index]}
                      onChange={(e) => handleAnswerChange(index, e.target.value)}
                      placeholder="Your answer"
                      required
                    />
                  </div>
                ))}
                
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify Answers'}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  Back
                </button>
              </form>
            )}
            
            {step === 3 && (
              <div className="recovery-success">
                <div className="success-icon">✅</div>
                <h4>Recovery Email Sent</h4>
                <p>
                  If your answers were correct, we've sent instructions 
                  to your email address to reset your password.
                </p>
                <p>
                  Please check your inbox and follow the instructions.
                </p>
                <Link to="/login" className="btn btn-primary">
                  Back to Login
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="recovery-footer">
        <p>Remember your password? <Link to="/login">Back to Login</Link></p>
        <p>
          <Link to="/forgot-password">Try another recovery method</Link>
        </p>
      </div>
    </div>
  );
};

export default RecoverAccount;
