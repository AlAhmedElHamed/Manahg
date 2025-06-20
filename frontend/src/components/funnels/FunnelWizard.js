import React, {useState, useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import { FaArrowRight, FaArrowLeft, FaCheck, FaTimes, FaShoppingBag, FaCreditCard, FaArrowUp, FaArrowDown, FaCheckCircle } from 'react-icons/fa';
import './FunnelWizard.css';
 


const FunnelWizard = ({ onCancel }) => {
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Form data for all steps
  const [funnelData, setFunnelData] = useState({
    name: '',
    slug: '',
    template: 'default',
    pages: {
      product: true,
      checkout: true,
      upsell: false,
      downsell: false,
      thankyou: true
    },
    currency: 'USD',
    language: 'en'
  });

  // Available templates
  const templates = [
    { 
      id: 'default', 
      name: t('funnels.templates.default'), 
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80' 
    },
    { 
      id: 'sales', 
      name: t('funnels.templates.sales'), 
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80' 
    },
    { 
      id: 'webinar', 
      name: t('funnels.templates.webinar'), 
      image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80' 
    },
    { 
      id: 'product', 
      name: t('funnels.templates.product'), 
      image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80' 
    },
    { 
      id: 'course', 
      name: t('funnels.templates.course'), 
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80'
    }
  ];

  // Define available currencies
  const currencies = [
    { code: 'USD', name: t('currency.usd'), symbol: '$' },
    { code: 'EUR', name: t('currency.eur'), symbol: '€' },
    { code: 'GBP', name: t('currency.gbp'), symbol: '£' },
    { code: 'CAD', name: t('currency.cad'), symbol: 'C$' },
    { code: 'AUD', name: t('currency.aud'), symbol: 'A$' },
    { code: 'JPY', name: t('currency.jpy'), symbol: '¥' },
    { code: 'INR', name: t('currency.inr'), symbol: '₹' },
    { code: 'AED', name: t('currency.aed'), symbol: 'د.إ' }
  ];

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFunnelData({
      ...funnelData,
      [name]: value
    });
  };

  // Handle page toggle
  const handlePageToggle = (page) => {
    setFunnelData({
      ...funnelData,
      pages: {
        ...funnelData.pages,
        [page]: !funnelData.pages[page]
      }
    });
  };

  // Handle template selection
  const handleTemplateSelect = (templateId) => {
    setFunnelData({
      ...funnelData,
      template: templateId
    });
  };

  // Handle currency selection
  const handleCurrencySelect = (currencyCode) => {
    setFunnelData({
      ...funnelData,
      currency: currencyCode
    });
  };

  // Generate slug from name
  const generateSlug = (name) => {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  };

  // Handle name change with automatic slug generation
  const handleNameChange = (e) => {
    const name = e.target.value;
    setFunnelData({
      ...funnelData,
      name,
      slug: generateSlug(name)
    });
  };

  // Next step
  const nextStep = () => {
    setCurrentStep(currentStep + 1);
  };

  // Previous step
  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  // Create funnel
  const handleCreateFunnel = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Prepare pages array from selected pages
      const pagesArray = Object.entries(funnelData.pages)
        .filter(([_, isSelected]) => isSelected)
        .map(([pageType]) => ({
          type: pageType,
          name: t(`funnels.pageTypes.${pageType}`)
        }));
      
      // Create new funnel object
      const newFunnel = {
        _id: `mock-funnel-${Date.now()}`,
        name: funnelData.name,
        slug: funnelData.slug,
        template: funnelData.template,
        pages: pagesArray,
        currency: funnelData.currency,
        language: funnelData.language,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'draft',
        conversions: 0,
        visitors: 0
      };
      
      // Try to create funnel via API
      try {
        const response = await axios.post('/api/funnels', {
          name: funnelData.name,
          slug: funnelData.slug,
          template: funnelData.template,
          pages: pagesArray,
          currency: funnelData.currency,
          language: funnelData.language
        });
        
        // If API call succeeds, use the returned funnel data
        if (response.data && response.data._id) {
          navigate(`/funnels/${response.data._id}/flow`);
          return;
        }
      } catch (apiError) {
        console.log('API error, using mock data:', apiError);
      }
      
      // If API call fails, use mock data and store in localStorage
      const existingFunnels = JSON.parse(localStorage.getItem('mockFunnels') || '[]');
      const updatedFunnels = [...existingFunnels, newFunnel];
      localStorage.setItem('mockFunnels', JSON.stringify(updatedFunnels));
      
      // Navigate to funnel flow editor
      navigate(`/funnels/${newFunnel._id}/flow`);
    } catch (err) {
      setError(err.response?.data?.message || t('common.errorOccurred'));
      setLoading(false);
    }
  };

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="wizard-step basic-info-step">
            <h2>{t('funnels.wizard.basicInfoTitle')}</h2>
            <p>{t('funnels.wizard.basicInfoDesc')}</p>
            
            <div className="form-group">
              <label htmlFor="funnel-name">{t('common.name')}</label>
              <input
                type="text"
                id="funnel-name"
                name="name"
                className="form-control"
                value={funnelData.name}
                onChange={handleNameChange}
                placeholder={t('funnels.wizard.namePlaceholder')}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="funnel-slug">{t('common.slug')}</label>
              <div className="slug-input-group">
                <span className="slug-prefix">https://yourdomain.com/</span>
                <input
                  type="text"
                  id="funnel-slug"
                  name="slug"
                  className="form-control"
                  value={funnelData.slug}
                  onChange={handleInputChange}
                  placeholder={t('funnels.wizard.slugPlaceholder')}
                  required
                />
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="wizard-step template-step">
            <h2>{t('funnels.wizard.templateTitle')}</h2>
            <p>{t('funnels.wizard.templateDesc')}</p>
            
            <div className="templates-grid">
              {templates.map(template => (
                <div 
                  key={template.id}
                  className={`template-card ${funnelData.template === template.id ? 'selected' : ''}`}
                  onClick={() => handleTemplateSelect(template.id)}
                >
                  <div className="template-image">
                    <img src={template.image} alt={template.name} />
                  </div>
                  <div className="template-info">
                    <h4>{template.name}</h4>
                  </div>
                  {funnelData.template === template.id && (
                    <div className="template-selected">
                      <FaCheck />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="wizard-step pages-step">
            <h2>{t('funnels.wizard.pagesTitle')}</h2>
            <p>{t('funnels.wizard.pagesDesc')}</p>
            
            <div className="pages-selection">
              <div className={`page-option ${funnelData.pages.product ? 'selected' : ''}`}>
                <div className="page-icon">
                  <FaShoppingBag />
                </div>
                <div className="page-info">
                  <h4>{t('funnels.pageTypes.product')}</h4>
                  <p>{t('funnels.pageDescriptions.product')}</p>
                </div>
                <div className="page-toggle">
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={funnelData.pages.product} 
                      onChange={() => handlePageToggle('product')}
                      disabled // Product page is required
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
              
              <div className={`page-option ${funnelData.pages.checkout ? 'selected' : ''}`}>
                <div className="page-icon">
                  <FaCreditCard />
                </div>
                <div className="page-info">
                  <h4>{t('funnels.pageTypes.checkout')}</h4>
                  <p>{t('funnels.pageDescriptions.checkout')}</p>
                </div>
                <div className="page-toggle">
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={funnelData.pages.checkout} 
                      onChange={() => handlePageToggle('checkout')}
                      disabled // Checkout page is required
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
              
              <div className={`page-option ${funnelData.pages.upsell ? 'selected' : ''}`}>
                <div className="page-icon">
                  <FaArrowUp />
                </div>
                <div className="page-info">
                  <h4>{t('funnels.pageTypes.upsell')}</h4>
                  <p>{t('funnels.pageDescriptions.upsell')}</p>
                </div>
                <div className="page-toggle">
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={funnelData.pages.upsell} 
                      onChange={() => handlePageToggle('upsell')}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
              
              <div className={`page-option ${funnelData.pages.downsell ? 'selected' : ''}`}>
                <div className="page-icon">
                  <FaArrowDown />
                </div>
                <div className="page-info">
                  <h4>{t('funnels.pageTypes.downsell')}</h4>
                  <p>{t('funnels.pageDescriptions.downsell')}</p>
                </div>
                <div className="page-toggle">
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={funnelData.pages.downsell} 
                      onChange={() => handlePageToggle('downsell')}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
              
              <div className={`page-option ${funnelData.pages.thankyou ? 'selected' : ''}`}>
                <div className="page-icon">
                  <FaCheckCircle />
                </div>
                <div className="page-info">
                  <h4>{t('funnels.pageTypes.thankyou')}</h4>
                  <p>{t('funnels.pageDescriptions.thankyou')}</p>
                </div>
                <div className="page-toggle">
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={funnelData.pages.thankyou} 
                      onChange={() => handlePageToggle('thankyou')}
                      disabled // Thank you page is required
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="wizard-step currency-step">
            <h2>{t('funnels.wizard.currencyTitle')}</h2>
            <p>{t('funnels.wizard.currencyDesc')}</p>
            
            <div className="currency-selection">
              {currencies.map(currency => (
                <div 
                  key={currency.code}
                  className={`currency-option ${funnelData.currency === currency.code ? 'selected' : ''}`}
                  onClick={() => handleCurrencySelect(currency.code)}
                >
                  <div className="currency-symbol">{currency.symbol}</div>
                  <div className="currency-info">
                    <h4>{currency.name}</h4>
                    <p>{currency.code}</p>
                  </div>
                  {funnelData.currency === currency.code && (
                    <div className="currency-selected">
                      <FaCheck />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      
      case 5:
        return (
          <div className="wizard-step completion-step">
            <div className="completion-icon">
              <FaCheckCircle />
            </div>
            <h2>{t('funnels.wizard.completionTitle')}</h2>
            <p>{t('funnels.wizard.completionDesc')}</p>
            
            <div className="funnel-summary">
              <div className="summary-item">
                <span className="summary-label">{t('common.name')}:</span>
                <span className="summary-value">{funnelData.name}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">{t('common.url')}:</span>
                <span className="summary-value">https://yourdomain.com/{funnelData.slug}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">{t('common.template')}:</span>
                <span className="summary-value">
                  {templates.find(t => t.id === funnelData.template)?.name}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">{t('common.pages')}:</span>
                <span className="summary-value">
                  {Object.entries(funnelData.pages)
                    .filter(([_, isSelected]) => isSelected)
                    .map(([pageType]) => t(`funnels.pageTypes.${pageType}`))
                    .join(', ')}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">{t('common.currency')}:</span>
                <span className="summary-value">
                  {currencies.find(c => c.code === funnelData.currency)?.name} ({funnelData.currency})
                </span>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={`funnel-wizard-container ${direction === 'rtl' ? 'rtl-layout' : ''}`}>
      <div className="funnel-wizard">
        <div className="wizard-header">
          <h1>{t('funnels.wizard.title')}</h1>
          <button className="close-wizard" onClick={onCancel}>
            <FaTimes />
          </button>
        </div>
        
        <div className="wizard-progress">
          {[1, 2, 3, 4, 5].map(step => (
            <div 
              key={step}
              className={`progress-step ${currentStep === step ? 'active' : ''} ${currentStep > step ? 'completed' : ''}`}
            >
              <div className="step-number">
                {currentStep > step ? <FaCheck /> : step}
              </div>
              <div className="step-label">
                {t(`funnels.wizard.step${step}Label`)}
              </div>
            </div>
          ))}
        </div>
        
        <div className="wizard-content">
          {renderStepContent()}
          
          {error && (
            <div className="wizard-error">
              {error}
            </div>
          )}
        </div>
        
        <div className="wizard-actions">
          {currentStep > 1 && (
            <button 
              className="btn btn-outline-secondary" 
              onClick={prevStep}
              disabled={loading}
            >
              {direction === 'rtl' ? <FaArrowRight className="me-2" /> : <FaArrowLeft className="me-2" />}
              {t('common.back')}
            </button>
          )}
          
          {currentStep < 5 ? (
            <button 
              className="btn btn-primary" 
              onClick={nextStep}
              disabled={loading || (currentStep === 1 && !funnelData.name)}
            >
              {t('common.next')}
              {direction === 'rtl' ? <FaArrowLeft className="ms-2" /> : <FaArrowRight className="ms-2" />}
            </button>
          ) : (
            <button 
              className="btn btn-primary" 
              onClick={handleCreateFunnel}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  <span className="ms-2">{t('common.creating')}</span>
                </>
              ) : (
                t('funnels.wizard.createFunnel')
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FunnelWizard;

