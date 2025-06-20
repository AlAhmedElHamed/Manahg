import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AffiliateRegistration.css';

/**
 * Component for handling affiliate program registration
 */
const AffiliateRegistration = () => {
  const { t } = useTranslation('courses');
  const [formData, setFormData] = useState({
    website: '',
    socialMedia: '',
    marketingMethods: '',
    experience: '',
    expectations: '',
    referralSource: '',
    termsAccepted: false
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // Validate form data
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.website.trim()) {
      newErrors.website = t('affiliate.websiteRequired');
    }
    
    if (!formData.marketingMethods.trim()) {
      newErrors.marketingMethods = t('affiliate.marketingMethodsRequired');
    }
    
    if (!formData.termsAccepted) {
      newErrors.termsAccepted = t('affiliate.termsRequired');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      // In a real application, this would be an API call to submit the application
      // For now, we'll simulate a successful submission after a delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSubmitSuccess(true);
      // Reset form data
      setFormData({
        website: '',
        socialMedia: '',
        marketingMethods: '',
        experience: '',
        expectations: '',
        referralSource: '',
        termsAccepted: false
      });
    } catch (error) {
      console.error('Error submitting affiliate application:', error);
      setSubmitError(t('affiliate.submissionError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="affiliate-registration">
      <div className="registration-header">
        <h1>{t('affiliate.joinProgram')}</h1>
        <p className="header-description">
          {t('affiliate.programDescription')}
        </p>
      </div>
      
      <div className="registration-benefits">
        <h2>{t('affiliate.benefits')}</h2>
        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="fas fa-percentage"></i>
            </div>
            <h3>{t('affiliate.competitiveCommissions')}</h3>
            <p>{t('affiliate.commissionsDescription')}</p>
          </div>
          
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <h3>{t('affiliate.realTimeTracking')}</h3>
            <p>{t('affiliate.trackingDescription')}</p>
          </div>
          
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="fas fa-money-bill-wave"></i>
            </div>
            <h3>{t('affiliate.reliablePayments')}</h3>
            <p>{t('affiliate.paymentsDescription')}</p>
          </div>
          
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="fas fa-tools"></i>
            </div>
            <h3>{t('affiliate.marketingTools')}</h3>
            <p>{t('affiliate.toolsDescription')}</p>
          </div>
        </div>
      </div>
      
      {submitSuccess ? (
        <div className="submission-success">
          <div className="success-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <h2>{t('affiliate.applicationSubmitted')}</h2>
          <p>{t('affiliate.applicationReviewMessage')}</p>
          <p>{t('affiliate.applicationNextSteps')}</p>
        </div>
      ) : (
        <div className="registration-form-container">
          <h2>{t('affiliate.applicationForm')}</h2>
          
          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="website">
                {t('affiliate.website')}
                <span className="required">*</span>
              </label>
              <input
                type="text"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder={t('affiliate.websitePlaceholder')}
                className={errors.website ? 'error' : ''}
              />
              {errors.website && <div className="error-message">{errors.website}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="socialMedia">
                {t('affiliate.socialMedia')}
              </label>
              <input
                type="text"
                id="socialMedia"
                name="socialMedia"
                value={formData.socialMedia}
                onChange={handleChange}
                placeholder={t('affiliate.socialMediaPlaceholder')}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="marketingMethods">
                {t('affiliate.marketingMethods')}
                <span className="required">*</span>
              </label>
              <textarea
                id="marketingMethods"
                name="marketingMethods"
                value={formData.marketingMethods}
                onChange={handleChange}
                placeholder={t('affiliate.marketingMethodsPlaceholder')}
                rows={4}
                className={errors.marketingMethods ? 'error' : ''}
              />
              {errors.marketingMethods && <div className="error-message">{errors.marketingMethods}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="experience">
                {t('affiliate.experience')}
              </label>
              <select
                id="experience"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
              >
                <option value="">{t('affiliate.selectExperience')}</option>
                <option value="none">{t('affiliate.noExperience')}</option>
                <option value="beginner">{t('affiliate.beginnerExperience')}</option>
                <option value="intermediate">{t('affiliate.intermediateExperience')}</option>
                <option value="advanced">{t('affiliate.advancedExperience')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="expectations">
                {t('affiliate.expectations')}
              </label>
              <textarea
                id="expectations"
                name="expectations"
                value={formData.expectations}
                onChange={handleChange}
                placeholder={t('affiliate.expectationsPlaceholder')}
                rows={3}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="referralSource">
                {t('affiliate.referralSource')}
              </label>
              <input
                type="text"
                id="referralSource"
                name="referralSource"
                value={formData.referralSource}
                onChange={handleChange}
                placeholder={t('affiliate.referralSourcePlaceholder')}
              />
            </div>
            
            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleChange}
                />
                <span className="checkbox-text">
                  {t('affiliate.termsAgreement')}
                  <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer">
                    {t('affiliate.termsLink')}
                  </a>
                </span>
              </label>
              {errors.termsAccepted && <div className="error-message">{errors.termsAccepted}</div>}
            </div>
            
            {submitError && (
              <div className="submit-error">
                <i className="fas fa-exclamation-circle"></i>
                {submitError}
              </div>
            )}
            
            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? t('affiliate.submitting') : t('affiliate.submitApplication')}
              </button>
            </div>
          </form>
        </div>
      )}
      
      <div className="registration-faq">
        <h2>{t('affiliate.frequentlyAskedQuestions')}</h2>
        
        <div className="faq-list">
          <div className="faq-item">
            <h3>{t('affiliate.faqEligibility')}</h3>
            <p>{t('affiliate.faqEligibilityAnswer')}</p>
          </div>
          
          <div className="faq-item">
            <h3>{t('affiliate.faqCommission')}</h3>
            <p>{t('affiliate.faqCommissionAnswer')}</p>
          </div>
          
          <div className="faq-item">
            <h3>{t('affiliate.faqPayment')}</h3>
            <p>{t('affiliate.faqPaymentAnswer')}</p>
          </div>
          
          <div className="faq-item">
            <h3>{t('affiliate.faqApproval')}</h3>
            <p>{t('affiliate.faqApprovalAnswer')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffiliateRegistration;

