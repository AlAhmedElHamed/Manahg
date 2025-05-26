import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { 
  FaUserShield, 
  FaSave, 
  FaPlus, 
  FaTrash, 
  FaEdit, 
  FaCheck, 
  FaTimes, 
  FaSearch,
  FaExclamationTriangle,
  FaClone,
  FaUsers
} from 'react-icons/fa';
import './RolePermissions.css';

const RolePermissions = ({ organizationId, onPermissionUpdate }) => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [permissionGroups, setPermissionGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editedRole, setEditedRole] = useState(null);
  const [permissionTemplates, setPermissionTemplates] = useState([]);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  // State for new features
  const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
  const [newRoleData, setNewRoleData] = useState({ name: '', description: '', permissions: [] });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [transitionData, setTransitionData] = useState({ sourceRole: null, targetRole: null, users: [] });
  const [showBulkUserModal, setShowBulkUserModal] = useState(false);
  const [bulkUserData, setBulkUserData] = useState({ role: null, action: 'add', users: [] });

  // Fetch roles and permissions
  useEffect(() => {
    let isMounted = true;
    
    const fetchRolesAndPermissions = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Mock data
        const mockRoles = [
          {
            id: 'admin',
            name: 'Administrator',
            description: 'Full access to all features and settings',
            isSystem: true,
            permissions: ['*'],
            users: 3
          },
          {
            id: 'super_admin',
            name: 'Super Administrator',
            description: 'Extended privileges including system configuration',
            isSystem: true,
            permissions: ['*', 'system.*'],
            users: 1
          },
          {
            id: 'instructor',
            name: 'Instructor',
            description: 'Create and manage courses and content',
            isSystem: true,
            permissions: [
              'courses.view', 'courses.create', 'courses.edit', 'courses.delete',
              'content.view', 'content.create', 'content.edit', 'content.delete',
              'students.view', 'analytics.view'
            ],
            users: 12
          },
          {
            id: 'student',
            name: 'Student',
            description: 'Access purchased courses and content',
            isSystem: true,
            permissions: ['courses.enrolled.view', 'content.enrolled.view', 'profile.edit'],
            users: 1458
          },
          {
            id: 'affiliate',
            name: 'Affiliate',
            description: 'Promote courses and track commissions',
            isSystem: true,
            permissions: [
              'affiliate.dashboard.view', 'affiliate.links.create', 
              'affiliate.stats.view', 'affiliate.payouts.view'
            ],
            users: 87
          },
          {
            id: 'content_manager',
            name: 'Content Manager',
            description: 'Manage course content but cannot create courses',
            isSystem: false,
            permissions: [
              'courses.view', 'content.view', 'content.create', 
              'content.edit', 'content.delete'
            ],
            users: 5
          },
          {
            id: 'support_agent',
            name: 'Support Agent',
            description: 'Handle student inquiries and issues',
            isSystem: false,
            permissions: [
              'students.view', 'courses.view', 'content.view', 
              'support.tickets.view', 'support.tickets.respond'
            ],
            users: 8
          }
        ];
        
        const mockPermissionGroups = [
          {
            id: 'courses',
            name: 'Courses',
            permissions: [
              { id: 'courses.view', name: 'View Courses', description: 'View course listings and details' },
              { id: 'courses.create', name: 'Create Courses', description: 'Create new courses' },
              { id: 'courses.edit', name: 'Edit Courses', description: 'Edit existing courses' },
              { id: 'courses.delete', name: 'Delete Courses', description: 'Delete courses' },
              { id: 'courses.publish', name: 'Publish Courses', description: 'Publish courses to make them available' },
              { id: 'courses.enrolled.view', name: 'View Enrolled Courses', description: 'View courses the user is enrolled in' }
            ]
          },
          {
            id: 'content',
            name: 'Content',
            permissions: [
              { id: 'content.view', name: 'View Content', description: 'View course content' },
              { id: 'content.create', name: 'Create Content', description: 'Create new content' },
              { id: 'content.edit', name: 'Edit Content', description: 'Edit existing content' },
              { id: 'content.delete', name: 'Delete Content', description: 'Delete content' },
              { id: 'content.enrolled.view', name: 'View Enrolled Content', description: 'View content in enrolled courses' }
            ]
          },
          {
            id: 'students',
            name: 'Students',
            permissions: [
              { id: 'students.view', name: 'View Students', description: 'View student information' },
              { id: 'students.create', name: 'Add Students', description: 'Add new students' },
              { id: 'students.edit', name: 'Edit Students', description: 'Edit student information' },
              { id: 'students.delete', name: 'Delete Students', description: 'Delete students' },
              { id: 'students.enroll', name: 'Enroll Students', description: 'Enroll students in courses' },
              { id: 'students.unenroll', name: 'Unenroll Students', description: 'Remove students from courses' }
            ]
          },
          {
            id: 'analytics',
            name: 'Analytics',
            permissions: [
              { id: 'analytics.view', name: 'View Analytics', description: 'View analytics and reports' },
              { id: 'analytics.export', name: 'Export Analytics', description: 'Export analytics data' },
              { id: 'analytics.advanced', name: 'Advanced Analytics', description: 'Access advanced analytics features' }
            ]
          },
          {
            id: 'settings',
            name: 'Settings',
            permissions: [
              { id: 'settings.view', name: 'View Settings', description: 'View system settings' },
              { id: 'settings.edit', name: 'Edit Settings', description: 'Edit system settings' },
              { id: 'settings.users.manage', name: 'Manage Users', description: 'Manage user accounts' },
              { id: 'settings.roles.manage', name: 'Manage Roles', description: 'Manage roles and permissions' }
            ]
          },
          {
            id: 'affiliate',
            name: 'Affiliate',
            permissions: [
              { id: 'affiliate.dashboard.view', name: 'View Affiliate Dashboard', description: 'Access affiliate dashboard' },
              { id: 'affiliate.links.create', name: 'Create Affiliate Links', description: 'Create affiliate tracking links' },
              { id: 'affiliate.stats.view', name: 'View Affiliate Stats', description: 'View affiliate performance statistics' },
              { id: 'affiliate.payouts.view', name: 'View Affiliate Payouts', description: 'View affiliate payout information' }
            ]
          },
          {
            id: 'support',
            name: 'Support',
            permissions: [
              { id: 'support.tickets.view', name: 'View Support Tickets', description: 'View support tickets' },
              { id: 'support.tickets.create', name: 'Create Support Tickets', description: 'Create new support tickets' },
              { id: 'support.tickets.respond', name: 'Respond to Tickets', description: 'Respond to support tickets' },
              { id: 'support.tickets.close', name: 'Close Support Tickets', description: 'Close support tickets' },
              { id: 'support.tickets.assign', name: 'Assign Support Tickets', description: 'Assign tickets to support agents' }
            ]
          },
          {
            id: 'system',
            name: 'System',
            permissions: [
              { id: 'system.logs.view', name: 'View System Logs', description: 'View system logs' },
              { id: 'system.backup', name: 'Backup System', description: 'Create system backups' },
              { id: 'system.restore', name: 'Restore System', description: 'Restore system from backups' },
              { id: 'system.maintenance', name: 'System Maintenance', description: 'Perform system maintenance tasks' }
            ]
          }
        ];
        
        const mockTemplates = [
          {
            id: 'content_creator',
            name: 'Content Creator',
            description: 'Basic content creation privileges',
            permissions: [
              'courses.view', 'content.view', 'content.create', 'content.edit'
            ]
          },
          {
            id: 'analytics_viewer',
            name: 'Analytics Viewer',
            description: 'View-only access to analytics',
            permissions: [
              'courses.view', 'analytics.view'
            ]
          },
          {
            id: 'support_team',
            name: 'Support Team',
            description: 'Handle support tickets and student inquiries',
            permissions: [
              'students.view', 'courses.view', 'content.view',
              'support.tickets.view', 'support.tickets.respond', 'support.tickets.close'
            ]
          },
          {
            id: 'course_manager',
            name: 'Course Manager',
            description: 'Full course management without system access',
            permissions: [
              'courses.view', 'courses.create', 'courses.edit', 'courses.delete', 'courses.publish',
              'content.view', 'content.create', 'content.edit', 'content.delete',
              'students.view', 'students.enroll', 'students.unenroll',
              'analytics.view'
            ]
          }
        ];
        
        // Flatten permissions for easier searching
        const allPermissions = [];
        mockPermissionGroups.forEach(group => {
          group.permissions.forEach(permission => {
            allPermissions.push({
              ...permission,
              group: group.name
            });
          });
        });
        
        if (isMounted) {
          setRoles(mockRoles);
          setPermissions(allPermissions);
          setPermissionGroups(mockPermissionGroups);
          setPermissionTemplates(mockTemplates);
          setLoading(false);
          
          // Select first role by default
          if (mockRoles.length > 0) {
            setSelectedRole(mockRoles[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching roles and permissions:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchRolesAndPermissions();
    
    return () => {
      isMounted = false;
    };
  }, [organizationId]);

  // Handle role selection
  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setEditMode(false);
    setEditedRole(null);
  };

  // Start editing role
  const handleEditRole = () => {
    setEditMode(true);
    setEditedRole({
      ...selectedRole
    });
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditMode(false);
    setEditedRole(null);
  };

  // Save role changes
  const handleSaveRole = async () => {
    setSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Update local state
      setRoles(prevRoles => {
        return prevRoles.map(role => {
          if (role.id === editedRole.id) {
            return editedRole;
          }
          return role;
        });
      });
      
      setSelectedRole(editedRole);
      setEditMode(false);
      setEditedRole(null);
      
      // Success message
      alert('Role updated successfully');
    } catch (error) {
      console.error('Error saving role:', error);
      alert('Error saving role');
    } finally {
      setSaving(false);
    }
  };

  // Create new role
  const handleCreateRole = async () => {
    if (!newRoleData.name.trim()) {
      setErrorMessage('Role name is required');
      return;
    }
    
    setSaving(true);
    setErrorMessage('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newRole = {
        id: `custom_role_${Date.now()}`,
        name: newRoleData.name,
        description: newRoleData.description || 'No description provided',
        isSystem: false,
        permissions: newRoleData.permissions || [],
        users: 0
      };
      
      setRoles([...roles, newRole]);
      setSelectedRole(newRole);
      setShowCreateRoleModal(false);
      setNewRoleData({ name: '', description: '', permissions: [] });
      setSaving(false);
      setSuccessMessage('New role created successfully');
      
      // Notify parent component if callback exists
      if (onPermissionUpdate) {
        onPermissionUpdate(newRole, 'create');
      }
    } catch (error) {
      console.error('Error creating role:', error);
      setSaving(false);
      setErrorMessage('Failed to create new role. Please try again.');
    }
  };

  // Delete role
  const handleDeleteRole = async () => {
    if (!selectedRole || selectedRole.isSystem) {
      return;
    }
    
    if (!window.confirm(`Are you sure you want to delete the role "${selectedRole.name}"?`)) {
      return;
    }
    
    setSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Update local state
      const updatedRoles = roles.filter(role => role.id !== selectedRole.id);
      setRoles(updatedRoles);
      
      if (updatedRoles.length > 0) {
        setSelectedRole(updatedRoles[0]);
      } else {
        setSelectedRole(null);
      }
      
      setEditMode(false);
      setEditedRole(null);
      
      // Success message
      alert('Role deleted successfully');
    } catch (error) {
      console.error('Error deleting role:', error);
      alert('Error deleting role');
    } finally {
      setSaving(false);
    }
  };

  // Toggle permission
  const handleTogglePermission = (permissionId) => {
    if (!editedRole) return;
    
    setEditedRole(prevRole => {
      const hasPermission = prevRole.permissions.includes(permissionId);
      
      if (hasPermission) {
        // Special case for wildcard permissions
        if (permissionId === '*') {
          // Remove all permissions
          return {
            ...prevRole,
            permissions: []
          };
        }
        
        // Remove permission
        return {
          ...prevRole,
          permissions: prevRole.permissions.filter(p => p !== permissionId)
        };
      } else {
        // Special case for wildcard permissions
        if (permissionId === '*') {
          // Add wildcard and remove all other permissions
          return {
            ...prevRole,
            permissions: ['*']
          };
        }
        
        // Add permission
        return {
          ...prevRole,
          permissions: [...prevRole.permissions, permissionId]
        };
      }
    });
  };

  // Handle input change for role details
  const handleRoleInputChange = (field, value) => {
    if (!editedRole) return;
    
    setEditedRole(prevRole => ({
      ...prevRole,
      [field]: value
    }));
  };

  // Filter permissions by search term
  const filteredPermissions = searchTerm
    ? permissions.filter(permission => 
        permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.group.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : permissions;

  // Group filtered permissions
  const groupedFilteredPermissions = {};
  filteredPermissions.forEach(permission => {
    if (!groupedFilteredPermissions[permission.group]) {
      groupedFilteredPermissions[permission.group] = [];
    }
    groupedFilteredPermissions[permission.group].push(permission);
  });

  // Check if permission is granted
  const hasPermission = (permissionId) => {
    if (!selectedRole) return false;
    
    const roleToCheck = editMode ? editedRole : selectedRole;
    
    // Check for wildcard permission
    if (roleToCheck.permissions.includes('*')) {
      return true;
    }
    
    // Check for group wildcard
    const permissionParts = permissionId.split('.');
    if (permissionParts.length > 1) {
      const groupWildcard = `${permissionParts[0]}.*`;
      if (roleToCheck.permissions.includes(groupWildcard)) {
        return true;
      }
    }
    
    // Check for specific permission
    return roleToCheck.permissions.includes(permissionId);
  };

  // Clone role
  const handleCloneRole = (role) => {
    if (!role) return;
    
    const clonedRole = {
      ...role,
      id: `${role.id}_clone_${Date.now()}`,
      name: `${role.name} (Clone)`,
      isSystem: false,
      users: 0
    };
    
    setRoles(prevRoles => [...prevRoles, clonedRole]);
    setSelectedRole(clonedRole);
    setEditedRole(clonedRole);
    setEditMode(true);
    setSuccessMessage(`Successfully cloned role: ${role.name}`);
  };

  // Apply template to role
  const applyTemplate = (template) => {
    if (!selectedRole) return;
    
    // Create a copy of the selected role with template permissions
    const updatedRole = {
      ...selectedRole,
      permissions: [...template.permissions]
    };
    
    setEditedRole(updatedRole);
    setSelectedTemplate(template);
    setShowTemplateModal(false);
    setSuccessMessage(`Applied "${template.name}" template to "${selectedRole.name}" role`);
  };

  // Handle role transition workflow
  const handleRoleTransition = async () => {
    if (!transitionData.sourceRole || !transitionData.targetRole) {
      setErrorMessage('Source and target roles are required');
      return;
    }
    
    if (transitionData.users.length === 0) {
      setErrorMessage('No users selected for transition');
      return;
    }
    
    setSaving(true);
    setErrorMessage('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update user counts for the roles
      const updatedRoles = roles.map(role => {
        if (role.id === transitionData.sourceRole.id) {
          return { ...role, users: Math.max(0, role.users - transitionData.users.length) };
        }
        if (role.id === transitionData.targetRole.id) {
          return { ...role, users: role.users + transitionData.users.length };
        }
        return role;
      });
      
      setRoles(updatedRoles);
      setShowTransitionModal(false);
      setTransitionData({ sourceRole: null, targetRole: null, users: [] });
      setSaving(false);
      setSuccessMessage(`Successfully transitioned ${transitionData.users.length} users`);
    } catch (error) {
      console.error('Error transitioning users:', error);
      setSaving(false);
      setErrorMessage('Failed to transition users. Please try again.');
    }
  };

  // Handle bulk user management
  const handleBulkUserManagement = async () => {
    if (!bulkUserData.role) {
      setErrorMessage('Role is required');
      return;
    }
    
    if (bulkUserData.users.length === 0) {
      setErrorMessage('No users selected');
      return;
    }
    
    setSaving(true);
    setErrorMessage('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Update user count for the role
      const updatedRoles = roles.map(role => {
        if (role.id === bulkUserData.role.id) {
          const newUserCount = bulkUserData.action === 'add' 
            ? role.users + bulkUserData.users.length
            : Math.max(0, role.users - bulkUserData.users.length);
          return { ...role, users: newUserCount };
        }
        return role;
      });
      
      setRoles(updatedRoles);
      setShowBulkUserModal(false);
      setBulkUserData({ role: null, action: 'add', users: [] });
      setSaving(false);
      setSuccessMessage(`Successfully ${bulkUserData.action === 'add' ? 'added' : 'removed'} ${bulkUserData.users.length} users`);
    } catch (error) {
      console.error('Error managing users:', error);
      setSaving(false);
      setErrorMessage('Failed to manage users. Please try again.');
    }
  };

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  if (loading) {
    return <div className="roles-loading">Loading role permissions...</div>;
  }

  // Check if selected role is super admin
  const isSuperAdmin = selectedRole && selectedRole.id === 'super_admin';

  return (
    <div className="role-permissions-container">
      <div className="roles-header">
        <h2><FaUserShield /> Role & Permission Management</h2>
        <div className="roles-actions">
          <button 
            className="create-button"
            onClick={handleCreateRole}
          >
            <FaPlus /> Create Role
          </button>
        </div>
      </div>
      
      <div className="roles-container">
        <div className="roles-sidebar">
          <div className="roles-header">
            <h3>Roles</h3>
            <button 
              className="btn-primary" 
              onClick={() => setShowCreateRoleModal(true)}
            >
              <FaPlus /> Create Role
            </button>
            {roles.map(role => (
              <div 
                key={role.id}
                className={`role-item ${selectedRole && selectedRole.id === role.id ? 'active' : ''}`}
                onClick={() => handleSelectRole(role)}
              >
                <div className="role-name">{role.name}</div>
                <div className="role-meta">
                  {role.isSystem && <span className="role-system-badge">System</span>}
                  <span className="role-users">{role.users} users</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="roles-content">
          {selectedRole ? (
            <div className="role-content">
              {successMessage && (
                <div className="success-message">
                  <FaCheck /> {successMessage}
                </div>
              )}
              
              {errorMessage && (
                <div className="error-message">
                  <FaTimes /> {errorMessage}
                </div>
              )}
              
              <div className="role-details">
                <div className="role-header">
                  {editMode ? (
                    <div className="role-edit-header">
                      <input 
                        type="text"
                        className="role-name-input"
                        value={editedRole.name}
                        onChange={(e) => handleRoleInputChange('name', e.target.value)}
                        placeholder="Role Name"
                      />
                      <div className="role-actions">
                        <button 
                          className="save-button"
                          onClick={handleSaveRole}
                          disabled={saving}
                        >
                          <FaSave /> {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button 
                          className="cancel-button"
                          onClick={handleCancelEdit}
                          disabled={saving}
                        >
                          <FaTimes /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="role-view-header">
                      <h3>{selectedRole.name}</h3>
                      
                      {isSuperAdmin && (
                        <div className="super-admin-notice">
                          <FaExclamationTriangle className="warning-icon" />
                          <span>Super Administrator has unrestricted access to all system functions including critical configuration settings.</span>
                        </div>
                      )}
                      <div className="role-actions">
                        <button 
                          className="edit-button"
                          onClick={handleEditRole}
                        >
                          <FaEdit /> Edit
                        </button>
                        <button 
                          className="clone-button"
                          onClick={() => handleCloneRole(selectedRole)}
                        >
                          <FaClone /> Clone
                        </button>
                        {!selectedRole.isSystem && (
                          <button 
                            className="delete-button"
                            onClick={handleDeleteRole}
                          >
                            <FaTrash /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="role-description">
                  {editMode ? (
                    <textarea 
                      value={editedRole.description}
                      onChange={(e) => handleRoleInputChange('description', e.target.value)}
                      placeholder="Role Description"
                    />
                  ) : (
                    <p>{selectedRole.description}</p>
                  )}
                </div>
                
                {selectedRole.isSystem && !editMode && (
                  <div className="system-role-notice">
                    <FaExclamationTriangle /> This is a system role and cannot be deleted. You can edit its permissions but use caution as changes may affect system functionality.
                  </div>
                )}
                
                {editMode && (
                  <div className="template-section">
                    <button 
                      className="template-button"
                      onClick={() => setShowTemplateModal(true)}
                    >
                      Apply Permission Template
                    </button>
                    
                    {showTemplateModal && (
                      <div className="template-modal">
                        <div className="template-modal-content">
                          <h4>Select Permission Template</h4>
                          <div className="template-list">
                            {permissionTemplates.map(template => (
                              <div 
                                key={template.id}
                                className={`template-item ${selectedTemplate === template.id ? 'selected' : ''}`}
                                onClick={() => setSelectedTemplate(template.id)}
                              >
                                <div className="template-name">{template.name}</div>
                                <div className="template-description">{template.description}</div>
                                <div className="template-permissions">
                                  {template.permissions.length} permissions
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="template-modal-actions">
                            <button 
                              className="apply-button"
                              onClick={() => applyTemplate(selectedTemplate)}
                              disabled={!selectedTemplate}
                            >
                              Apply Template
                            </button>
                            <button 
                              className="cancel-button"
                              onClick={() => {
                                setShowTemplateModal(false);
                                setSelectedTemplate(null);
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="permissions-section">
                <div className="permissions-header">
                  <h3>Permissions</h3>
                  <div className="permissions-search">
                    <FaSearch />
                    <input 
                      type="text"
                      placeholder="Search permissions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="permissions-list">
                  <div className="permission-group">
                    <div className="permission-group-header">
                      <h4>Special Permissions</h4>
                    </div>
                    <div className="permission-items">
                      <div className="permission-item">
                        <div className="permission-info">
                          <div className="permission-name">All Permissions (Wildcard)</div>
                          <div className="permission-description">Grants access to all features and functionality</div>
                        </div>
                        <div className="permission-toggle">
                          {editMode ? (
                            <button 
                              className={`toggle-button ${hasPermission('*') ? 'active' : ''}`}
                              onClick={() => handleTogglePermission('*')}
                            >
                              {hasPermission('*') ? <FaCheck /> : <FaTimes />}
                            </button>
                          ) : (
                            <span className={`permission-status ${hasPermission('*') ? 'granted' : 'denied'}`}>
                              {hasPermission('*') ? 'Granted' : 'Denied'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {Object.entries(groupedFilteredPermissions).map(([groupName, groupPermissions]) => (
                    <div className="permission-group" key={groupName}>
                      <div className="permission-group-header">
                        <h4>{groupName}</h4>
                      </div>
                      <div className="permission-items">
                        {groupPermissions.map(permission => (
                          <div className="permission-item" key={permission.id}>
                            <div className="permission-info">
                              <div className="permission-name">{permission.name}</div>
                              <div className="permission-description">{permission.description}</div>
                              <div className="permission-id">{permission.id}</div>
                            </div>
                            <div className="permission-toggle">
                              {editMode ? (
                                <button 
                                  className={`toggle-button ${hasPermission(permission.id) ? 'active' : ''}`}
                                  onClick={() => handleTogglePermission(permission.id)}
                                >
                                  {hasPermission(permission.id) ? <FaCheck /> : <FaTimes />}
                                </button>
                              ) : (
                                <span className={`permission-status ${hasPermission(permission.id) ? 'granted' : 'denied'}`}>
                                  {hasPermission(permission.id) ? 'Granted' : 'Denied'}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="no-role-selected">
              <FaUserShield />
              <p>Select a role from the list or create a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

RolePermissions.propTypes = {
  organizationId: PropTypes.string.isRequired,
  onPermissionUpdate: PropTypes.func,
  maxRoles: PropTypes.number,
  showSystemRoles: PropTypes.bool
};

RolePermissions.defaultProps = {
  onPermissionUpdate: null,
  maxRoles: 20,
  showSystemRoles: true
};

export default RolePermissions;
