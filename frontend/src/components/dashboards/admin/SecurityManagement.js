import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { 
  FaUsersCog, 
  FaClipboardList, 
  FaShieldAlt, 
  FaSignOutAlt, 
  FaPlus, 
  FaTrash, 
  FaEdit, 
  FaSearch,
  FaExclamationTriangle,
  FaCheck,
  FaLock,
  FaUnlock
} from 'react-icons/fa';
import './SecurityManagement.css';

const SecurityManagement = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('permissions');
  const [loading, setLoading] = useState(true);
  
  // State for permissions management
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [permissionFilter, setPermissionFilter] = useState('');
  
  // State for security logs
  const [securityLogs, setSecurityLogs] = useState([]);
  const [logFilter, setLogFilter] = useState('all');
  const [logDateRange, setLogDateRange] = useState({ start: '', end: '' });
  
  // State for 2FA management
  const [twoFactorSettings, setTwoFactorSettings] = useState({
    enforceForAdmins: true,
    enforceForInstructors: false,
    enforceForStudents: false,
    allowedMethods: ['app', 'sms', 'email'],
    graceLoginCount: 3,
    rememberDeviceDays: 30
  });
  
  // State for session management
  const [activeSessions, setActiveSessions] = useState([]);
  const [sessionFilter, setSessionFilter] = useState('all');
  
  // Fetch security data
  useEffect(() => {
    const fetchSecurityData = async () => {
      try {
        setLoading(true);
        
        // API calls to fetch security data
        const permissionsResponse = await fetch('/api/security/permissions');
        const rolesResponse = await fetch('/api/security/roles');
        const logsResponse = await fetch('/api/security/logs');
        const twoFactorResponse = await fetch('/api/security/two-factor');
        const sessionsResponse = await fetch('/api/security/sessions');
        
        if (!permissionsResponse.ok || !rolesResponse.ok || !logsResponse.ok || 
            !twoFactorResponse.ok || !sessionsResponse.ok) {
          throw new Error('Failed to fetch security data');
        }
        
        const permissionsData = await permissionsResponse.json();
        const rolesData = await rolesResponse.json();
        const logsData = await logsResponse.json();
        const twoFactorData = await twoFactorResponse.json();
        const sessionsData = await sessionsResponse.json();
        
        setPermissions(permissionsData);
        setRoles(rolesData);
        if (rolesData.length > 0) {
          setSelectedRole(rolesData[0]);
        }
        setSecurityLogs(logsData);
        setTwoFactorSettings(twoFactorData);
        setActiveSessions(sessionsData);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching security data:', error);
        toast.error(t('admin.security.fetchError', { error: error.message }));
        setLoading(false);
        
        // Fallback to mock data if API calls fail
        const mockPermissions = [
          { id: 1, name: 'view_courses', description: 'View all courses', category: 'courses' },
          { id: 2, name: 'edit_courses', description: 'Edit course details', category: 'courses' },
          { id: 3, name: 'delete_courses', description: 'Delete courses', category: 'courses' },
          { id: 4, name: 'create_courses', description: 'Create new courses', category: 'courses' },
          { id: 5, name: 'view_users', description: 'View all users', category: 'users' },
          { id: 6, name: 'edit_users', description: 'Edit user details', category: 'users' },
          { id: 7, name: 'delete_users', description: 'Delete users', category: 'users' },
          { id: 8, name: 'create_users', description: 'Create new users', category: 'users' },
          { id: 9, name: 'view_payments', description: 'View payment information', category: 'payments' },
          { id: 10, name: 'process_refunds', description: 'Process refund requests', category: 'payments' },
          { id: 11, name: 'view_analytics', description: 'View platform analytics', category: 'analytics' },
          { id: 12, name: 'export_data', description: 'Export platform data', category: 'analytics' },
          { id: 13, name: 'manage_settings', description: 'Manage platform settings', category: 'settings' },
          { id: 14, name: 'manage_integrations', description: 'Manage third-party integrations', category: 'integrations' },
          { id: 15, name: 'view_logs', description: 'View system logs', category: 'system' }
        ];
        
        const mockRoles = [
          { 
            id: 1, 
            name: 'Administrator', 
            description: 'Full access to all system features',
            permissions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
            userCount: 5
          },
          { 
            id: 2, 
            name: 'Instructor', 
            description: 'Manage courses and related content',
            permissions: [1, 2, 4, 5],
            userCount: 28
          },
          { 
            id: 3, 
            name: 'Student', 
            description: 'Access learning materials',
            permissions: [1],
            userCount: 1240
          },
          { 
            id: 4, 
            name: 'Support Staff', 
            description: 'Handle customer support tasks',
            permissions: [1, 5, 9, 11],
            userCount: 12
          },
          { 
            id: 5, 
            name: 'Content Moderator', 
            description: 'Review and moderate content',
            permissions: [1, 2, 5, 15],
            userCount: 8
          }
        ];
        
        const mockLogs = [
          { id: 1, type: 'login', user: 'admin@example.com', ip: '192.168.1.1', timestamp: '2025-05-22T10:30:00Z', details: 'Successful login', severity: 'info' },
          { id: 2, type: 'permission_change', user: 'admin@example.com', ip: '192.168.1.1', timestamp: '2025-05-22T11:15:00Z', details: 'Changed permissions for role: Instructor', severity: 'warning' },
          { id: 3, type: 'failed_login', user: 'user@example.com', ip: '192.168.1.2', timestamp: '2025-05-22T12:45:00Z', details: 'Failed login attempt (3rd attempt)', severity: 'warning' },
          { id: 4, type: 'account_locked', user: 'user@example.com', ip: '192.168.1.2', timestamp: '2025-05-22T12:46:00Z', details: 'Account locked due to multiple failed login attempts', severity: 'alert' },
          { id: 5, type: 'role_created', user: 'admin@example.com', ip: '192.168.1.1', timestamp: '2025-05-21T09:30:00Z', details: 'Created new role: Content Moderator', severity: 'info' },
          { id: 6, type: 'user_created', user: 'admin@example.com', ip: '192.168.1.1', timestamp: '2025-05-21T14:20:00Z', details: 'Created new user: moderator@example.com', severity: 'info' },
          { id: 7, type: 'settings_changed', user: 'admin@example.com', ip: '192.168.1.1', timestamp: '2025-05-20T16:45:00Z', details: 'Changed 2FA settings', severity: 'warning' },
          { id: 8, type: 'api_key_created', user: 'admin@example.com', ip: '192.168.1.1', timestamp: '2025-05-20T11:10:00Z', details: 'Generated new API key', severity: 'warning' },
          { id: 9, type: 'suspicious_activity', user: 'instructor@example.com', ip: '203.0.113.1', timestamp: '2025-05-19T22:30:00Z', details: 'Login from unusual location', severity: 'alert' },
          { id: 10, type: 'password_reset', user: 'student@example.com', ip: '192.168.1.5', timestamp: '2025-05-19T08:15:00Z', details: 'Password reset requested', severity: 'info' }
        ];
        
        const mockTwoFactorSettings = {
          enforceForAdmins: true,
          enforceForInstructors: false,
          enforceForStudents: false,
          allowedMethods: ['app', 'sms', 'email'],
          graceLoginCount: 3,
          rememberDeviceDays: 30
        };
        
        const mockSessions = [
          { id: 1, user: 'admin@example.com', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', ip: '192.168.1.1', location: 'New York, USA', startTime: '2025-05-22T10:30:00Z', lastActivity: '2025-05-22T14:45:00Z', device: 'Desktop - Windows', status: 'active' },
          { id: 2, user: 'admin@example.com', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X)', ip: '192.168.1.10', location: 'New York, USA', startTime: '2025-05-22T09:15:00Z', lastActivity: '2025-05-22T09:30:00Z', device: 'Mobile - iOS', status: 'inactive' },
          { id: 3, user: 'instructor@example.com', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', ip: '192.168.2.1', location: 'Boston, USA', startTime: '2025-05-22T11:00:00Z', lastActivity: '2025-05-22T14:30:00Z', device: 'Desktop - macOS', status: 'active' },
          { id: 4, user: 'support@example.com', userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', ip: '192.168.3.1', location: 'Chicago, USA', startTime: '2025-05-22T08:45:00Z', lastActivity: '2025-05-22T14:40:00Z', device: 'Desktop - Linux', status: 'active' },
          { id: 5, user: 'student@example.com', userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-G998B)', ip: '192.168.4.1', location: 'Los Angeles, USA', startTime: '2025-05-22T12:30:00Z', lastActivity: '2025-05-22T13:15:00Z', device: 'Mobile - Android', status: 'active' },
          { id: 6, user: 'student@example.com', userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_6 like Mac OS X)', ip: '192.168.4.2', location: 'Los Angeles, USA', startTime: '2025-05-21T18:20:00Z', lastActivity: '2025-05-21T19:45:00Z', device: 'Tablet - iPadOS', status: 'expired' },
          { id: 7, user: 'instructor@example.com', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', ip: '203.0.113.1', location: 'Tokyo, Japan', startTime: '2025-05-19T22:30:00Z', lastActivity: '2025-05-19T23:00:00Z', device: 'Desktop - Windows', status: 'suspicious' }
        ];
        
        setPermissions(mockPermissions);
        setRoles(mockRoles);
        if (mockRoles.length > 0) {
          setSelectedRole(mockRoles[0]);
        }
        setSecurityLogs(mockLogs);
        setTwoFactorSettings(mockTwoFactorSettings);
        setActiveSessions(mockSessions);
      }
    };
    
    fetchSecurityData();
  }, [t]);
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  // Filter permissions based on search term
  const filteredPermissions = permissions.filter(permission => 
    permission.name.includes(permissionFilter) || 
    permission.description.toLowerCase().includes(permissionFilter.toLowerCase()) ||
    permission.category.toLowerCase().includes(permissionFilter.toLowerCase())
  );
  
  // Group permissions by category
  const permissionsByCategory = filteredPermissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {});
  
  // Filter logs based on selected filter and date range
  const filteredLogs = securityLogs.filter(log => {
    const matchesType = logFilter === 'all' || log.type === logFilter;
    
    if (!logDateRange.start && !logDateRange.end) {
      return matchesType;
    }
    
    const logDate = new Date(log.timestamp);
    const startDate = logDateRange.start ? new Date(logDateRange.start) : null;
    const endDate = logDateRange.end ? new Date(logDateRange.end) : null;
    
    if (startDate && endDate) {
      return matchesType && logDate >= startDate && logDate <= endDate;
    } else if (startDate) {
      return matchesType && logDate >= startDate;
    } else if (endDate) {
      return matchesType && logDate <= endDate;
    }
    
    return matchesType;
  });
  
  // Filter sessions based on selected filter
  const filteredSessions = activeSessions.filter(session => {
    if (sessionFilter === 'all') return true;
    return session.status === sessionFilter;
  });
  
  // Toggle permission for a role
  const togglePermission = async (permissionId) => {
    if (!selectedRole) return;
    
    try {
      const hasPermission = selectedRole.permissions.includes(permissionId);
      const updatedPermissions = hasPermission 
        ? selectedRole.permissions.filter(id => id !== permissionId)
        : [...selectedRole.permissions, permissionId];
      
      // API call to update role permissions
      const response = await fetch(`/api/security/roles/${selectedRole.id}/permissions`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ permissions: updatedPermissions })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update role permissions');
      }
      
      // Update local state
      setRoles(prevRoles => 
        prevRoles.map(role => 
          role.id === selectedRole.id 
            ? { ...role, permissions: updatedPermissions } 
            : role
        )
      );
      
      setSelectedRole({ ...selectedRole, permissions: updatedPermissions });
      
      toast.success(t('admin.security.permissionsUpdated'));
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast.error(t('admin.security.permissionUpdateError', { error: error.message }));
    }
  };
  
  // Update 2FA settings
  const updateTwoFactorSettings = async (key, value) => {
    try {
      // Update local state immediately for responsive UI
      setTwoFactorSettings(prev => ({
        ...prev,
        [key]: value
      }));
      
      // API call to update 2FA settings
      const response = await fetch('/api/security/two-factor', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ [key]: value })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update 2FA settings');
      }
      
      toast.success(t('admin.security.twoFactorUpdated'));
    } catch (error) {
      console.error('Error updating 2FA settings:', error);
      toast.error(t('admin.security.twoFactorUpdateError', { error: error.message }));
      
      // Revert the change in case of error
      const response = await fetch('/api/security/two-factor');
      if (response.ok) {
        const twoFactorData = await response.json();
        setTwoFactorSettings(twoFactorData);
      }
    }
  };
  
  // Terminate a session
  const terminateSession = async (sessionId) => {
    try {
      // API call to terminate session
      const response = await fetch(`/api/security/sessions/${sessionId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to terminate session');
      }
      
      // Update local state
      setActiveSessions(prevSessions => 
        prevSessions.map(session => 
          session.id === sessionId 
            ? { ...session, status: 'terminated' } 
            : session
        )
      );
      
      toast.success(t('admin.security.sessionTerminated'));
    } catch (error) {
      console.error('Error terminating session:', error);
      toast.error(t('admin.security.terminateSessionError', { error: error.message }));
    }
  };
  
  // Render permissions management tab
  const renderPermissionsManagement = () => {
    return (
      <div className="permissions-management">
        <div className="roles-sidebar">
          <h3>{t('admin.security.roles')}</h3>
          <div className="roles-list">
            {roles.map(role => (
              <div 
                key={role.id} 
                className={`role-item ${selectedRole && selectedRole.id === role.id ? 'active' : ''}`}
                onClick={() => setSelectedRole(role)}
              >
                <div className="role-name">{role.name}</div>
                <div className="role-user-count">{role.userCount} {t('admin.security.users')}</div>
              </div>
            ))}
          </div>
          <button className="add-role-btn">
            <FaPlus /> {t('admin.security.addRole')}
          </button>
        </div>
        
        <div className="permissions-content">
          {selectedRole ? (
            <>
              <div className="role-header">
                <div>
                  <h3>{selectedRole.name}</h3>
                  <p className="role-description">{selectedRole.description}</p>
                </div>
                <div className="role-actions">
                  <button className="edit-role-btn">
                    <FaEdit /> {t('admin.security.editRole')}
                  </button>
                  <button className="delete-role-btn">
                    <FaTrash /> {t('admin.security.deleteRole')}
                  </button>
                </div>
              </div>
              
              <div className="permissions-search">
                <div className="search-input">
                  <FaSearch />
                  <input 
                    type="text" 
                    placeholder={t('admin.security.searchPermissions')} 
                    value={permissionFilter}
                    onChange={(e) => setPermissionFilter(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="permissions-list">
                {Object.keys(permissionsByCategory).length === 0 ? (
                  <div className="empty-state">
                    <p>{t('admin.security.noPermissionsFound')}</p>
                  </div>
                ) : (
                  Object.entries(permissionsByCategory).map(([category, categoryPermissions]) => (
                    <div key={category} className="permission-category">
                      <h4 className="category-name">{category.charAt(0).toUpperCase() + category.slice(1)}</h4>
                      
                      <div className="category-permissions">
                        {categoryPermissions.map(permission => (
                          <div key={permission.id} className="permission-item">
                            <div className="permission-info">
                              <div className="permission-name">{permission.name}</div>
                              <div className="permission-description">{permission.description}</div>
                            </div>
                            <div className="permission-toggle">
                              <label className="toggle-switch">
                                <input 
                                  type="checkbox" 
                                  checked={selectedRole.permissions.includes(permission.id)} 
                                  onChange={() => togglePermission(permission.id)}
                                />
                                <span className="toggle-slider"></span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>{t('admin.security.selectRolePrompt')}</p>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  return (
    <div className="security-management">
      <div className="security-management-header">
        <h2>{t('admin.security.title')}</h2>
        <p>{t('admin.security.subtitle')}</p>
      </div>
      
      <div className="security-management-tabs">
        <button 
          className={`tab-btn ${activeTab === 'permissions' ? 'active' : ''}`}
          onClick={() => handleTabChange('permissions')}
        >
          <span className="tab-icon"><FaUsersCog /></span>
          <span className="tab-label">{t('admin.security.permissionsRoles')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => handleTabChange('logs')}
        >
          <span className="tab-icon"><FaClipboardList /></span>
          <span className="tab-label">{t('admin.security.securityLogs')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'twoFactor' ? 'active' : ''}`}
          onClick={() => handleTabChange('twoFactor')}
        >
          <span className="tab-icon"><FaShieldAlt /></span>
          <span className="tab-label">{t('admin.security.twoFactorAuth')}</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'sessions' ? 'active' : ''}`}
          onClick={() => handleTabChange('sessions')}
        >
          <span className="tab-icon"><FaSignOutAlt /></span>
          <span className="tab-label">{t('admin.security.sessionManagement')}</span>
        </button>
      </div>
      
      <div className="security-management-content">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>{t('admin.security.loading')}</p>
          </div>
        ) : (
          <>
            {activeTab === 'permissions' && renderPermissionsManagement()}
            
            {activeTab === 'logs' && (
              <div className="security-logs">
                <div className="logs-filters">
                  <div className="filter-group">
                    <label>{t('admin.security.filterByType')}:</label>
                    <select 
                      value={logFilter} 
                      onChange={(e) => setLogFilter(e.target.value)}
                    >
                      <option value="all">{t('admin.security.all')}</option>
                      <option value="login">{t('admin.security.login')}</option>
                      <option value="failed_login">{t('admin.security.failedLogin')}</option>
                      <option value="permission_change">{t('admin.security.permissionChange')}</option>
                      <option value="role_created">{t('admin.security.roleCreated')}</option>
                      <option value="user_created">{t('admin.security.userCreated')}</option>
                      <option value="settings_changed">{t('admin.security.settingsChanged')}</option>
                      <option value="api_key_created">{t('admin.security.apiKeyCreated')}</option>
                      <option value="suspicious_activity">{t('admin.security.suspiciousActivity')}</option>
                      <option value="account_locked">{t('admin.security.accountLocked')}</option>
                      <option value="password_reset">{t('admin.security.passwordReset')}</option>
                    </select>
                  </div>
                  
                  <div className="date-range">
                    <div className="date-input">
                      <label>{t('admin.security.startDate')}:</label>
                      <input 
                        type="date" 
                        value={logDateRange.start}
                        onChange={(e) => setLogDateRange({...logDateRange, start: e.target.value})}
                      />
                    </div>
                    <div className="date-input">
                      <label>{t('admin.security.endDate')}:</label>
                      <input 
                        type="date" 
                        value={logDateRange.end}
                        onChange={(e) => setLogDateRange({...logDateRange, end: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <button className="export-btn">
                    {t('admin.security.exportLogs')}
                  </button>
                </div>
                
                {filteredLogs.length === 0 ? (
                  <div className="empty-state">
                    <p>{t('admin.security.noLogsFound')}</p>
                  </div>
                ) : (
                  <div className="logs-table">
                    <table>
                      <thead>
                        <tr>
                          <th>{t('admin.security.timestamp')}</th>
                          <th>{t('admin.security.type')}</th>
                          <th>{t('admin.security.user')}</th>
                          <th>{t('admin.security.ipAddress')}</th>
                          <th>{t('admin.security.details')}</th>
                          <th>{t('admin.security.severity')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLogs.map(log => (
                          <tr key={log.id} className={`log-row severity-${log.severity}`}>
                            <td>{new Date(log.timestamp).toLocaleString()}</td>
                            <td>{t(`admin.security.logType.${log.type}`)}</td>
                            <td>{log.user}</td>
                            <td>{log.ip}</td>
                            <td>{log.details}</td>
                            <td>
                              <span className={`severity-badge ${log.severity}`}>
                                {log.severity === 'alert' && <FaExclamationTriangle />}
                                {log.severity === 'warning' && <FaExclamationTriangle />}
                                {log.severity === 'info' && <FaCheck />}
                                {t(`admin.security.severity.${log.severity}`)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                
                <div className="logs-summary">
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.totalLogs')}</div>
                    <div className="summary-value">{securityLogs.length}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.alertCount')}</div>
                    <div className="summary-value">{securityLogs.filter(log => log.severity === 'alert').length}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.warningCount')}</div>
                    <div className="summary-value">{securityLogs.filter(log => log.severity === 'warning').length}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.failedLoginCount')}</div>
                    <div className="summary-value">{securityLogs.filter(log => log.type === 'failed_login').length}</div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'twoFactor' && (
              <div className="two-factor-management">
                <div className="two-factor-section">
                  <h3>{t('admin.security.twoFactorSettings')}</h3>
                  
                  <div className="settings-options">
                    <div className="setting-option">
                      <div className="option-label">
                        <span>{t('admin.security.enforceForAdmins')}</span>
                        <div className="option-description">{t('admin.security.enforceForAdminsDesc')}</div>
                      </div>
                      <div className="option-control">
                        <label className="toggle-switch">
                          <input 
                            type="checkbox" 
                            checked={twoFactorSettings.enforceForAdmins} 
                            onChange={() => updateTwoFactorSettings('enforceForAdmins', !twoFactorSettings.enforceForAdmins)}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                    
                    <div className="setting-option">
                      <div className="option-label">
                        <span>{t('admin.security.enforceForInstructors')}</span>
                        <div className="option-description">{t('admin.security.enforceForInstructorsDesc')}</div>
                      </div>
                      <div className="option-control">
                        <label className="toggle-switch">
                          <input 
                            type="checkbox" 
                            checked={twoFactorSettings.enforceForInstructors} 
                            onChange={() => updateTwoFactorSettings('enforceForInstructors', !twoFactorSettings.enforceForInstructors)}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                    
                    <div className="setting-option">
                      <div className="option-label">
                        <span>{t('admin.security.enforceForStudents')}</span>
                        <div className="option-description">{t('admin.security.enforceForStudentsDesc')}</div>
                      </div>
                      <div className="option-control">
                        <label className="toggle-switch">
                          <input 
                            type="checkbox" 
                            checked={twoFactorSettings.enforceForStudents} 
                            onChange={() => updateTwoFactorSettings('enforceForStudents', !twoFactorSettings.enforceForStudents)}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="two-factor-section">
                  <h3>{t('admin.security.allowedMethods')}</h3>
                  
                  <div className="methods-grid">
                    <div className="method-option">
                      <label className="checkbox-label">
                        <input 
                          type="checkbox" 
                          checked={twoFactorSettings.allowedMethods.includes('app')} 
                          onChange={() => {
                            const updatedMethods = twoFactorSettings.allowedMethods.includes('app')
                              ? twoFactorSettings.allowedMethods.filter(m => m !== 'app')
                              : [...twoFactorSettings.allowedMethods, 'app'];
                            updateTwoFactorSettings('allowedMethods', updatedMethods);
                          }}
                        />
                        <span>{t('admin.security.authenticatorApp')}</span>
                      </label>
                    </div>
                    
                    <div className="method-option">
                      <label className="checkbox-label">
                        <input 
                          type="checkbox" 
                          checked={twoFactorSettings.allowedMethods.includes('sms')} 
                          onChange={() => {
                            const updatedMethods = twoFactorSettings.allowedMethods.includes('sms')
                              ? twoFactorSettings.allowedMethods.filter(m => m !== 'sms')
                              : [...twoFactorSettings.allowedMethods, 'sms'];
                            updateTwoFactorSettings('allowedMethods', updatedMethods);
                          }}
                        />
                        <span>{t('admin.security.smsAuthentication')}</span>
                      </label>
                    </div>
                    
                    <div className="method-option">
                      <label className="checkbox-label">
                        <input 
                          type="checkbox" 
                          checked={twoFactorSettings.allowedMethods.includes('email')} 
                          onChange={() => {
                            const updatedMethods = twoFactorSettings.allowedMethods.includes('email')
                              ? twoFactorSettings.allowedMethods.filter(m => m !== 'email')
                              : [...twoFactorSettings.allowedMethods, 'email'];
                            updateTwoFactorSettings('allowedMethods', updatedMethods);
                          }}
                        />
                        <span>{t('admin.security.emailAuthentication')}</span>
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="two-factor-section">
                  <h3>{t('admin.security.additionalSettings')}</h3>
                  
                  <div className="settings-options">
                    <div className="setting-option">
                      <div className="option-label">
                        <span>{t('admin.security.graceLoginCount')}</span>
                        <div className="option-description">{t('admin.security.graceLoginCountDesc')}</div>
                      </div>
                      <div className="option-control number-control">
                        <input 
                          type="number" 
                          min="0" 
                          max="10" 
                          value={twoFactorSettings.graceLoginCount} 
                          onChange={(e) => updateTwoFactorSettings('graceLoginCount', parseInt(e.target.value))}
                        />
                        <span className="unit">{t('admin.security.logins')}</span>
                      </div>
                    </div>
                    
                    <div className="setting-option">
                      <div className="option-label">
                        <span>{t('admin.security.rememberDeviceDays')}</span>
                        <div className="option-description">{t('admin.security.rememberDeviceDaysDesc')}</div>
                      </div>
                      <div className="option-control number-control">
                        <input 
                          type="number" 
                          min="0" 
                          max="90" 
                          value={twoFactorSettings.rememberDeviceDays} 
                          onChange={(e) => updateTwoFactorSettings('rememberDeviceDays', parseInt(e.target.value))}
                        />
                        <span className="unit">{t('admin.security.days')}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="two-factor-actions">
                  <button className="reset-defaults-btn">
                    {t('admin.security.resetToDefaults')}
                  </button>
                  <button className="force-reset-btn">
                    {t('admin.security.forceResetForAll')}
                  </button>
                </div>
              </div>
            )}
            
            {activeTab === 'sessions' && (
              <div className="session-management">
                <div className="sessions-filters">
                  <div className="filter-group">
                    <label>{t('admin.security.filterByStatus')}:</label>
                    <select 
                      value={sessionFilter} 
                      onChange={(e) => setSessionFilter(e.target.value)}
                    >
                      <option value="all">{t('admin.security.all')}</option>
                      <option value="active">{t('admin.security.active')}</option>
                      <option value="inactive">{t('admin.security.inactive')}</option>
                      <option value="expired">{t('admin.security.expired')}</option>
                      <option value="suspicious">{t('admin.security.suspicious')}</option>
                      <option value="terminated">{t('admin.security.terminated')}</option>
                    </select>
                  </div>
                  
                  <div className="search-input">
                    <FaSearch />
                    <input 
                      type="text" 
                      placeholder={t('admin.security.searchByUser')} 
                    />
                  </div>
                  
                  <button className="terminate-all-btn">
                    {t('admin.security.terminateAllInactive')}
                  </button>
                </div>
                
                {filteredSessions.length === 0 ? (
                  <div className="empty-state">
                    <p>{t('admin.security.noSessionsFound')}</p>
                  </div>
                ) : (
                  <div className="sessions-list">
                    {filteredSessions.map(session => (
                      <div key={session.id} className={`session-item status-${session.status}`}>
                        <div className="session-header">
                          <div className="session-user">{session.user}</div>
                          <div className="session-status">
                            {session.status === 'active' && <FaCheck className="status-icon active" />}
                            {session.status === 'suspicious' && <FaExclamationTriangle className="status-icon suspicious" />}
                            {session.status === 'inactive' && <FaLock className="status-icon inactive" />}
                            {(session.status === 'expired' || session.status === 'terminated') && <FaUnlock className="status-icon expired" />}
                            {t(`admin.security.status.${session.status}`)}
                          </div>
                        </div>
                        
                        <div className="session-details">
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.security.device')}:</span>
                            <span className="detail-value">{session.device}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.security.location')}:</span>
                            <span className="detail-value">{session.location}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.security.ipAddress')}:</span>
                            <span className="detail-value">{session.ip}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.security.startTime')}:</span>
                            <span className="detail-value">{new Date(session.startTime).toLocaleString()}</span>
                          </div>
                          <div className="detail-item">
                            <span className="detail-label">{t('admin.security.lastActivity')}:</span>
                            <span className="detail-value">{new Date(session.lastActivity).toLocaleString()}</span>
                          </div>
                        </div>
                        
                        <div className="session-actions">
                          {session.status !== 'terminated' && session.status !== 'expired' && (
                            <button 
                              className="terminate-btn"
                              onClick={() => terminateSession(session.id)}
                            >
                              {t('admin.security.terminateSession')}
                            </button>
                          )}
                          <button className="view-details-btn">
                            {t('admin.security.viewDetails')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="sessions-summary">
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.activeSessions')}</div>
                    <div className="summary-value">{activeSessions.filter(s => s.status === 'active').length}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.suspiciousSessions')}</div>
                    <div className="summary-value">{activeSessions.filter(s => s.status === 'suspicious').length}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-title">{t('admin.security.inactiveSessions')}</div>
                    <div className="summary-value">{activeSessions.filter(s => s.status === 'inactive').length}</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SecurityManagement;
