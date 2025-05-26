import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { FaPlus, FaEdit, FaTrash, FaFilter, FaChartBar, FaUserFriends, FaCalendarAlt, FaGlobe, FaShoppingCart, FaGraduationCap, FaDownload, FaShare, FaSave, FaPlay, FaStop, FaEnvelope } from 'react-icons/fa';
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
  
  
const fetchSegmentsAndFilters = useCallback(async () => { {
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Mock data - would be replaced with API calls
        const mockSegments = [
          {
            id: 1,
            name: 'High-Value Customers',
            description: 'Users who have spent over $500 in the last 3 months',
            createdAt: '2025-04-15T10:30:00Z',
            updatedAt: '2025-05-10T14:45:00Z',
            userCount: 1245,
            active: true,
            filters: [
              {
                id: 'filter_1',
                type: 'purchase',
                condition: 'total_spent',
                operator: 'greater_than',
                value: 500,
                timeframe: 'last_3_months'
              }
            ],
            lastRun: '2025-05-20T08:30:00Z',
            author: 'John Smith'
          },
          {
            id: 2,
            name: 'Course Completers',
            description: 'Students who have completed at least one course',
            createdAt: '2025-03-22T09:15:00Z',
            updatedAt: '2025-05-15T11:20:00Z',
            userCount: 3782,
            active: true,
            filters: [
              {
                id: 'filter_2',
                type: 'course',
                condition: 'completion_status',
                operator: 'equals',
                value: 'completed',
                timeframe: 'all_time'
              }
            ],
            lastRun: '2025-05-21T07:45:00Z',
            author: 'Jane Doe'
          },
          {
            id: 3,
            name: 'Inactive Users',
            description: 'Users who haven\'t logged in for the past 30 days',
            createdAt: '2025-05-01T15:30:00Z',
            updatedAt: '2025-05-18T16:40:00Z',
            userCount: 5621,
            active: true,
            filters: [
              {
                id: 'filter_3',
                type: 'user',
                condition: 'last_login',
                operator: 'greater_than',
                value: 30,
                timeframe: 'days_ago'
              }
            ],
            lastRun: '2025-05-19T12:15:00Z',
            author: 'Alex Johnson'
          },
          {
            id: 4,
            name: 'European Customers',
            description: 'Customers located in European countries',
            createdAt: '2025-04-10T08:20:00Z',
            updatedAt: '2025-05-05T09:30:00Z',
            userCount: 2843,
            active: false,
            filters: [
              {
                id: 'filter_4',
                type: 'location',
                condition: 'continent',
                operator: 'equals',
                value: 'Europe',
                timeframe: 'all_time'
              }
            ],
            lastRun: '2025-05-05T09:30:00Z',
            author: 'Maria Garcia'
          },
          {
            id: 5,
            name: 'Potential Upsell Targets',
            description: 'Users on basic plan who have high engagement',
            createdAt: '2025-05-10T11:45:00Z',
            updatedAt: '2025-05-22T13:50:00Z',
            userCount: 987,
            active: true,
            filters: [
              {
                id: 'filter_5a',
                type: 'subscription',
                condition: 'plan',
                operator: 'equals',
                value: 'basic',
                timeframe: 'current'
              },
              {
                id: 'filter_5b',
                type: 'engagement',
                condition: 'login_count',
                operator: 'greater_than',
                value: 20,
                timeframe: 'last_30_days'
              }
            ],
            lastRun: '2025-05-22T14:00:00Z',
            author: 'David Wilson'
          }
        ];
        
        // Mock filter groups
        const mockFilterGroups = [
          {
            id: 'user',
            name: 'User Properties',
            icon: <FaUserFriends />,
            filters: [
              { id: 'registration_date', name: 'Registration Date', type: 'date' },
              { id: 'last_login', name: 'Last Login', type: 'date' },
              { id: 'email_domain', name: 'Email Domain', type: 'string' },
              { id: 'user_role', name: 'User Role', type: 'select' },
              { id: 'account_status', name: 'Account Status', type: 'select' }
            ]
          },
          {
            id: 'purchase',
            name: 'Purchase Behavior',
            icon: <FaShoppingCart />,
            filters: [
              { id: 'total_spent', name: 'Total Spent', type: 'number' },
              { id: 'purchase_count', name: 'Purchase Count', type: 'number' },
              { id: 'average_order_value', name: 'Average Order Value', type: 'number' },
              { id: 'last_purchase_date', name: 'Last Purchase Date', type: 'date' },
              { id: 'payment_method', name: 'Payment Method', type: 'select' }
            ]
          },
          {
            id: 'course',
            name: 'Course Engagement',
            icon: <FaGraduationCap />,
            filters: [
              { id: 'enrolled_courses', name: 'Enrolled Courses', type: 'number' },
              { id: 'completion_rate', name: 'Completion Rate', type: 'number' },
              { id: 'completion_status', name: 'Completion Status', type: 'select' },
              { id: 'average_rating', name: 'Average Rating', type: 'number' },
              { id: 'course_category', name: 'Course Category', type: 'select' }
            ]
          },
          {
            id: 'engagement',
            name: 'Platform Engagement',
            icon: <FaChartBar />,
            filters: [
              { id: 'login_count', name: 'Login Count', type: 'number' },
              { id: 'session_duration', name: 'Session Duration', type: 'number' },
              { id: 'page_views', name: 'Page Views', type: 'number' },
              { id: 'feature_usage', name: 'Feature Usage', type: 'select' },
              { id: 'content_interaction', name: 'Content Interaction', type: 'select' }
            ]
          },
          {
            id: 'subscription',
            name: 'Subscription Status',
            icon: <FaCalendarAlt />,
            filters: [
              { id: 'plan', name: 'Subscription Plan', type: 'select' },
              { id: 'billing_cycle', name: 'Billing Cycle', type: 'select' },
              { id: 'subscription_age', name: 'Subscription Age', type: 'number' },
              { id: 'renewal_date', name: 'Next Renewal Date', type: 'date' },
              { id: 'cancellation_status', name: 'Cancellation Status', type: 'select' }
            ]
          },
          {
            id: 'location',
            name: 'Geographic Location',
            icon: <FaGlobe />,
            filters: [
              { id: 'country', name: 'Country', type: 'select' },
              { id: 'city', name: 'City', type: 'string' },
              { id: 'continent', name: 'Continent', type: 'select' },
              { id: 'timezone', name: 'Timezone', type: 'select' },
              { id: 'language', name: 'Language', type: 'select' }
            ]
          }
        ];
        
        // Only update state if component is still mounted
        if (isMounted) {
          setSegments(mockSegments);
          setFilterGroups(mockFilterGroups);
        }
      } catch (error) {
        console.error('Error fetching segments and filters:', error);
        if (isMounted) {
          // Handle error state if needed
        }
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
