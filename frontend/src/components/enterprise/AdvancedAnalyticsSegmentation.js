import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { FaPlus, FaEdit, FaTrash, FaFilter, FaChartBar, FaUserFriends, FaCalendarAlt, FaGlobe, FaShoppingCart, FaGraduationCap, FaDownload, FaShare, FaSave, FaPlay, FaStop, FaEnvelope, FaSpinner } from 'react-icons/fa';
import advancedAnalyticsService from '../../services/advancedAnalyticsService';
import './AdvancedAnalyticsSegmentation.css';
 


const AdvancedAnalyticsSegmentation = () => {
  const [segments, setSegments] = useState([]);
  const [activeSegment, setActiveSegment] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [segmentData, setSegmentData] = useState(null);
  const [filterGroups, setFilterGroups] = useState([]);
  const [activeTab, setActiveTab] = useState('segments');
  const [isRunningSegment, setIsRunningSegment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [segmentAnalysis, setSegmentAnalysis] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  
  
  // Phase 5.3: Enhanced analytics segmentation with backend integration
  const fetchSegmentsAndFilters = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch data from advanced analytics service
      const [segmentsData, customMetrics] = await Promise.all([
        advancedAnalyticsService.getDataSegments().catch(() => ({ segments: [] })),
        advancedAnalyticsService.getCustomMetrics().catch(() => ({ metrics: [] }))
      ]);
      
      if (segmentsData && segmentsData.segments) {
        setSegments(segmentsData.segments);
      } else {
        // Fallback to mock data if service is not available
        const mockSegments = [
          {
            id: 1,
            name: 'High-Value Students',
            description: 'Students with high engagement and completion rates',
            criteria: {
              engagement: { min: 80 },
              completionRate: { min: 75 },
              timeSpent: { min: 120 }
            },
            userCount: 1247,
            active: true,
            createdAt: '2024-01-15T10:30:00Z',
            lastRun: '2024-01-20T14:22:00Z',
            author: 'Analytics Team'
          },
          {
            id: 2,
            name: 'At-Risk Students',
            description: 'Students showing signs of potential dropout',
            criteria: {
              engagement: { max: 30 },
              lastActivity: { days: 7 },
              completionRate: { max: 25 }
            },
            userCount: 342,
            active: true,
            createdAt: '2024-01-10T09:15:00Z',
            lastRun: '2024-01-20T08:45:00Z',
            author: 'Student Success Team'
          }
        ];
        setSegments(mockSegments);
      }
      
      // Set up filter groups based on available metrics
      const mockFilterGroups = [
        {
          id: 'demographics',
          name: 'Demographics',
          filters: [
            { id: 'age', name: 'Age', type: 'range' },
            { id: 'location', name: 'Location', type: 'select' },
            { id: 'gender', name: 'Gender', type: 'select' }
          ]
        },
        {
          id: 'behavior',
          name: 'Behavior',
          filters: [
            { id: 'engagement', name: 'Engagement Score', type: 'range' },
            { id: 'completionRate', name: 'Completion Rate', type: 'range' },
            { id: 'timeSpent', name: 'Time Spent (hours)', type: 'range' }
          ]
        }
      ];
      setFilterGroups(mockFilterGroups);
      
    } catch (error) {
      console.error('Error fetching segments and filters:', error);
      setError('Failed to load segmentation data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);// Fetch segments
  useEffect(() => {
    // Flag to track if component is mounted
    let isMounted = true;
    
    // In a real app, this would be an API call
    
    
    fetchSegmentsAndFilters();
    
    // Cleanup function to prevent memory leaks
    return () => {
      isMounted = false;
    };
  }, []);
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Handle segment selection
  const handleSelectSegment = (segment) => {
    setActiveSegment(segment);
    setActiveTab('details');
  };
  
  // Handle segment deletion
  const handleDeleteSegment = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this segment?')) {
      setSegments(prevSegments => prevSegments.filter(segment => segment.id !== id));
      if (activeSegment && activeSegment.id === id) {
        setActiveSegment(null);
        setActiveTab('segments');
      }
    }
  };
  
  // Handle segment activation/deactivation
  const handleToggleSegmentStatus = (id, e) => {
    e.stopPropagation();
    setSegments(prevSegments => 
      prevSegments.map(segment => 
        segment.id === id 
          ? { ...segment, active: !segment.active }
          : segment
      )
    );
  };
  
  // Enhanced segment operations with backend integration
  const createSegment = async (segmentConfig) => {
    try {
      setLoading(true);
      const newSegment = await advancedAnalyticsService.createDataSegment(segmentConfig);
      setSegments(prev => [...prev, newSegment]);
      setSuccessMessage('Segment created successfully!');
      setShowCreateModal(false);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error creating segment:', error);
      setError('Failed to create segment. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const analyzeSegment = async (segmentId) => {
    try {
      setLoading(true);
      const analysisConfig = {
        metrics: ['engagement', 'completion_rate', 'revenue'],
        timeRange: '30d'
      };
      const analysis = await advancedAnalyticsService.analyzeSegmentPerformance(segmentId, analysisConfig);
      setSegmentAnalysis(analysis);
      setSuccessMessage('Segment analysis completed!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error analyzing segment:', error);
      setError('Failed to analyze segment. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const compareSegments = async (segmentIds) => {
    try {
      setLoading(true);
      const comparisonConfig = {
        metrics: ['engagement', 'completion_rate', 'revenue', 'retention'],
        timeRange: '30d'
      };
      const comparison = await advancedAnalyticsService.compareSegments(segmentIds, comparisonConfig);
      setComparisonData(comparison);
      setSuccessMessage('Segment comparison completed!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error comparing segments:', error);
      setError('Failed to compare segments. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const exportSegmentData = async (segmentId, format = 'csv') => {
    try {
      setLoading(true);
      const exportConfig = {
        segmentId,
        format,
        includeMetrics: true,
        timeRange: '30d'
      };
      const exportFile = await advancedAnalyticsService.exportAnalyticsData(exportConfig);
      
      // Create download link
      const url = window.URL.createObjectURL(exportFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = `segment-${segmentId}-data.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setSuccessMessage('Segment data exported successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error exporting segment data:', error);
      setError('Failed to export segment data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle segment run
  const handleRunSegment = () => {
    if (!activeSegment) return;
    
    setIsRunningSegment(true);
    
    // Simulate API call to run segment
    const timerId = setTimeout(() => {
      setSegments(prevSegments => 
        prevSegments.map(segment => 
          segment.id === activeSegment.id 
            ? { 
                ...segment, 
                lastRun: new Date().toISOString(),
                userCount: Math.floor(Math.random() * 1000) + 500 // Random count for demo
              }
            : segment
        )
      );
      
      setActiveSegment(prev => ({
        ...prev,
        lastRun: new Date().toISOString(),
        userCount: Math.floor(Math.random() * 1000) + 500
      }));
      
      setIsRunningSegment(false);
    }, 2000);
    
    // Store the timer ID for cleanup if needed
    return () => clearTimeout(timerId);
  };
  
  // Render segments list tab
  const renderSegmentsTab = () => {
    return (
      <div className="segments-container">
        <div className="segments-header">
          <h3>User Segments</h3>
          <button 
            className="create-segment-button"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus /> Create Segment
          </button>
        </div>
        
        <div className="segments-list">
          {segments.length > 0 ? (
            segments.map(segment => (
              <div 
                key={segment.id} 
                className={`segment-card ${segment.active ? '' : 'inactive'}`}
                onClick={() => handleSelectSegment(segment)}
              >
                <div className="segment-header">
                  <div className="segment-title">
                    <h4>{segment.name}</h4>
                    <span className={`segment-status ${segment.active ? 'active' : 'inactive'}`}>
                      {segment.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="segment-actions">
                    <button 
                      className="toggle-button"
                      onClick={(e) => handleToggleSegmentStatus(segment.id, e)}
                      title={segment.active ? 'Deactivate segment' : 'Activate segment'}
                    >
                      {segment.active ? <FaStop /> : <FaPlay />}
                    </button>
                    <button 
                      className="edit-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSegmentData(segment);
                        setShowEditModal(true);
                      }}
                      title="Edit segment"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="delete-button"
                      onClick={(e) => handleDeleteSegment(segment.id, e)}
                      title="Delete segment"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
                
                <div className="segment-description">
                  {segment.description}
                </div>
                
                <div className="segment-meta">
                  <div className="segment-stat">
                    <span className="stat-label">Users:</span>
                    <span className="stat-value">{segment.userCount.toLocaleString()}</span>
                  </div>
                  <div className="segment-stat">
                    <span className="stat-label">Last Run:</span>
                    <span className="stat-value">{formatDate(segment.lastRun)}</span>
                  </div>
                </div>
                
                <div className="segment-filters">
                  <div className="filters-label">
                    <FaFilter /> Filters:
                  </div>
                  <div className="filters-count">
                    {segment.filters.length} condition{segment.filters.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-segments">
              <p>No segments have been created yet. Click "Create Segment" to get started.</p>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  // Render segment details tab
  const renderDetailsTab = () => {
    if (!activeSegment) {
      return (
        <div className="no-segment-selected">
          <p>Please select a segment to view its details.</p>
        </div>
      );
    }
    
    return (
      <div className="segment-details">
        <div className="details-header">
          <div className="details-title">
            <h3>{activeSegment.name}</h3>
            <span className={`segment-status ${activeSegment.active ? 'active' : 'inactive'}`}>
              {activeSegment.active ? 'Active' : 'Inactive'}
            </span>
          </div>
          
          <div className="details-actions">
            <button 
              className="run-button"
              onClick={handleRunSegment}
              disabled={isRunningSegment}
            >
              {isRunningSegment ? 'Running...' : 'Run Segment'}
            </button>
            <button 
              className="edit-button"
              onClick={() => {
                setSegmentData(activeSegment);
                setShowEditModal(true);
              }}
            >
              <FaEdit /> Edit
            </button>
            <button 
              className="export-button"
              onClick={() => {
                alert('Exporting segment users...');
              }}
            >
              <FaDownload /> Export Users
            </button>
          </div>
        </div>
        
        <div className="details-description">
          {activeSegment.description}
        </div>
        
        <div className="details-meta">
          <div className="meta-item">
            <span className="meta-label">Created:</span>
            <span className="meta-value">{formatDate(activeSegment.createdAt)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Last Updated:</span>
            <span className="meta-value">{formatDate(activeSegment.updatedAt)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Last Run:</span>
            <span className="meta-value">{formatDate(activeSegment.lastRun)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Created By:</span>
            <span className="meta-value">{activeSegment.author}</span>
          </div>
        </div>
        
        <div className="details-section">
          <h4>Segment Filters</h4>
          
          <div className="filter-conditions">
            {activeSegment.filters.map((filter, index) => {
              // Find the filter group and specific filter
              const filterGroup = filterGroups.find(group => group.id === filter.type);
              const filterDef = filterGroup?.filters.find(f => f.id === filter.condition);
              
              return (
                <div key={filter.id} className="filter-condition">
                  <div className="condition-group">
                    <span className="group-icon">
                      {filterGroup?.icon}
                    </span>
                    <span className="group-name">{filterGroup?.name}</span>
                  </div>
                  
                  <div className="condition-rule">
                    <span className="condition-name">{filterDef?.name || filter.condition}</span>
                    <span className="condition-operator">
                      {filter.operator.replace(/_/g, ' ')}
                    </span>
                    <span className="condition-value">{filter.value}</span>
                    
                    {filter.timeframe && (
                      <span className="condition-timeframe">
                        in {filter.timeframe.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  
                  {index < activeSegment.filters.length - 1 && (
                    <div className="condition-connector">AND</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="details-section">
          <h4>Segment Analytics</h4>
          
          <div className="segment-stats">
            <div className="stat-card">
              <div className="stat-value">{activeSegment.userCount.toLocaleString()}</div>
              <div className="stat-label">Total Users</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">
                {Math.round(activeSegment.userCount / 10000 * 100)}%
              </div>
              <div className="stat-label">of Total User Base</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">${(Math.random() * 100 + 50).toFixed(2)}</div>
              <div className="stat-label">Avg. Revenue Per User</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">{Math.round(Math.random() * 80 + 20)}%</div>
              <div className="stat-label">Engagement Rate</div>
            </div>
          </div>
          
          <div className="chart-placeholder">
            <div className="chart-message">
              User growth chart would be displayed here
            </div>
          </div>
        </div>
        
        <div className="details-section">
          <h4>Actions</h4>
          
          <div className="segment-actions-list">
            <button className="action-button">
              <FaEnvelope /> Send Email Campaign
            </button>
            <button className="action-button">
              <FaShare /> Create Audience for Ads
            </button>
            <button className="action-button">
              <FaSave /> Save as Dynamic Audience
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="analytics-segmentation">
      <div className="segmentation-header">
        <h2>Advanced Analytics Segmentation</h2>
        
        <div className="tab-navigation">
          <button 
            className={activeTab === 'segments' ? 'active' : ''} 
            onClick={() => setActiveTab('segments')}
          >
            Segments
          </button>
          <button 
            className={activeTab === 'details' ? 'active' : ''} 
            onClick={() => setActiveTab('details')}
            disabled={!activeSegment}
          >
            Segment Details
          </button>
        </div>
      </div>
      
      <div className="segmentation-content">
        {activeTab === 'segments' && renderSegmentsTab()}
        {activeTab === 'details' && renderDetailsTab()}
      </div>
      
      {/* Create/Edit Modal would go here */}
      {(showCreateModal || showEditModal) && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{showEditModal ? 'Edit Segment' : 'Create Segment'}</h3>
              <button 
                className="close-button"
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                  setSegmentData(null);
                }}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Segment Name</label>
                <input 
                  type="text" 
                  placeholder="Enter segment name"
                  defaultValue={segmentData?.name || ''}
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  placeholder="Describe the purpose of this segment"
                  defaultValue={segmentData?.description || ''}
                  rows="3"
                ></textarea>
              </div>
              
              <div className="filter-builder">
                <h4>Define Segment Filters</h4>
                <p className="filter-hint">Users must match ALL of the following conditions:</p>
                
                <div className="filter-groups">
                  {filterGroups.map(group => (
                    <div key={group.id} className="filter-group-card">
                      <div className="group-icon">{group.icon}</div>
                      <div className="group-name">{group.name}</div>
                    </div>
                  ))}
                </div>
                
                <div className="filter-conditions-builder">
                  <div className="condition-placeholder">
                    <p>Select filter groups above to add conditions</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="cancel-button"
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                  setSegmentData(null);
                }}
              >
                Cancel
              </button>
              <button className="save-button">
                {showEditModal ? 'Save Changes' : 'Create Segment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

AdvancedAnalyticsSegmentation.propTypes = {
  onSegmentChange: PropTypes.func,
  initialSegment: PropTypes.object,
  organizationId: PropTypes.string,
  allowExport: PropTypes.bool,
  readOnly: PropTypes.bool
};

AdvancedAnalyticsSegmentation.defaultProps = {
  onSegmentChange: () => {},
  initialSegment: null,
  organizationId: null,
  allowExport: true,
  readOnly: false
};

export default AdvancedAnalyticsSegmentation;
