import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCrown, FaCheck, FaTimes, FaInfoCircle, 
  FaHistory, FaCreditCard, FaFileInvoice, FaUsers,
  FaSpinner
} from 'react-icons/fa';
import { getSubscriptionInfo, getSubscriptionPlans, getBillingHistory } from '../../../services/schoolService';
import SubscriptionPlans from './SubscriptionPlans';
import BillingHistory from './BillingHistory';
import TeacherSeats from './TeacherSeats';
import './subscription.css';

const SubscriptionManagement = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('plans');
  const [isLoading, setIsLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState(null);

  useEffect(() => {
    // Fetch subscription data
    const fetchSubscriptionData = async () => {
      setIsLoading(true);
      try {
        // Get subscription info from API
        const subscriptionInfo = await getSubscriptionInfo();
        
        // Get available plans
        const plans = await getSubscriptionPlans();
        
        // Get billing history
        const billingHistory = await getBillingHistory();
        
        // Combine all data
        setSubscriptionData({
          ...subscriptionInfo,
          availablePlans: plans || [],
          billingHistory: billingHistory || []
        });
      } catch (error) {
        console.error('Error fetching subscription data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubscriptionData();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('loading.subscription')}</p>
      </div>
    );
  }
  
  if (!subscriptionData) {
    return (
      <div className="error-container">
        <FaInfoCircle className="error-icon" />
        <p>{t('error.subscription')}</p>
        <button 
          className="btn btn-primary" 
          onClick={() => window.location.reload()}
        >
          {t('retry')}
        </button>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  return (
    <div className="subscription-management">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.subscriptionManagement', 'Subscription Management')}</h1>
          <p className="page-description">{t('school.subscriptionDesc', 'Manage your subscription plan, billing, and teacher seats.')}</p>
        </div>
      </div>

      <div className="current-plan-summary">
        <div className="plan-info">
          <div className="plan-badge">
            <FaCrown className="crown-icon" />
            <span>{subscriptionData.currentPlan.name} {t('school.plan', 'Plan')}</span>
          </div>
          <div className="plan-details">
            <div className="plan-price">
              <span className="price">${subscriptionData.currentPlan.price}</span>
              <span className="billing-cycle">/ {t(`school.${subscriptionData.currentPlan.billingCycle}`, subscriptionData.currentPlan.billingCycle)}</span>
            </div>
            <div className="plan-dates">
              <div className="date-item">
                <span className="date-label">{t('school.startDate', 'Start Date')}:</span>
                <span className="date-value">{formatDate(subscriptionData.currentPlan.startDate)}</span>
              </div>
              <div className="date-item">
                <span className="date-label">{t('school.nextBilling', 'Next Billing')}:</span>
                <span className="date-value">{formatDate(subscriptionData.currentPlan.nextBillingDate)}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="plan-status">
          <div className={`status-badge ${subscriptionData.currentPlan.status}`}>
            {subscriptionData.currentPlan.status === 'active' ? t('school.active', 'Active') : t('school.inactive', 'Inactive')}
          </div>
        </div>
      </div>

      <div className="payment-method-summary">
        <div className="payment-method-title">
          <FaCreditCard className="payment-icon" />
          <h3>{t('school.paymentMethod', 'Payment Method')}</h3>
        </div>
        <div className="payment-method-details">
          <div className="card-info">
            <span className="card-brand">{subscriptionData.paymentMethod.brand}</span>
            <span className="card-number">•••• {subscriptionData.paymentMethod.last4}</span>
            <span className="card-expiry">
              {t('school.expires', 'Expires')} {subscriptionData.paymentMethod.expiryMonth}/{subscriptionData.paymentMethod.expiryYear}
            </span>
          </div>
        </div>
        <div className="payment-method-actions">
          <button className="update-payment-button">
            {t('school.updatePayment', 'Update Payment Method')}
          </button>
        </div>
      </div>

      <div className="subscription-tabs">
        <div 
          className={`tab-item ${activeTab === 'plans' ? 'active' : ''}`}
          onClick={() => setActiveTab('plans')}
        >
          <FaCrown />
          <span>{t('school.subscriptionPlans', 'Subscription Plans')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'billing' ? 'active' : ''}`}
          onClick={() => setActiveTab('billing')}
        >
          <FaFileInvoice />
          <span>{t('school.billingHistory', 'Billing History')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'teachers' ? 'active' : ''}`}
          onClick={() => setActiveTab('teachers')}
        >
          <FaUsers />
          <span>{t('school.teacherSeats', 'Teacher Seats')}</span>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'plans' && subscriptionData && (
          <SubscriptionPlans 
            currentPlan={subscriptionData.currentPlan} 
            availablePlans={subscriptionData.availablePlans} 
          />
        )}
        
        {activeTab === 'billing' && subscriptionData && (
          <BillingHistory 
            billingHistory={subscriptionData.billingHistory} 
          />
        )}
        
        {activeTab === 'teachers' && subscriptionData && (
          <TeacherSeats 
            teacherSeats={subscriptionData.teacherSeats} 
          />
        )}
      </div>
    </div>
  );
};

export default SubscriptionManagement;

