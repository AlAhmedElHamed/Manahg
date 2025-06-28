import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './EarlyAccessThankYouPage.css';

const EarlyAccessThankYouPage = () => {
  const { t } = useTranslation(['common', 'earlyAccess']);
  const location = useLocation();
  
  // Get email from location state if available
  const email = location.state?.email || '';
  
  return (
    <div className="early-access-thank-you-page">
      <div className="thank-you-container">
        <div className="thank-you-card">
          <div className="thank-you-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#4a6bff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          
          <h1>{t('earlyAccess:thankYouTitle', 'Thank You for Applying!')}</h1>
          
          <p className="thank-you-message">
            {t('earlyAccess:thankYouMessage', 'Your application for early access has been successfully submitted.')}
          </p>
          
          <div className="next-steps">
            <h2>{t('earlyAccess:whatHappensNext', 'What Happens Next?')}</h2>
            <ol className="steps-list">
              <li>
                <div className="step-number">1</div>
                <div className="step-content">
                  <h3>{t('earlyAccess:applicationReview', 'Application Review')}</h3>
                  <p>{t('earlyAccess:applicationReviewDesc', 'Our team will review your application within 1-2 business days.')}</p>
                </div>
              </li>
              <li>
                <div className="step-number">2</div>
                <div className="step-content">
                  <h3>{t('earlyAccess:invitationEmail', 'Invitation Email')}</h3>
                  <p>
                    {t('earlyAccess:invitationEmailDesc', 'If approved, you will receive an email with your unique invitation code at ')}
                    {email && <strong>{email}</strong>}
                  </p>
                </div>
              </li>
              <li>
                <div className="step-number">3</div>
                <div className="step-content">
                  <h3>{t('earlyAccess:register', 'Register')}</h3>
                  <p>{t('earlyAccess:registerDesc', 'Use your invitation code to create your account and start exploring the platform.')}</p>
                </div>
              </li>
            </ol>
          </div>
          
          <div className="social-share">
            <h3>{t('earlyAccess:spreadTheWord', 'Spread the Word')}</h3>
            <p>{t('earlyAccess:shareWithFriends', 'Know someone who might be interested? Share this opportunity with them!')}</p>
            <div className="social-buttons">
              <a 
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(t('earlyAccess:twitterShareText', 'I just applied for early access to CourseFunnels! Join me and get access to this amazing course creation platform.'))}&url=${encodeURIComponent(window.location.origin)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-button twitter"
              >
                <i className="fab fa-twitter"></i>
                Twitter
              </a>
              <a 
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-button facebook"
              >
                <i className="fab fa-facebook-f"></i>
                Facebook
              </a>
              <a 
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-button linkedin"
              >
                <i className="fab fa-linkedin-in"></i>
                LinkedIn
              </a>
            </div>
          </div>
          
          <div className="thank-you-actions">
            <Link to="/" className="btn btn-primary">
              {t('earlyAccess:backToHome', 'Back to Home')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EarlyAccessThankYouPage;
