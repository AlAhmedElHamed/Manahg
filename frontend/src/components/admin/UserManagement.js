import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import AdminService from '../../services/admin.service';
import './UserManagement.css';

const UserManagement = () => {
  const { t } = useTranslation('admin');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [defaultPermissions, setDefaultPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editMode, setEditMode] = useState(null); // 'role' or 'permissions'
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch users data from API
      const usersResponse = await AdminService.getUsers();
      setUsers(usersResponse.users || []);
      
      // Fetch roles data from API
      const rolesResponse = await AdminService.getRoles();
      setRoles(rolesResponse.roles || []);
      
      // Fetch permissions data from API
      const permissionsResponse = await AdminService.getPermissions();
      setPermissions(permissionsResponse.permissions || []);
      
      // Fetch default permissions by role
      const defaultPermissionsResponse = await AdminService.getDefaultPermissions();
      setDefaultPermissions(defaultPermissionsResponse.defaultPermissions || {});
      
      setLoading(false);
    } catch (err) {
      setError('Failed to load user data. Please try again.');
      console.error('Error fetching user management data:', err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle user selection
  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setEditMode(null);
    setSelectedRole(user.role);
    setSelectedPermissions(user.permissions);
    setSuccessMessage('');
  };

  // Handle role change
  const handleRoleChange = (e) => {
    setSelectedRole(e.target.value);
  };

  // Handle permission toggle
  const handlePermissionToggle = (permission) => {
    setSelectedPermissions(prevPermissions => {
      if (prevPermissions.includes(permission)) {
        return prevPermissions.filter(p => p !== permission);
      } else {
        return [...prevPermissions, permission];
      }
    });
  };

  // Apply default permissions for selected role
  const applyDefaultPermissions = () => {
    if (selectedRole && defaultPermissions[selectedRole]) {
      setSelectedPermissions(defaultPermissions[selectedRole]);
    }
  };

  // Save role changes
  const saveRoleChanges = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      
      // In a real app, we would make an API call here
      // For now, we'll just update the local state
      
      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user._id === selectedUser._id 
            ? { ...user, role: selectedRole } 
            : user
        )
      );
      
      setSelectedUser(prevUser => ({
        ...prevUser,
        role: selectedRole
      }));
      
      setSuccessMessage(t('admin.userManagementSection.roleUpdateSuccess'));
      setEditMode(null);
      
    } catch (err) {
      setError(t('admin.userManagementSection.roleUpdateError'));
      console.error('Error updating user role:', err);
    } finally {
      setLoading(false);
    }
  };

  // Save permission changes
  const savePermissionChanges = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      
      // In a real app, we would make an API call here
      // For now, we'll just update the local state
      
      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user._id === selectedUser._id 
            ? { ...user, permissions: selectedPermissions } 
            : user
        )
      );
      
      setSelectedUser(prevUser => ({
        ...prevUser,
        permissions: selectedPermissions
      }));
      
      setSuccessMessage(t('admin.userManagementSection.permissionsUpdateSuccess'));
      setEditMode(null);
      
    } catch (err) {
      setError(t('admin.userManagementSection.permissionsUpdateError'));
      console.error('Error updating user permissions:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group permissions by category
  const groupPermissionsByCategory = () => {
    const grouped = {};
    
    permissions.forEach(permission => {
      const category = permission.id.split(':')[0];
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(permission.id);
    });
    
    return grouped;
  };

  if (loading && !users.length) {
    return <div className="loading">{t('admin.userManagementSection.loadingData')}</div>;
  }

  return (
    <div className="user-management-container">
      <h2>{t('admin.userManagementSection.title')}</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="user-management-content">
        <div className="users-list">
          <h3>{t('admin.userManagementSection.users')}</h3>
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>{t('admin.userManagementSection.nameColumn')}</th>
                  <th>{t('admin.userManagementSection.emailColumn')}</th>
                  <th>{t('admin.userManagementSection.roleColumn')}</th>
                  <th>{t('admin.userManagementSection.actionsColumn')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr 
                    key={user._id} 
                    className={selectedUser && selectedUser._id === user._id ? 'selected' : ''}
                  >
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge role-${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleUserSelect(user)}
                      >
                        {t('admin.userManagementSection.manageButton')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {selectedUser && (
          <div className="user-details">
            <h3>{t('admin.userManagementSection.userDetails')}</h3>
            <div className="user-info">
              <p><strong>{t('admin.userManagementSection.nameLabel')}:</strong> {selectedUser.name}</p>
              <p><strong>{t('admin.userManagementSection.emailLabel')}:</strong> {selectedUser.email}</p>
              <p>
                <strong>{t('admin.userManagementSection.roleLabel')}:</strong> 
                <span className={`role-badge role-${selectedUser.role}`}>
                  {selectedUser.role}
                </span>
                {!editMode && (
                  <button 
                    className="btn btn-sm btn-outline-primary ml-2"
                    onClick={() => setEditMode('role')}
                  >
                    {t('admin.userManagementSection.changeRoleButton')}
                  </button>
                )}
              </p>
              
              {editMode === 'role' && (
                <div className="edit-role">
                  <div className="form-group">
                    <label htmlFor="role">{t('admin.userManagementSection.selectRoleLabel')}</label>
                    <select 
                      id="role" 
                      className="form-control"
                      value={selectedRole}
                      onChange={handleRoleChange}
                    >
                      {roles.map(role => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-actions">
                    <button 
                      className="btn btn-primary"
                      onClick={saveRoleChanges}
                      disabled={loading}
                    >
                      {loading ? t('admin.userManagementSection.saving') : t('admin.userManagementSection.saveRoleButton')}
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditMode(null);
                        setSelectedRole(selectedUser.role);
                      }}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              
              <div className="permissions-section">
                <div className="permissions-header">
                  <h4>{t('admin.userManagementSection.permissionsTitle')}</h4>
                  {!editMode && (
                    <button 
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => setEditMode('permissions')}
                    >
                      {t('admin.userManagementSection.editPermissionsButton')}
                    </button>
                  )}
                </div>
                
                {editMode === 'permissions' && (
                  <div className="edit-permissions">
                    <div className="permissions-actions">
                      <button 
                        className="btn btn-sm btn-outline-secondary"
                        onClick={applyDefaultPermissions}
                      >
                        {t('admin.userManagementSection.applyDefaultPermissions', { role: selectedRole })}
                      </button>
                    </div>
                    
                    <div className="permissions-list">
                      {Object.entries(groupPermissionsByCategory()).map(([category, categoryPermissions]) => (
                        <div key={category} className="permission-category">
                          <h5 className="category-title">{category.charAt(0).toUpperCase() + category.slice(1)}</h5>
                          <div className="category-permissions">
                            {categoryPermissions.map(permissionId => (
                              <div key={permissionId} className="permission-item">
                                <label className="permission-label">
                                  <input 
                                    type="checkbox"
                                    checked={selectedPermissions.includes(permissionId)}
                                    onChange={() => handlePermissionToggle(permissionId)}
                                  />
                                  <span className="permission-name">
                                    {permissionId.split(':')[1].charAt(0).toUpperCase() + permissionId.split(':')[1].slice(1).replace(/_/g, ' ')}
                                  </span>
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="form-actions">
                      <button 
                        className="btn btn-primary"
                        onClick={savePermissionChanges}
                        disabled={loading}
                      >
                        {loading ? t('admin.userManagementSection.saving') : t('admin.userManagementSection.savePermissionsButton')}
                      </button>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditMode(null);
                          setSelectedPermissions(selectedUser.permissions);
                        }}
                        disabled={loading}
                      >
                        {t('common.cancel')}
                      </button>
                    </div>
                  </div>
                )}
                
                {!editMode && (
                  <div className="current-permissions">
                    {selectedUser.permissions && selectedUser.permissions.length > 0 ? (
                      <ul className="permissions-list">
                        {selectedUser.permissions.map(permission => (
                          <li key={permission} className="permission-item">
                            <span className="permission-badge">
                              {permission}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>{t('admin.userManagementSection.noPermissionsAssigned')}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;

