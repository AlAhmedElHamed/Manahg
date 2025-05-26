import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaCrown, FaCheck, FaTimes, FaInfoCircle, 
  FaHistory, FaCreditCard, FaFileInvoice, FaUsers
} from 'react-icons/fa';
import SubscriptionPlans from './SubscriptionPlans';
import BillingHistory from './BillingHistory';
import TeacherSeats from './TeacherSeats';
import './subscription.css';

const SubscriptionManagement = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('plans');
  const [isLoading, setIsLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState(null);

  useEffect(() => {
    // Fetch subscription data
    const fetchSubscriptionData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call
        // For now, we'll use mock data
        const mockData = {
          currentPlan: {
            name: 'Professional',
            price: 299,
            billingCycle: 'monthly',
            startDate: '2025-01-15T00:00:00Z',
            nextBillingDate: '2025-06-15T00:00:00Z',
            status: 'active',
            features: [
              { name: 'Teachers', value: '25 seats', included: true },
              { name: 'Courses', value: 'Unlimited', included: true },
              { name: 'Students', value: 'Up to 1,000', included: true },
              { name: 'Storage', value: '100 GB', included: true },
              { name: 'Analytics', value: 'Advanced', included: true },
              { name: 'Priority Support', value: '24/7', included: true },
              { name: 'White Labeling', value: 'Full', included: true },
              { name: 'API Access', value: 'Full', included: false }
            ]
          },
          availablePlans: [
            {
              id: 'basic',
              name: 'Basic',
              price: 99,
              billingCycle: 'monthly',
              description: 'Perfect for small schools just getting started.',
              features: [
                { name: 'Teachers', value: '5 seats', included: true },
                { name: 'Courses', value: 'Up to 20', included: true },
                { name: 'Students', value: 'Up to 200', included: true },
                { name: 'Storage', value: '20 GB', included: true },
                { name: 'Analytics', value: 'Basic', included: true },
                { name: 'Priority Support', value: 'Email only', included: true },
                { name: 'White Labeling', value: 'Limited', included: false },
                { name: 'API Access', value: 'None', included: false }
              ],
              popular: false
            },
            {
              id: 'professional',
              name: 'Professional',
              price: 299,
              billingCycle: 'monthly',
              description: 'Ideal for growing schools with multiple teachers.',
              features: [
                { name: 'Teachers', value: '25 seats', included: true },
                { name: 'Courses', value: 'Unlimited', included: true },
                { name: 'Students', value: 'Up to 1,000', included: true },
                { name: 'Storage', value: '100 GB', included: true },
                { name: 'Analytics', value: 'Advanced', included: true },
                { name: 'Priority Support', value: '24/7', included: true },
                { name: 'White Labeling', value: 'Full', included: true },
                { name: 'API Access', value: 'Full', included: false }
              ],
              popular: true
            },
            {
              id: 'enterprise',
              name: 'Enterprise',
              price: 599,
              billingCycle: 'monthly',
              description: 'For large educational institutions with advanced needs.',
              features: [
                { name: 'Teachers', value: 'Unlimited', included: true },
                { name: 'Courses', value: 'Unlimited', included: true },
                { name: 'Students', value: 'Unlimited', included: true },
                { name: 'Storage', value: '500 GB', included: true },
                { name: 'Analytics', value: 'Enterprise', included: true },
                { name: 'Priority Support', value: '24/7 Dedicated', included: true },
                { name: 'White Labeling', value: 'Full', included: true },
                { name: 'API Access', value: 'Full', included: true }
              ],
              popular: false
            }
          ],
          billingHistory: [
            {
              id: 'inv-2025-05',
              date: '2025-05-15T00:00:00Z',
              amount: 299,
              status: 'paid',
              description: 'Professional Plan - Monthly Subscription',
              downloadUrl: '#'
            },
            {
              id: 'inv-2025-04',
              date: '2025-04-15T00:00:00Z',
              amount: 299,
              status: 'paid',
              description: 'Professional Plan - Monthly Subscription',
              downloadUrl: '#'
            },
            {
              id: 'inv-2025-03',
              date: '2025-03-15T00:00:00Z',
              amount: 299,
              status: 'paid',
              description: 'Professional Plan - Monthly Subscription',
              downloadUrl: '#'
            },
            {
              id: 'inv-2025-02',
              date: '2025-02-15T00:00:00Z',
              amount: 299,
              status: 'paid',
              description: 'Professional Plan - Monthly Subscription',
              downloadUrl: '#'
            },
            {
              id: 'inv-2025-01',
              date: '2025-01-15T00:00:00Z',
              amount: 299,
              status: 'paid',
              description: 'Professional Plan - Monthly Subscription',
              downloadUrl: '#'
            }
          ],
          teacherSeats: {
            total: 25,
            used: 18,
            available: 7,
            teachers: [
              { id: 1, name: 'Sarah Johnson', email: 'sarah.johnson@example.com', department: 'Science', courses: 4, lastActive: '2025-05-24T10:30:00Z' },
              { id: 2, name: 'Michael Chen', email: 'michael.chen@example.com', department: 'Mathematics', courses: 3, lastActive: '2025-05-23T14:45:00Z' },
              { id: 3, name: 'Emily Rodriguez', email: 'emily.rodriguez@example.com', department: 'Languages', courses: 5, lastActive: '2025-05-25T09:15:00Z' },
              { id: 4, name: 'David Kim', email: 'david.kim@example.com', department: 'History', courses: 3, lastActive: '2025-05-22T16:20:00Z' },
              { id: 5, name: 'Jessica Lee', email: 'jessica.lee@example.com', department: 'Art', courses: 2, lastActive: '2025-05-21T11:10:00Z' }
            ]
          },
          paymentMethod: {
            type: 'credit_card',
            last4: '4242',
            expiryMonth: 12,
            expiryYear: 2026,
            brand: 'Visa'
          }
        };
        
        setSubscriptionData(mockData);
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
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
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
