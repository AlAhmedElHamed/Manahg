import React, { useCallback } from 'react';
import { Link } from 'react-router-dom';

const VerificationSuccess = () => {
  return (
    <div className="verification-success-container">
      <div className="verification-card">
        <div className="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>
        <h2>Email Verified Successfully!</h2>
        <p>Your email has been verified. You can now access all features of CourseFunnels.</p>
        <div className="action-buttons">
          <Link to="/login" className="btn btn-primary">
            Login to Your Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerificationSuccess;
