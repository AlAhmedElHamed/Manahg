import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaUsers, FaUserShield, FaUserClock, FaSearch, 
  FaFilter, FaEdit, FaTimes, FaCheck, FaEye, 
  FaPen, FaBan, FaCalendarAlt, FaInfoCircle, FaExclamationTriangle, 
  FaSpinner, FaTrash, FaPlus, FaUserPlus, FaUserMinus
} from 'react-icons/fa';
import { 
  getResourceAccessControl, 
  updateResourceAccess, 
  createUserGroup, 
  updateUserGroup, 
  deleteUserGroup, 
  getResourceAccessLogs
} from '../../../services/schoolService';
import './resources.css';

const ResourceAccessControl = () => {
  const { t } = useTranslation(['resources', 'common']);
  const [activeTab, setActiveTab] = useState('users');
  const [resources, setResources] = useState([]);
  const [users, setUsers] = useState([]);
  const [userGroups, setUserGroups] = useState([]);
  const [accessLogs, setAccessLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserAccess, setSelectedUserAccess] = useState([]);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupForm, setGroupForm] = useState({
    id: '',
    name: '',
    description: '',
    members: []
  });
  const [isEditingGroup, setIsEditingGroup] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  
  useEffect(() => {
    // Load data from API
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const accessControlData = await getResourceAccessControl();
        
        setResources(accessControlData.resources || []);
        setUsers(accessControlData.users || []);
        setUserGroups(accessControlData.userGroups || []);
        
        // Get access logs separately
        const logsData = await getResourceAccessLogs();
        setAccessLogs(logsData || []);
        
      } catch (err) {
        console.error('Error fetching resource access data:', err);
        setError(t('resources:loadError', 'Failed to load resource access control data'));
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [t]);
  
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleRoleFilter = (e) => {
    setFilterRole(e.target.value);
  };

  const handleEditAccess = async (user) => {
    setSelectedUser(user);
    setIsSaving(true);
    
    try {
      // Get user's resource access settings from API
      const userAccess = await getResourceAccessControl(user.id);
      setSelectedUserAccess(userAccess || []);
    } catch (err) {
      console.error('Error fetching user access data:', err);
      setError(t('resources:userAccessError', 'Failed to load access settings for this user'));
    } finally {
      setIsSaving(false);
      setShowEditModal(true);
    }
  };

  const handleAccessLevelChange = (resourceId, level) => {
    setSelectedUserAccess(prev => 
      prev.map(access => 
        access.resourceId === resourceId ? { ...access, accessLevel: level } : access
      )
    );
  };

  const handleExpiryDateChange = (resourceId, date) => {
    setSelectedUserAccess(prev => 
      prev.map(access => 
        access.resourceId === resourceId ? { ...access, expiryDate: date } : access
      )
    );
  };

  const handleSaveAccess = async () => {
    if (!selectedUser) return;
    
    setIsSaving(true);
    setError(null);
    
    try {
      await updateResourceAccess(selectedUser.id, selectedUserAccess);
      setShowEditModal(false);
      setSelectedUser(null);
      setSelectedUserAccess([]);
    } catch (err) {
      console.error('Error saving access settings:', err);
      setError(t('resources:saveAccessError', 'Failed to save access settings'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddGroup = () => {
    setGroupForm({
      id: '',
      name: '',
      description: '',
      members: []
    });
    setIsEditingGroup(false);
    setShowGroupModal(true);
  };

  const handleEditGroup = (group) => {
    setGroupForm({
      id: group.id,
      name: group.name,
      description: group.description,
      members: [...group.members]
    });
    setIsEditingGroup(true);
    setShowGroupModal(true);
  };

  const handleGroupInputChange = (e) => {
    const { name, value } = e.target;
    setGroupForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const toggleGroupMember = (userId) => {
    setGroupForm(prev => {
      const members = [...prev.members];
      const index = members.indexOf(userId);
      
      if (index === -1) {
        members.push(userId);
      } else {
        members.splice(index, 1);
      }
      
      return {
        ...prev,
        members
      };
    });
  };

  const handleSaveGroup = async () => {
    if (!groupForm.name) {
      setError(t('resources:groupNameRequired', 'Group name is required'));
      return;
    }
    
    setIsSaving(true);
    setError(null);
    
    try {
      if (isEditingGroup) {
        await updateUserGroup(groupForm);
      } else {
        await createUserGroup(groupForm);
      }
      
      // Refresh user groups
      const accessControlData = await getResourceAccessControl();
      setUserGroups(accessControlData.userGroups || []);
      
      setShowGroupModal(false);
      setGroupForm({
        id: '',
        name: '',
        description: '',
        members: []
      });
    } catch (err) {
      console.error('Error saving group:', err);
      setError(t('resources:saveGroupError', 'Failed to save user group'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm(t('resources:confirmDeleteGroup', 'Are you sure you want to delete this group?'))) {
      return;
    }
    
    setIsSaving(true);
    setError(null);
    
    try {
      await deleteUserGroup(groupId);
      
      // Refresh user groups
      const accessControlData = await getResourceAccessControl();
      setUserGroups(accessControlData.userGroups || []);
    } catch (err) {
      console.error('Error deleting group:', err);
      setError(t('resources:deleteGroupError', 'Failed to delete user group'));
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString();
  };

  const getAccessLevelClass = (level) => {
    switch (level) {
      case 'view':
        return 'access-view';
      case 'edit':
        return 'access-edit';
      case 'admin':
        return 'access-admin';
      default:
        return 'access-none';
    }
  };

  const getAccessLevelIcon = (level) => {
    switch (level) {
      case 'view':
        return <FaEye />;
      case 'edit':
        return <FaPen />;
      case 'admin':
        return <FaUserShield />;
      default:
        return <FaBan />;
    }
  };

  const getUserById = (userId) => {
    return users.find(user => user.id === userId) || { name: 'Unknown User' };
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === '' || 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    
    return matchesSearch && matchesRole;
  });

  const renderUsersTab = () => {
    if (isLoading) {
      return (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>{t('common:loading', 'Loading...')}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-container">
          <FaExclamationTriangle />
          <p>{error}</p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.reload()}
          >
            {t('common:retry', 'Retry')}
          </button>
        </div>
      );
    }

    return (
      <div className="users-tab">
        <div className="filters">
          <div className="search-box">
            <FaSearch />
            <input 
              type="text" 
              placeholder={t('resources:searchUsers', 'Search users...')} 
              value={searchTerm} 
              onChange={handleSearch} 
            />
          </div>
          <div className="role-filter">
            <FaFilter />
            <select value={filterRole} onChange={handleRoleFilter}>
              <option value="all">{t('resources:allRoles', 'All Roles')}</option>
              <option value="Teacher">{t('resources:teacher', 'Teacher')}</option>
              <option value="Administrator">{t('resources:admin', 'Administrator')}</option>
              <option value="Student">{t('resources:student', 'Student')}</option>
              <option value="Teaching Assistant">{t('resources:ta', 'Teaching Assistant')}</option>
            </select>
          </div>
        </div>

        <table className="users-table">
          <thead>
            <tr>
              <th>{t('resources:name', 'Name')}</th>
              <th>{t('resources:email', 'Email')}</th>
              <th>{t('resources:role', 'Role')}</th>
              <th>{t('resources:actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-results">
                  {t('resources:noUsersFound', 'No users found matching your criteria')}
                </td>
              </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="user-info">
                      <img src={user.avatar || 'https://via.placeholder.com/40'} alt={user.name} />
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <button 
                      className="btn btn-sm btn-primary" 
                      onClick={() => handleEditAccess(user)}
                      disabled={isSaving}
                    >
                      <FaEdit /> {t('resources:manageAccess', 'Manage Access')}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {showEditModal && (
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {t('resources:manageAccessFor', 'Manage Access for')} {selectedUser?.name}
                </h3>
                <button className="close-btn" onClick={() => setShowEditModal(false)} disabled={isSaving}>
                  <FaTimes />
                </button>
              </div>
              <div className="modal-body">
                {error && <div className="error-message">{error}</div>}
                
                {isSaving ? (
                  <div className="loading-container">
                    <FaSpinner className="spinner" />
                    <p>{t('common:loading', 'Loading...')}</p>
                  </div>
                ) : (
                  <table className="resource-access-table">
                    <thead>
                      <tr>
                        <th>{t('resources:resource', 'Resource')}</th>
                        <th>{t('resources:accessLevel', 'Access Level')}</th>
                        <th>{t('resources:expiry', 'Expiry Date')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedUserAccess.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="no-results">
                            {t('resources:noResourcesAssigned', 'No resources assigned to this user')}
                          </td>
                        </tr>
                      ) : (
                        selectedUserAccess.map(access => (
                          <tr key={access.resourceId}>
                            <td>{access.resourceTitle}</td>
                            <td>
                              <select 
                                value={access.accessLevel} 
                                onChange={(e) => handleAccessLevelChange(access.resourceId, e.target.value)}
                                className={getAccessLevelClass(access.accessLevel)}
                              >
                                <option value="none">{t('resources:noAccess', 'No Access')}</option>
                                <option value="view">{t('resources:viewAccess', 'View')}</option>
                                <option value="edit">{t('resources:editAccess', 'Edit')}</option>
                                <option value="admin">{t('resources:adminAccess', 'Admin')}</option>
                              </select>
                            </td>
                            <td>
                              <input 
                                type="date" 
                                value={access.expiryDate || ''} 
                                onChange={(e) => handleExpiryDateChange(access.resourceId, e.target.value)}
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setShowEditModal(false)}
                  disabled={isSaving}
                >
                  {t('common:cancel', 'Cancel')}
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleSaveAccess}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <FaSpinner className="spinner" />
                      {t('common:saving', 'Saving...')}
                    </>
                  ) : (
                    <>
                      <FaCheck />
                      {t('common:save', 'Save')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderGroupsTab = () => {
    if (isLoading) {
      return (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>{t('common:loading', 'Loading...')}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-container">
          <FaExclamationTriangle />
          <p>{error}</p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.reload()}
          >
            {t('common:retry', 'Retry')}
          </button>
        </div>
      );
    }

    return (
      <div className="groups-tab">
        <div className="tab-actions">
          <button className="btn btn-primary" onClick={handleAddGroup} disabled={isSaving}>
            <FaPlus /> {t('resources:addGroup', 'Add Group')}
          </button>
        </div>

        <div className="groups-grid">
          {userGroups.length === 0 ? (
            <div className="no-groups">
              <p>{t('resources:noGroups', 'No user groups defined')}</p>
              <button className="btn btn-primary" onClick={handleAddGroup} disabled={isSaving}>
                <FaPlus /> {t('resources:createFirstGroup', 'Create your first group')}
              </button>
            </div>
          ) : (
            userGroups.map(group => (
              <div className="group-card" key={group.id}>
                <div className="group-header">
                  <h3>{group.name}</h3>
                  <div className="group-actions">
                    <button 
                      className="btn btn-sm btn-secondary" 
                      onClick={() => handleEditGroup(group)}
                      disabled={isSaving}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={() => handleDeleteGroup(group.id)}
                      disabled={isSaving}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
                <p className="group-description">{group.description || t('resources:noDescription', 'No description')}</p>
                <div className="group-members">
                  <h4>
                    <FaUsers /> 
                    {t('resources:members', 'Members')} ({group.members.length})
                  </h4>
                  <ul>
                    {group.members.length === 0 ? (
                      <li className="no-members">{t('resources:noMembers', 'No members in this group')}</li>
                    ) : (
                      group.members.slice(0, 5).map(userId => {
                        const user = getUserById(userId);
                        return (
                          <li key={userId}>
                            <img src={user.avatar || 'https://via.placeholder.com/30'} alt={user.name} />
                            <span>{user.name}</span>
                          </li>
                        );
                      })
                    )}
                    {group.members.length > 5 && (
                      <li className="more-members">
                        +{group.members.length - 5} {t('resources:moreMembers', 'more')}
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            ))
          )}
        </div>

        {showGroupModal && (
          <div className="modal">
            <div className="modal-content">
              <div className="modal-header">
                <h3>
                  {isEditingGroup 
                    ? t('resources:editGroup', 'Edit Group') 
                    : t('resources:addGroup', 'Add Group')}
                </h3>
                <button className="close-btn" onClick={() => setShowGroupModal(false)} disabled={isSaving}>
                  <FaTimes />
                </button>
              </div>
              <div className="modal-body">
                {error && <div className="error-message">{error}</div>}
                
                <div className="form-group">
                  <label htmlFor="name">{t('resources:groupName', 'Group Name')}*</label>
                  <input 
                    type="text" 
                    id="name" 
                    name="name" 
                    value={groupForm.name} 
                    onChange={handleGroupInputChange} 
                    required 
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="description">{t('resources:groupDescription', 'Description')}</label>
                  <textarea 
                    id="description" 
                    name="description" 
                    value={groupForm.description} 
                    onChange={handleGroupInputChange} 
                  />
                </div>
                
                <div className="form-group">
                  <label>{t('resources:members', 'Members')}</label>
                  <div className="members-selector">
                    {users.map(user => (
                      <div 
                        key={user.id} 
                        className={`member-item ${groupForm.members.includes(user.id) ? 'selected' : ''}`}
                        onClick={() => toggleGroupMember(user.id)}
                      >
                        <img src={user.avatar || 'https://via.placeholder.com/30'} alt={user.name} />
                        <span>{user.name}</span>
                        <span className="role-badge">{user.role}</span>
                        {groupForm.members.includes(user.id) ? (
                          <FaUserMinus className="member-action" />
                        ) : (
                          <FaUserPlus className="member-action" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setShowGroupModal(false)}
                  disabled={isSaving}
                >
                  {t('common:cancel', 'Cancel')}
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleSaveGroup}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <FaSpinner className="spinner" />
                      {t('common:saving', 'Saving...')}
                    </>
                  ) : (
                    <>
                      <FaCheck />
                      {t('common:save', 'Save')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderLogsTab = () => {
    if (isLoading) {
      return (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>{t('common:loading', 'Loading...')}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-container">
          <FaExclamationTriangle />
          <p>{error}</p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.reload()}
          >
            {t('common:retry', 'Retry')}
          </button>
        </div>
      );
    }

    return (
      <div className="logs-tab">
        <div className="filters">
          <div className="search-box">
            <FaSearch />
            <input 
              type="text" 
              placeholder={t('resources:searchLogs', 'Search logs...')} 
              value={searchTerm} 
              onChange={handleSearch} 
            />
          </div>
        </div>

        <table className="logs-table">
          <thead>
            <tr>
              <th>{t('resources:timestamp', 'Timestamp')}</th>
              <th>{t('resources:user', 'User')}</th>
              <th>{t('resources:resource', 'Resource')}</th>
              <th>{t('resources:action', 'Action')}</th>
              <th>{t('resources:ipAddress', 'IP Address')}</th>
            </tr>
          </thead>
          <tbody>
            {accessLogs.length === 0 ? (
              <tr>
                <td colSpan="5" className="no-results">
                  {t('resources:noLogsFound', 'No access logs found')}
                </td>
              </tr>
            ) : (
              accessLogs.map(log => (
                <tr key={log.id}>
                  <td>
                    <div className="timestamp">
                      <div className="date">{formatDate(log.timestamp)}</div>
                      <div className="time">{formatTime(log.timestamp)}</div>
                    </div>
                  </td>
                  <td>
                    <div className="user-info">
                      <span>{log.userName}</span>
                      <span className="role-badge">{log.userRole}</span>
                    </div>
                  </td>
                  <td>{log.resourceTitle}</td>
                  <td>
                    <span className={`action-badge action-${log.action}`}>
                      {log.action}
                    </span>
                  </td>
                  <td>{log.ipAddress}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="resource-access-control">
      <h2 className="page-title">
        <FaUserShield /> {t('resources:resourceAccessControl', 'Resource Access Control')}
      </h2>
      
      {error && !isLoading && (
        <div className="alert alert-danger">
          <FaExclamationTriangle /> {error}
        </div>
      )}

      <div className="tabs">
        <div 
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <FaUsers /> {t('resources:users', 'Users')}
        </div>
        <div 
          className={`tab ${activeTab === 'groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          <FaUserShield /> {t('resources:groups', 'Groups')}
        </div>
        <div 
          className={`tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          <FaUserClock /> {t('resources:accessLogs', 'Access Logs')}
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'users' && renderUsersTab()}
        {activeTab === 'groups' && renderGroupsTab()}
        {activeTab === 'logs' && renderLogsTab()}
      </div>
    </div>
  );
};

export default ResourceAccessControl;
