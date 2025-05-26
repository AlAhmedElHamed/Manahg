import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { FaUsers, FaUserPlus, FaUserEdit, FaUserMinus, FaUpload, FaDownload, FaFilter, FaSearch, FaEllipsisH, FaExchangeAlt, FaUserCog, FaCheck, FaTimes } from 'react-icons/fa';
import './TeamCollaboration.css';

const TeamCollaboration = ({ organizationId, onUserUpdate }) => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showRoleTransitionModal, setShowRoleTransitionModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkAction, setBulkAction] = useState('');
  const [roles, setRoles] = useState([]);
  
  // Fetch users and roles
  useEffect(() => {
    let isMounted = true;
    // Mock data - would be replaced with API calls
    const mockUsers = [
      {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        role: 'admin',
        status: 'active',
        lastLogin: '2025-05-20T14:30:00',
        createdAt: '2024-11-15T09:00:00',
        permissions: ['view_all', 'edit_all', 'manage_users'],
        teams: ['Marketing', 'Product']
      },
      {
        id: 2,
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        role: 'instructor',
        status: 'active',
        lastLogin: '2025-05-22T10:15:00',
        createdAt: '2025-01-10T11:30:00',
        permissions: ['view_own', 'edit_own', 'create_content'],
        teams: ['Content Creation']
      },
      {
        id: 3,
        name: 'Michael Brown',
        email: 'michael.b@example.com',
        role: 'editor',
        status: 'active',
        lastLogin: '2025-05-21T16:45:00',
        createdAt: '2025-02-05T14:00:00',
        permissions: ['view_assigned', 'edit_assigned'],
        teams: ['Content Creation', 'QA']
      },
      {
        id: 4,
        name: 'Emily Davis',
        email: 'emily.d@example.com',
        role: 'support',
        status: 'inactive',
        lastLogin: '2025-05-01T09:20:00',
        createdAt: '2025-03-12T10:00:00',
        permissions: ['view_support', 'respond_tickets'],
        teams: ['Customer Support']
      },
      {
        id: 5,
        name: 'Robert Wilson',
        email: 'robert.w@example.com',
        role: 'instructor',
        status: 'active',
        lastLogin: '2025-05-22T08:30:00',
        createdAt: '2025-01-20T13:15:00',
        permissions: ['view_own', 'edit_own', 'create_content'],
        teams: ['Content Creation']
      },
      {
        id: 6,
        name: 'Jennifer Lee',
        email: 'jennifer.l@example.com',
        role: 'marketing',
        status: 'active',
        lastLogin: '2025-05-22T11:45:00',
        createdAt: '2025-02-15T09:30:00',
        permissions: ['view_marketing', 'edit_marketing'],
        teams: ['Marketing']
      },
      {
        id: 7,
        name: 'David Miller',
        email: 'david.m@example.com',
        role: 'admin',
        status: 'active',
        lastLogin: '2025-05-21T15:20:00',
        createdAt: '2024-12-05T10:45:00',
        permissions: ['view_all', 'edit_all', 'manage_users'],
        teams: ['Product', 'Engineering']
      },
      {
        id: 8,
        name: 'Lisa Anderson',
        email: 'lisa.a@example.com',
        role: 'viewer',
        status: 'pending',
        lastLogin: null,
        createdAt: '2025-05-15T16:00:00',
        permissions: ['view_assigned'],
        teams: []
      }
    ];
    
    const mockRoles = [
      {
        id: 'admin',
        name: 'Administrator',
        description: 'Full system access and user management',
        permissions: ['view_all', 'edit_all', 'manage_users', 'manage_settings'],
        userCount: 2
      },
      {
        id: 'instructor',
        name: 'Instructor',
        description: 'Create and manage courses and content',
        permissions: ['view_own', 'edit_own', 'create_content', 'manage_students'],
        userCount: 2
      },
      {
        id: 'editor',
        name: 'Content Editor',
        description: 'Edit and review course content',
        permissions: ['view_assigned', 'edit_assigned'],
        userCount: 1
      },
      {
        id: 'support',
        name: 'Support Agent',
        description: 'Handle customer support requests',
        permissions: ['view_support', 'respond_tickets'],
        userCount: 1
      },
      {
        id: 'marketing',
        name: 'Marketing Specialist',
        description: 'Manage marketing campaigns and materials',
        permissions: ['view_marketing', 'edit_marketing'],
        userCount: 1
      },
      {
        id: 'viewer',
        name: 'Viewer',
        description: 'View-only access to assigned content',
        permissions: ['view_assigned'],
        userCount: 1
      }
    ];
    
    if (isMounted) {
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setRoles(mockRoles);
    }
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, []);
  
  // Filter users based on search term and role filter
  useEffect(() => {
    let isMounted = true;
    let filtered = [...users];
    
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }
    
    if (isMounted) {
      setFilteredUsers(filtered);
    }
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [searchTerm, filterRole, users]);
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Get role name by ID
  const getRoleName = (roleId) => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.name : roleId;
  };
  
  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'status-badge active';
      case 'inactive':
        return 'status-badge inactive';
      case 'pending':
        return 'status-badge pending';
      default:
        return 'status-badge';
    }
  };
  
  // Toggle user selection for bulk actions
  const toggleUserSelection = (userId) => {
    setSelectedUsers(prevSelected => {
      if (prevSelected.includes(userId)) {
        return prevSelected.filter(id => id !== userId);
      } else {
        return [...prevSelected, userId];
      }
    });
  };
  
  // Select/deselect all users
  const toggleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };
  
  // Handle bulk action
  const handleBulkAction = () => {
    if (!bulkAction || selectedUsers.length === 0) return;
    
    switch (bulkAction) {
      case 'activate':
        setUsers(prevUsers => 
          prevUsers.map(user => 
            selectedUsers.includes(user.id) 
              ? { ...user, status: 'active' }
              : user
          )
        );
        break;
      case 'deactivate':
        setUsers(prevUsers => 
          prevUsers.map(user => 
            selectedUsers.includes(user.id) 
              ? { ...user, status: 'inactive' }
              : user
          )
        );
        break;
      case 'delete':
        setUsers(prevUsers => 
          prevUsers.filter(user => !selectedUsers.includes(user.id))
        );
        break;
      default:
        break;
    }
    
    setSelectedUsers([]);
    setBulkAction('');
  };
  
  // Open role transition modal
  const openRoleTransitionModal = (user) => {
    setSelectedUser(user);
    setShowRoleTransitionModal(true);
  };
  
  // Handle role transition
  const handleRoleTransition = (newRole) => {
    if (!selectedUser) return;
    
    setUsers(prevUsers => 
      prevUsers.map(user => 
        user.id === selectedUser.id 
          ? { 
              ...user, 
              role: newRole,
              permissions: roles.find(r => r.id === newRole)?.permissions || user.permissions
            }
          : user
      )
    );
    
    setShowRoleTransitionModal(false);
    setSelectedUser(null);
  };
  
  // Render add user modal
  const renderAddUserModal = () => (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Add New Team Member</h3>
          <button className="close-button" onClick={() => setShowAddUserModal(false)}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" placeholder="e.g., John Smith" />
          </div>
          
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="e.g., john.smith@example.com" />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Role</label>
              <select>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Status</label>
              <select>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending Invitation</option>
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label>Teams</label>
            <div className="checkbox-group">
              <div className="checkbox-item">
                <input type="checkbox" id="team-marketing" />
                <label htmlFor="team-marketing">Marketing</label>
              </div>
              <div className="checkbox-item">
                <input type="checkbox" id="team-product" />
                <label htmlFor="team-product">Product</label>
              </div>
              <div className="checkbox-item">
                <input type="checkbox" id="team-content" />
                <label htmlFor="team-content">Content Creation</label>
              </div>
              <div className="checkbox-item">
                <input type="checkbox" id="team-support" />
                <label htmlFor="team-support">Customer Support</label>
              </div>
              <div className="checkbox-item">
                <input type="checkbox" id="team-engineering" />
                <label htmlFor="team-engineering">Engineering</label>
              </div>
              <div className="checkbox-item">
                <input type="checkbox" id="team-qa" />
                <label htmlFor="team-qa">QA</label>
              </div>
            </div>
          </div>
          
          <div className="form-group">
            <label>Send Welcome Email</label>
            <div className="toggle-switch">
              <input type="checkbox" id="send-welcome" defaultChecked />
              <label htmlFor="send-welcome"></label>
            </div>
            <span className="toggle-label">Yes, send an invitation email</span>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            type="button" 
            className="cancel-button"
            onClick={() => setShowAddUserModal(false)}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="action-button"
            onClick={() => setShowAddUserModal(false)}
          >
            Add Team Member
          </button>
        </div>
      </div>
    </div>
  );
  
  // Render role transition modal
  const renderRoleTransitionModal = () => {
    if (!selectedUser) return null;
    
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>Change User Role</h3>
            <button className="close-button" onClick={() => setShowRoleTransitionModal(false)}>×</button>
          </div>
          
          <div className="modal-body">
            <div className="user-info">
              <div className="user-name">{selectedUser.name}</div>
              <div className="user-email">{selectedUser.email}</div>
              <div className="current-role">
                Current Role: <span>{getRoleName(selectedUser.role)}</span>
              </div>
            </div>
            
            <div className="form-group">
              <label>New Role</label>
              <select defaultValue={selectedUser.role}>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            
            <div className="role-transition-info">
              <h4>Role Transition Process</h4>
              <ol>
                <li>User will be notified of their role change via email</li>
                <li>Permissions will be updated immediately</li>
                <li>Access to previous role resources will expire in 7 days</li>
                <li>Training materials for the new role will be shared automatically</li>
              </ol>
            </div>
            
            <div className="form-group">
              <label>Transition Message (Optional)</label>
              <textarea 
                placeholder="Add a personal message explaining the role change..."
                rows="3"
              ></textarea>
            </div>
            
            <div className="form-group">
              <label>Schedule Transition</label>
              <div className="radio-group">
                <div className="radio-item">
                  <input type="radio" id="immediate" name="schedule" defaultChecked />
                  <label htmlFor="immediate">Immediate</label>
                </div>
                <div className="radio-item">
                  <input type="radio" id="scheduled" name="schedule" />
                  <label htmlFor="scheduled">Scheduled</label>
                </div>
              </div>
            </div>
            
            <div className="form-group">
              <label>Transition Date</label>
              <input type="date" disabled />
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => setShowRoleTransitionModal(false)}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="action-button"
              onClick={() => handleRoleTransition('instructor')}
            >
              Change Role
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  // Render bulk import modal
  const renderBulkImportModal = () => (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Bulk Import Users</h3>
          <button className="close-button" onClick={() => setShowBulkImportModal(false)}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="import-instructions">
            <h4>Instructions</h4>
            <ol>
              <li>Download the template CSV file</li>
              <li>Fill in user details following the template format</li>
              <li>Upload the completed CSV file</li>
              <li>Review and confirm the import</li>
            </ol>
          </div>
          
          <div className="template-download">
            <button className="download-button">
              <FaDownload /> Download Template
            </button>
          </div>
          
          <div className="file-upload-container">
            <div className="file-upload">
              <input type="file" id="csv-upload" accept=".csv" />
              <label htmlFor="csv-upload">
                <FaUpload /> Choose CSV File
              </label>
              <span className="file-name">No file chosen</span>
            </div>
          </div>
          
          <div className="import-options">
            <h4>Import Options</h4>
            
            <div className="form-group">
              <label>Default Role for New Users</label>
              <select>
                <option value="">-- Select Role --</option>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Default Status</label>
              <select>
                <option value="pending">Pending Invitation</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Send Welcome Emails</label>
              <div className="toggle-switch">
                <input type="checkbox" id="bulk-welcome" defaultChecked />
                <label htmlFor="bulk-welcome"></label>
              </div>
              <span className="toggle-label">Yes, send invitation emails to all imported users</span>
            </div>
            
            <div className="form-group">
              <label>On Duplicate Email</label>
              <select>
                <option value="skip">Skip (Do not import)</option>
                <option value="update">Update Existing User</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            type="button" 
            className="cancel-button"
            onClick={() => setShowBulkImportModal(false)}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="action-button"
            onClick={() => setShowBulkImportModal(false)}
          >
            Import Users
          </button>
        </div>
      </div>
    </div>
  );
  
  return (
    <div className="team-collaboration">
      <div className="team-header">
        <h2>Team Collaboration</h2>
      </div>
      
      <div className="team-actions">
        <div className="search-filter">
          <div className="search-box">
            <FaSearch />
            <input 
              type="text" 
              placeholder="Search team members..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filter-select">
            <FaFilter />
            <select 
              value={filterRole} 
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Roles</option>
              {roles.map(role => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="action-buttons">
          <button 
            className="action-button"
            onClick={() => setShowAddUserModal(true)}
          >
            <FaUserPlus /> Add User
          </button>
          <button 
            className="action-button"
            onClick={() => setShowBulkImportModal(true)}
          >
            <FaUpload /> Bulk Import
          </button>
        </div>
      </div>
      
      {selectedUsers.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">{selectedUsers.length} users selected</span>
          <div className="bulk-action-select">
            <select 
              value={bulkAction} 
              onChange={(e) => setBulkAction(e.target.value)}
            >
              <option value="">Bulk Actions</option>
              <option value="activate">Activate</option>
              <option value="deactivate">Deactivate</option>
              <option value="delete">Delete</option>
            </select>
            <button 
              className="apply-button"
              onClick={handleBulkAction}
              disabled={!bulkAction}
            >
              Apply
            </button>
          </div>
        </div>
      )}
      
      <div className="team-table-container">
        <table className="team-table">
          <thead>
            <tr>
              <th>
                <input 
                  type="checkbox" 
                  checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                  onChange={toggleSelectAll}
                />
              </th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Teams</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <input 
                    type="checkbox" 
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => toggleUserSelection(user.id)}
                  />
                </td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{getRoleName(user.role)}</td>
                <td>
                  <span className={getStatusBadgeClass(user.status)}>
                    {user.status === 'active' ? <FaCheck /> : 
                     user.status === 'inactive' ? <FaTimes /> : '?'}
                    {user.status}
                  </span>
                </td>
                <td>
                  <div className="teams-list">
                    {user.teams.length > 0 ? 
                      user.teams.map((team, index) => (
                        <span key={index} className="team-badge">{team}</span>
                      )) : 
                      <span className="no-teams">No teams</span>
                    }
                  </div>
                </td>
                <td>{formatDate(user.lastLogin)}</td>
                <td>
                  <div className="row-actions">
                    <button 
                      className="icon-button" 
                      title="Edit User"
                    >
                      <FaUserEdit />
                    </button>
                    <button 
                      className="icon-button" 
                      title="Change Role"
                      onClick={() => openRoleTransitionModal(user)}
                    >
                      <FaExchangeAlt />
                    </button>
                    <button 
                      className="icon-button" 
                      title="Manage Permissions"
                    >
                      <FaUserCog />
                    </button>
                    <div className="dropdown">
                      <button className="icon-button dropdown-toggle">
                        <FaEllipsisH />
                      </button>
                      <div className="dropdown-menu">
                        <button className="dropdown-item">View Profile</button>
                        <button className="dropdown-item">Reset Password</button>
                        {user.status === 'active' ? (
                          <button className="dropdown-item">Deactivate</button>
                        ) : (
                          <button className="dropdown-item">Activate</button>
                        )}
                        <button className="dropdown-item danger">Delete</button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredUsers.length === 0 && (
          <div className="no-results">
            <p>No team members found matching your criteria.</p>
          </div>
        )}
      </div>
      
      {showAddUserModal && renderAddUserModal()}
      {showRoleTransitionModal && renderRoleTransitionModal()}
      {showBulkImportModal && renderBulkImportModal()}
    </div>
  );
};

// PropTypes validation
TeamCollaboration.propTypes = {
  organizationId: PropTypes.string,
  onUserUpdate: PropTypes.func
};

// Default props
TeamCollaboration.defaultProps = {
  organizationId: '',
  onUserUpdate: null
};

export default TeamCollaboration;
