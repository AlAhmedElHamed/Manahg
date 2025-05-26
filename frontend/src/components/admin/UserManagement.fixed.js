import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { mockUserAccounts } from '../../utils/mockData';
import './UserManagement.css';

const UserManagement = () => {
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
      
      // Use mock data directly instead of API calls
      // Mock users from mockUserAccounts
      setUsers(mockUserAccounts);
      
      // Mock roles
      const mockRoles = [
        { id: 'admin', name: 'Administrator', description: 'Full system access' },
        { id: 'instructor', name: 'Instructor', description: 'Course creation and management' },
        { id: 'student', name: 'Student', description: 'Course access and learning' },
        { id: 'affiliate', name: 'Affiliate', description: 'Promotion and commission' },
        { id: 'user', name: 'Regular User', description: 'Basic access' },
        { id: 'demo', name: 'Demo User', description: 'Limited preview access' }
      ];
      
      // Mock permissions
      const mockPermissions = [
        { id: 'admin:access', name: 'Admin Access', description: 'Access admin area' },
        { id: 'admin:manage_users', name: 'Manage Users', description: 'Create, edit, delete users' },
        { id: 'admin:manage_roles', name: 'Manage Roles', description: 'Assign roles to users' },
        { id: 'admin:view_analytics', name: 'View Analytics', description: 'Access analytics data' },
        { id: 'instructor:create_courses', name: 'Create Courses', description: 'Create new courses' },
        { id: 'instructor:edit_courses', name: 'Edit Courses', description: 'Edit existing courses' },
        { id: 'instructor:view_students', name: 'View Students', description: 'View student data' },
        { id: 'student:access_courses', name: 'Access Courses', description: 'View and take courses' },
        { id: 'student:take_quizzes', name: 'Take Quizzes', description: 'Take course quizzes' },
        { id: 'student:view_progress', name: 'View Progress', description: 'View learning progress' },
        { id: 'affiliate:create_links', name: 'Create Links', description: 'Create affiliate links' },
        { id: 'affiliate:view_commissions', name: 'View Commissions', description: 'View commission data' }
      ];
      
      // Mock default permissions by role
      const mockDefaultPermissions = {
        admin: ['admin:access', 'admin:manage_users', 'admin:manage_roles', 'admin:view_analytics'],
        instructor: ['instructor:create_courses', 'instructor:edit_courses', 'instructor:view_students'],
        student: ['student:access_courses', 'student:take_quizzes', 'student:view_progress'],
        affiliate: ['affiliate:create_links', 'affiliate:view_commissions'],
        user: ['student:access_courses', 'student:take_quizzes', 'student:view_progress'],
        demo: ['student:access_courses']
      };
      
      setRoles(mockRoles);
      setPermissions(mockPermissions);
      setDefaultPermissions(mockDefaultPermissions);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to load user data');
      console.error('Error setting up mock data:', err);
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
      
      setSuccessMessage('User role updated successfully');
      setEditMode(null);
      
    } catch (err) {
      setError('Failed to update user role');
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
      
      setSuccessMessage('User permissions updated successfully');
      setEditMode(null);
      
    } catch (err) {
      setError('Failed to update user permissions');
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
    return <div className="loading">Loading user data...</div>;
  }

  return (
    <div className="user-management-container">
      <h2>User Management</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      
      <div className="user-management-content">
        <div className="users-list">
          <h3>Users</h3>
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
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
                        Manage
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
            <h3>User Details</h3>
            <div className="user-info">
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p>
                <strong>Role:</strong> 
                <span className={`role-badge role-${selectedUser.role}`}>
                  {selectedUser.role}
                </span>
                {!editMode && (
                  <button 
                    className="btn btn-sm btn-outline-primary ml-2"
                    onClick={() => setEditMode('role')}
                  >
                    Change Role
                  </button>
                )}
              </p>
              
              {editMode === 'role' && (
                <div className="edit-role">
                  <div className="form-group">
                    <label htmlFor="role">Select Role:</label>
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
                      {loading ? 'Saving...' : 'Save Role'}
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
                  <h4>Permissions</h4>
                  {!editMode && (
                    <button 
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => setEditMode('permissions')}
                    >
                      Edit Permissions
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
                        Apply Default Permissions for {selectedRole}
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
                        {loading ? 'Saving...' : 'Save Permissions'}
                      </button>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditMode(null);
                          setSelectedPermissions(selectedUser.permissions);
                        }}
                        disabled={loading}
                      >
                        Cancel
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
                      <p>No specific permissions assigned.</p>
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
