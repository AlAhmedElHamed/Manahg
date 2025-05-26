import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import SubscriptionPlans from '../components/payments/SubscriptionPlans';
import './SubscriptionPage.css';

const SubscriptionPage = () => {
  const [activeTab, setActiveTab] = useState('plans');

  return (
    <div className="subscription-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Subscription Management</h1>
          <p>Manage your subscription plans and billing information</p>
        </div>
      </div>

      <div className="page-tabs">
        <button 
          className={`tab-btn ${activeTab === 'plans' ? 'active' : ''}`}
          onClick={() => setActiveTab('plans')}
        >
          <i className="fas fa-th-list"></i> Subscription Plans
        </button>
        <button 
          className={`tab-btn ${activeTab === 'billing' ? 'active' : ''}`}
          onClick={() => setActiveTab('billing')}
        >
          <i className="fas fa-file-invoice-dollar"></i> Billing History
        </button>
        <Link 
          to="/payment-methods"
          className="tab-btn"
        >
          <i className="fas fa-credit-card"></i> Payment Methods
        </Link>
      </div>

      <div className="page-content">
        {activeTab === 'plans' && (
          <SubscriptionPlans />
        )}

        {activeTab === 'billing' && (
          <div className="billing-history">
            <div className="billing-header">
              <h3>Billing History</h3>
              <div className="billing-actions">
                <button className="btn btn-outline-secondary">
                  <i className="fas fa-download"></i> Export
                </button>
              </div>
            </div>

            <div className="billing-table-container">
              <table className="billing-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Sample data - would be replaced with real data from API */}
                  <tr>
                    <td>May 1, 2023</td>
                    <td>Pro Plan Subscription</td>
                    <td>$49.00</td>
                    <td><span className="status-badge success">Paid</span></td>
                    <td>
                      <button className="btn btn-sm btn-link">
                        <i className="fas fa-download"></i> PDF
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td>Apr 1, 2023</td>
                    <td>Pro Plan Subscription</td>
                    <td>$49.00</td>
                    <td><span className="status-badge success">Paid</span></td>
                    <td>
                      <button className="btn btn-sm btn-link">
                        <i className="fas fa-download"></i> PDF
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td>Mar 1, 2023</td>
                    <td>Pro Plan Subscription</td>
                    <td>$49.00</td>
                    <td><span className="status-badge success">Paid</span></td>
                    <td>
                      <button className="btn btn-sm btn-link">
                        <i className="fas fa-download"></i> PDF
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td>Feb 1, 2023</td>
                    <td>Basic Plan Subscription</td>
                    <td>$29.00</td>
                    <td><span className="status-badge success">Paid</span></td>
                    <td>
                      <button className="btn btn-sm btn-link">
                        <i className="fas fa-download"></i> PDF
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td>Jan 1, 2023</td>
                    <td>Basic Plan Subscription</td>
                    <td>$29.00</td>
                    <td><span className="status-badge warning">Refunded</span></td>
                    <td>
                      <button className="btn btn-sm btn-link">
                        <i className="fas fa-download"></i> PDF
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="billing-pagination">
              <button className="btn btn-sm btn-outline-secondary" disabled>
                <i className="fas fa-chevron-left"></i> Previous
              </button>
              <span className="pagination-info">Page 1 of 1</span>
              <button className="btn btn-sm btn-outline-secondary" disabled>
                Next <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionPage;
