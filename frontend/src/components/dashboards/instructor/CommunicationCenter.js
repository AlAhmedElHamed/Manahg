import React, {useState, useEffect, useCallback, Suspense, lazy} from 'react';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from '../../common/ErrorBoundary';
import './CommunicationCenter.css';

// Lazy load the AnnouncementManager component
const AnnouncementManager = lazy(() => import('./AnnouncementManager'));

const CommunicationCenter = ({ instructorId }) => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('announcements');
  const [loading, setLoading] = useState(true);
  
  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);
  
  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);
  
  
  
  if (loading) {
    return (
      <div className="communication-center-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.communication.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="communication-center">
      <div className="communication-header">
        <h2>{t('instructor.communication.title')}</h2>
      </div>
      
      <div className="communication-tabs">
        <button 
          className={`tab-btn ${activeTab === 'announcements' ? 'active' : ''}`}
          onClick={() => handleTabChange('announcements')}
        >
          <i className="fas fa-bullhorn"></i> {t('instructor.communication.announcements')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'email' ? 'active' : ''}`}
          onClick={() => handleTabChange('email')}
        >
          <i className="fas fa-envelope"></i> {t('instructor.communication.email')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'messaging' ? 'active' : ''}`}
          onClick={() => handleTabChange('messaging')}
        >
          <i className="fas fa-comment-alt"></i> {t('instructor.communication.messaging')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'forum' ? 'active' : ''}`}
          onClick={() => handleTabChange('forum')}
        >
          <i className="fas fa-comments"></i> {t('instructor.communication.forum')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'automated' ? 'active' : ''}`}
          onClick={() => handleTabChange('automated')}
        >
          <i className="fas fa-robot"></i> {t('instructor.communication.automated')}
        </button>
      </div>
      
      <div className="communication-content">
        {activeTab === 'announcements' && (
          <ErrorBoundary fallback={<div className="error-message">There was an error loading the Announcement Manager. Please refresh the page and try again.</div>}>
            <Suspense fallback={<div className="loading-spinner"></div>}>
              <AnnouncementManager instructorId={instructorId} />
            </Suspense>
          </ErrorBoundary>
        )}
        {activeTab === 'email' && <div>Email Campaign Tool - Coming Soon</div>}
        {activeTab === 'messaging' && <div>Messaging System - Coming Soon</div>}
        {activeTab === 'forum' && <div>Forum Moderation - Coming Soon</div>}
        {activeTab === 'automated' && <div>Automated Messaging - Coming Soon</div>}
      </div>
    </div>
  );
};

// Note: All placeholder components have been replaced with direct JSX in the render method
// Future implementations should be created as separate components and imported

export default CommunicationCenter;

