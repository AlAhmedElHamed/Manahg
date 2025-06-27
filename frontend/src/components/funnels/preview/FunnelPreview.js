import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './FunnelPreview.css';

const FunnelPreview = ({ funnel, onClose, initialPage }) => {
  const { t } = useTranslation('courses');
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(initialPage || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewHistory, setPreviewHistory] = useState([]);
  const [deviceType, setDeviceType] = useState('desktop'); // desktop, tablet, mobile

  // Load the funnel data if not provided
  useEffect(() => {
    if (!funnel && !currentPage) {
      setError(t('funnels.preview.noDataProvided'));
      setLoading(false);
      return;
    }

    if (!currentPage && funnel?.pages?.length > 0) {
      // Find the starting page (usually a landing page with no incoming connections)
      const startPage = funnel.pages.find(page => 
        page.type === 'landingPage' && 
        !funnel.pages.some(p => p.connections?.some(c => c.target === page.id))
      ) || funnel.pages[0];
      
      setCurrentPage(startPage);
    }
    
    setLoading(false);
  }, [funnel, currentPage, t]);

  // Handle navigation through the funnel
  const handleNavigation = (connection) => {
    // Find the target page
    const targetPage = funnel.pages.find(page => page.id === connection.target);
    if (targetPage) {
      setPreviewHistory([...previewHistory, currentPage]);
      setCurrentPage(targetPage);
    }
  };

  // Handle going back in the preview history
  const handleBack = () => {
    if (previewHistory.length > 0) {
      const previousPage = previewHistory[previewHistory.length - 1];
      setCurrentPage(previousPage);
      setPreviewHistory(previewHistory.slice(0, -1));
    }
  };

  // Render the current page content
  const renderPageContent = () => {
    if (!currentPage) return null;

    switch (currentPage.type) {
      case 'landingPage':
        return (
          <div className="preview-landing-page">
            <h2>{currentPage.title}</h2>
            <div className="preview-content" dangerouslySetInnerHTML={{ __html: currentPage.content }} />
            {currentPage.connections?.map((connection, index) => (
              <button 
                key={index} 
                className="preview-button" 
                onClick={() => handleNavigation(connection)}
              >
                {connection.label || t('funnels.preview.continue')}
              </button>
            ))}
          </div>
        );
        
      case 'condition':
        // In preview mode, we show all possible paths for a condition
        return (
          <div className="preview-condition">
            <h3>{t('funnels.preview.conditionNode')}: {currentPage.name}</h3>
            <p>{t('funnels.preview.conditionDescription')}: {currentPage.description}</p>
            <div className="preview-condition-paths">
              <h4>{t('funnels.preview.possiblePaths')}:</h4>
              {currentPage.connections?.map((connection, index) => (
                <div key={index} className="preview-condition-path">
                  <p>{connection.condition}: {connection.label}</p>
                  <button 
                    className="preview-button" 
                    onClick={() => handleNavigation(connection)}
                  >
                    {t('funnels.preview.followPath')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
        
      case 'action':
        return (
          <div className="preview-action">
            <h3>{t('funnels.preview.actionNode')}: {currentPage.name}</h3>
            <p>{t('funnels.preview.actionDescription')}: {currentPage.description}</p>
            <div className="preview-action-details">
              <p>{t('funnels.preview.actionType')}: {currentPage.actionType}</p>
              {currentPage.actionType === 'email' && (
                <div className="preview-email-action">
                  <p>{t('funnels.preview.emailSubject')}: {currentPage.emailSubject}</p>
                  <div className="preview-email-content" dangerouslySetInnerHTML={{ __html: currentPage.emailContent }} />
                </div>
              )}
            </div>
            {currentPage.connections?.map((connection, index) => (
              <button 
                key={index} 
                className="preview-button" 
                onClick={() => handleNavigation(connection)}
              >
                {connection.label || t('funnels.preview.continue')}
              </button>
            ))}
          </div>
        );
        
      default:
        return (
          <div className="preview-unknown">
            <h3>{t('funnels.preview.unknownNodeType')}: {currentPage.type}</h3>
            <p>{t('funnels.preview.cannotPreview')}</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="funnel-preview loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t('loading')}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="funnel-preview error">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-secondary" onClick={onClose}>
          {t('close')}
        </button>
      </div>
    );
  }

  return (
    <div className="funnel-preview">
      <div className="preview-header">
        <h2>{funnel?.name} - {t('funnels.preview.title')}</h2>
        <div className="preview-controls">
          <div className="device-selector">
            <button 
              className={`device-button ${deviceType === 'desktop' ? 'active' : ''}`}
              onClick={() => setDeviceType('desktop')}
              title={t('funnels.preview.desktop')}
            >
              <i className="fas fa-desktop"></i>
            </button>
            <button 
              className={`device-button ${deviceType === 'tablet' ? 'active' : ''}`}
              onClick={() => setDeviceType('tablet')}
              title={t('funnels.preview.tablet')}
            >
              <i className="fas fa-tablet-alt"></i>
            </button>
            <button 
              className={`device-button ${deviceType === 'mobile' ? 'active' : ''}`}
              onClick={() => setDeviceType('mobile')}
              title={t('funnels.preview.mobile')}
            >
              <i className="fas fa-mobile-alt"></i>
            </button>
          </div>
          <button className="btn btn-secondary" onClick={onClose}>
            {t('funnels.preview.exitPreview')}
          </button>
        </div>
      </div>
      
      <div className={`preview-container ${deviceType}`}>
        <div className="preview-navigation">
          <button 
            className="btn btn-outline-secondary" 
            onClick={handleBack}
            disabled={previewHistory.length === 0}
          >
            <i className="fas fa-arrow-left"></i> {t('funnels.preview.back')}
          </button>
          <span className="preview-page-info">
            {currentPage?.name || currentPage?.title}
          </span>
        </div>
        
        <div className="preview-content-wrapper">
          {renderPageContent()}
        </div>
      </div>
    </div>
  );
};

export default FunnelPreview;
