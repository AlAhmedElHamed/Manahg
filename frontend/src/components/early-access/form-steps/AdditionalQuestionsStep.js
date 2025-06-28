import React from 'react';
import { useTranslation } from 'react-i18next';

const AdditionalQuestionsStep = ({ formData, updateFormData, nextStep, prevStep }) => {
  const { t } = useTranslation(['common', 'earlyAccess']);
  
  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    updateFormData({ [name]: value });
  };
  
  // Handle checkbox changes
  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    let updatedFeatures = [...formData.interestedFeatures];
    
    if (checked) {
      updatedFeatures.push(value);
    } else {
      updatedFeatures = updatedFeatures.filter(feature => feature !== value);
    }
    
    updateFormData({ interestedFeatures: updatedFeatures });
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    nextStep();
  };
  
  return (
    <div className="form-step">
      <h2>{t('earlyAccess:additionalQuestionsTitle', 'Additional Questions')}</h2>
      <p>{t('earlyAccess:additionalQuestionsDesc', 'Help us understand your needs better')}</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="hearAbout">
            {t('earlyAccess:hearAboutQuestion', 'How did you hear about us?')}
          </label>
          <select
            id="hearAbout"
            name="hearAbout"
            className="form-control"
            value={formData.hearAbout}
            onChange={handleChange}
          >
            <option value="">{t('earlyAccess:selectHearAbout', 'Select an option')}</option>
            <option value="search">{t('earlyAccess:hearAbout.search', 'Search Engine')}</option>
            <option value="social">{t('earlyAccess:hearAbout.social', 'Social Media')}</option>
            <option value="friend">{t('earlyAccess:hearAbout.friend', 'Friend or Colleague')}</option>
            <option value="blog">{t('earlyAccess:hearAbout.blog', 'Blog or Article')}</option>
            <option value="email">{t('earlyAccess:hearAbout.email', 'Email Newsletter')}</option>
            <option value="event">{t('earlyAccess:hearAbout.event', 'Event or Conference')}</option>
            <option value="other">{t('earlyAccess:hearAbout.other', 'Other')}</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>
            {t('earlyAccess:interestedFeaturesQuestion', 'Which features are you most interested in?')}
          </label>
          <div className="checkbox-list">
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="feature-course-creation"
                value="course-creation"
                checked={formData.interestedFeatures.includes('course-creation')}
                onChange={handleCheckboxChange}
              />
              <label htmlFor="feature-course-creation">
                {t('earlyAccess:features.courseCreation', 'Course Creation Tools')}
              </label>
            </div>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="feature-landing-pages"
                value="landing-pages"
                checked={formData.interestedFeatures.includes('landing-pages')}
                onChange={handleCheckboxChange}
              />
              <label htmlFor="feature-landing-pages">
                {t('earlyAccess:features.landingPages', 'Landing Page Builder')}
              </label>
            </div>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="feature-marketing"
                value="marketing"
                checked={formData.interestedFeatures.includes('marketing')}
                onChange={handleCheckboxChange}
              />
              <label htmlFor="feature-marketing">
                {t('earlyAccess:features.marketing', 'Marketing Automation')}
              </label>
            </div>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="feature-analytics"
                value="analytics"
                checked={formData.interestedFeatures.includes('analytics')}
                onChange={handleCheckboxChange}
              />
              <label htmlFor="feature-analytics">
                {t('earlyAccess:features.analytics', 'Analytics & Reporting')}
              </label>
            </div>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="feature-payments"
                value="payments"
                checked={formData.interestedFeatures.includes('payments')}
                onChange={handleCheckboxChange}
              />
              <label htmlFor="feature-payments">
                {t('earlyAccess:features.payments', 'Payment Processing')}
              </label>
            </div>
            
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="feature-community"
                value="community"
                checked={formData.interestedFeatures.includes('community')}
                onChange={handleCheckboxChange}
              />
              <label htmlFor="feature-community">
                {t('earlyAccess:features.community', 'Community Features')}
              </label>
            </div>
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="problems">
            {t('earlyAccess:problemsQuestion', 'What specific problems are you trying to solve?')}
          </label>
          <textarea
            id="problems"
            name="problems"
            className="form-control"
            value={formData.problems}
            onChange={handleChange}
            placeholder={t('earlyAccess:problemsPlaceholder', 'Describe any specific challenges or problems you hope our platform will solve')}
            rows="4"
          ></textarea>
        </div>
        
        <div className="form-buttons">
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={prevStep}
          >
            {t('earlyAccess:previousStep', 'Previous')}
          </button>
          <button type="submit" className="btn btn-primary">
            {t('earlyAccess:nextStep', 'Next Step')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdditionalQuestionsStep;
