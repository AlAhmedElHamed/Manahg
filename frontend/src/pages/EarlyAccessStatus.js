import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './EarlyAccessStatus.css';

const EarlyAccessStatus = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setStatus(null);
    
    try {
      const res = await api.get(`/api/early-access/status/${encodeURIComponent(email)}`);
      setStatus(res.data.data);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check application status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = () => {
    if (!status) return '';
    
    switch (status.status) {
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      default:
        return '';
    }
  };

  const renderStatusMessage = () => {
    if (!status) {
      return (
        <div className="status-message not-found">
          <h3>{t('earlyAccess.applicationNotFound')}</h3>
          <p>{t('earlyAccess.applicationNotFoundDesc')}</p>
          <Link to="/early-access" className="btn btn-primary">
            {t('earlyAccess.applyNow')}
          </Link>
        </div>
      );
    }

    switch (status.status) {
      case 'pending':
        return (
          <div className="status-message pending">
            <h3>{t('earlyAccess.applicationPending')}</h3>
            <p>{t('earlyAccess.applicationPendingDesc')}</p>
            <div className="status-progress">
              <div className="progress-bar">
                <div className="progress-step completed">
                  <div className="step-icon">1</div>
                  <div className="step-label">{t('earlyAccess.submitted')}</div>
                </div>
                <div className="progress-line"></div>
                <div className="progress-step current">
                  <div className="step-icon">2</div>
                  <div className="step-label">{t('earlyAccess.review')}</div>
                </div>
                <div className="progress-line inactive"></div>
                <div className="progress-step">
                  <div className="step-icon">3</div>
                  <div className="step-label">{t('earlyAccess.decision')}</div>
                </div>
              </div>
            </div>
            <p className="status-date">
              {t('earlyAccess.submittedOn', { date: new Date(status.createdAt).toLocaleDateString() })}
            </p>
          </div>
        );
      
      case 'approved':
        return (
          <div className="status-message approved">
            <h3>{t('earlyAccess.applicationApproved')}</h3>
            <p>{t('earlyAccess.applicationApprovedDesc')}</p>
            <div className="status-progress">
              <div className="progress-bar">
                <div className="progress-step completed">
                  <div className="step-icon">1</div>
                  <div className="step-label">{t('earlyAccess.submitted')}</div>
                </div>
                <div className="progress-line completed"></div>
                <div className="progress-step completed">
                  <div className="step-icon">2</div>
                  <div className="step-label">{t('earlyAccess.review')}</div>
                </div>
                <div className="progress-line completed"></div>
                <div className="progress-step completed">
                  <div className="step-icon">3</div>
                  <div className="step-label">{t('earlyAccess.approved')}</div>
                </div>
              </div>
            </div>
            <div className="invitation-code-box">
              <p>{t('earlyAccess.yourInvitationCode')}:</p>
              <div className="code">{status.invitationCode}</div>
              <p className="code-expires">
                {t('earlyAccess.codeExpires', { date: new Date(status.codeExpiresAt).toLocaleDateString() })}
              </p>
            </div>
            <Link to="/register" className="btn btn-primary">
              {t('earlyAccess.registerNow')}
            </Link>
          </div>
        );
      
      case 'rejected':
        return (
          <div className="status-message rejected">
            <h3>{t('earlyAccess.applicationRejected')}</h3>
            <p>{t('earlyAccess.applicationRejectedDesc')}</p>
            <div className="status-progress">
              <div className="progress-bar">
                <div className="progress-step completed">
                  <div className="step-icon">1</div>
                  <div className="step-label">{t('earlyAccess.submitted')}</div>
                </div>
                <div className="progress-line completed"></div>
                <div className="progress-step completed">
                  <div className="step-icon">2</div>
                  <div className="step-label">{t('earlyAccess.review')}</div>
                </div>
                <div className="progress-line completed"></div>
                <div className="progress-step rejected">
                  <div className="step-icon">3</div>
                  <div className="step-label">{t('earlyAccess.rejected')}</div>
                </div>
              </div>
            </div>
            {status.rejectionReason && (
              <div className="rejection-reason">
                <h4>{t('earlyAccess.rejectionReason')}:</h4>
                <p>{status.rejectionReason}</p>
              </div>
            )}
            <p className="feedback-note">{t('earlyAccess.tryAgainLater')}</p>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="early-access-status-page">
      <div className="status-container">
        <div className="status-header">
          <h1>{t('earlyAccess.checkStatus')}</h1>
          <p>{t('earlyAccess.checkStatusDesc')}</p>
        </div>

        {!submitted ? (
          <form className="status-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">{t('email')}</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('enterYourEmail')}
                required
              />
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
            >
              {loading ? t('loading') : t('earlyAccess.checkStatus')}
            </button>
          </form>
        ) : (
          <div className={`status-result ${getStatusClass()}`}>
            {renderStatusMessage()}
            
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                setSubmitted(false);
                setStatus(null);
              }}
            >
              {t('earlyAccess.checkAnotherEmail')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EarlyAccessStatus;
