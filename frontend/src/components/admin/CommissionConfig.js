import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import '../affiliate/CommissionStructure.css';
import './CommissionConfig.css';
 


/**
 * Admin component for configuring global commission settings and rules
 */
const CommissionConfig = () => {
  const { t } = useTranslation(['affiliate', 'courses']);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState({
    defaultCommissionRate: 20,
    cookieDuration: 30,
    minimumPayoutAmount: 50,
    payoutSchedule: 'monthly',
    allowedPaymentMethods: ['paypal', 'bank_transfer'],
    approvalRequired: true,
    enabledProductTypes: ['courses', 'bundles', 'workshops', 'memberships'],
    commissionCalculationType: 'percentage',
    enableSecondTierCommission: false,
    secondTierRate: 5
  });
  const [originalSettings, setOriginalSettings] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Fetch commission settings
  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call to fetch settings
        // For now, we'll use mock data and a timeout to simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data is already set in the initial state
        // Just setting the original settings for reset functionality
        setOriginalSettings({...settings});
      } catch (error) {
        console.error('Error fetching commission settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSettings();
  }, []);

  // Handle input change
  const handleInputChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear any previous success/error messages
    setSaveSuccess(false);
    setSaveError(null);
  };

  // Handle checkbox change for arrays
  const handleCheckboxChange = (field, value, checked) => {
    setSettings(prev => {
      const currentArray = [...prev[field]];
      
      if (checked && !currentArray.includes(value)) {
        return {
          ...prev,
          [field]: [...currentArray, value]
        };
      } else if (!checked && currentArray.includes(value)) {
        return {
          ...prev,
          [field]: currentArray.filter(item => item !== value)
        };
      }
      
      return prev;
    });
    
    // Clear any previous success/error messages
    setSaveSuccess(false);
    setSaveError(null);
  };

  // Handle boolean toggle
  const handleToggle = (field) => {
    setSettings(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
    
    // Clear any previous success/error messages
    setSaveSuccess(false);
    setSaveError(null);
  };

  // Handle save settings
  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);
    
    try {
      // In a real application, this would be an API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update original settings after successful save
      setOriginalSettings({...settings});
      setSaveSuccess(true);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Error saving commission settings:', error);
      setSaveError(t('affiliate.errorSavingSettings'));
    } finally {
      setIsSaving(false);
    }
  };

  // Handle reset to defaults
  const handleResetToDefaults = () => {
    if (window.confirm(t('affiliate.confirmResetDefaults'))) {
      setSettings({
        defaultCommissionRate: 20,
        cookieDuration: 30,
        minimumPayoutAmount: 50,
        payoutSchedule: 'monthly',
        allowedPaymentMethods: ['paypal', 'bank_transfer'],
        approvalRequired: true,
        enabledProductTypes: ['courses', 'bundles', 'workshops', 'memberships'],
        commissionCalculationType: 'percentage',
        enableSecondTierCommission: false,
        secondTierRate: 5
      });
    }
  };

  // Handle cancel changes
  const handleCancelChanges = () => {
    if (originalSettings) {
      setSettings({...originalSettings});
    }
  };

  // Check if settings have been changed
  const hasChanges = originalSettings && JSON.stringify(settings) !== JSON.stringify(originalSettings);

  // Render loading state
  if (isLoading) {
    return (
      <div className="commission-config loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="commission-config">
      <div className="config-header">
        <h1>{t('affiliate.commissionConfiguration')}</h1>
        <div className="header-actions">
          {hasChanges && (
            <>
              <button 
                className="btn btn-secondary"
                onClick={handleCancelChanges}
                disabled={isSaving}
              >
                {t('common.cancel')}
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleSaveSettings}
                disabled={isSaving}
              >
                {isSaving ? t('common.saving') : t('common.save')}
              </button>
            </>
          )}
        </div>
      </div>
      
      {saveSuccess && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i>
          {t('affiliate.settingsSaved')}
        </div>
      )}
      
      {saveError && (
        <div className="alert alert-error">
          <i className="fas fa-exclamation-circle"></i>
          {saveError}
        </div>
      )}
      
      <div className="config-sections">
        <div className="config-section">
          <h2>{t('affiliate.generalSettings')}</h2>
          
          <div className="form-group">
            <label htmlFor="defaultCommissionRate">
              {t('affiliate.defaultCommissionRate')}
            </label>
            <div className="input-with-suffix">
              <input 
                type="number" 
                id="defaultCommissionRate"
                value={settings.defaultCommissionRate}
                onChange={(e) => handleInputChange('defaultCommissionRate', parseInt(e.target.value, 10))}
                min="0"
                max="100"
              />
              <span className="input-suffix">%</span>
            </div>
            <div className="form-help">
              {t('affiliate.defaultCommissionRateHelp')}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="cookieDuration">
              {t('affiliate.cookieDuration')}
            </label>
            <div className="input-with-suffix">
              <input 
                type="number" 
                id="cookieDuration"
                value={settings.cookieDuration}
                onChange={(e) => handleInputChange('cookieDuration', parseInt(e.target.value, 10))}
                min="1"
              />
              <span className="input-suffix">{t('affiliate.days')}</span>
            </div>
            <div className="form-help">
              {t('affiliate.cookieDurationHelp')}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="commissionCalculationType">
              {t('affiliate.commissionCalculationType')}
            </label>
            <select 
              id="commissionCalculationType"
              value={settings.commissionCalculationType}
              onChange={(e) => handleInputChange('commissionCalculationType', e.target.value)}
            >
              <option value="percentage">{t('affiliate.percentageOfSale')}</option>
              <option value="fixed">{t('affiliate.fixedAmount')}</option>
            </select>
            <div className="form-help">
              {t('affiliate.commissionCalculationTypeHelp')}
            </div>
          </div>
          
          <div className="form-group checkbox-group">
            <div className="checkbox-wrapper">
              <input 
                type="checkbox" 
                id="approvalRequired"
                checked={settings.approvalRequired}
                onChange={() => handleToggle('approvalRequired')}
              />
              <label htmlFor="approvalRequired">
                {t('affiliate.requireApproval')}
              </label>
            </div>
            <div className="form-help">
              {t('affiliate.requireApprovalHelp')}
            </div>
          </div>
        </div>
        
        <div className="config-section">
          <h2>{t('affiliate.payoutSettings')}</h2>
          
          <div className="form-group">
            <label htmlFor="minimumPayoutAmount">
              {t('affiliate.minimumPayoutAmount')}
            </label>
            <div className="input-with-suffix">
              <input 
                type="number" 
                id="minimumPayoutAmount"
                value={settings.minimumPayoutAmount}
                onChange={(e) => handleInputChange('minimumPayoutAmount', parseInt(e.target.value, 10))}
                min="0"
              />
              <span className="input-suffix">$</span>
            </div>
            <div className="form-help">
              {t('affiliate.minimumPayoutAmountHelp')}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="payoutSchedule">
              {t('affiliate.payoutSchedule')}
            </label>
            <select 
              id="payoutSchedule"
              value={settings.payoutSchedule}
              onChange={(e) => handleInputChange('payoutSchedule', e.target.value)}
            >
              <option value="weekly">{t('affiliate.weekly')}</option>
              <option value="biweekly">{t('affiliate.biweekly')}</option>
              <option value="monthly">{t('affiliate.monthly')}</option>
              <option value="quarterly">{t('affiliate.quarterly')}</option>
            </select>
            <div className="form-help">
              {t('affiliate.payoutScheduleHelp')}
            </div>
          </div>
          
          <div className="form-group">
            <label>{t('affiliate.allowedPaymentMethods')}</label>
            <div className="checkbox-list">
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="paymentMethod-paypal"
                  checked={settings.allowedPaymentMethods.includes('paypal')}
                  onChange={(e) => handleCheckboxChange('allowedPaymentMethods', 'paypal', e.target.checked)}
                />
                <label htmlFor="paymentMethod-paypal">PayPal</label>
              </div>
              
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="paymentMethod-bank_transfer"
                  checked={settings.allowedPaymentMethods.includes('bank_transfer')}
                  onChange={(e) => handleCheckboxChange('allowedPaymentMethods', 'bank_transfer', e.target.checked)}
                />
                <label htmlFor="paymentMethod-bank_transfer">{t('affiliate.bankTransfer')}</label>
              </div>
              
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="paymentMethod-stripe"
                  checked={settings.allowedPaymentMethods.includes('stripe')}
                  onChange={(e) => handleCheckboxChange('allowedPaymentMethods', 'stripe', e.target.checked)}
                />
                <label htmlFor="paymentMethod-stripe">Stripe</label>
              </div>
              
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="paymentMethod-crypto"
                  checked={settings.allowedPaymentMethods.includes('crypto')}
                  onChange={(e) => handleCheckboxChange('allowedPaymentMethods', 'crypto', e.target.checked)}
                />
                <label htmlFor="paymentMethod-crypto">{t('affiliate.cryptocurrency')}</label>
              </div>
            </div>
            <div className="form-help">
              {t('affiliate.allowedPaymentMethodsHelp')}
            </div>
          </div>
        </div>
        
        <div className="config-section">
          <h2>{t('affiliate.productSettings')}</h2>
          
          <div className="form-group">
            <label>{t('affiliate.enabledProductTypes')}</label>
            <div className="checkbox-list">
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="productType-courses"
                  checked={settings.enabledProductTypes.includes('courses')}
                  onChange={(e) => handleCheckboxChange('enabledProductTypes', 'courses', e.target.checked)}
                />
                <label htmlFor="productType-courses">{t('affiliate.courses')}</label>
              </div>
              
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="productType-bundles"
                  checked={settings.enabledProductTypes.includes('bundles')}
                  onChange={(e) => handleCheckboxChange('enabledProductTypes', 'bundles', e.target.checked)}
                />
                <label htmlFor="productType-bundles">{t('affiliate.courseBundles')}</label>
              </div>
              
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="productType-workshops"
                  checked={settings.enabledProductTypes.includes('workshops')}
                  onChange={(e) => handleCheckboxChange('enabledProductTypes', 'workshops', e.target.checked)}
                />
                <label htmlFor="productType-workshops">{t('affiliate.liveWorkshops')}</label>
              </div>
              
              <div className="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  id="productType-memberships"
                  checked={settings.enabledProductTypes.includes('memberships')}
                  onChange={(e) => handleCheckboxChange('enabledProductTypes', 'memberships', e.target.checked)}
                />
                <label htmlFor="productType-memberships">{t('affiliate.memberships')}</label>
              </div>
            </div>
            <div className="form-help">
              {t('affiliate.enabledProductTypesHelp')}
            </div>
          </div>
        </div>
        
        <div className="config-section">
          <h2>{t('affiliate.advancedSettings')}</h2>
          
          <div className="form-group checkbox-group">
            <div className="checkbox-wrapper">
              <input 
                type="checkbox" 
                id="enableSecondTierCommission"
                checked={settings.enableSecondTierCommission}
                onChange={() => handleToggle('enableSecondTierCommission')}
              />
              <label htmlFor="enableSecondTierCommission">
                {t('affiliate.enableSecondTierCommission')}
              </label>
            </div>
            <div className="form-help">
              {t('affiliate.enableSecondTierCommissionHelp')}
            </div>
          </div>
          
          {settings.enableSecondTierCommission && (
            <div className="form-group">
              <label htmlFor="secondTierRate">
                {t('affiliate.secondTierCommissionRate')}
              </label>
              <div className="input-with-suffix">
                <input 
                  type="number" 
                  id="secondTierRate"
                  value={settings.secondTierRate}
                  onChange={(e) => handleInputChange('secondTierRate', parseInt(e.target.value, 10))}
                  min="0"
                  max="100"
                />
                <span className="input-suffix">%</span>
              </div>
              <div className="form-help">
                {t('affiliate.secondTierCommissionRateHelp')}
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="config-actions">
        <button 
          className="btn btn-danger"
          onClick={handleResetToDefaults}
          disabled={isSaving}
        >
          {t('affiliate.resetToDefaults')}
        </button>
        
        {hasChanges && (
          <div className="save-actions">
            <button 
              className="btn btn-secondary"
              onClick={handleCancelChanges}
              disabled={isSaving}
            >
              {t('common.cancel')}
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleSaveSettings}
              disabled={isSaving}
            >
              {isSaving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommissionConfig;

