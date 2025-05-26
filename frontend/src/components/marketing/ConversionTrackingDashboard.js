import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './ConversionTrackingDashboard.css';
import { formatDate } from '../../utils/dateUtils';

const ConversionTrackingDashboard = () => {
  const [funnels, setFunnels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  

const handleDeleteFunnel = useCallback(async (funnelId) => { {
    if (!window.confirm('Are you sure you want to delete this funnel? This action cannot be undone and will delete all associated tracking data.')) {
      return;
    }

    try {
      await axios.delete(`/api/conversion-tracking/funnels/${funnelId}`);
      
      // Update the funnels list
      setFunnels(funnels.filter(funnel => funnel._id !== funnelId));
      
      setSuccessMessage('Funnel deleted successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error deleting funnel:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to delete funnel. Please try again.');
      }
    }
  }, []);\n\nconst fetchFunnels = useCallback(async () => { {
    try {
      setLoading(true);
      const response = await axios.get('/api/conversion-tracking/funnels');
      setFunnels(response.data.funnels);
      setError('');
    } catch (err) {
      console.error('Error fetching funnels:', err);
      setError('Failed to load funnels. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);\n\n  useEffect(() => {
    fetchFunnels();
  }, []);

  

  

  const toggleFunnelStatus = async (funnel) => {
    try {
      const updatedFunnel = { ...funnel, isActive: !funnel.isActive };
      const response = await axios.put(`/api/conversion-tracking/funnels/${funnel._id}`, updatedFunnel);
      
      // Update the funnel in the list
      setFunnels(funnels.map(f => 
        f._id === funnel._id ? response.data.funnel : f
      ));
      
      setSuccessMessage(`Funnel ${updatedFunnel.isActive ? 'activated' : 'deactivated'} successfully.`);
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error updating funnel status:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update funnel status. Please try again.');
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

  // Filter and sort funnels
  const filteredFunnels = funnels
    .filter(funnel => {
      // Filter by status
      if (filterStatus === 'active' && !funnel.isActive) {
        return false;
      }
      if (filterStatus === 'inactive' && funnel.isActive) {
        return false;
      }
      
      // Filter by search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          funnel.name.toLowerCase().includes(term) ||
          (funnel.description && funnel.description.toLowerCase().includes(term))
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
        valueA = a.isActive;
        valueB = b.isActive;
      } else if (sortBy === 'createdAt') {
        valueA = new Date(a.createdAt);
        valueB = new Date(b.createdAt);
      } else if (sortBy === 'stepsCount') {
        valueA = a.steps.length;
        valueB = b.steps.length;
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

  if (loading) {
    return (
      <div className="conversion-tracking-dashboard loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading funnels...</p>
      </div>
    );
  }

  return (
    <div className="conversion-tracking-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Conversion Tracking</h1>
          <p>Create and manage funnels to track user journeys and conversions.</p>
        </div>
        <div className="header-actions">
          <Link to="/marketing" className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Marketing
          </Link>
          <Link to="/conversion-tracking/create" className="btn btn-primary">
            <i className="fas fa-plus"></i> Create New Funnel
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
      
      <div className="dashboard-filters">
        <div className="filter-group">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search funnels..."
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
            <option value="all">All Funnels</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          
          <select 
            value={sortBy} 
            onChange={handleSortChange}
            className="filter-select"
          >
            <option value="updatedAt">Sort by Last Updated</option>
            <option value="createdAt">Sort by Created Date</option>
            <option value="name">Sort by Name</option>
            <option value="status">Sort by Status</option>
            <option value="stepsCount">Sort by Number of Steps</option>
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
      
      {filteredFunnels.length === 0 ? (
        <div className="empty-funnels">
          {searchTerm || filterStatus !== 'all' ? (
            <>
              <i className="fas fa-search"></i>
              <p>No funnels match your search criteria.</p>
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
              <i className="fas fa-funnel-dollar"></i>
              <p>You haven't created any conversion funnels yet.</p>
              <Link to="/conversion-tracking/create" className="btn btn-primary">
                Create Your First Funnel
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="funnels-table">
          <div className="table-header">
            <div className="table-cell funnel-name">Funnel Name</div>
            <div className="table-cell funnel-status">Status</div>
            <div className="table-cell funnel-steps">Steps</div>
            <div className="table-cell funnel-conversions">Conversions</div>
            <div className="table-cell funnel-dates">Created</div>
            <div className="table-cell funnel-actions">Actions</div>
          </div>
          
          {filteredFunnels.map(funnel => (
            <div key={funnel._id} className="table-row">
              <div className="table-cell funnel-name">
                <Link to={`/conversion-tracking/${funnel._id}`} className="funnel-name-link">
                  {funnel.name}
                </Link>
                {funnel.description && (
                  <div className="funnel-description">{funnel.description}</div>
                )}
              </div>
              
              <div className="table-cell funnel-status">
                <span className={`status-badge ${funnel.isActive ? 'status-active' : 'status-inactive'}`}>
                  {funnel.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <div className="table-cell funnel-steps">
                <div className="steps-count">
                  {funnel.steps.length} {funnel.steps.length === 1 ? 'step' : 'steps'}
                </div>
                {funnel.steps.length > 0 && (
                  <div className="steps-preview">
                    {funnel.steps.slice(0, 2).map((step, index) => (
                      <div key={index} className="step-preview">
                        {index + 1}. {step.name}
                      </div>
                    ))}
                    {funnel.steps.length > 2 && (
                      <div className="step-preview more">
                        +{funnel.steps.length - 2} more
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="table-cell funnel-conversions">
                <Link to={`/conversion-tracking/${funnel._id}/analytics`} className="conversions-link">
                  View Analytics
                </Link>
              </div>
              
              <div className="table-cell funnel-dates">
                {formatDate(funnel.createdAt)}
              </div>
              
              <div className="table-cell funnel-actions">
                <div className="action-buttons">
                  <Link 
                    to={`/conversion-tracking/${funnel._id}`} 
                    className="btn-action view"
                    title="View Funnel"
                  >
                    <i className="fas fa-eye"></i>
                  </Link>
                  
                  <Link 
                    to={`/conversion-tracking/${funnel._id}/edit`} 
                    className="btn-action edit"
                    title="Edit Funnel"
                  >
                    <i className="fas fa-edit"></i>
                  </Link>
                  
                  <Link 
                    to={`/conversion-tracking/${funnel._id}/analytics`} 
                    className="btn-action analytics"
                    title="View Analytics"
                  >
                    <i className="fas fa-chart-line"></i>
                  </Link>
                  
                  <button 
                    className={`btn-action ${funnel.isActive ? 'deactivate' : 'activate'}`}
                    title={funnel.isActive ? 'Deactivate Funnel' : 'Activate Funnel'}
                    onClick={() => toggleFunnelStatus(funnel)}
                  >
                    <i className={`fas fa-${funnel.isActive ? 'pause' : 'play'}`}></i>
                  </button>
                  
                  <button 
                    className="btn-action delete"
                    title="Delete Funnel"
                    onClick={() => handleDeleteFunnel(funnel._id)}
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="dashboard-info">
        <div className="info-card">
          <div className="info-icon">
            <i className="fas fa-funnel-dollar"></i>
          </div>
          <div className="info-content">
            <h3>What is Conversion Tracking?</h3>
            <p>
              Conversion tracking allows you to monitor how visitors navigate through your sales funnel, 
              identify where they drop off, and optimize your marketing efforts for better results.
            </p>
          </div>
        </div>
        
        <div className="info-card">
          <div className="info-icon">
            <i className="fas fa-lightbulb"></i>
          </div>
          <div className="info-content">
            <h3>Getting Started</h3>
            <ol>
              <li>Create a new funnel and define its steps</li>
              <li>Add the tracking code to your website</li>
              <li>Start collecting data on user journeys</li>
              <li>Analyze results and optimize your funnel</li>
            </ol>
          </div>
        </div>
        
        <div className="info-card">
          <div className="info-icon">
            <i className="fas fa-chart-pie"></i>
          </div>
          <div className="info-content">
            <h3>Key Metrics</h3>
            <ul>
              <li><strong>Conversion Rate:</strong> Percentage of visitors who complete your funnel</li>
              <li><strong>Abandonment Rate:</strong> Where visitors drop off in your funnel</li>
              <li><strong>User Journey:</strong> The path users take through your funnel</li>
              <li><strong>ROI:</strong> Return on investment for your marketing efforts</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversionTrackingDashboard;
