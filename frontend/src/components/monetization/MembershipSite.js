import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaUsers, FaLock, FaUnlock, FaCrown, FaCalendarAlt, FaChartLine } from 'react-icons/fa';
import './MembershipSite.css';

const MembershipSite = () => {
  const [membershipPlans, setMembershipPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('plans');
  const [editingPlan, setEditingPlan] = useState(null);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [contentGroups, setContentGroups] = useState([]);
  const [analytics, setAnalytics] = useState({});
  
  
const handlePlanSubmit = useCallback((e) => { {
    e.preventDefault();
    // Logic to save membership plan
    setShowPlanForm(false);
    setEditingPlan(null);
  }, []);// Fetch membership plans, members, content groups, and analytics
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockMembershipPlans = [
      {
        id: 1,
        name: 'Basic Membership',
        description: 'Access to essential courses and community features',
        price: 19.99,
        billingCycle: 'monthly',
        features: [
          'Access to 10 basic courses',
          'Community forum access',
          'Monthly webinars',
          'Email support'
        ],
        contentGroups: [1, 2],
        active: true,
        members: 245,
        retention: 78
      },
      {
        id: 2,
        name: 'Premium Membership',
        description: 'Full access to all courses and premium features',
        price: 39.99,
        billingCycle: 'monthly',
        features: [
          'Access to all courses',
          'Priority community support',
          'Weekly live Q&A sessions',
          'Downloadable resources',
          '1-on-1 coaching session (monthly)'
        ],
        contentGroups: [1, 2, 3, 4],
        active: true,
        members: 178,
        retention: 85
      },
      {
        id: 3,
        name: 'Annual Pro',
        description: 'Save with our annual plan and get exclusive benefits',
        price: 349.99,
        billingCycle: 'annually',
        features: [
          'All Premium features',
          'Two additional coaching sessions',
          'Early access to new courses',
          'Certification included',
          'Exclusive workshops'
        ],
        contentGroups: [1, 2, 3, 4, 5],
        active: true,
        members: 132,
        retention: 92
      }
    ];
    
    const mockMembers = [
      {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        membershipPlan: 'Premium Membership',
        joinDate: '2025-01-15',
        status: 'active',
        lastLogin: '2025-05-20',
        completedCourses: 3,
        paymentStatus: 'current'
      },
      {
        id: 2,
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        membershipPlan: 'Annual Pro',
        joinDate: '2025-02-10',
        status: 'active',
        lastLogin: '2025-05-21',
        completedCourses: 7,
        paymentStatus: 'current'
      },
      {
        id: 3,
        name: 'Michael Brown',
        email: 'michael.b@example.com',
        membershipPlan: 'Basic Membership',
        joinDate: '2025-03-05',
        status: 'inactive',
        lastLogin: '2025-04-15',
        completedCourses: 1,
        paymentStatus: 'overdue'
      },
      {
        id: 4,
        name: 'Emily Davis',
        email: 'emily.d@example.com',
        membershipPlan: 'Premium Membership',
        joinDate: '2025-01-20',
        status: 'active',
        lastLogin: '2025-05-19',
        completedCourses: 5,
        paymentStatus: 'current'
      }
    ];
    
    const mockContentGroups = [
      {
        id: 1,
        name: 'Beginner Courses',
        description: 'Fundamental courses for beginners',
        courseCount: 12,
        accessLevel: 'basic'
      },
      {
        id: 2,
        name: 'Community Resources',
        description: 'Forums, guides, and community content',
        courseCount: 8,
        accessLevel: 'basic'
      },
      {
        id: 3,
        name: 'Advanced Courses',
        description: 'In-depth courses for experienced users',
        courseCount: 15,
        accessLevel: 'premium'
      },
      {
        id: 4,
        name: 'Premium Workshops',
        description: 'Interactive workshops and live sessions',
        courseCount: 10,
        accessLevel: 'premium'
      },
      {
        id: 5,
        name: 'Exclusive Content',
        description: 'Special content for annual members',
        courseCount: 5,
        accessLevel: 'pro'
      }
    ];
    
    const mockAnalytics = {
      totalMembers: 555,
      activeMembers: 512,
      averageRetention: 85,
      revenueByPlan: [
        { name: 'Basic Membership', revenue: 4900, members: 245 },
        { name: 'Premium Membership', revenue: 7118, members: 178 },
        { name: 'Annual Pro', revenue: 46199, members: 132 }
      ],
      retentionByPlan: [
        { name: 'Basic Membership', rate: 78 },
        { name: 'Premium Membership', rate: 85 },
        { name: 'Annual Pro', rate: 92 }
      ],
      memberActivity: {
        courseCompletionRate: 42,
        averageCoursesPerMember: 3.7,
        averageLoginFrequency: 2.4 // per week
      }
    };
    
    setMembershipPlans(mockMembershipPlans);
    setMembers(mockMembers);
    setContentGroups(mockContentGroups);
    setAnalytics(mockAnalytics);
  }, []);
  
  // Handle plan form submission
  
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  // Get content group names by IDs
  const getContentGroupNames = (groupIds) => {
    return groupIds.map(id => {
      const group = contentGroups.find(g => g.id === id);
      return group ? group.name : '';
    }).join(', ');
  };
  
  return (
    <div className="membership-site">
      <div className="membership-header">
        <h2>Membership Site Management</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'plans' ? 'active' : ''} 
            onClick={() => setActiveTab('plans')}
          >
            Membership Plans
          </button>
          <button 
            className={activeTab === 'members' ? 'active' : ''} 
            onClick={() => setActiveTab('members')}
          >
            Members
          </button>
          <button 
            className={activeTab === 'content' ? 'active' : ''} 
            onClick={() => setActiveTab('content')}
          >
            Content Access
          </button>
          <button 
            className={activeTab === 'analytics' ? 'active' : ''} 
            onClick={() => setActiveTab('analytics')}
          >
            Membership Analytics
          </button>
        </div>
      </div>
      
      <div className="membership-content">
        {/* Membership Plans Tab */}
        {activeTab === 'plans' && (
          <div className="plans-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingPlan(null);
                setShowPlanForm(true);
              }}>
                <FaPlus /> Create New Membership Plan
              </button>
            </div>
            
            {showPlanForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingPlan ? 'Edit Membership Plan' : 'Create New Membership Plan'}</h3>
                  <form onSubmit={handlePlanSubmit}>
                    <div className="form-group">
                      <label>Plan Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingPlan?.name || ''} 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Description</label>
                      <textarea 
                        rows="2"
                        defaultValue={editingPlan?.description || ''}
                        required
                      ></textarea>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Price</label>
                        <input 
                          type="number" 
                          step="0.01"
                          min="0"
                          defaultValue={editingPlan?.price || ''} 
                          required 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Billing Cycle</label>
                        <select defaultValue={editingPlan?.billingCycle || 'monthly'}>
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="annually">Annually</option>
                          <option value="lifetime">Lifetime</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Features (one per line)</label>
                      <textarea 
                        rows="5"
                        defaultValue={editingPlan?.features.join('\n') || ''}
                        required
                      ></textarea>
                    </div>
                    
                    <div className="form-group">
                      <label>Content Access Groups</label>
                      <div className="checkbox-group">
                        {contentGroups.map(group => (
                          <div key={group.id} className="checkbox">
                            <input 
                              type="checkbox"
                              id={`group-${group.id}`}
                              defaultChecked={editingPlan?.contentGroups.includes(group.id) || false}
                            />
                            <label htmlFor={`group-${group.id}`}>
                              {group.name} ({group.accessLevel})
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="active"
                        defaultChecked={editingPlan?.active || true}
                      />
                      <label htmlFor="active">Plan Active</label>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowPlanForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingPlan ? 'Update Plan' : 'Create Plan'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="plans-grid">
              {membershipPlans.map(plan => (
                <div key={plan.id} className="plan-card">
                  <div className="plan-header">
                    <h3>{plan.name}</h3>
                    <div className="plan-price">
                      <span className="amount">{formatCurrency(plan.price)}</span>
                      <span className="cycle">/{plan.billingCycle}</span>
                    </div>
                  </div>
                  
                  <p className="plan-description">{plan.description}</p>
                  
                  <ul className="plan-features">
                    {plan.features.map((feature, index) => (
                      <li key={index}><FaCheck /> {feature}</li>
                    ))}
                  </ul>
                  
                  <div className="plan-stats">
                    <div className="stat">
                      <FaUsers />
                      <div className="stat-content">
                        <div className="stat-value">{plan.members}</div>
                        <div className="stat-label">Members</div>
                      </div>
                    </div>
                    <div className="stat">
                      <FaChartLine />
                      <div className="stat-content">
                        <div className="stat-value">{plan.retention}%</div>
                        <div className="stat-label">Retention</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="plan-content-access">
                    <h4>Content Access:</h4>
                    <div className="content-groups">
                      {getContentGroupNames(plan.contentGroups)}
                    </div>
                  </div>
                  
                  <div className="plan-actions">
                    <button className="edit-button" onClick={() => {
                      setEditingPlan(plan);
                      setShowPlanForm(true);
                    }}>
                      <FaEdit /> Edit Plan
                    </button>
                    <button className="delete-button">
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="members-tab">
            <div className="actions-bar">
              <input type="text" placeholder="Search members..." className="search-input" />
              <div className="filters">
                <select defaultValue="">
                  <option value="">All Plans</option>
                  {membershipPlans.map(plan => (
                    <option key={plan.id} value={plan.name}>{plan.name}</option>
                  ))}
                </select>
                <select defaultValue="">
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <select defaultValue="">
                  <option value="">Payment Status</option>
                  <option value="current">Current</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>
            
            <div className="members-list">
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Membership Plan</th>
                    <th>Join Date</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th>Completed Courses</th>
                    <th>Payment Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map(member => (
                    <tr key={member.id}>
                      <td>
                        <div className="member-info">
                          <div className="member-name">{member.name}</div>
                          <div className="member-email">{member.email}</div>
                        </div>
                      </td>
                      <td>{member.membershipPlan}</td>
                      <td>{formatDate(member.joinDate)}</td>
                      <td>
                        <span className={`status-badge ${member.status}`}>
                          {member.status}
                        </span>
                      </td>
                      <td>{formatDate(member.lastLogin)}</td>
                      <td>{member.completedCourses}</td>
                      <td>
                        <span className={`status-badge ${member.paymentStatus}`}>
                          {member.paymentStatus}
                        </span>
                      </td>
                      <td className="actions">
                        <button className="icon-button" title="Edit member">
                          <FaEdit />
                        </button>
                        <button className="icon-button" title={member.status === 'active' ? 'Deactivate' : 'Activate'}>
                          {member.status === 'active' ? <FaLock /> : <FaUnlock />}
                        </button>
                        <button className="icon-button danger" title="Delete member">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Content Access Tab */}
        {activeTab === 'content' && (
          <div className="content-tab">
            <div className="actions-bar">
              <button className="add-button">
                <FaPlus /> Add Content Group
              </button>
            </div>
            
            <div className="content-groups-list">
              <table>
                <thead>
                  <tr>
                    <th>Content Group</th>
                    <th>Description</th>
                    <th>Course Count</th>
                    <th>Access Level</th>
                    <th>Available In Plans</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contentGroups.map(group => {
                    // Find which plans include this content group
                    const availablePlans = membershipPlans
                      .filter(plan => plan.contentGroups.includes(group.id))
                      .map(plan => plan.name)
                      .join(', ');
                    
                    return (
                      <tr key={group.id}>
                        <td>{group.name}</td>
                        <td>{group.description}</td>
                        <td>{group.courseCount} courses</td>
                        <td>
                          <span className={`access-level ${group.accessLevel}`}>
                            {group.accessLevel === 'basic' && <span>Basic</span>}
                            {group.accessLevel === 'premium' && <span>Premium</span>}
                            {group.accessLevel === 'pro' && <span>Pro</span>}
                          </span>
                        </td>
                        <td>{availablePlans}</td>
                        <td className="actions">
                          <button className="icon-button" title="Edit content group">
                            <FaEdit />
                          </button>
                          <button className="icon-button danger" title="Delete content group">
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            <div className="content-access-matrix">
              <h3>Content Access Matrix</h3>
              <p className="help-text">
                This matrix shows which membership plans have access to which content groups.
              </p>
              
              <div className="matrix-container">
                <table className="matrix-table">
                  <thead>
                    <tr>
                      <th>Content Group</th>
                      {membershipPlans.map(plan => (
                        <th key={plan.id}>{plan.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {contentGroups.map(group => (
                      <tr key={group.id}>
                        <td>{group.name}</td>
                        {membershipPlans.map(plan => (
                          <td key={plan.id} className="matrix-cell">
                            {plan.contentGroups.includes(group.id) ? (
                              <span className="access-granted"><FaCheck /></span>
                            ) : (
                              <span className="access-denied"><FaTimes /></span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        
        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <div className="analytics-summary">
              <div className="summary-card">
                <div className="summary-value">{analytics.totalMembers}</div>
                <div className="summary-label">Total Members</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{analytics.activeMembers}</div>
                <div className="summary-label">Active Members</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{analytics.averageRetention}%</div>
                <div className="summary-label">Avg. Retention Rate</div>
              </div>
            </div>
            
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Revenue by Plan</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {analytics.revenueByPlan?.map((item, index) => (
                      <div className="chart-item" key={index}>
                        <div className="chart-label">{item.name}</div>
                        <div className="chart-bar-container">
                          <div 
                            className="chart-bar" 
                            style={{ 
                              width: `${(item.revenue / Math.max(...analytics.revenueByPlan.map(i => i.revenue))) * 100}%` 
                            }}
                          >
                            ${item.revenue}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="analytics-card">
                <h3>Retention Rate by Plan</h3>
                <div className="chart-container">
                  <div className="bar-chart">
                    {analytics.retentionByPlan?.map((item, index) => (
                      <div className="chart-item" key={index}>
                        <div className="chart-label">{item.name}</div>
                        <div className="chart-bar-container">
                          <div 
                            className="chart-bar" 
                            style={{ 
                              width: `${item.rate}%` 
                            }}
                          >
                            {item.rate}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="analytics-card full-width">
                <h3>Member Activity Metrics</h3>
                <div className="activity-metrics">
                  <div className="metric-card">
                    <div className="metric-icon">
                      <FaCrown />
                    </div>
                    <div className="metric-value">{analytics.memberActivity?.courseCompletionRate}%</div>
                    <div className="metric-label">Course Completion Rate</div>
                  </div>
                  
                  <div className="metric-card">
                    <div className="metric-icon">
                      <FaChartLine />
                    </div>
                    <div className="metric-value">{analytics.memberActivity?.averageCoursesPerMember}</div>
                    <div className="metric-label">Avg. Courses per Member</div>
                  </div>
                  
                  <div className="metric-card">
                    <div className="metric-icon">
                      <FaCalendarAlt />
                    </div>
                    <div className="metric-value">{analytics.memberActivity?.averageLoginFrequency}</div>
                    <div className="metric-label">Avg. Logins per Week</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper component for checkmark
const FaCheck = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="1em" height="1em" fill="currentColor">
    <path d="M173.898 439.404l-166.4-166.4c-9.997-9.997-9.997-26.206 0-36.204l36.203-36.204c9.997-9.998 26.207-9.998 36.204 0L192 312.69 432.095 72.596c9.997-9.997 26.207-9.997 36.204 0l36.203 36.204c9.997 9.997 9.997 26.206 0 36.204l-294.4 294.401c-9.998 9.997-26.207 9.997-36.204-.001z" />
  </svg>
);

// Helper component for X mark
const FaTimes = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 352 512" width="1em" height="1em" fill="currentColor">
    <path d="M242.72 256l100.07-100.07c12.28-12.28 12.28-32.19 0-44.48l-22.24-22.24c-12.28-12.28-32.19-12.28-44.48 0L176 189.28 75.93 89.21c-12.28-12.28-32.19-12.28-44.48 0L9.21 111.45c-12.28 12.28-12.28 32.19 0 44.48L109.28 256 9.21 356.07c-12.28 12.28-12.28 32.19 0 44.48l22.24 22.24c12.28 12.28 32.2 12.28 44.48 0L176 322.72l100.07 100.07c12.28 12.28 32.2 12.28 44.48 0l22.24-22.24c12.28-12.28 12.28-32.19 0-44.48L242.72 256z" />
  </svg>
);

export default MembershipSite;
