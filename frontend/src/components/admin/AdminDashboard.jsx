import React, {useState, useCallback} from 'react';
import MockDataControls from './MockDataControls';
import './AdminDashboard.css';

/**
 * SaaS Admin Dashboard component
 * Includes platform administration tools and mock data controls
 */
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Tabs for the admin dashboard
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users' },
    { id: 'courses', label: 'Courses' },
    { id: 'funnels', label: 'Funnels' },
    { id: 'settings', label: 'Settings' },
    { id: 'developer', label: 'Developer Tools' }
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-sidebar">
        <div className="admin-logo">
          <h2>CourseFunnels</h2>
          <span>Admin</span>
        </div>
        
        <nav className="admin-nav">
          <ul>
            {tabs.map(tab => (
              <li 
                key={tab.id}
                className={activeTab === tab.id ? 'active' : ''}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </li>
            ))}
          </ul>
        </nav>
      </div>
      
      <div className="admin-content">
        <header className="admin-header">
          <h1>{tabs.find(tab => tab.id === activeTab)?.label}</h1>
          <div className="admin-actions">
            <button className="admin-button">Help</button>
            <div className="admin-user">
              <img src="https://picsum.photos/40" alt="Admin" />
              <span>Admin User</span>
            </div>
          </div>
        </header>
        
        <main className="admin-main">
          {activeTab === 'overview' && (
            <div className="admin-overview">
              <h2>Platform Overview</h2>
              <div className="admin-stats">
                <div className="stat-card">
                  <h3>Users</h3>
                  <p className="stat-value">1,245</p>
                  <p className="stat-change positive">+12% this month</p>
                </div>
                <div className="stat-card">
                  <h3>Courses</h3>
                  <p className="stat-value">87</p>
                  <p className="stat-change positive">+5% this month</p>
                </div>
                <div className="stat-card">
                  <h3>Revenue</h3>
                  <p className="stat-value">$24,500</p>
                  <p className="stat-change positive">+18% this month</p>
                </div>
                <div className="stat-card">
                  <h3>Conversion Rate</h3>
                  <p className="stat-value">3.2%</p>
                  <p className="stat-change negative">-0.5% this month</p>
                </div>
              </div>
              
              {/* Mock Data Controls */}
              <MockDataControls />
              
              <div className="admin-recent-activity">
                <h2>Recent Activity</h2>
                <ul className="activity-list">
                  <li>
                    <span className="activity-time">10:45 AM</span>
                    <span className="activity-description">New user registered: John Smith</span>
                  </li>
                  <li>
                    <span className="activity-time">09:30 AM</span>
                    <span className="activity-description">New course published: "Advanced React Patterns"</span>
                  </li>
                  <li>
                    <span className="activity-time">Yesterday</span>
                    <span className="activity-description">Payment processed: $199 from user #1234</span>
                  </li>
                  <li>
                    <span className="activity-time">Yesterday</span>
                    <span className="activity-description">System update completed</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
          
          {activeTab === 'developer' && (
            <div className="admin-developer-tools">
              <h2>Developer Tools</h2>
              
              <div className="developer-section">
                <h3>Mock Data Controls</h3>
                <p>
                  Control mock data settings for development and testing. 
                  Enable or disable mock data for specific features and configure simulation settings.
                </p>
                <MockDataControls />
              </div>
              
              <div className="developer-section">
                <h3>API Usage Analysis</h3>
                <p>
                  Run the API usage scanner to identify components using real API calls vs. mock data.
                  This helps ensure comprehensive mock data implementation across the platform.
                </p>
                <div className="developer-actions">
                  <button 
                    className="admin-button primary"
                    onClick={() => {
                      // In a real implementation, this would trigger the API usage scan
                      alert('API usage scan would be triggered here');
                    }}
                  >
                    Run API Usage Scan
                  </button>
                  <button className="admin-button">View Last Report</button>
                </div>
              </div>
              
              <div className="developer-section">
                <h3>Environment Settings</h3>
                <div className="environment-info">
                  <div className="info-item">
                    <strong>Environment:</strong> Development
                  </div>
                  <div className="info-item">
                    <strong>Version:</strong> 1.0.0
                  </div>
                  <div className="info-item">
                    <strong>API Base URL:</strong> /api
                  </div>
                  <div className="info-item">
                    <strong>Mock Data:</strong> Enabled
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Other tab content would go here */}
          {activeTab !== 'overview' && activeTab !== 'developer' && (
            <div className="admin-placeholder">
              <h2>{tabs.find(tab => tab.id === activeTab)?.label} content would go here</h2>
              <p>This is a placeholder for the {activeTab} tab content.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
