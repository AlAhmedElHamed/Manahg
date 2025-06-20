import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { FaPlus, FaEdit, FaTrash, FaLock, FaUnlock, FaUserShield, FaUsers, FaUserCog, FaHistory, FaDownload } from 'react-icons/fa';
import './UserManagement.css';
 


const UserManagement = ({ organizationId, onUserUpdate, onRoleUpdate }) => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [editingUser, setEditingUser] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedRole, setSelectedRole] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  
const handleUserSubmit = useCallback((e) => { {
    e.preventDefault();
    // Logic to save user
    setShowUserForm(false);
    setEditingUser(null);
  }, []);// Fetch users, roles, permissions, and audit logs
  useEffect(() => {
    let isMounted = true;
    // Mocconst mockUsers = mockData.UserManagement_mockUsers;
        peconst mockRoles = mockData.UserManagement_mockRoles;rs'],
     const mockPermissions = mockData.UserManagement_mockPermissions;n',
       const mockAuditLogs = mockData.UserManagement_mockAuditLogs;'Performed full system backup'
      }
    ];
    
    if (isMounted) {
      setUsers(mockUsers);
      setRoles(mockRoles);
      setPermissions(mockPermissions);
      setAuditLogs(mockAuditLogs);
    }
    
    // Cleanup function to prevent memory leaks
    return () => {
      isMounted = false;
    };
  }, []);
  
  // Filter users based on search term and selected role
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    
    return matchesSearch && matchesRole;
  });
  
  // Handle user form submission
  
  
  // Handle role form submission
  const handleRoleSubmit = (e) => {
    e.preventDefault();
    // Logic to save role
    setShowRoleForm(false);
    setEditingRole(null);
  };
  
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
  
  // Get permission categories
  const permissionCategories = [...new Set(permissions.map(p => p.category))];
  
  return (
    <div className="user-management">
      <div className="user-management-header">
        <h2>User Management</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'users' ? 'active' : ''} 
            onClick={() => setActiveTab('users')}
          >
            <FaUsers /> Users
          </button>
          <button 
            className={activeTab === 'roles' ? 'active' : ''} 
            onClick={() => setActiveTab('roles')}
          >
            <FaUserShield /> Roles & Permissions
          </button>
          <button 
            className={activeTab === 'audit' ? 'active' : ''} 
            onClick={() => setActiveTab('audit')}
          >
            <FaHistory /> Audit Logs
          </button>
        </div>
      </div>
      
      <div className="user-management-content">
        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="users-tab">
            <div className="actions-bar">
              <div className="search-filter">
                <input 
                  type="text" 
                  placeholder="Search users..." 
                  className="search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select 
                  value={selectedRole} 
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="all">All Roles</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.name}>{role.name}</option>
                  ))}
                </select>
              </div>
              <button className="add-button" onClick={() => {
                setEditingUser(null);
                setShowUserForm(true);
              }}>
                <FaPlus /> Add User
              </button>
            </div>
            
            {showUserForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
                  <form onSubmit={handleUserSubmit}>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Full Name</label>
                        <input 
                          type="text" 
                          defaultValue={editingUser?.name || ''} 
                          required 
                        />
                      </div>
                      <div className="form-group">
                        <label>Email</label>
                        <input 
                          type="email" 
                          defaultValue={editingUser?.email || ''} 
                          required 
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Role</label>
                        <select defaultValue={editingUser?.role || ''}>
                          {roles.map(role => (
                            <option key={role.id} value={role.name}>{role.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Department</label>
                        <input 
                          type="text" 
                          defaultValue={editingUser?.department || ''} 
                        />
                      </div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="active-status"
                        defaultChecked={editingUser ? editingUser.status === 'active' : true}
                      />
                      <label htmlFor="active-status">Active Account</label>
                    </div>
                    
                    {!editingUser && (
                      <div className="form-group">
                        <label>Send Welcome Email</label>
                        <div className="checkbox">
                          <input type="checkbox" id="send-email" defaultChecked={true} />
                          <label htmlFor="send-email">
                            Send an email with login instructions
                          </label>
                        </div>
                      </div>
                    )}
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowUserForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingUser ? 'Update User' : 'Add User'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="users-list">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id}>
                      <td>
                        <div className="user-info">
                          <div className="user-name">{user.name}</div>
                          <div className="user-email">{user.email}</div>
                        </div>
                      </td>
                      <td>
                        <span className={`role-badge ${user.role.toLowerCase().replace(' ', '-')}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{user.department}</td>
                      <td>
                        <span className={`status-badge ${user.status}`}>
                          {user.status}
                        </span>
                      </td>
                      <td>{formatDate(user.lastLogin)}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td className="actions">
                        <button className="icon-button" title="Edit user" onClick={() => {
                          setEditingUser(user);
                          setShowUserForm(true);
                        }}>
                          <FaEdit />
                        </button>
                        <button 
                          className="icon-button" 
                          title={user.status === 'active' ? 'Deactivate' : 'Activate'}
                        >
                          {user.status === 'active' ? <FaLock /> : <FaUnlock />}
                        </button>
                        <button className="icon-button danger" title="Delete user">
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="bulk-actions">
              <h4>Bulk Actions</h4>
              <div className="bulk-action-buttons">
                <button>
                  <FaUserCog /> Change Role
                </button>
                <button>
                  <FaLock /> Deactivate Selected
                </button>
                <button>
                  <FaUnlock /> Activate Selected
                </button>
                <button className="danger">
                  <FaTrash /> Delete Selected
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Roles & Permissions Tab */}
        {activeTab === 'roles' && (
          <div className="roles-tab">
            <div className="roles-permissions-container">
              <div className="roles-section">
                <div className="section-header">
                  <h3>Roles</h3>
                  <button className="add-button" onClick={() => {
                    setEditingRole(null);
                    setShowRoleForm(true);
                  }}>
                    <FaPlus /> Create Role
                  </button>
                </div>
                
                {showRoleForm && (
                  <div className="modal-overlay">
                    <div className="modal-content">
                      <h3>{editingRole ? 'Edit Role' : 'Create New Role'}</h3>
                      <form onSubmit={handleRoleSubmit}>
                        <div className="form-group">
                          <label>Role Name</label>
                          <input 
                            type="text" 
                            defaultValue={editingRole?.name || ''} 
                            required 
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>Description</label>
                          <textarea 
                            rows="2"
                            defaultValue={editingRole?.description || ''}
                            required
                          ></textarea>
                        </div>
                        
                        <div className="form-group">
                          <label>Permissions</label>
                          {permissionCategories.map(category => (
                            <div key={category} className="permission-category">
                              <h4>{category}</h4>
                              <div className="checkbox-group">
                                {permissions
                                  .filter(p => p.category === category)
                                  .map(permission => (
                                    <div key={permission.id} className="checkbox">
                                      <input 
                                        type="checkbox"
                                        id={`perm-${permission.id}`}
                                        defaultChecked={
                                          editingRole?.permissions.includes(permission.id) || false
                                        }
                                      />
                                      <label htmlFor={`perm-${permission.id}`} title={permission.description}>
                                        {permission.name}
                                      </label>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <div className="form-actions">
                          <button type="button" onClick={() => setShowRoleForm(false)}>
                            Cancel
                          </button>
                          <button type="submit" className="primary">
                            {editingRole ? 'Update Role' : 'Create Role'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
                
                <div className="roles-list">
                  {roles.map(role => (
                    <div key={role.id} className="role-card">
                      <div className="role-header">
                        <h4>{role.name}</h4>
                        {role.isSystem && <span className="system-badge">System</span>}
                      </div>
                      <p className="role-description">{role.description}</p>
                      <div className="role-stats">
                        <div className="role-users">
                          <FaUsers /> {role.userCount} users
                        </div>
                        <div className="role-permissions-count">
                          {role.permissions.includes('all') 
                            ? 'All permissions' 
                            : `${role.permissions.length} permissions`}
                        </div>
                      </div>
                      <div className="role-actions">
                        <button 
                          className="edit-button" 
                          onClick={() => {
                            setEditingRole(role);
                            setShowRoleForm(true);
                          }}
                          disabled={role.isSystem}
                        >
                          <FaEdit /> {role.isSystem ? 'View' : 'Edit'}
                        </button>
                        {!role.isSystem && (
                          <button className="delete-button">
                            <FaTrash /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="permissions-section">
                <div className="section-header">
                  <h3>Permission Templates</h3>
                  <button className="add-button">
                    <FaPlus /> Create Template
                  </button>
                </div>
                
                <div className="templates-list">
                  <div className="template-card">
                    <h4>Content Creator</h4>
                    <p>Standard permissions for content creation and management</p>
                    <div className="template-permissions">
                      <span className="permission-pill">view_content</span>
                      <span className="permission-pill">edit_content</span>
                      <span className="permission-pill">publish_content</span>
                    </div>
                    <div className="template-actions">
                      <button>Apply to Role</button>
                      <button><FaEdit /></button>
                      <button><FaTrash /></button>
                    </div>
                  </div>
                  
                  <div className="template-card">
                    <h4>Support Agent</h4>
                    <p>Permissions for customer support and ticket management</p>
                    <div className="template-permissions">
                      <span className="permission-pill">view_tickets</span>
                      <span className="permission-pill">respond_tickets</span>
                      <span className="permission-pill">view_customers</span>
                    </div>
                    <div className="template-actions">
                      <button>Apply to Role</button>
                      <button><FaEdit /></button>
                      <button><FaTrash /></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Audit Logs Tab */}
        {activeTab === 'audit' && (
          <div className="audit-tab">
            <div className="actions-bar">
              <div className="search-filter">
                <input type="text" placeholder="Search audit logs..." className="search-input" />
                <select>
                  <option value="all">All Actions</option>
                  <option value="user_create">User Create</option>
                  <option value="user_update">User Update</option>
                  <option value="user_deactivate">User Deactivate</option>
                  <option value="role_update">Role Update</option>
                  <option value="system_backup">System Backup</option>
                </select>
                <input type="date" className="date-filter" />
              </div>
              <div className="export-actions">
                <button className="export-button">
                  <FaDownload /> Export Logs
                </button>
              </div>
            </div>
            
            <div className="audit-logs-list">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>IP Address</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => (
                    <tr key={log.id}>
                      <td>{formatDate(log.timestamp)}</td>
                      <td>{log.userName}</td>
                      <td>
                        <span className={`action-badge ${log.action}`}>
                          {log.action.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{log.resource}</td>
                      <td>{log.ipAddress}</td>
                      <td>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="compliance-tools">
              <h4>Compliance & Data Tools</h4>
              <div className="compliance-actions">
                <button>
                  <FaDownload /> Export All Data
                </button>
                <button>
                  Generate Compliance Report
                </button>
                <button>
                  Schedule Automated Backup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// PropTypes validation
UserManagement.propTypes = {
  organizationId: PropTypes.string,
  onUserUpdate: PropTypes.func,
  onRoleUpdate: PropTypes.func
};

// Default props
UserManagement.defaultProps = {
  organizationId: '',
  onUserUpdate: null,
  onRoleUpdate: null
};

export default UserManagement;
