import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './CommunicationCenter.css';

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
        {activeTab === 'announcements' && <AnnouncementManager instructorId={instructorId} />}
        {activeTab === 'email' && <EmailCampaignTool instructorId={instructorId} />}
        {activeTab === 'messaging' && <MessagingSystem instructorId={instructorId} />}
        {activeTab === 'forum' && <ForumModeration instructorId={instructorId} />}
        {activeTab === 'automated' && <AutomatedMessaging instructorId={instructorId} />}
      </div>
    </div>
  );
};

// Placeholder components to be implemented in separate files
const AnnouncementManager = ({ instructorId }, [handleTabChange]) => {
  return <div>Announcement Manager Placeholder</div>;
};

const EmailCampaignTool = ({ instructorId }) => {
  return <div>Email Campaign Tool Placeholder</div>;
};

const MessagingSystem = ({ instructorId }) => {
  return <div>Messaging System Placeholder</div>;
};

const ForumModeration = ({ instructorId }) => {
  return <div>Forum Moderation Placeholder</div>;
};

const AutomatedMessaging = ({ instructorId }) => {
  return <div>Automated Messaging Placeholder</div>;
};

export default CommunicationCenter;

