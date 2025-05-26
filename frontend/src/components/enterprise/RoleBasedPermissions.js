import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaCopy, FaCheck, FaTimes, FaShieldAlt, FaUserShield, FaUserCog, FaSearch, FaFilter } from 'react-icons/fa';
import './RoleBasedPermissions.css';

const RoleBasedPermissions = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [activeTab, setActiveTab] = useState('roles');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  
  // Fetch roles and permissions
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockRoles = [
      {
        id: 'super_admin',
        name: 'Super Administrator',
        description: 'Complete system access with all permissions',
        userCount: 2,
        isSystem: true,
        permissions: ['all'],
        createdAt: '2024-10-01T09:00:00'
      },
      {
        id: 'admin',
        name: 'Administrator',
        description: 'System administration with limited super admin functions',
        userCount: 3,
        isSystem: true,
        permissions: ['manage_users', 'manage_content', 'manage_settings', 'view_reports', 'manage_billing'],
        createdAt: '2024-10-01T09:00:00'
      },
      {
        id: 'instructor',
        name: 'Instructor',
        description: 'Create and manage courses and content',
        userCount: 12,
        isSystem: true,
        permissions: ['create_courses', 'edit_own_courses', 'view_own_students', 'view_own_reports'],
        createdAt: '2024-10-01T09:00:00'
      },
      {
        id: 'content_manager',
        name: 'Content Manager',
        description: 'Manage all course content across the platform',
        userCount: 5,
        isSystem: false,
        permissions: ['view_all_courses', 'edit_all_courses', 'approve_content', 'manage_categories'],
        createdAt: '2025-01-15T11:30:00'
      },
      {
        id: 'marketing',
        name: 'Marketing Specialist',
        description: 'Manage marketing campaigns and materials',
        userCount: 4,
        isSystem: true,
        permissions: ['view_marketing', 'edit_marketing', 'view_reports'],
        createdAt: '2024-10-01T09:00:00'
      },
      {
        id: 'support',
        name: 'Support Agent',
        description: 'Handle customer support requests',
        userCount: 8,
        isSystem: true,
        permissions: ['view_support', 'respond_tickets', 'view_customers'],
        createdAt: '2024-10-01T09:00:00'
      },
      {
        id: 'finance',
        name: 'Finance Manager',
        description: 'Manage financial aspects and reporting',
        userCount: 3,
        isSystem: false,
        permissions: ['view_finances', 'manage_billing', 'view_reports'],
        createdAt: '2025-02-10T14:15:00'
      },
      {
        id: 'student',
        name: 'Student',
        description: 'Access purchased courses and student features',
        userCount: 2450,
        isSystem: true,
        permissions: ['view_own_courses', 'submit_assignments', 'participate_discussions'],
        createdAt: '2024-10-01T09:00:00'
      }
    ];
    
    const mockPermissions = [
      {
        id: 'all',
        name: 'All Permissions',
        description: 'Grants all system permissions',
        category: 'system',
        dependencies: []
      },
      {
        id: 'manage_users',
        name: 'Manage Users',
        description: 'Create, edit, and delete user accounts',
        category: 'users',
        dependencies: ['view_users']
      },
      {
        id: 'view_users',
        name: 'View Users',
        description: 'View user accounts and profiles',
        category: 'users',
        dependencies: []
      },
      {
        id: 'manage_content',
        name: 'Manage Content',
        description: 'Create, edit, and delete all content',
        category: 'content',
        dependencies: ['view_content']
      },
      {
        id: 'view_content',
        name: 'View Content',
        description: 'View all content in the system',
        category: 'content',
        dependencies: []
      },
      {
        id: 'manage_settings',
        name: 'Manage Settings',
        description: 'Configure system settings',
        category: 'system',
        dependencies: []
      },
      {
        id: 'view_reports',
        name: 'View Reports',
        description: 'Access system reports and analytics',
        category: 'analytics',
        dependencies: []
      },
      {
        id: 'manage_billing',
        name: 'Manage Billing',
        description: 'Configure billing settings and view transactions',
        category: 'finance',
        dependencies: ['view_finances']
      },
      {
        id: 'view_finances',
        name: 'View Finances',
        description: 'View financial information and reports',
        category: 'finance',
        dependencies: []
      },
      {
        id: 'create_courses',
        name: 'Create Courses',
        description: 'Create new courses',
        category: 'content',
        dependencies: []
      },
      {
        id: 'edit_own_courses',
        name: 'Edit Own Courses',
        description: 'Edit courses created by the user',
        category: 'content',
        dependencies: []
      },
      {
        id: 'view_own_students',
        name: 'View Own Students',
        description: 'View students enrolled in own courses',
        category: 'users',
        dependencies: []
      },
      {
        id: 'view_own_reports',
        name: 'View Own Reports',
        description: 'View reports for own courses',
        category: 'analytics',
        dependencies: []
      },
      {
        id: 'view_all_courses',
        name: 'View All Courses',
        description: 'View all courses in the system',
        category: 'content',
        dependencies: []
      },
      {
        id: 'edit_all_courses',
        name: 'Edit All Courses',
        description: 'Edit any course in the system',
        category: 'content',
        dependencies: ['view_all_courses']
      },
      {
        id: 'approve_content',
        name: 'Approve Content',
        description: 'Review and approve content submissions',
        category: 'content',
        dependencies: ['view_all_courses']
      },
      {
        id: 'manage_categories',
        name: 'Manage Categories',
        description: 'Create and manage course categories',
        category: 'content',
        dependencies: []
      },
      {
        id: 'view_marketing',
        name: 'View Marketing',
        description: 'View marketing campaigns and materials',
        category: 'marketing',
        dependencies: []
      },
      {
        id: 'edit_marketing',
        name: 'Edit Marketing',
        description: 'Create and edit marketing campaigns',
        category: 'marketing',
        dependencies: ['view_marketing']
      },
      {
        id: 'view_support',
        name: 'View Support',
        description: 'View support tickets and requests',
        category: 'support',
        dependencies: []
      },
      {
        id: 'respond_tickets',
        name: 'Respond to Tickets',
        description: 'Respond to support tickets',
        category: 'support',
        dependencies: ['view_support']
      },
      {
        id: 'view_customers',
        name: 'View Customers',
        description: 'View customer information',
        category: 'users',
        dependencies: []
      },
      {
        id: 'view_own_courses',
        name: 'View Own Courses',
        description: 'View courses the user is enrolled in',
        category: 'content',
        dependencies: []
      },
      {
        id: 'submit_assignments',
        name: 'Submit Assignments',
        description: 'Submit assignments for enrolled courses',
        category: 'content',
        dependencies: ['view_own_courses']
      },
      {
        id: 'participate_discussions',
        name: 'Participate in Discussions',
        description: 'Participate in course discussions',
        category: 'content',
        dependencies: ['view_own_courses']
      }
    ];
    
    setRoles(mockRoles);
    setPermissions(mockPermissions);
  }, []);
  
  // Filter permissions based on search term and category
  const getFilteredPermissions = () => {
    let filtered = [...permissions];
    
    if (searchTerm) {
      filtered = filtered.filter(permission => 
        permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterCategory !== 'all') {
      filtered = filtered.filter(permission => permission.category === filterCategory);
    }
    
    return filtered;
  };
  
  // Get permission categories
  const getPermissionCategories = () => {
    const categories = [...new Set(permissions.map(permission => permission.category))];
    return categories;
  };
  
  // Get permission name by ID
  const getPermissionName = (permissionId) => {
    const permission = permissions.find(p => p.id === permissionId);
    return permission ? permission.name : permissionId;
  };
  
  // Check if role has permission
  const hasPermission = (role, permissionId) => {
    if (role.permissions.includes('all')) return true;
    return role.permissions.includes(permissionId);
  };
  
  // Edit role
  const handleEditRole = (role) => {
    setEditingRole(role);
    setShowRoleModal(true);
  };
  
  // Create a copy of a role
  const handleDuplicateRole = (role) => {
    const newRole = {
      ...role,
      id: `${role.id}_copy`,
      name: `${role.name} (Copy)`,
      isSystem: false,
      userCount: 0,
      createdAt: new Date().toISOString()
    };
    
    setRoles(prevRoles => [...prevRoles, newRole]);
  };
  
  // Delete role
  const handleDeleteRole = (roleId) => {
    setRoles(prevRoles => prevRoles.filter(role => role.id !== roleId));
  };
  
  // Render role modal
  const renderRoleModal = () => {
    const isEditing = !!editingRole;
    const role = editingRole || {
      id: '',
      name: '',
      description: '',
      permissions: [],
      isSystem: false
    };
    
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>{isEditing ? 'Edit Role' : 'Create New Role'}</h3>
            <button className="close-button" onClick={() => {
              setShowRoleModal(false);
              setEditingRole(null);
            }}>×</button>
          </div>
          
          <div className="modal-body">
            <div className="form-group">
              <label>Role Name</label>
              <input 
                type="text" 
                placeholder="e.g., Content Manager"
                value={role.name}
                disabled={role.isSystem}
              />
              {role.isSystem && (
                <div className="field-note">System roles cannot be renamed</div>
              )}
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea 
                placeholder="Describe the role's purpose and responsibilities"
                value={role.description}
              ></textarea>
            </div>
            
            <div className="permissions-selection">
              <h4>Role Permissions</h4>
              
              <div className="permissions-filter">
                <div className="search-box">
                  <FaSearch />
                  <input 
                    type="text" 
                    placeholder="Search permissions..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="filter-select">
                  <FaFilter />
                  <select 
                    value={filterCategory} 
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {getPermissionCategories().map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="permissions-list">
                {getFilteredPermissions().map(permission => (
                  <div key={permission.id} className="permission-item">
                    <div className="permission-checkbox">
                      <input 
                        type="checkbox" 
                        id={`perm-${permission.id}`} 
                        checked={hasPermission(role, permission.id)}
                        disabled={permission.id === 'all' && !hasPermission(role, 'all')}
                      />
                      <label htmlFor={`perm-${permission.id}`}></label>
                    </div>
                    <div className="permission-info">
                      <div className="permission-name">{permission.name}</div>
                      <div className="permission-description">{permission.description}</div>
                    </div>
                    <div className="permission-category">
                      <span className={`category-badge ${permission.category}`}>
                        {permission.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => {
                setShowRoleModal(false);
                setEditingRole(null);
              }}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="action-button"
              onClick={() => {
                setShowRoleModal(false);
                setEditingRole(null);
              }}
            >
              {isEditing ? 'Update Role' : 'Create Role'}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  // Render template modal
  const renderTemplateModal = () => (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Permission Templates</h3>
          <button className="close-button" onClick={() => setShowTemplateModal(false)}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="templates-list">
            <div className="template-item">
              <div className="template-info">
                <div className="template-name">Course Creator</div>
                <div className="template-description">Standard permissions for course creators</div>
              </div>
              <button className="apply-template-button">Apply</button>
            </div>
            
            <div className="template-item">
              <div className="template-info">
                <div className="template-name">Department Manager</div>
                <div className="template-description">Permissions for managing a department</div>
              </div>
              <button className="apply-template-button">Apply</button>
            </div>
            
            <div className="template-item">
              <div className="template-info">
                <div className="template-name">Content Reviewer</div>
                <div className="template-description">Permissions for reviewing and approving content</div>
              </div>
              <button className="apply-template-button">Apply</button>
            </div>
            
            <div className="template-item">
              <div className="template-info">
                <div className="template-name">Analytics Viewer</div>
                <div className="template-description">Read-only access to analytics and reports</div>
              </div>
              <button className="apply-template-button">Apply</button>
            </div>
            
            <div className="template-item">
              <div className="template-info">
                <div className="template-name">Support Team</div>
                <div className="template-description">Permissions for customer support staff</div>
              </div>
              <button className="apply-template-button">Apply</button>
            </div>
          </div>
          
          <div className="save-as-template">
            <h4>Save Current Permissions as Template</h4>
            <div className="form-group">
              <label>Template Name</label>
              <input type="text" placeholder="e.g., Marketing Team" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea placeholder="Describe what this template is for..."></textarea>
            </div>
            <button className="save-template-button">Save as Template</button>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            type="button" 
            className="cancel-button"
            onClick={() => setShowTemplateModal(false)}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
  
  // Render roles tab
  const renderRolesTab = () => (
    <>
      <div className="actions-bar">
        <button 
          className="action-button"
          onClick={() => {
            setEditingRole(null);
            setShowRoleModal(true);
          }}
        >
          <FaPlus /> Create Role
        </button>
      </div>
      
      <div className="roles-list">
        {roles.map(role => (
          <div key={role.id} className={`role-card ${role.isSystem ? 'system-role' : ''}`}>
            <div className="role-header">
              <div className="role-title">
                <h4>{role.name}</h4>
                {role.isSystem && (
                  <span className="system-badge">System</span>
                )}
              </div>
              <div className="role-actions">
                <button 
                  className="icon-button" 
                  title="Edit Role"
                  onClick={() => handleEditRole(role)}
                >
                  <FaEdit />
                </button>
                <button 
                  className="icon-button" 
                  title="Duplicate Role"
                  onClick={() => handleDuplicateRole(role)}
                >
                  <FaCopy />
                </button>
                {!role.isSystem && (
                  <button 
                    className="icon-button danger" 
                    title="Delete Role"
                    onClick={() => handleDeleteRole(role.id)}
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
            </div>
            
            <div className="role-description">{role.description}</div>
            
            <div className="role-stats">
              <div className="stat-item">
                <div className="stat-value">{role.userCount}</div>
                <div className="stat-label">Users</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{role.permissions.length}</div>
                <div className="stat-label">Permissions</div>
              </div>
            </div>
            
            <div className="role-permissions">
              <h5>Key Permissions</h5>
              <div className="permissions-preview">
                {role.permissions.includes('all') ? (
                  <div className="all-permissions-badge">
                    <FaShieldAlt /> All Permissions
                  </div>
                ) : (
                  role.permissions.slice(0, 3).map(permissionId => (
                    <div key={permissionId} className="permission-badge">
                      {getPermissionName(permissionId)}
                    </div>
                  ))
                )}
                {role.permissions.length > 3 && !role.permissions.includes('all') && (
                  <div className="more-permissions">
                    +{role.permissions.length - 3} more
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
  
  // Render permissions tab
  const renderPermissionsTab = () => (
    <>
      <div className="permissions-filter">
        <div className="search-box">
          <FaSearch />
          <input 
            type="text" 
            placeholder="Search permissions..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-select">
          <FaFilter />
          <select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {getPermissionCategories().map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="permissions-table-container">
        <table className="permissions-table">
          <thead>
            <tr>
              <th>Permission</th>
              <th>Description</th>
              <th>Category</th>
              <th>Used In Roles</th>
            </tr>
          </thead>
          <tbody>
            {getFilteredPermissions().map(permission => (
              <tr key={permission.id}>
                <td>{permission.name}</td>
                <td>{permission.description}</td>
                <td>
                  <span className={`category-badge ${permission.category}`}>
                    {permission.category}
                  </span>
                </td>
                <td>
                  <div className="roles-using">
                    {roles.filter(role => hasPermission(role, permission.id)).length}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
  
  return (
    <div className="role-permissions">
      <div className="permissions-header">
        <h2>Role-Based Permissions</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'roles' ? 'active' : ''} 
            onClick={() => setActiveTab('roles')}
          >
            <FaUserShield /> Roles
          </button>
          <button 
            className={activeTab === 'permissions' ? 'active' : ''} 
            onClick={() => setActiveTab('permissions')}
          >
            <FaShieldAlt /> Permissions
          </button>
        </div>
      </div>
      
      <div className="permissions-content">
        {activeTab === 'roles' ? renderRolesTab() : renderPermissionsTab()}
      </div>
      
      {activeTab === 'roles' && (
        <div className="templates-action">
          <button 
            className="template-button"
            onClick={() => setShowTemplateModal(true)}
          >
            <FaUserCog /> Permission Templates
          </button>
        </div>
      )}
      
      {showRoleModal && renderRoleModal()}
      {showTemplateModal && renderTemplateModal()}
    </div>
  );
};

export default RoleBasedPermissions;
