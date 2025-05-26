import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import './ContentModeration.css';

const ContentModeration = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('queue');
  const [loading, setLoading] = useState(true);
  
  // Content states
  const [contentQueue, setContentQueue] = useState([]);
  const [flaggedContent, setFlaggedContent] = useState([]);
  const [moderationPolicies, setModerationPolicies] = useState({});
  const [scanSettings, setScanSettings] = useState({});
  const [userReports, setUserReports] = useState([]);
  
  // Filter states
  const [queueFilter, setQueueFilter] = useState('all');
  const [flaggedFilter, setFlaggedFilter] = useState('all');
  const [reportFilter, setReportFilter] = useState('all');
  
  // Fetch content data - using useCallback to memoize the function
  const fetchContentData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Real API calls to fetch data from backend
      const queueResponse = await fetch('/api/moderation/queue');
      const flaggedResponse = await fetch('/api/moderation/flagged');
      const policiesResponse = await fetch('/api/moderation/policies');
      const scanSettingsResponse = await fetch('/api/moderation/scan-settings');
      const reportsResponse = await fetch('/api/moderation/reports');
      
      if (!queueResponse.ok || !flaggedResponse.ok || !policiesResponse.ok || 
          !scanSettingsResponse.ok || !reportsResponse.ok) {
        throw new Error('Failed to fetch moderation data');
      }
      
      const queueData = await queueResponse.json();
      const flaggedData = await flaggedResponse.json();
      const policiesData = await policiesResponse.json();
      const scanSettingsData = await scanSettingsResponse.json();
      const reportsData = await reportsResponse.json();
      
      setContentQueue(queueData);
      setFlaggedContent(flaggedData);
      setModerationPolicies(policiesData);
      setScanSettings(scanSettingsData);
      setUserReports(reportsData);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching content moderation data:', error);
      toast.error(t('admin.moderation.fetchError', { error: error.message }));
      setLoading(false);
      
      // Fallback to mock data if API calls fail
      const mockContentQueue = [
        { id: 1, type: 'course', title: 'Advanced Marketing Strategies', author: 'John Smith', submittedAt: '2025-05-20T14:30:00', status: 'pending' },
        { id: 2, type: 'lesson', title: 'Introduction to SEO', author: 'Jane Doe', submittedAt: '2025-05-21T09:15:00', status: 'pending' },
        { id: 3, type: 'quiz', title: 'Marketing Fundamentals Quiz', author: 'Robert Johnson', submittedAt: '2025-05-21T11:45:00', status: 'pending' },
        { id: 4, type: 'course', title: 'Social Media Marketing', author: 'Emily Wilson', submittedAt: '2025-05-19T16:20:00', status: 'in_review' },
        { id: 5, type: 'lesson', title: 'Facebook Ads Mastery', author: 'Michael Brown', submittedAt: '2025-05-18T13:10:00', status: 'in_review' }
      ];
      
      // Add rest of mock data...
      setContentQueue(mockContentQueue);
    }
  }, [t]); // t is the only external dependency
  
  // Use the memoized fetchContentData function in useEffect
  useEffect(() => {
    fetchContentData();
  }, [fetchContentData]); // Now correctly depends on the memoized function
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Rest of component...
  return (
    <div className="content-moderation">
      {/* Component JSX */}
    </div>
  );
};

export default ContentModeration;
