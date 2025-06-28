import React from 'react';
import { useTranslation } from 'react-i18next';

const ReviewStep = ({ formData, updateFormData, prevStep, handleSubmit, loading, error }) => {
  const { t } = useTranslation(['common', 'earlyAccess']);
  
  // Handle checkbox change for terms acceptance
  const handleTermsChange = (e) => {
    updateFormData({ acceptTerms: e.target.checked });
  };
  
  return (
    <div className="form-step">
      <h2>{t('earlyAccess:reviewTitle', 'Review Your Application')}</h2>
      <p>{t('earlyAccess:reviewDesc', 'Please review your information before submitting')}</p>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      <div className="review-container">
        <div className="review-section">
          <h3>{t('earlyAccess:basicInfo', 'Basic Information')}</h3>
          <div className="review-item">
            <div className="review-label">{t('earlyAccess:fullName', 'Full Name')}:</div>
            <div className="review-value">{formData.name}</div>
          </div>
          <div className="review-item">
            <div className="review-label">{t('earlyAccess:email', 'Email Address')}:</div>
            <div className="review-value">{formData.email}</div>
          </div>
          {formData.company && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:company', 'Company/Organization')}:</div>
              <div className="review-value">{formData.company}</div>
            </div>
          )}
          {formData.role && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:role', 'Your Role')}:</div>
              <div className="review-value">{formData.role}</div>
            </div>
          )}
        </div>
        
        <div className="review-section">
          <h3>{t('earlyAccess:useCase', 'Use Case')}</h3>
          <div className="review-item">
            <div className="review-label">{t('earlyAccess:useCaseQuestion', 'How you plan to use our platform')}:</div>
            <div className="review-value">{formData.useCase}</div>
          </div>
          {formData.industry && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:industry', 'Industry/Sector')}:</div>
              <div className="review-value">{t(`earlyAccess:industries.${formData.industry}`, formData.industry)}</div>
            </div>
          )}
          {formData.teamSize && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:teamSize', 'Team Size')}:</div>
              <div className="review-value">{t(`earlyAccess:teamSizes.${formData.teamSize}`, formData.teamSize)}</div>
            </div>
          )}
          {formData.expectedUsage && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:expectedUsage', 'Expected Usage')}:</div>
              <div className="review-value">{t(`earlyAccess:usageLevels.${formData.expectedUsage}`, formData.expectedUsage)}</div>
            </div>
          )}
        </div>
        
        <div className="review-section">
          <h3>{t('earlyAccess:additionalInfo', 'Additional Information')}</h3>
          {formData.hearAbout && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:hearAboutQuestion', 'How you heard about us')}:</div>
              <div className="review-value">{t(`earlyAccess:hearAbout.${formData.hearAbout}`, formData.hearAbout)}</div>
            </div>
          )}
          {formData.interestedFeatures.length > 0 && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:interestedFeaturesQuestion', 'Features of interest')}:</div>
              <div className="review-value">
                <ul className="feature-list">
                  {formData.interestedFeatures.map((feature, index) => (
                    <li key={index}>
                      {t(`earlyAccess:features.${feature}`, feature)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          {formData.problems && (
            <div className="review-item">
              <div className="review-label">{t('earlyAccess:problemsQuestion', 'Problems you\'re trying to solve')}:</div>
              <div className="review-value">{formData.problems}</div>
            </div>
          )}
        </div>
      </div>
      
      <div className="terms-section">
        <div className="checkbox-group">
          <input
            type="checkbox"
            id="acceptTerms"
            checked={formData.acceptTerms}
            onChange={handleTermsChange}
          />
          <label htmlFor="acceptTerms">
            {t('earlyAccess:acceptTerms', 'I agree to the ')}
            <a href="/terms" target="_blank" rel="noopener noreferrer">
              {t('earlyAccess:termsOfService', 'Terms of Service')}
            </a>
            {t('earlyAccess:andThe', ' and the ')}
            <a href="/privacy" target="_blank" rel="noopener noreferrer">
              {t('earlyAccess:privacyPolicy', 'Privacy Policy')}
            </a>
          </label>
        </div>
      </div>
      
      <div className="form-buttons">
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={prevStep}
          disabled={loading}
        >
          {t('earlyAccess:previousStep', 'Previous')}
        </button>
        <button 
          type="button" 
          className="btn btn-submit" 
          onClick={handleSubmit}
          disabled={loading || !formData.acceptTerms}
        >
          {loading 
            ? t('earlyAccess:submitting', 'Submitting...') 
            : t('earlyAccess:submitApplication', 'Submit Application')}
        </button>
      </div>
    </div>
  );
};

export default ReviewStep;
