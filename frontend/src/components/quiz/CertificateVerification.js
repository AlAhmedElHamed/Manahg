import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CertificateVerification.css';

const CertificateVerification = () => {
  const { verificationCode } = useParams();
  const navigate = useNavigate();
  const [certificate, setCertificate] = useState(null);
  const [certificateData, setCertificateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState(null);

  
const verifyCertificate = useCallback(async () => {
    try {
      // Call API to verify certificate
      const response = await axios.get(`/api/certificates/verify/${verificationCode}`);
      setCertificateData(response.data);
      setIsValid(true);
    } catch (err) {
      setError('Failed to verify certificate or invalid code');
      setIsValid(false);
    }
  }, [verificationCode]);// Verify certificate
  useEffect(() => {
    
    
    if (verificationCode) {
      verifyCertificate();
    } else {
      setLoading(false);
      setVerificationStatus('missing');
    }
  }, [verificationCode, verifyCertificate]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  const handleViewCertificate = () => {
    if (certificate && certificate._id) {
      navigate(`/certificates/${certificate._id}`);
    }
  };

  if (loading) {
    return (
      <div className="certificate-verification loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Verifying certificate...</p>
      </div>
    );
  }

  return (
    <div className="certificate-verification">
      <div className="verification-container">
        <div className="verification-header">
          <h1>Certificate Verification</h1>
        </div>
        
        <div className="verification-content">
          {verificationStatus === 'valid' && certificate && (
            <div className="valid-certificate">
              <div className="verification-status success">
                <i className="fas fa-check-circle"></i>
                <h2>Valid Certificate</h2>
                <p>This certificate has been verified as authentic.</p>
              </div>
              
              <div className="certificate-details">
                <div className="detail-row">
                  <div className="detail-label">Certificate Title:</div>
                  <div className="detail-value">{certificate.title}</div>
                </div>
                <div className="detail-row">
                  <div className="detail-label">Recipient:</div>
                  <div className="detail-value">{certificate.recipientName}</div>
                </div>
                <div className="detail-row">
                  <div className="detail-label">Issuer:</div>
                  <div className="detail-value">{certificate.issuerName}</div>
                </div>
                <div className="detail-row">
                  <div className="detail-label">Issue Date:</div>
                  <div className="detail-value">{formatDate(certificate.issueDate)}</div>
                </div>
                {certificate.expiryDate && (
                  <div className="detail-row">
                    <div className="detail-label">Expiry Date:</div>
                    <div className="detail-value">{formatDate(certificate.expiryDate)}</div>
                  </div>
                )}
                <div className="detail-row">
                  <div className="detail-label">Verification Code:</div>
                  <div className="detail-value">{certificate.verificationCode}</div>
                </div>
              </div>
              
              <div className="verification-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleViewCertificate}
                >
                  View Certificate
                </button>
              </div>
            </div>
          )}
          
          {verificationStatus === 'invalid' && (
            <div className="invalid-certificate">
              <div className="verification-status error">
                <i className="fas fa-times-circle"></i>
                <h2>Invalid Certificate</h2>
                <p>We could not verify this certificate. It may be invalid or may have been revoked.</p>
              </div>
              
              <div className="verification-error">
                <p>Verification Code: {verificationCode}</p>
                <p>{error}</p>
              </div>
            </div>
          )}
          
          {verificationStatus === 'missing' && (
            <div className="missing-code">
              <div className="verification-status warning">
                <i className="fas fa-exclamation-triangle"></i>
                <h2>Verification Code Required</h2>
                <p>Please provide a valid certificate verification code.</p>
              </div>
              
              <div className="manual-verification">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const code = e.target.elements.verificationCode.value.trim();
                  if (code) {
                    navigate(`/certificates/verify/${code}`);
                  }
                }}>
                  <div className="form-group">
                    <label htmlFor="verificationCode">Verification Code:</label>
                    <input 
                      type="text" 
                      id="verificationCode" 
                      name="verificationCode" 
                      className="form-control" 
                      placeholder="Enter verification code" 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">Verify Certificate</button>
                </form>
              </div>
            </div>
          )}
        </div>
        
        <div className="verification-footer">
          <p>Certificate verification is a secure process to confirm the authenticity of certificates issued by our platform.</p>
          <p>If you have any questions, please contact our support team.</p>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerification;
