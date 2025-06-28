import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './EarlyAccessPage.css';

const EarlyAccessPage = () => {
  const { t } = useTranslation(['common', 'earlyAccess']);

  return (
    <div className="early-access-page">
      <div className="early-access-hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">{t('earlyAccess:heroTitle', 'Get Early Access to CourseFunnels')}</h1>
            <p className="hero-subtitle">
              {t('earlyAccess:heroSubtitle', 'Join our exclusive beta program and be among the first to experience our powerful course creation platform')}
            </p>
            <div className="hero-cta">
              <Link to="/early-access/apply" className="btn btn-primary btn-lg">
                {t('earlyAccess:applyNow', 'Apply Now')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="early-access-benefits">
        <div className="container">
          <h2 className="section-title">{t('earlyAccess:benefitsTitle', 'Benefits of Early Access')}</h2>
          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon">
                <i className="fas fa-bolt"></i>
              </div>
              <h3>{t('earlyAccess:benefitFirstAccess', 'First Access')}</h3>
              <p>{t('earlyAccess:benefitFirstAccessDesc', 'Be the first to use our innovative course creation tools')}</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <i className="fas fa-comments"></i>
              </div>
              <h3>{t('earlyAccess:benefitFeedback', 'Direct Feedback')}</h3>
              <p>{t('earlyAccess:benefitFeedbackDesc', 'Shape the platform with your direct feedback to our team')}</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <i className="fas fa-gift"></i>
              </div>
              <h3>{t('earlyAccess:benefitSpecialOffers', 'Special Offers')}</h3>
              <p>{t('earlyAccess:benefitSpecialOffersDesc', 'Receive exclusive pricing and offers only available to early adopters')}</p>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <i className="fas fa-headset"></i>
              </div>
              <h3>{t('earlyAccess:benefitSupport', 'Priority Support')}</h3>
              <p>{t('earlyAccess:benefitSupportDesc', 'Get dedicated support from our development team')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="early-access-process">
        <div className="container">
          <h2 className="section-title">{t('earlyAccess:processTitle', 'How It Works')}</h2>
          <div className="process-steps">
            <div className="process-step">
              <div className="step-number">1</div>
              <h3>{t('earlyAccess:stepApply', 'Apply')}</h3>
              <p>{t('earlyAccess:stepApplyDesc', 'Fill out our application form to express your interest')}</p>
            </div>
            <div className="process-step">
              <div className="step-number">2</div>
              <h3>{t('earlyAccess:stepReview', 'Review')}</h3>
              <p>{t('earlyAccess:stepReviewDesc', 'Our team will review your application')}</p>
            </div>
            <div className="process-step">
              <div className="step-number">3</div>
              <h3>{t('earlyAccess:stepInvite', 'Invitation')}</h3>
              <p>{t('earlyAccess:stepInviteDesc', 'Receive your exclusive invitation code via email')}</p>
            </div>
            <div className="process-step">
              <div className="step-number">4</div>
              <h3>{t('earlyAccess:stepAccess', 'Access')}</h3>
              <p>{t('earlyAccess:stepAccessDesc', 'Register using your code and start exploring')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="early-access-faq">
        <div className="container">
          <h2 className="section-title">{t('earlyAccess:faqTitle', 'Frequently Asked Questions')}</h2>
          <div className="faq-list">
            <div className="faq-item">
              <h3>{t('earlyAccess:faqWhenTitle', 'When will I get access?')}</h3>
              <p>{t('earlyAccess:faqWhenAnswer', 'After your application is approved, you will receive an invitation code within 1-2 business days.')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('earlyAccess:faqCostTitle', 'Is there a cost to join the beta?')}</h3>
              <p>{t('earlyAccess:faqCostAnswer', 'Early access participants will receive special pricing that will be shared upon approval.')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('earlyAccess:faqLimitationsTitle', 'Are there any limitations during beta?')}</h3>
              <p>{t('earlyAccess:faqLimitationsAnswer', 'Some advanced features may be gradually rolled out during the beta period, but you will have access to all core functionality.')}</p>
            </div>
            <div className="faq-item">
              <h3>{t('earlyAccess:faqDataTitle', 'What happens to my data after beta?')}</h3>
              <p>{t('earlyAccess:faqDataAnswer', 'All your data and content will be preserved when we transition from beta to the full release.')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="early-access-cta">
        <div className="container">
          <h2>{t('earlyAccess:ctaTitle', 'Ready to get started?')}</h2>
          <p>{t('earlyAccess:ctaSubtitle', 'Join our early access program today and help shape the future of online course creation')}</p>
          <Link to="/early-access/apply" className="btn btn-primary btn-lg">
            {t('earlyAccess:applyNow', 'Apply Now')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EarlyAccessPage;
