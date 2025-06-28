import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';
import './EarlyAccessForm.css';

// Step components
import BasicInfoStep from './form-steps/BasicInfoStep';
import UseCaseStep from './form-steps/UseCaseStep';
import AdditionalQuestionsStep from './form-steps/AdditionalQuestionsStep';
import ReviewStep from './form-steps/ReviewStep';

const EarlyAccessForm = () => {
  const { t } = useTranslation(['common', 'earlyAccess']);
  const navigate = useNavigate();
  
  // Form state
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic info
    name: '',
    email: '',
    company: '',
    role: '',
    
    // Use case
    useCase: '',
    industry: '',
    teamSize: '',
    expectedUsage: '',
    
    // Additional questions
    hearAbout: '',
    interestedFeatures: [],
    problems: '',
    
    // Terms
    acceptTerms: false
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Update form data
  const updateFormData = (data) => {
    setFormData(prevData => ({
      ...prevData,
      ...data
    }));
  };
  
  // Navigate between steps
  const nextStep = () => {
    setCurrentStep(prevStep => prevStep + 1);
    window.scrollTo(0, 0);
  };
  
  const prevStep = () => {
    setCurrentStep(prevStep => prevStep - 1);
    window.scrollTo(0, 0);
  };
  
  // Submit form
  const handleSubmit = async () => {
    if (!formData.acceptTerms) {
      setError(t('earlyAccess:acceptTermsError', 'Please accept the terms and conditions'));
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Submit application to backend
      await api.post('/api/early-access/apply', formData);
      
      // Navigate to thank you page
      navigate('/early-access/thank-you', { 
        state: { email: formData.email } 
      });
      
    } catch (err) {
      setError(
        err.response?.data?.message || 
        t('earlyAccess:submissionError', 'There was an error submitting your application. Please try again.')
      );
      setLoading(false);
    }
  };
  
  // Render current step
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep 
            formData={formData} 
            updateFormData={updateFormData} 
            nextStep={nextStep} 
          />
        );
      case 2:
        return (
          <UseCaseStep 
            formData={formData} 
            updateFormData={updateFormData} 
            nextStep={nextStep} 
            prevStep={prevStep} 
          />
        );
      case 3:
        return (
          <AdditionalQuestionsStep 
            formData={formData} 
            updateFormData={updateFormData} 
            nextStep={nextStep} 
            prevStep={prevStep} 
          />
        );
      case 4:
        return (
          <ReviewStep 
            formData={formData} 
            updateFormData={updateFormData} 
            prevStep={prevStep} 
            handleSubmit={handleSubmit}
            loading={loading}
            error={error}
          />
        );
      default:
        return null;
    }
  };
  
  // Progress bar calculation
  const progress = ((currentStep - 1) / 3) * 100;
  
  return (
    <div className="early-access-form-container">
      <div className="early-access-form-wrapper">
        <div className="form-header">
          <h1>{t('earlyAccess:applyForEarlyAccess', 'Apply for Early Access')}</h1>
          <p>{t('earlyAccess:completeFormBelow', 'Please complete the form below to apply for early access to our platform')}</p>
          
          {/* Progress bar */}
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="progress-steps">
              <div className={`progress-step ${currentStep >= 1 ? 'active' : ''}`}>
                <div className="step-number">1</div>
                <span className="step-label">{t('earlyAccess:basicInfo', 'Basic Info')}</span>
              </div>
              <div className={`progress-step ${currentStep >= 2 ? 'active' : ''}`}>
                <div className="step-number">2</div>
                <span className="step-label">{t('earlyAccess:useCase', 'Use Case')}</span>
              </div>
              <div className={`progress-step ${currentStep >= 3 ? 'active' : ''}`}>
                <div className="step-number">3</div>
                <span className="step-label">{t('earlyAccess:additionalInfo', 'Additional Info')}</span>
              </div>
              <div className={`progress-step ${currentStep >= 4 ? 'active' : ''}`}>
                <div className="step-number">4</div>
                <span className="step-label">{t('earlyAccess:review', 'Review')}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="form-content">
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default EarlyAccessForm;
