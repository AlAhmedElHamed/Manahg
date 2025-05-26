import React, { useCallback } from 'react';
import { Link } from 'react-router-dom';
import AddPaymentMethod from '../components/payments/AddPaymentMethod';
import './AddPaymentMethodPage.css';

const AddPaymentMethodPage = () => {
  return (
    <div className="add-payment-method-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Add Payment Method</h1>
          <p>Add a new payment method to your account</p>
        </div>
        <div className="header-actions">
          <Link to="/payment-methods" className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Payment Methods
          </Link>
        </div>
      </div>
      
      <div className="page-content">
        <AddPaymentMethod />
      </div>
    </div>
  );
};

export default AddPaymentMethodPage;
