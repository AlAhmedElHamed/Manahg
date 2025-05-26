import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaKey, FaEye, FaEyeSlash, FaHistory, FaExclamationTriangle, FaCheck, FaChartLine } from 'react-icons/fa';
import './APIManagement.css';

const APIManagement = () => {
  const [activeTab, setActiveTab] = useState('keys');
  const [apiKeys, setApiKeys] = useState([]);
  const [showCreateKeyForm, setShowCreateKeyForm] = useState(false);
  const [showKeyDetails, setShowKeyDetails] = useState(null);
  const [usageStats, setUsageStats] = useState({});
  const [rateLimits, setRateLimits] = useState([]);
  const [editingRateLimit, setEditingRateLimit] = useState(null);
  const [showRateLimitForm, setShowRateLimitForm] = useState(false);
  
  // Fetch API keys, usage stats, and rate limits
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockApiKeys = [
      {
        id: 'api_key_1',
        name: 'Production API Key',
        key: 'pk_live_5f7e8d9c3b2a1f6e0d4c8b7a',
        created: '2025-01-15T10:30:00',
        lastUsed: '2025-05-22T14:45:00',
        status: 'active',
        permissions: ['read', 'write'],
        ipRestrictions: ['192.168.1.100', '192.168.1.101'],
        requestCount: 15782,
        endpoints: {
          '/api/courses': 4231,
          '/api/users': 3654,
          '/api/analytics': 2897,
          '/api/content': 5000
        }
      },
      {
        id: 'api_key_2',
        name: 'Test Environment',
        key: 'pk_test_3a2b1c4d5e6f7g8h9i0j',
        created: '2025-02-10T09:15:00',
        lastUsed: '2025-05-21T11:20:00',
        status: 'active',
        permissions: ['read'],
        ipRestrictions: [],
        requestCount: 5421,
        endpoints: {
          '/api/courses': 1245,
          '/api/users': 987,
          '/api/analytics': 1789,
          '/api/content': 1400
        }
      },
      {
        id: 'api_key_3',
        name: 'Partner Integration',
        key: 'pk_partner_9i8h7g6f5e4d3c2b1a',
        created: '2025-03-05T14:20:00',
        lastUsed: '2025-04-15T16:30:00',
        status: 'revoked',
        permissions: ['read', 'write'],
        ipRestrictions: ['203.0.113.10'],
        requestCount: 3254,
        endpoints: {
          '/api/courses': 987,
          '/api/users': 654,
          '/api/analytics': 432,
          '/api/content': 1181
        }
      }
    ];
    
    const mockUsageStats = {
      totalRequests: 24457,
      requestsToday: 1243,
      averageResponseTime: 187, // ms
      errorRate: 1.2, // percentage
      topEndpoints: [
        { endpoint: '/api/content', count: 7581 },
        { endpoint: '/api/courses', count: 6463 },
        { endpoint: '/api/users', count: 5295 },
        { endpoint: '/api/analytics', count: 5118 }
      ],
      requestsOverTime: [
        { date: '2025-05-16', count: 1102 },
        { date: '2025-05-17', count: 998 },
        { date: '2025-05-18', count: 876 },
        { date: '2025-05-19', count: 1243 },
        { date: '2025-05-20', count: 1321 },
        { date: '2025-05-21', count: 1187 },
        { date: '2025-05-22', count: 1243 }
      ]
    };
    
    const mockRateLimits = [
      {
        id: 1,
        name: 'Default',
        requestsPerMinute: 60,
        burstLimit: 100,
        applyTo: 'all',
        isDefault: true
      },
      {
        id: 2,
        name: 'Premium Tier',
        requestsPerMinute: 120,
        burstLimit: 200,
        applyTo: 'role:premium',
        isDefault: false
      },
      {
        id: 3,
        name: 'Partner Access',
        requestsPerMinute: 180,
        burstLimit: 300,
        applyTo: 'role:partner',
        isDefault: false
      },
      {
        id: 4,
        name: 'Analytics Endpoints',
        requestsPerMinute: 30,
        burstLimit: 50,
        applyTo: 'endpoint:/api/analytics/*',
        isDefault: false
      }
    ];
    
    setApiKeys(mockApiKeys);
    setUsageStats(mockUsageStats);
    setRateLimits(mockRateLimits);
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
  
  // Handle create key form submission
  const handleCreateKey = (e) => {
    e.preventDefault();
    // Logic to create new API key
    setShowCreateKeyForm(false);
  };
  
  // Handle rate limit form submission
  const handleRateLimitSubmit = (e) => {
    e.preventDefault();
    // Logic to save rate limit
    setShowRateLimitForm(false);
    setEditingRateLimit(null);
  };
  
  // Toggle key visibility
  const toggleKeyVisibility = (keyId) => {
    if (showKeyDetails === keyId) {
      setShowKeyDetails(null);
    } else {
      setShowKeyDetails(keyId);
    }
  };
  
  // Mask API key
  const maskApiKey = (key) => {
    return key.substring(0, 8) + '••••••••••••••••' + key.substring(key.length - 4);
  };
  
  return (
    <div className="api-management">
      <div className="api-management-header">
        <h2>API Management</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'keys' ? 'active' : ''} 
            onClick={() => setActiveTab('keys')}
          >
            <FaKey /> API Keys
          </button>
          <button 
            className={activeTab === 'usage' ? 'active' : ''} 
            onClick={() => setActiveTab('usage')}
          >
            <FaChartLine /> Usage & Analytics
          </button>
          <button 
            className={activeTab === 'limits' ? 'active' : ''} 
            onClick={() => setActiveTab('limits')}
          >
            <FaExclamationTriangle /> Rate Limits
          </button>
        </div>
      </div>
      
      <div className="api-management-content">
        {/* API Keys Tab */}
        {activeTab === 'keys' && (
          <div className="keys-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => setShowCreateKeyForm(true)}>
                <FaPlus /> Create API Key
              </button>
            </div>
            
            {showCreateKeyForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>Create New API Key</h3>
                  <form onSubmit={handleCreateKey}>
                    <div className="form-group">
                      <label>Key Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g., Production API Key" 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Permissions</label>
                      <div className="checkbox-group">
                        <div className="checkbox">
                          <input type="checkbox" id="perm-read" defaultChecked={true} />
                          <label htmlFor="perm-read">Read</label>
                        </div>
                        <div className="checkbox">
                          <input type="checkbox" id="perm-write" />
                          <label htmlFor="perm-write">Write</label>
                        </div>
                        <div className="checkbox">
                          <input type="checkbox" id="perm-delete" />
                          <label htmlFor="perm-delete">Delete</label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>IP Restrictions (Optional)</label>
                      <textarea 
                        placeholder="Enter IP addresses, one per line"
                        rows="3"
                      ></textarea>
                      <div className="help-text">
                        Leave blank to allow access from any IP address
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Expiration</label>
                      <select defaultValue="never">
                        <option value="never">Never</option>
                        <option value="30days">30 Days</option>
                        <option value="90days">90 Days</option>
                        <option value="1year">1 Year</option>
                        <option value="custom">Custom Date</option>
                      </select>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowCreateKeyForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        Create API Key
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="api-keys-list">
              {apiKeys.map(apiKey => (
                <div key={apiKey.id} className={`api-key-card ${apiKey.status}`}>
                  <div className="key-header">
                    <div className="key-name">
                      <h3>{apiKey.name}</h3>
                      <span className={`status-badge ${apiKey.status}`}>
                        {apiKey.status}
                      </span>
                    </div>
                    <div className="key-actions">
                      <button 
                        className="icon-button" 
                        title={showKeyDetails === apiKey.id ? "Hide key" : "Show key"}
                        onClick={() => toggleKeyVisibility(apiKey.id)}
                      >
                        {showKeyDetails === apiKey.id ? <FaEyeSlash /> : <FaEye />}
                      </button>
                      {apiKey.status === 'active' && (
                        <button className="icon-button danger" title="Revoke key">
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="key-content">
                    <div className="key-value">
                      <span className="key-label">API Key:</span>
                      <code>
                        {showKeyDetails === apiKey.id ? apiKey.key : maskApiKey(apiKey.key)}
                      </code>
                      {showKeyDetails === apiKey.id && (
                        <button className="copy-button">Copy</button>
                      )}
                    </div>
                    
                    <div className="key-details">
                      <div className="detail-item">
                        <span className="detail-label">Created:</span>
                        <span className="detail-value">{formatDate(apiKey.created)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Last Used:</span>
                        <span className="detail-value">{formatDate(apiKey.lastUsed)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Permissions:</span>
                        <span className="detail-value">
                          {apiKey.permissions.map(perm => (
                            <span key={perm} className="permission-badge">{perm}</span>
                          ))}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">IP Restrictions:</span>
                        <span className="detail-value">
                          {apiKey.ipRestrictions.length > 0 
                            ? apiKey.ipRestrictions.join(', ') 
                            : 'None (all IPs allowed)'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="key-usage">
                    <h4>Usage Statistics</h4>
                    <div className="usage-stats">
                      <div className="stat-item">
                        <span className="stat-value">{apiKey.requestCount.toLocaleString()}</span>
                        <span className="stat-label">Total Requests</span>
                      </div>
                      
                      <div className="endpoint-usage">
                        <h5>Top Endpoints</h5>
                        <div className="endpoint-list">
                          {Object.entries(apiKey.endpoints).map(([endpoint, count], index) => (
                            <div key={index} className="endpoint-item">
                              <span className="endpoint-name">{endpoint}</span>
                              <span className="endpoint-count">{count.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Usage & Analytics Tab */}
        {activeTab === 'usage' && (
          <div className="usage-tab">
            <div className="usage-summary">
              <div className="summary-card">
                <div className="summary-value">{usageStats.totalRequests?.toLocaleString()}</div>
                <div className="summary-label">Total Requests</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{usageStats.requestsToday?.toLocaleString()}</div>
                <div className="summary-label">Requests Today</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{usageStats.averageResponseTime} ms</div>
                <div className="summary-label">Avg. Response Time</div>
              </div>
              
              <div className="summary-card">
                <div className="summary-value">{usageStats.errorRate}%</div>
                <div className="summary-label">Error Rate</div>
              </div>
            </div>
            
            <div className="usage-charts">
              <div className="chart-card">
                <h3>API Requests Over Time</h3>
                <div className="time-series-chart">
                  {usageStats.requestsOverTime?.map((day, index) => (
                    <div key={index} className="chart-bar-container">
                      <div className="chart-day">{day.date.split('-')[2]}</div>
                      <div 
                        className="chart-bar" 
                        style={{ 
                          height: `${(day.count / Math.max(...usageStats.requestsOverTime.map(d => d.count))) * 100}%` 
                        }}
                      >
                        <div className="chart-tooltip">{day.count} requests</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="chart-legend">
                  <div className="legend-item">Last 7 days</div>
                </div>
              </div>
              
              <div className="chart-card">
                <h3>Top Endpoints</h3>
                <div className="endpoints-chart">
                  {usageStats.topEndpoints?.map((endpoint, index) => (
                    <div key={index} className="chart-item">
                      <div className="chart-label">{endpoint.endpoint}</div>
                      <div className="chart-bar-container">
                        <div 
                          className="chart-bar" 
                          style={{ 
                            width: `${(endpoint.count / Math.max(...usageStats.topEndpoints.map(e => e.count))) * 100}%` 
                          }}
                        >
                          {endpoint.count.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="usage-details">
              <h3>API Usage Details</h3>
              <p className="help-text">
                Detailed analytics about API usage, performance, and errors.
              </p>
              
              <div className="details-tabs">
                <button className="active">By Endpoint</button>
                <button>By API Key</button>
                <button>By IP Address</button>
                <button>Errors</button>
              </div>
              
              <div className="details-content">
                <table>
                  <thead>
                    <tr>
                      <th>Endpoint</th>
                      <th>Requests</th>
                      <th>Avg. Response Time</th>
                      <th>Error Rate</th>
                      <th>Last Called</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>/api/content</td>
                      <td>7,581</td>
                      <td>156 ms</td>
                      <td>0.8%</td>
                      <td>2 minutes ago</td>
                    </tr>
                    <tr>
                      <td>/api/courses</td>
                      <td>6,463</td>
                      <td>187 ms</td>
                      <td>1.2%</td>
                      <td>5 minutes ago</td>
                    </tr>
                    <tr>
                      <td>/api/users</td>
                      <td>5,295</td>
                      <td>210 ms</td>
                      <td>1.5%</td>
                      <td>8 minutes ago</td>
                    </tr>
                    <tr>
                      <td>/api/analytics</td>
                      <td>5,118</td>
                      <td>245 ms</td>
                      <td>1.9%</td>
                      <td>12 minutes ago</td>
                    </tr>
                    <tr>
                      <td>/api/webhooks</td>
                      <td>3,421</td>
                      <td>132 ms</td>
                      <td>0.6%</td>
                      <td>15 minutes ago</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        
        {/* Rate Limits Tab */}
        {activeTab === 'limits' && (
          <div className="limits-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingRateLimit(null);
                setShowRateLimitForm(true);
              }}>
                <FaPlus /> Add Rate Limit
              </button>
            </div>
            
            {showRateLimitForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingRateLimit ? 'Edit Rate Limit' : 'Add Rate Limit'}</h3>
                  <form onSubmit={handleRateLimitSubmit}>
                    <div className="form-group">
                      <label>Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingRateLimit?.name || ''} 
                        placeholder="e.g., Premium Tier" 
                        required 
                      />
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Requests Per Minute</label>
                        <input 
                          type="number" 
                          min="1"
                          defaultValue={editingRateLimit?.requestsPerMinute || 60} 
                          required 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Burst Limit</label>
                        <input 
                          type="number" 
                          min="1"
                          defaultValue={editingRateLimit?.burstLimit || 100} 
                          required 
                        />
                        <div className="help-text">
                          Maximum number of requests allowed in a short burst
                        </div>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Apply To</label>
                      <select defaultValue={editingRateLimit?.applyTo || 'all'}>
                        <option value="all">All Requests</option>
                        <option value="role:premium">Premium Tier Users</option>
                        <option value="role:partner">Partner Users</option>
                        <option value="endpoint:/api/analytics/*">Analytics Endpoints</option>
                        <option value="custom">Custom Rule</option>
                      </select>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="default-limit"
                        defaultChecked={editingRateLimit?.isDefault || false}
                      />
                      <label htmlFor="default-limit">
                        Set as default rate limit
                      </label>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowRateLimitForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingRateLimit ? 'Update Rate Limit' : 'Add Rate Limit'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="rate-limits-list">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Requests Per Minute</th>
                    <th>Burst Limit</th>
                    <th>Applied To</th>
                    <th>Default</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rateLimits.map(limit => (
                    <tr key={limit.id}>
                      <td>{limit.name}</td>
                      <td>{limit.requestsPerMinute}</td>
                      <td>{limit.burstLimit}</td>
                      <td>
                        <span className="apply-to-badge">
                          {limit.applyTo === 'all' 
                            ? 'All Requests' 
                            : limit.applyTo}
                        </span>
                      </td>
                      <td>
                        {limit.isDefault ? (
                          <span className="default-badge">
                            <FaCheck /> Default
                          </span>
                        ) : '—'}
                      </td>
                      <td className="actions">
                        <button 
                          className="icon-button" 
                          title="Edit rate limit"
                          onClick={() => {
                            setEditingRateLimit(limit);
                            setShowRateLimitForm(true);
                          }}
                        >
                          <FaEdit />
                        </button>
                        <button 
                          className="icon-button danger" 
                          title="Delete rate limit"
                          disabled={limit.isDefault}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="rate-limit-docs">
              <h3>About Rate Limiting</h3>
              <p>
                Rate limits help protect your API from abuse and ensure fair usage across all integrations.
                When a client exceeds the rate limit, they will receive a 429 Too Many Requests response.
              </p>
              
              <h4>Rate Limit Headers</h4>
              <div className="code-block">
                <code>
                  X-RateLimit-Limit: 60<br />
                  X-RateLimit-Remaining: 56<br />
                  X-RateLimit-Reset: 1621875140
                </code>
              </div>
              
              <h4>Best Practices</h4>
              <ul>
                <li>Implement exponential backoff in your clients</li>
                <li>Cache responses when appropriate</li>
                <li>Use bulk endpoints for multiple operations</li>
                <li>Monitor your usage to avoid hitting limits</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default APIManagement;
