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
    // Mocconst mockRoles = mockData.RoleBasedPermissions_mockRoles;eatedAt: '20const mockPermissions = mockData.RoleBasedPermissions_mockPermissions;ndencies: ['view_own_courses']
      }
    ];
    
    setRoles(mockRoles);
    setPermissions(mockPermissions);
  }, []);
  
  // Filter permissions based on search term and category
const filtered = mockData.RoleBasedPermissions_filtered;= () => {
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
const newRole = mockData.RoleBasedPermissions_newRole;    createdAt: new Date().toISOString()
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
