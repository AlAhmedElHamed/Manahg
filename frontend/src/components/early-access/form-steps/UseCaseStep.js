import React from 'react';
import { useTranslation } from 'react-i18next';

const UseCaseStep = ({ formData, updateFormData, nextStep, prevStep }) => {
  const { t } = useTranslation(['common', 'earlyAccess']);
  
  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    updateFormData({ [name]: value });
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.useCase) {
      alert(t('earlyAccess:useCaseRequired', 'Please describe your use case'));
      return;
    }
    
    // Move to next step
    nextStep();
  };
  
  return (
    <div className="form-step">
      <h2>{t('earlyAccess:useCaseTitle', 'Your Use Case')}</h2>
      <p>{t('earlyAccess:useCaseDesc', 'Help us understand how you plan to use our platform')}</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="useCase">
            {t('earlyAccess:useCaseQuestion', 'How do you plan to use our platform?')} <span className="required">*</span>
          </label>
          <textarea
            id="useCase"
            name="useCase"
            className="form-control"
            value={formData.useCase}
            onChange={handleChange}
            placeholder={t('earlyAccess:useCasePlaceholder', 'Describe your primary use case for our platform')}
            rows="4"
            required
          ></textarea>
        </div>
        
        <div className="form-group">
          <label htmlFor="industry">
            {t('earlyAccess:industry', 'Industry/Sector')}
          </label>
          <select
            id="industry"
            name="industry"
            className="form-control"
            value={formData.industry}
            onChange={handleChange}
          >
            <option value="">{t('earlyAccess:selectIndustry', 'Select your industry')}</option>
            <option value="education">{t('earlyAccess:industries.education', 'Education')}</option>
            <option value="corporate">{t('earlyAccess:industries.corporate', 'Corporate Training')}</option>
            <option value="coaching">{t('earlyAccess:industries.coaching', 'Coaching & Consulting')}</option>
            <option value="marketing">{t('earlyAccess:industries.marketing', 'Marketing & Sales')}</option>
            <option value="technology">{t('earlyAccess:industries.technology', 'Technology')}</option>
            <option value="healthcare">{t('earlyAccess:industries.healthcare', 'Healthcare')}</option>
            <option value="finance">{t('earlyAccess:industries.finance', 'Finance')}</option>
            <option value="creative">{t('earlyAccess:industries.creative', 'Creative & Design')}</option>
            <option value="other">{t('earlyAccess:industries.other', 'Other')}</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="teamSize">
            {t('earlyAccess:teamSize', 'Team Size')}
          </label>
          <select
            id="teamSize"
            name="teamSize"
            className="form-control"
            value={formData.teamSize}
            onChange={handleChange}
          >
            <option value="">{t('earlyAccess:selectTeamSize', 'Select your team size')}</option>
            <option value="solo">{t('earlyAccess:teamSizes.solo', 'Just me')}</option>
            <option value="small">{t('earlyAccess:teamSizes.small', '2-5 people')}</option>
            <option value="medium">{t('earlyAccess:teamSizes.medium', '6-20 people')}</option>
            <option value="large">{t('earlyAccess:teamSizes.large', '21-100 people')}</option>
            <option value="enterprise">{t('earlyAccess:teamSizes.enterprise', '100+ people')}</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="expectedUsage">
            {t('earlyAccess:expectedUsage', 'Expected Usage')}
          </label>
          <select
            id="expectedUsage"
            name="expectedUsage"
            className="form-control"
            value={formData.expectedUsage}
            onChange={handleChange}
          >
            <option value="">{t('earlyAccess:selectExpectedUsage', 'Select your expected usage')}</option>
            <option value="low">{t('earlyAccess:usageLevels.low', 'Occasional (a few courses per year)')}</option>
            <option value="medium">{t('earlyAccess:usageLevels.medium', 'Regular (monthly courses)')}</option>
            <option value="high">{t('earlyAccess:usageLevels.high', 'Frequent (weekly courses)')}</option>
            <option value="intensive">{t('earlyAccess:usageLevels.intensive', 'Intensive (daily usage)')}</option>
          </select>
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

export default UseCaseStep;
