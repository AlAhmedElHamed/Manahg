import React, {useState, useEffect, useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './EmailCampaigns.css';

const EmailCampaigns = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('scheduledAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [providers, setProviders] = useState([]);

  

const handleDeleteCampaign = useCallback(async (campaignId) => { {
    if (!window.confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/api/email-marketing/campaigns/${campaignId}`);
      
      // Update the campaigns list
      setCampaigns(campaigns.filter(campaign => campaign._id !== campaignId));
      
      setSuccessMessage('Campaign deleted successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error deleting campaign:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to delete campaign. Please try again.');
      }
    }
  }, []);\n\nconst fetchData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Fetch campaigns
      const campaignsResponse = await axios.get('/api/email-marketing/campaigns');
      setCampaigns(campaignsResponse.data);
      
      // Fetch providers for filtering
      const providersResponse = await axios.get('/api/email-marketing/providers');
      setProviders(providersResponse.data);
      
      setError('');
    } catch (err) {
      console.error('Error fetching email campaigns:', err);
      setError('Failed to load email campaigns. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);\n\n  useEffect(() => {
    fetchData();
  }, []);

  

  

  const handleDuplicateCampaign = async (campaignId) => {
    try {
      const response = await axios.post(`/api/email-marketing/campaigns/${campaignId}/duplicate`);
      
      // Add the new campaign to the list
      setCampaigns([...campaigns, response.data]);
      
      setSuccessMessage('Campaign duplicated successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error duplicating campaign:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to duplicate campaign. Please try again.');
      }
    }
  };

  const handleSendNow = async (campaignId) => {
    if (!window.confirm('Are you sure you want to send this campaign now? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await axios.post(`/api/email-marketing/campaigns/${campaignId}/send`);
      
      // Update the campaign in the list
      setCampaigns(campaigns.map(campaign => 
        campaign._id === campaignId ? response.data : campaign
      ));
      
      setSuccessMessage('Campaign sent successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error sending campaign:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to send campaign. Please try again.');
      }
    }
  };

  const handleFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  // Filter and sort campaigns
  const filteredCampaigns = campaigns
    .filter(campaign => {
      // Filter by status
      if (filterStatus !== 'all' && campaign.status !== filterStatus) {
        return false;
      }
      
      // Filter by search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          campaign.name.toLowerCase().includes(term) ||
          campaign.subject.toLowerCase().includes(term) ||
          (campaign.description && campaign.description.toLowerCase().includes(term))
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by selected field
      let valueA, valueB;
      
      if (sortBy === 'name') {
        valueA = a.name.toLowerCase();
        valueB = b.name.toLowerCase();
      } else if (sortBy === 'status') {
        valueA = a.status;
        valueB = b.status;
      } else if (sortBy === 'createdAt') {
        valueA = new Date(a.createdAt);
        valueB = new Date(b.createdAt);
      } else if (sortBy === 'scheduledAt') {
        valueA = a.scheduledAt ? new Date(a.scheduledAt) : new Date(9999, 11, 31);
        valueB = b.scheduledAt ? new Date(b.scheduledAt) : new Date(9999, 11, 31);
      } else {
        valueA = new Date(a.updatedAt);
        valueB = new Date(b.updatedAt);
      }
      
      // Apply sort order
      if (sortOrder === 'asc') {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

  const getCampaignStatusLabel = (status) => {
    switch (status) {
      case 'draft':
        return 'Draft';
      case 'scheduled':
        return 'Scheduled';
      case 'sending':
        return 'Sending';
      case 'sent':
        return 'Sent';
      case 'failed':
        return 'Failed';
      default:
        return 'Unknown';
    }
  };

  const getCampaignStatusClass = (status) => {
    switch (status) {
      case 'draft':
        return 'status-draft';
      case 'scheduled':
        return 'status-scheduled';
      case 'sending':
        return 'status-sending';
      case 'sent':
        return 'status-sent';
      case 'failed':
        return 'status-failed';
      default:
        return '';
    }
  };

  const getProviderName = (providerId) => {
    const provider = providers.find(p => p._id === providerId);
    return provider ? provider.providerName : 'Unknown';
  };

  if (loading) {
    return (
      <div className="email-campaigns loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading email campaigns...</p>
      </div>
    );
  }

  return (
    <div className="email-campaigns">
      <div className="campaigns-header">
        <div className="header-content">
          <h1>Email Campaigns</h1>
          <p>Create and manage email campaigns to engage with your audience.</p>
        </div>
        <div className="header-actions">
          <Link to="/email-marketing" className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Dashboard
          </Link>
          <Link to="/email-marketing/campaigns/create" className="btn btn-primary">
            <i className="fas fa-plus"></i> Create Campaign
          </Link>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      {successMessage && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i> {successMessage}
          <button className="close-btn" onClick={() => setSuccessMessage('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="campaigns-filters">
        <div className="filter-group">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
        
        <div className="filter-group">
          <select 
            value={filterStatus} 
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="sending">Sending</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
          </select>
          
          <select 
            value={sortBy} 
            onChange={handleSortChange}
            className="filter-select"
          >
            <option value="scheduledAt">Sort by Scheduled Date</option>
            <option value="createdAt">Sort by Created Date</option>
            <option value="updatedAt">Sort by Last Updated</option>
            <option value="name">Sort by Name</option>
            <option value="status">Sort by Status</option>
          </select>
          
          <button 
            className="sort-order-btn" 
            onClick={toggleSortOrder}
            title={sortOrder === 'asc' ? 'Ascending Order' : 'Descending Order'}
          >
            <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
          </button>
        </div>
      </div>
      
      {filteredCampaigns.length === 0 ? (
        <div className="empty-campaigns">
          {searchTerm || filterStatus !== 'all' ? (
            <>
              <i className="fas fa-search"></i>
              <p>No campaigns match your search criteria.</p>
              <button 
                className="btn btn-outline-primary"
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                }}
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane"></i>
              <p>You haven't created any email campaigns yet.</p>
              <Link to="/email-marketing/campaigns/create" className="btn btn-primary">
                Create Your First Campaign
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="campaigns-table">
          <div className="table-header">
            <div className="table-cell campaign-name">Campaign Name</div>
            <div className="table-cell campaign-subject">Subject</div>
            <div className="table-cell campaign-status">Status</div>
            <div className="table-cell campaign-provider">Provider</div>
            <div className="table-cell campaign-schedule">Schedule</div>
            <div className="table-cell campaign-stats">Stats</div>
            <div className="table-cell campaign-actions">Actions</div>
          </div>
          
          {filteredCampaigns.map(campaign => (
            <div key={campaign._id} className="table-row">
              <div className="table-cell campaign-name">
                <Link to={`/email-marketing/campaigns/${campaign._id}`} className="campaign-name-link">
                  {campaign.name}
                </Link>
                {campaign.description && (
                  <div className="campaign-description">{campaign.description}</div>
                )}
              </div>
              
              <div className="table-cell campaign-subject">
                {campaign.subject}
              </div>
              
              <div className="table-cell campaign-status">
                <span className={`status-badge ${getCampaignStatusClass(campaign.status)}`}>
                  {getCampaignStatusLabel(campaign.status)}
                </span>
              </div>
              
              <div className="table-cell campaign-provider">
                {campaign.providerId ? getProviderName(campaign.providerId) : 'Not set'}
              </div>
              
              <div className="table-cell campaign-schedule">
                {campaign.scheduledAt ? (
                  <div className="schedule-info">
                    <div className="schedule-date">
                      {new Date(campaign.scheduledAt).toLocaleDateString()}
                    </div>
                    <div className="schedule-time">
                      {new Date(campaign.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ) : (
                  <span className="not-scheduled">Not scheduled</span>
                )}
              </div>
              
              <div className="table-cell campaign-stats">
                {campaign.status === 'sent' ? (
                  <div className="stats-info">
                    <div className="stat-item">
                      <span className="stat-label">Sent:</span>
                      <span className="stat-value">{campaign.stats?.sent || 0}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Opened:</span>
                      <span className="stat-value">{campaign.stats?.opened || 0}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Clicked:</span>
                      <span className="stat-value">{campaign.stats?.clicked || 0}</span>
                    </div>
                  </div>
                ) : (
                  <span className="no-stats">No stats yet</span>
                )}
              </div>
              
              <div className="table-cell campaign-actions">
                <div className="action-buttons">
                  <Link 
                    to={`/email-marketing/campaigns/${campaign._id}`} 
                    className="btn-action view"
                    title="View Campaign"
                  >
                    <i className="fas fa-eye"></i>
                  </Link>
                  
                  {campaign.status === 'draft' && (
                    <Link 
                      to={`/email-marketing/campaigns/${campaign._id}/edit`} 
                      className="btn-action edit"
                      title="Edit Campaign"
                    >
                      <i className="fas fa-edit"></i>
                    </Link>
                  )}
                  
                  {(campaign.status === 'draft' || campaign.status === 'scheduled') && (
                    <button 
                      className="btn-action send"
                      title="Send Now"
                      onClick={() => handleSendNow(campaign._id)}
                    >
                      <i className="fas fa-paper-plane"></i>
                    </button>
                  )}
                  
                  <button 
                    className="btn-action duplicate"
                    title="Duplicate Campaign"
                    onClick={() => handleDuplicateCampaign(campaign._id)}
                  >
                    <i className="fas fa-copy"></i>
                  </button>
                  
                  {campaign.status !== 'sending' && (
                    <button 
                      className="btn-action delete"
                      title="Delete Campaign"
                      onClick={() => handleDeleteCampaign(campaign._id)}
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmailCampaigns;
