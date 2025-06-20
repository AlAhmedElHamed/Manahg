import React, {useState, useEffect, useCallback} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../contexts/LanguageContext';
import FunnelWizard from '../components/funnels/FunnelWizard';
import './FunnelsListPage.css';

const FunnelsListPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('dashboard');
  const { direction } = useLanguage();
  
  const [funnels, setFunnels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showWizard, setShowWizard] = useState(false);

  const fetchFunnels = useCallback(async () => {
    try {
      setLoading(true);
      // Use mock data for development
      const defaultMockFunnels = [
        {
          _id: 'funnel-1',
          name: 'Course Launch Funnel',
          description: 'A funnel for launching your online course',
          status: 'active',
          createdAt: '2023-01-15T10:30:00Z',
          updatedAt: '2023-04-20T14:45:00Z',
          steps: 4,
          conversionRate: 3.2,
          revenue: 12500,
          visitors: 1200
        },
        {
          _id: 'funnel-2',
          name: 'Webinar Registration',
          description: 'Funnel for webinar registrations and attendance',
          status: 'active',
          createdAt: '2023-02-10T09:15:00Z',
          updatedAt: '2023-04-18T11:20:00Z',
          steps: 3,
          conversionRate: 4.8,
          revenue: 8750,
          visitors: 950
        },
        {
          _id: 'funnel-3',
          name: 'Free Mini-Course',
          description: 'Lead generation funnel with free mini-course',
          status: 'draft',
          createdAt: '2023-03-05T16:45:00Z',
          updatedAt: '2023-03-05T16:45:00Z',
          steps: 2,
          conversionRate: 2.5,
          revenue: 3200,
          visitors: 500
        }
      ];

      // Get any user-created mock funnels from localStorage
      const userMockFunnelsStr = localStorage.getItem('userMockFunnels') || '[]';
      const userMockFunnels = JSON.parse(userMockFunnelsStr);
      
      const allMockFunnels = [...defaultMockFunnels, ...userMockFunnels];
      
      // Try to fetch from API, fall back to mock data if it fails
      try {
        const response = await axios.get('/api/funnels');
        if (Array.isArray(response.data) && response.data.length > 0) {
          setFunnels(response.data);
        } else {
          console.log('No funnels found in API, using mock data');
          setFunnels(allMockFunnels);
        }
      } catch (apiError) {
        console.log('API error, using mock data:', apiError);
        setFunnels(allMockFunnels);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching funnels:', err);
      setError('Failed to load funnels');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFunnels();
  }, [fetchFunnels]);

  const handleDeleteFunnel = async (id) => {
    if (window.confirm(t('funnels.deleteConfirmation'))) {
      try {
        // Try to delete from API first
        try {
          await axios.delete(`/api/funnels/${id}`);
        } catch (apiError) {
          console.log('API error when deleting, using mock data:', apiError);
          
          // If API fails, handle mock data deletion
          if (id.startsWith('mock-')) {
            const mockFunnels = JSON.parse(localStorage.getItem('mockFunnels') || '[]');
            const updatedMockFunnels = mockFunnels.filter(funnel => funnel._id !== id);
            localStorage.setItem('mockFunnels', JSON.stringify(updatedMockFunnels));
          }
        }
        
        // Update UI
        setFunnels(funnels.filter(funnel => funnel._id !== id));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete funnel');
      }
    }
  };

  const handleDuplicateFunnel = async (id) => {
    try {
      // Find the funnel to duplicate
      const funnelToDuplicate = funnels.find(funnel => funnel._id === id);
      
      if (!funnelToDuplicate) {
        setError('Funnel not found');
        return;
      }
      
      // Create a duplicate funnel with a new ID
      const duplicatedFunnel = {
        ...funnelToDuplicate,
        _id: `mock-${Date.now()}`,
        name: `${funnelToDuplicate.name} (Copy)`,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        revenue: 0,
        conversions: 0,
        visitors: 0
      };
      
      // Try API first
      try {
        const response = await axios.post(`/api/funnels/${id}/duplicate`);
        if (response.data && response.data._id) {
          setFunnels([...funnels, response.data]);
          return;
        }
      } catch (apiError) {
        console.log('API error when duplicating, using mock data:', apiError);
      }
      
      // If API fails, handle with mock data
      const mockFunnels = JSON.parse(localStorage.getItem('mockFunnels') || '[]');
      const updatedMockFunnels = [...mockFunnels, duplicatedFunnel];
      localStorage.setItem('mockFunnels', JSON.stringify(updatedMockFunnels));
      
      // Update UI
      setFunnels([...funnels, duplicatedFunnel]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to duplicate funnel');
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="funnels-list-page loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  if (showWizard) {
    return <FunnelWizard onCancel={() => setShowWizard(false)} />;
  }

  return (
    <div className={`funnels-list-page ${direction === 'rtl' ? 'rtl-layout' : ''}`}>
      <div className="page-header">
        <div className="header-content">
          <h1>{t('funnels.salesFunnels')}</h1>
          <p>{t('funnels.salesFunnelsDesc')}</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowWizard(true)}
          >
            <i className="fas fa-plus"></i> {t('funnels.createFunnel')}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="funnels-container">
        {funnels.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <i className="fas fa-funnel-dollar"></i>
            </div>
            <h2>{t('funnels.noFunnelsYet')}</h2>
            <p>{t('funnels.createFirstFunnel')}</p>
            <button 
              className="btn btn-primary" 
              onClick={() => setShowWizard(true)}
            >
              {t('funnels.createFunnel')}
            </button>
          </div>
        ) : (
          <div className="funnels-table-container">
            <table className="funnels-table">
              <thead>
                <tr>
                  <th>{t('common.name')}</th>
                  <th>{t('common.pages')}</th>
                  <th>{t('common.created')}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('common.conversions')}</th>
                  <th>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {funnels.map(funnel => (
                  <tr key={funnel._id}>
                    <td className="funnel-name">
                      <div className="funnel-info">
                        <div className="funnel-icon">
                          <i className="fas fa-funnel-dollar"></i>
                        </div>
                        <div>
                          <h4>{funnel.name}</h4>
                          <p className="funnel-description">{funnel.description}</p>
                        </div>
                      </div>
                    </td>
                    <td>{funnel.pages?.length || 0}</td>
                    <td>{formatDate(funnel.createdAt)}</td>
                    <td>
                      <span className={`status-badge ${funnel.isActive ? 'active' : 'inactive'}`}>
                        {funnel.isActive ? t('common.active') : t('common.draft')}
                      </span>
                    </td>
                    <td>
                      <div className="conversion-info">
                        <span className="conversion-rate">{funnel.conversionRate || '0.0'}%</span>
                        <span className="conversion-count">({funnel.conversions || 0}/{funnel.visitors || 0})</span>
                      </div>
                    </td>
                    <td className="actions-column">
                      <div className="action-buttons">
                        <button 
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => navigate(`/funnels/${funnel._id}/flow`)}
                          title={t('funnels.editFunnelFlow')}
                        >
                          {t('funnels.flowEditor')}
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => navigate(`/funnels/${funnel._id}/analytics`)}
                          title={t('common.analytics')}
                        >
                          {t('common.analytics')}
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => handleDuplicateFunnel(funnel._id)}
                          title={t('funnels.duplicateFunnel')}
                        >
                          {t('common.duplicate')}
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteFunnel(funnel._id)}
                          title={t('common.delete')}
                        >
                          {t('common.delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FunnelsListPage;
