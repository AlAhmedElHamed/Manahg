import React from 'react';
import { useTranslation } from 'react-i18next';

const BasicInfoStep = ({ formData, updateFormData, nextStep }) => {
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
    if (!formData.name || !formData.email) {
      // You could add more sophisticated validation here
      alert(t('earlyAccess:requiredFields', 'Please fill in all required fields'));
      return;
    }
    
    // Move to next step
    nextStep();
  };
  
  return (
    <div className="form-step">
      <h2>{t('earlyAccess:basicInfoTitle', 'Basic Information')}</h2>
      <p>{t('earlyAccess:basicInfoDesc', 'Tell us about yourself so we can personalize your experience')}</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">
            {t('earlyAccess:fullName', 'Full Name')} <span className="required">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            className="form-control"
            value={formData.name}
            onChange={handleChange}
            placeholder={t('earlyAccess:enterFullName', 'Enter your full name')}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="email">
            {t('earlyAccess:email', 'Email Address')} <span className="required">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
            placeholder={t('earlyAccess:enterEmail', 'Enter your email address')}
            required
          />
          <small className="form-text">
            {t('earlyAccess:emailPrivacy', 'We\'ll never share your email with anyone else')}
          </small>
        </div>
        
        <div className="form-group">
          <label htmlFor="company">
            {t('earlyAccess:company', 'Company/Organization')}
          </label>
          <input
            type="text"
            id="company"
            name="company"
            className="form-control"
            value={formData.company}
            onChange={handleChange}
            placeholder={t('earlyAccess:enterCompany', 'Enter your company or organization name')}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="role">
            {t('earlyAccess:role', 'Your Role')}
          </label>
          <input
            type="text"
            id="role"
            name="role"
            className="form-control"
            value={formData.role}
            onChange={handleChange}
            placeholder={t('earlyAccess:enterRole', 'E.g. Course Creator, Instructor, Marketing Manager')}
          />
        </div>
        
        <div className="form-buttons">
          <div></div> {/* Empty div for spacing */}
          <button type="submit" className="btn btn-primary">
            {t('earlyAccess:nextStep', 'Next Step')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BasicInfoStep;
