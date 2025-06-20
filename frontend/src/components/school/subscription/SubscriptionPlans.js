import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCheck, FaTimes, FaCrown, FaInfoCircle, FaSpinner } from 'react-icons/fa';
import { updateSubscriptionPlan } from '../../../services/schoolService';

const SubscriptionPlans = ({ currentPlan, availablePlans }) => {
  const { t } = useTranslation('courses');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [billingCycle, setBillingCycle] = useState('monthly');

  const handlePlanSelect = (planId) => {
    // Don't allow selecting the current plan
    if (planId === currentPlan.name.toLowerCase()) {
      return;
    }
    setSelectedPlan(planId);
  };

  const handleBillingCycleChange = (cycle) => {
    setBillingCycle(cycle);
  };

  const handleChangePlan = () => {
    if (!selectedPlan) return;
    setShowConfirmation(true);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleConfirmChange = async () => {
    if (!selectedPlan) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Call API to update subscription plan
      await updateSubscriptionPlan({
        planId: selectedPlan,
        billingCycle: billingCycle
      });
      
      // Show success state
      setSuccess(true);
      
      // Reset state after a delay
      setTimeout(() => {
        setSelectedPlan(null);
        setShowConfirmation(false);
        setSuccess(false);
        
        // Reload page to show updated subscription
        window.location.reload();
      }, 2000);
      
    } catch (err) {
      console.error('Error updating subscription plan:', err);
      setError(err.message || t('school.planChangeError', 'Failed to update subscription plan'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelChange = () => {
    setShowConfirmation(false);
    setSelectedPlan(null);
  };

  // Calculate annual discount percentage
  const annualDiscountPercentage = 20;

  // Calculate prices with annual discount
  const getAnnualPrice = (monthlyPrice) => {
    const annualPrice = monthlyPrice * 12 * (1 - annualDiscountPercentage / 100);
    return Math.round(annualPrice / 12);
  };

  return (
    <div className="subscription-plans">
      <div className="plans-header">
        <h2>{t('school.subscriptionPlans', 'Subscription Plans')}</h2>
        <div className="billing-toggle">
          <span className={`toggle-option ${billingCycle === 'monthly' ? 'active' : ''}`}
                onClick={() => handleBillingCycleChange('monthly')}>
            {t('school.monthly', 'Monthly')}
          </span>
          <span className={`toggle-option ${billingCycle === 'annually' ? 'active' : ''}`}
                onClick={() => handleBillingCycleChange('annually')}>
            {t('school.annually', 'Annually')}
            <span className="discount-badge">
              {t('school.save', 'Save')} {annualDiscountPercentage}%
            </span>
          </span>
        </div>
      </div>

      <div className="plans-container">
        {availablePlans.map((plan) => {
          const isCurrentPlan = plan.name.toLowerCase() === currentPlan.name.toLowerCase();
          const isSelected = selectedPlan === plan.id;
          const displayPrice = billingCycle === 'annually' ? getAnnualPrice(plan.price) : plan.price;
          
          return (
            <div 
              key={plan.id}
              className={`plan-card ${isCurrentPlan ? 'current-plan' : ''} ${isSelected ? 'selected-plan' : ''} ${plan.popular ? 'popular-plan' : ''}`}
              onClick={() => handlePlanSelect(plan.id)}
            >
              {plan.popular && (
                <div className="popular-badge">
                  <FaCrown />
                  {t('school.mostPopular', 'Most Popular')}
                </div>
              )}
              
              <div className="plan-header">
                <h3 className="plan-name">{plan.name}</h3>
                <div className="plan-price">
                  <span className="currency">$</span>
                  <span className="amount">{displayPrice}</span>
                  <span className="period">/ {t(`school.${billingCycle === 'annually' ? 'month' : billingCycle}`, billingCycle === 'annually' ? 'month' : billingCycle)}</span>
                </div>
                {billingCycle === 'annually' && (
                  <div className="annual-note">
                    {t('school.billedAnnually', 'Billed annually')}
                  </div>
                )}
                <p className="plan-description">{plan.description}</p>
              </div>
              
              <div className="plan-features">
                {plan.features.map((feature, index) => (
                  <div key={index} className="feature-item">
                    <div className="feature-icon">
                      {feature.included ? (
                        <FaCheck className="included" />
                      ) : (
                        <FaTimes className="not-included" />
                      )}
                    </div>
                    <div className="feature-text">
                      <span className="feature-name">{feature.name}</span>
                      <span className="feature-value">{feature.value}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="plan-footer">
                {isCurrentPlan ? (
                  <button className="current-plan-button" disabled>
                    {t('school.currentPlan', 'Current Plan')}
                  </button>
                ) : (
                  <button 
                    className={`select-plan-button ${isSelected ? 'selected' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlanSelect(plan.id);
                    }}
                  >
                    {isSelected ? t('school.selected', 'Selected') : t('school.selectPlan', 'Select Plan')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedPlan && (
        <div className="plan-action-container">
          <button 
            className="change-plan-button"
            onClick={handleChangePlan}
          >
            {t('school.changePlan', 'Change Plan')}
          </button>
          <button 
            className="cancel-selection-button"
            onClick={() => setSelectedPlan(null)}
          >
            {t('school.cancel', 'Cancel')}
          </button>
        </div>
      )}

      {showConfirmation && (
        <div className="confirmation-overlay">
          <div className="confirmation-modal">
            <div className="confirmation-header">
              <h3>{t('school.confirmPlanChange', 'Confirm Plan Change')}</h3>
            </div>
            <div className="confirmation-content">
              <div className="plan-change-details">
                <div className="from-plan">
                  <span className="change-label">{t('school.from', 'From')}:</span>
                  <span className="change-value">{currentPlan.name} {t('school.plan', 'Plan')}</span>
                  <span className="change-price">${currentPlan.price}/{t('school.month', 'month')}</span>
                </div>
                <div className="to-plan">
                  <span className="change-label">{t('school.to', 'To')}:</span>
                  <span className="change-value">
                    {availablePlans.find(plan => plan.id === selectedPlan)?.name} {t('school.plan', 'Plan')}
                  </span>
                  <span className="change-price">
                    ${billingCycle === 'annually' 
                      ? getAnnualPrice(availablePlans.find(plan => plan.id === selectedPlan)?.price) 
                      : availablePlans.find(plan => plan.id === selectedPlan)?.price}
                    /{t('school.month', 'month')}
                  </span>
                </div>
              </div>
              
              <div className="confirmation-note">
                <FaInfoCircle className="info-icon" />
                <p>
                  {t('school.planChangeNote', 'Your plan will be changed immediately. You will be charged the prorated difference for the remainder of your billing cycle.')}
                </p>
              </div>
              
              {error && (
                <div className="error-message">
                  <FaInfoCircle className="error-icon" />
                  <p>{error}</p>
                </div>
              )}
              
              {success && (
                <div className="success-message">
                  <FaCheck className="success-icon" />
                  <p>{t('school.planChangeSuccess', 'Your subscription plan has been updated successfully!')}</p>
                </div>
              )}
            </div>
            <div className="confirmation-actions">
              <button 
                className="confirm-button"
                onClick={handleConfirmChange}
                disabled={isSubmitting || success}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="spinner" />
                    {t('school.updating', 'Updating...')}
                  </>
                ) : (
                  t('school.confirmChange', 'Confirm Change')
                )}
              </button>
              <button 
                className="cancel-button"
                onClick={handleCancelChange}
                disabled={isSubmitting || success}
              >
                {t('school.cancel', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPlans;

