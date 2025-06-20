import React, {useState, useEffect, useRef, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useTranslation } from 'react-i18next';
import './CertificateViewer.css';

const CertificateViewer = () => {
  const { certificateId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadType, setDownloadType] = useState('pdf');
  
const fetchData = useCallback(async () => {
    try {
      // Fetch certificate details
      const response = await axios.get(`/api/certificates/${certificateId}`);
      setCertificate(response.data);
    } catch (err) {
      setError('Failed to load certificate');
    }
  }, [certificateId]);
  
  const certificateRef = useRef(null);

  // Fetch certificate data
  useEffect(() => {
    
    
    fetchData();
  }, [certificateId, fetchData]);

  const handleDownload = async () => {
    if (!certificateRef.current) return;
    
    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null
      });
      
      if (downloadType === 'pdf') {
        // Download as PDF
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4'
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${certificate.title.replace(/\s+/g, '_')}_Certificate.pdf`);
      } else {
        // Download as PNG
        const link = document.createElement('a');
        link.download = `${certificate.title.replace(/\s+/g, '_')}_Certificate.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch (err) {
      setError('Failed to download certificate. Please try again.');
    }
  };

  const handleVerify = () => {
    if (!certificate) return;
    
    // Navigate to certificate verification page
    navigate(`/certificates/verify/${certificate.verificationCode}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="certificate-viewer loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="certificate-viewer">
        <div className="error-container">
          <div className="alert alert-danger">{error}</div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="certificate-viewer">
        <div className="error-container">
          <div className="alert alert-danger">{t('quiz.certificateNotFound')}</div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="certificate-viewer">
      <div className="certificate-container">
        <div className="certificate-actions">
          <div className="download-options">
            <div className="download-type">
              <label>
                <input 
                  type="radio" 
                  name="downloadType" 
                  value="pdf" 
                  checked={downloadType === 'pdf'}
                  onChange={() => setDownloadType('pdf')}
                />
                <span>PDF</span>
              </label>
              <label>
                <input 
                  type="radio" 
                  name="downloadType" 
                  value="png" 
                  checked={downloadType === 'png'}
                  onChange={() => setDownloadType('png')}
                />
                <span>PNG</span>
              </label>
            </div>
            <button 
              className="btn btn-primary"
              onClick={handleDownload}
            >
              <i className="fas fa-download"></i> Download
            </button>
          </div>
          
          <div className="certificate-verification">
            <button 
              className="btn btn-outline-secondary"
              onClick={handleVerify}
            >
              <i className="fas fa-check-circle"></i> Verify Certificate
            </button>
          </div>
        </div>
        
        <div className="certificate-frame">
          <div className="certificate" ref={certificateRef}>
            <div className="certificate-content">
              <div className="certificate-header">
                {certificate.issuerLogo && (
                  <div className="issuer-logo">
                    <img src={certificate.issuerLogo} alt="Issuer logo" />
                  </div>
                )}
                <div className="certificate-title">Certificate of Completion</div>
              </div>
              
              <div className="certificate-body">
                <div className="certificate-text">
                  <p className="presented-to">This is to certify that</p>
                  <p className="recipient-name">{certificate.recipientName}</p>
                  <p className="completion-text">has successfully completed</p>
                  <p className="course-name">{certificate.title}</p>
                  {certificate.description && (
                    <p className="certificate-description">{certificate.description}</p>
                  )}
                </div>
                
                <div className="certificate-details">
                  <div className="certificate-date">
                    <div className="date-value">{formatDate(certificate.issueDate)}</div>
                    <div className="date-label">Date</div>
                  </div>
                  
                  {certificate.issuerSignature && (
                    <div className="certificate-signature">
                      <div className="signature-image">
                        <img src={certificate.issuerSignature} alt="Issuer signature" />
                      </div>
                      <div className="signature-name">{certificate.issuerName}</div>
                      <div className="signature-title">{certificate.issuerTitle}</div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="certificate-footer">
                <div className="verification-info">
                  <p>Verification Code: {certificate.verificationCode}</p>
                  <p>Verify this certificate at: {window.location.origin}/certificates/verify/{certificate.verificationCode}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="certificate-back-button">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate(-1)}
          >
            <i className="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificateViewer;

