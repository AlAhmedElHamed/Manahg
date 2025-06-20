import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaQrcode, FaSearch, FaCheck, FaTimes, 
  FaCalendarAlt, FaUser, FaGraduationCap, FaBuilding, 
  FaFileAlt, FaHistory, FaCamera, FaExclamationTriangle,
  FaSync, FaSpinner
} from 'react-icons/fa';
import { 
  verifyCertificate, 
  getCertificateVerificationHistory 
} from '../../../services/schoolService';
import './certificates.css';


const CertificateVerificationSystem = () => {
  const { t } = useTranslation('courses');
  const [verificationMethod, setVerificationMethod] = useState('id');
  const [certificateId, setCertificateId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationHistory, setVerificationHistory] = useState([]);
  const [showScanner, setShowScanner] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load verification history from API
    const fetchVerificationHistory = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const historyData = await getCertificateVerificationHistory({
          limit: 20,
          offset: 0
        });
        
        setVerificationHistory(historyData);
      } catch (err) {
        console.error('Error fetching verification history:', err);
        setError('Failed to load verification history. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchVerificationHistory();
  }, []);

  const handleVerificationMethodChange = (method) => {
    setVerificationMethod(method);
    setVerificationResult(null);
    setCertificateId('');
    setShowScanner(method === 'qrcode');
  };

  const handleCertificateIdChange = (e) => {
    setCertificateId(e.target.value);
  };

  const handleVerify = async () => {
    if (!certificateId.trim()) return;
    
    setIsVerifying(true);
    setError(null);
    
    try {
      // Call the API to verify the certificate
      const result = await verifyCertificate({
        certificateId: certificateId.trim(),
        method: verificationMethod
      });
      
      setVerificationResult({
        ...result,
        verificationDate: new Date()
      });
      
      // Add to verification history
      const newVerification = {
        id: `verification-${Date.now()}`,
        certificateId: certificateId.trim(),
        status: result.status,
        verifiedAt: new Date(),
        ipAddress: 'Internal',
        userAgent: 'School Portal',
        location: 'School Portal'
      };
      
      // Update history with the new verification
      setVerificationHistory([newVerification, ...verificationHistory]);
    } catch (err) {
      console.error('Error verifying certificate:', err);
      setError('Failed to verify certificate. Please try again.');
      setVerificationResult(null);
    } finally {
      setIsVerifying(false);
    }
  };
  
  const handleScanQRCode = async () => {
    // In a real implementation, this would activate the camera and scan a QR code
    setShowScanner(true);
    setError(null);
    
    try {
      // This is a placeholder for actual QR code scanning
      // In a real implementation, you would use a camera library to scan the QR code
      // For now, we'll simulate a successful scan after a delay
      
      // Simulate scanning process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // This would be the QR code data from the scanner
      const qrCodeData = "CERT-123456";
      setCertificateId(qrCodeData);
      
      // Automatically verify after scanning
      await handleVerify();
    } catch (err) {
      console.error('Error scanning QR code:', err);
      setError('Failed to scan QR code. Please try again.');
    } finally {
      setShowScanner(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="verification-container">
      <div className="page-header">
        <h1 className="page-title">{t('Certificate Verification System')}</h1>
        <p className="page-description">
          {t('Verify the authenticity of certificates issued by your school.')}
        </p>
      </div>

      <div className="verification-content">
        <div className="verification-system">
          <h2 className="section-title">{t('Verify Certificate')}</h2>
          
          <div className="verification-form">
            <div className="verification-options">
              <div 
                className={`option-tab ${verificationMethod === 'id' ? 'active' : ''}`}
                onClick={() => handleVerificationMethodChange('id')}
              >
                <FaSearch className="icon" /> {t('Certificate ID')}
              </div>
              <div 
                className={`option-tab ${verificationMethod === 'qrcode' ? 'active' : ''}`}
                onClick={() => handleVerificationMethodChange('qrcode')}
              >
                <FaQrcode className="icon" /> {t('QR Code')}
              </div>
            </div>
            
            {verificationMethod === 'id' ? (
              <div className="verification-input-group">
                <input 
                  type="text" 
                  className="verification-input"
                  placeholder={t('Enter certificate ID (e.g., CERT-123456)')}
                  value={certificateId}
                  onChange={handleCertificateIdChange}
                />
                <button 
                  className="btn btn-primary" 
                  onClick={handleVerify}
                  disabled={!certificateId.trim() || isVerifying}
                >
                  {isVerifying ? t('Verifying...') : t('Verify Certificate')}
                </button>
              </div>
            ) : (
              <div className="qr-scanner-container">
                {showScanner ? (
                  <div className="scanner-placeholder">
                    <FaCamera className="scanner-icon" />
                    <p>{t('Scanning QR Code...')}</p>
                    <p className="placeholder-note">{t('In a real implementation, this would be a camera view for scanning QR codes')}</p>
                  </div>
                ) : (
                  <>
                    <div className="scanner-placeholder">
                      <FaQrcode className="scanner-icon" />
                      <p>{t('Scan a certificate QR code to verify')}</p>
                    </div>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleScanQRCode}
                    >
                      <FaCamera className="icon" /> {t('Scan QR Code')}
                    </button>
                  </>
                )}
              </div>
            )}
            
            {verificationResult && (
              <div className={`verification-result ${verificationResult.status}`}>
                <div className="result-header">
                  {verificationResult.status === 'valid' ? (
                    <>
                      <FaCheck className="result-icon valid" />
                      <h3 className="result-title">{t('Certificate is Valid')}</h3>
                    </>
                  ) : (
                    <>
                      <FaTimes className="result-icon invalid" />
                      <h3 className="result-title">{t('Certificate is Invalid')}</h3>
                    </>
                  )}
                </div>
                
                {verificationResult.status === 'valid' ? (
                  <div className="certificate-details">
                    <div className="details-row">
                      <span className="detail-label">{t('Certificate ID')}:</span>
                      <span className="detail-value">{verificationResult.certificateId}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Student')}:</span>
                      <span className="detail-value">{verificationResult.studentName}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Course')}:</span>
                      <span className="detail-value">{verificationResult.courseName}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Issue Date')}:</span>
                      <span className="detail-value">{formatDate(verificationResult.issueDate)}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Expiry Date')}:</span>
                      <span className="detail-value">{formatDate(verificationResult.expiryDate)}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('School')}:</span>
                      <span className="detail-value">{verificationResult.schoolName}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Instructor')}:</span>
                      <span className="detail-value">{verificationResult.instructorName}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Verified On')}:</span>
                      <span className="detail-value">{formatDate(verificationResult.verificationDate)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="certificate-details">
                    <div className="details-row">
                      <span className="detail-label">{t('Certificate ID')}:</span>
                      <span className="detail-value">{verificationResult.certificateId}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Reason')}:</span>
                      <span className="detail-value">{verificationResult.reason}</span>
                    </div>
                    <div className="details-row">
                      <span className="detail-label">{t('Verified On')}:</span>
                      <span className="detail-value">{formatDate(verificationResult.verificationDate)}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="verification-history">
          <h2 className="section-title">
            <FaHistory className="section-icon" /> {t('Verification History')}
          </h2>
          
          <div className="verification-history-table-container">
            <table className="verification-history-table">
              <thead>
                <tr>
                  <th>{t('Certificate ID')}</th>
                  <th>{t('Status')}</th>
                  <th>{t('Verified On')}</th>
                  <th>{t('Location')}</th>
                </tr>
              </thead>
              <tbody>
                {verificationHistory.map(verification => (
                  <tr key={verification.id}>
                    <td>{verification.certificateId}</td>
                    <td>
                      <span className={`status-badge ${verification.status}`}>
                        {verification.status === 'valid' ? (
                          <><FaCheck className="status-icon" /> {t('Valid')}</>
                        ) : (
                          <><FaTimes className="status-icon" /> {t('Invalid')}</>
                        )}
                      </span>
                    </td>
                    <td>{formatDate(verification.verifiedAt)}</td>
                    <td>{verification.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerificationSystem;

