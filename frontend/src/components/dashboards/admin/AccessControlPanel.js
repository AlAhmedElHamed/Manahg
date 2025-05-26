import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { 
  FaShieldAlt, 
  FaUsersCog, 
  FaUserLock, 
  FaListAlt, 
  FaBuilding, 
  FaSave, 
  FaUndo,
  FaPlus,
  FaEdit,
  FaTrash,
  FaCheck,
  FaTimes
} from 'react-icons/fa';
import { useAccessControl, ROLES } from '../../../contexts/AccessControlContext';
import RoleHierarchy from '../../common/access-control/RoleHierarchy';
import './AccessControlPanel.css';

const AccessControlPanel = () => {
  const { t } = useTranslation();
  const { userRoles, hasRoleLevel } = useAccessControl();
  const [activeTab, setActiveTab] = useState('permissions');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // State for permissions management
  const [resources, setResources] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissionMatrix, setPermissionMatrix] = useState({});
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedResource, setSelectedResource] = useState(null);
  
  // State for tenant management
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);
  
  

const handlePermissionToggle = useCallback((resourceId, roleName, action) => { {
    // Only super admins can modify permissions
    if (!hasRoleLevel(ROLES.SUPER_ADMIN.level)) {
      toast.error(t('admin.accessControl.noPermissionToModify'));
      return;
    }
    
    // Update permission matrix
    setPermissionMatrix(prev => {
      const updated = { ...prev }, []);\n\nconst fetchAccessControlData = useCallback(async () => { {
      try {
        setLoading(true);
        
        // In a real implementation, these would be API calls
        // For now, we'll use mock data
        
        // Mock resources
        const mockResources = [
          { id: 'dashboard', name: 'Dashboard', description: 'Main dashboard access' },
          { id: 'courses', name: 'Courses', description: 'Course management' },
          { id: 'users', name: 'Users', description: 'User management' },
          { id: 'analytics', name: 'Analytics', description: 'Analytics and reporting' },
          { id: 'settings', name: 'Settings', description: 'System settings' },
          { id: 'billing', name: 'Billing', description: 'Billing and subscriptions' },
          { id: 'content', name: 'Content', description: 'Content management' },
          { id: 'integrations', name: 'Integrations', description: 'Third-party integrations' }
        ];
        
        // Mock roles (using the predefined ROLES from context)
        const mockRoles = Object.values(ROLES);
        
        // Mock permission matrix
        const mockPermissionMatrix = {}, []);// Fetch initial data
  useEffect(() => {
    
        mockResources.forEach(resource => {
          mockPermissionMatrix[resource.id] = {};
          mockRoles.forEach(role => {
            mockPermissionMatrix[resource.id][role.name] = {
              view: role.level >= 1, // Everyone except guest can view most resources
              create: role.level >= 2, // Instructors and above can create
              edit: role.level >= 2, // Instructors and above can edit
              delete: role.level >= 4 // Only admins and super admins can delete
            };
            
            // Special cases
            if (resource.id === 'settings' || resource.id === 'integrations') {
              mockPermissionMatrix[resource.id][role.name].view = role.level >= 4;
              mockPermissionMatrix[resource.id][role.name].edit = role.level >= 5;
            }
            
            if (resource.id === 'users') {
              mockPermissionMatrix[resource.id][role.name].view = role.level >= 3;
              mockPermissionMatrix[resource.id][role.name].create = role.level >= 4;
            }
          });
        });
        
        // Mock tenants
        const mockTenants = [
          { id: 'default', name: 'Default', description: 'Main organization' },
          { id: 'acme', name: 'ACME Corp', description: 'ACME Corporation' },
          { id: 'globex', name: 'Globex', description: 'Globex Corporation' },
          { id: 'initech', name: 'Initech', description: 'Initech Industries' }
        ];
        
        // Set state with mock data
        setResources(mockResources);
        setRoles(mockRoles);
        setPermissionMatrix(mockPermissionMatrix);
        setTenants(mockTenants);
        
        // Set default selections
        setSelectedRole(mockRoles[0]);
        setSelectedResource(mockResources[0]);
        setSelectedTenant(mockTenants[0]);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching access control data:', error);
        toast.error(t('admin.accessControl.fetchError'));
        setLoading(false);
      }
    };
    
    fetchAccessControlData();
  }, [t, fetchAccessControlData]);
  
  // Handle permission toggle
  
      updated[resourceId][roleName][action] = !updated[resourceId][roleName][action];
      return updated;
    });
  };
  
  // Save permissions
  const savePermissions = async () => {
    try {
      setSaving(true);
      
      // In a real implementation, this would be an API call
      // For now, we'll just simulate a delay
      
      setTimeout(() => {
        toast.success(t('admin.accessControl.permissionsSaved'));
        setSaving(false);
      }, 1000);
    } catch (error) {
      console.error('Error saving permissions:', error);
      toast.error(t('admin.accessControl.saveError'));
      setSaving(false);
    }
  };
  
  // Render permissions management tab
  const renderPermissionsTab = () => {
    return (
      <div className="permissions-tab">
        <div className="permissions-header">
          <h3>{t('admin.accessControl.permissionsMatrix')}</h3>
          <div className="header-actions">
            <button 
              className="reset-btn"
              onClick={() => {
                if (window.confirm(t('admin.accessControl.resetConfirmation'))) {
                  // Reset permissions to default
                  // This would be implemented with an API call in a real app
                  toast.info(t('admin.accessControl.permissionsReset'));
                }
              }}
              disabled={saving || !hasRoleLevel(ROLES.SUPER_ADMIN.level)}
            >
              <FaUndo /> {t('admin.accessControl.reset')}
            </button>
            <button 
              className="save-btn"
              onClick={savePermissions}
              disabled={saving || !hasRoleLevel(ROLES.SUPER_ADMIN.level)}
            >
              {saving ? <span className="spinner"></span> : <FaSave />} {t('admin.accessControl.save')}
            </button>
          </div>
        </div>
        
        <div className="permissions-filters">
          <div className="filter-group">
            <label>{t('admin.accessControl.filterByRole')}</label>
            <select 
              value={selectedRole?.name || ''}
              onChange={(e) => {
                const role = roles.find(r => r.name === e.target.value);
                setSelectedRole(role);
              }}
            >
              {roles.map(role => (
                <option key={role.name} value={role.name}>
                  {role.name} (Level {role.level})
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <label>{t('admin.accessControl.filterByResource')}</label>
            <select 
              value={selectedResource?.id || ''}
              onChange={(e) => {
                const resource = resources.find(r => r.id === e.target.value);
                setSelectedResource(resource);
              }}
            >
              <option value="">{t('admin.accessControl.allResources')}</option>
              {resources.map(resource => (
                <option key={resource.id} value={resource.id}>
                  {resource.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="permissions-matrix">
          <table>
            <thead>
              <tr>
                <th className="resource-column">{t('admin.accessControl.resource')}</th>
                <th>{t('admin.accessControl.view')}</th>
                <th>{t('admin.accessControl.create')}</th>
                <th>{t('admin.accessControl.edit')}</th>
                <th>{t('admin.accessControl.delete')}</th>
              </tr>
            </thead>
            <tbody>
              {resources
                .filter(resource => !selectedResource || resource.id === selectedResource.id)
                .map(resource => (
                  <tr key={resource.id}>
                    <td className="resource-name">
                      <div className="resource-info">
                        <span className="name">{resource.name}</span>
                        <span className="description">{resource.description}</span>
                      </div>
                    </td>
                    {['view', 'create', 'edit', 'delete'].map(action => (
                      <td key={action}>
                        <div 
                          className={`permission-toggle ${permissionMatrix[resource.id]?.[selectedRole?.name]?.[action] ? 'enabled' : 'disabled'}`}
                          onClick={() => handlePermissionToggle(resource.id, selectedRole?.name, action)}
                        >
                          {permissionMatrix[resource.id]?.[selectedRole?.name]?.[action] ? (
                            <FaCheck className="toggle-icon" />
                          ) : (
                            <FaTimes className="toggle-icon" />
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };
  
  // Render roles management tab
  const renderRolesTab = () => {
    return (
      <div className="roles-tab">
        <RoleHierarchy 
          editable={hasRoleLevel(ROLES.SUPER_ADMIN.level)}
          onRoleSelect={setSelectedRole}
        />
      </div>
    );
  };
  
  // Render tenant management tab
  const renderTenantsTab = () => {
    return (
      <div className="tenants-tab">
        <div className="tenants-header">
          <h3>{t('admin.accessControl.tenantManagement')}</h3>
          <button 
            className="add-tenant-btn"
            disabled={!hasRoleLevel(ROLES.SUPER_ADMIN.level)}
          >
            <FaPlus /> {t('admin.accessControl.addTenant')}
          </button>
        </div>
        
        <div className="tenants-list">
          {tenants.map(tenant => (
            <div 
              key={tenant.id}
              className={`tenant-item ${selectedTenant?.id === tenant.id ? 'selected' : ''}`}
              onClick={() => setSelectedTenant(tenant)}
            >
              <div className="tenant-info">
                <div className="tenant-name">{tenant.name}</div>
                <div className="tenant-description">{tenant.description}</div>
              </div>
              
              {hasRoleLevel(ROLES.SUPER_ADMIN.level) && (
                <div className="tenant-actions">
                  <button className="edit-btn">
                    <FaEdit /> {t('admin.accessControl.edit')}
                  </button>
                  {tenant.id !== 'default' && (
                    <button className="delete-btn">
                      <FaTrash /> {t('admin.accessControl.delete')}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        
        {selectedTenant && (
          <div className="tenant-details">
            <h4>{t('admin.accessControl.tenantDetails')}: {selectedTenant.name}</h4>
            
            <div className="tenant-settings">
              <div className="setting-group">
                <label>{t('admin.accessControl.tenantName')}</label>
                <input 
                  type="text" 
                  value={selectedTenant.name}
                  readOnly={!hasRoleLevel(ROLES.SUPER_ADMIN.level)}
                />
              </div>
              
              <div className="setting-group">
                <label>{t('admin.accessControl.tenantDescription')}</label>
                <input 
                  type="text" 
                  value={selectedTenant.description}
                  readOnly={!hasRoleLevel(ROLES.SUPER_ADMIN.level)}
                />
              </div>
              
              <div className="setting-group">
                <label>{t('admin.accessControl.tenantDomain')}</label>
                <input 
                  type="text" 
                  value={`${selectedTenant.id}.coursefunnels.com`}
                  readOnly={!hasRoleLevel(ROLES.SUPER_ADMIN.level)}
                />
              </div>
            </div>
            
            <div className="tenant-permissions">
              <h5>{t('admin.accessControl.tenantPermissions')}</h5>
              <p>{t('admin.accessControl.tenantPermissionsDescription')}</p>
              
              <button 
                className="configure-btn"
                disabled={!hasRoleLevel(ROLES.SUPER_ADMIN.level)}
              >
                {t('admin.accessControl.configureTenantPermissions')}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  // Render navigation tab
  const renderNavigationTab = () => {
    return (
      <div className="navigation-tab">
        <div className="navigation-header">
          <h3>{t('admin.accessControl.dynamicNavigation')}</h3>
          <p>{t('admin.accessControl.dynamicNavigationDescription')}</p>
        </div>
        
        <div className="navigation-preview">
          <h4>{t('admin.accessControl.navigationPreview')}</h4>
          
          <div className="role-selector">
            <label>{t('admin.accessControl.previewAsRole')}</label>
            <select 
              value={selectedRole?.name || ''}
              onChange={(e) => {
                const role = roles.find(r => r.name === e.target.value);
                setSelectedRole(role);
              }}
            >
              {roles.map(role => (
                <option key={role.name} value={role.name}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="navigation-demo">
            <div className="demo-sidebar">
              <div className="demo-nav-item visible">
                <span className="demo-icon">📊</span>
                <span className="demo-label">Dashboard</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['courses']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">📚</span>
                <span className="demo-label">Courses</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['users']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">👥</span>
                <span className="demo-label">Users</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['analytics']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">📈</span>
                <span className="demo-label">Analytics</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['content']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">📝</span>
                <span className="demo-label">Content</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['billing']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">💳</span>
                <span className="demo-label">Billing</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['integrations']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">🔌</span>
                <span className="demo-label">Integrations</span>
              </div>
              
              <div className={`demo-nav-item ${permissionMatrix['settings']?.[selectedRole?.name]?.view ? 'visible' : 'hidden'}`}>
                <span className="demo-icon">⚙️</span>
                <span className="demo-label">Settings</span>
              </div>
            </div>
            
            <div className="demo-content">
              <div className="demo-header">
                <h5>Dashboard for {selectedRole?.name}</h5>
              </div>
              <div className="demo-body">
                <p>This is a preview of the navigation menu as seen by a user with the {selectedRole?.name} role.</p>
                <p>Menu items are dynamically shown or hidden based on the user's permissions.</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="navigation-configuration">
          <h4>{t('admin.accessControl.navigationConfiguration')}</h4>
          <p>{t('admin.accessControl.navigationConfigurationDescription')}</p>
          
          <button 
            className="configure-btn"
            disabled={!hasRoleLevel(ROLES.SUPER_ADMIN.level)}
          >
            {t('admin.accessControl.configureNavigation')}
          </button>
        </div>
      </div>
    );
  };
  
  return (
    <div className="access-control-panel">
      <div className="access-control-header">
        <h2>{t('admin.accessControl.title')}</h2>
        <p>{t('admin.accessControl.description')}</p>
      </div>
      
      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>{t('admin.accessControl.loading')}</p>
        </div>
      ) : (
        <>
          <div className="access-control-tabs">
            <button 
              className={`tab-btn ${activeTab === 'permissions' ? 'active' : ''}`}
              onClick={() => setActiveTab('permissions')}
            >
              <span className="tab-icon"><FaShieldAlt /></span>
              {t('admin.accessControl.tabs.permissions')}
            </button>
            <button 
              className={`tab-btn ${activeTab === 'roles' ? 'active' : ''}`}
              onClick={() => setActiveTab('roles')}
            >
              <span className="tab-icon"><FaUsersCog /></span>
              {t('admin.accessControl.tabs.roles')}
            </button>
            <button 
              className={`tab-btn ${activeTab === 'tenants' ? 'active' : ''}`}
              onClick={() => setActiveTab('tenants')}
            >
              <span className="tab-icon"><FaBuilding /></span>
              {t('admin.accessControl.tabs.tenants')}
            </button>
            <button 
              className={`tab-btn ${activeTab === 'navigation' ? 'active' : ''}`}
              onClick={() => setActiveTab('navigation')}
            >
              <span className="tab-icon"><FaListAlt /></span>
              {t('admin.accessControl.tabs.navigation')}
            </button>
          </div>
          
          <div className="tab-content">
            {activeTab === 'permissions' && renderPermissionsTab()}
            {activeTab === 'roles' && renderRolesTab()}
            {activeTab === 'tenants' && renderTenantsTab()}
            {activeTab === 'navigation' && renderNavigationTab()}
          </div>
        </>
      )}
    </div>
  );
};

export default AccessControlPanel;
