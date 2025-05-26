import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaUsers, FaUserShield, FaUserClock, FaSearch, 
  FaFilter, FaEdit, FaTimes, FaCheck, FaEye, 
  FaPen, FaBan, FaCalendarAlt, FaInfoCircle
} from 'react-icons/fa';
import './resources.css';

const ResourceAccessControl = () => {
  const { t } = useTranslation();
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

  useEffect(() => {
    // Load mock data
    const mockResources = generateMockResources();
    const mockUsers = generateMockUsers();
    const mockUserGroups = generateMockUserGroups(mockUsers);
    const mockAccessLogs = generateMockAccessLogs(mockUsers, mockResources);
    
    setResources(mockResources);
    setUsers(mockUsers);
    setUserGroups(mockUserGroups);
    setAccessLogs(mockAccessLogs);
  }, []);

  const generateMockResources = () => {
    const resourceTypes = ['document', 'pdf', 'image', 'video', 'presentation'];
    const categories = ['Lesson Plans', 'Worksheets', 'Presentations', 'Assessments', 'Reference Materials'];
    
    return Array.from({ length: 10 }, (_, i) => {
      const type = resourceTypes[Math.floor(Math.random() * resourceTypes.length)];
      const category = categories[Math.floor(Math.random() * categories.length)];
      
      return {
        id: `resource-${i + 1}`,
        title: `${category} - ${type.charAt(0).toUpperCase() + type.slice(1)} ${i + 1}`,
        type,
        category
      };
    });
  };

  const generateMockUsers = () => {
    const roles = ['Teacher', 'Administrator', 'Student', 'Teaching Assistant'];
    
    return Array.from({ length: 20 }, (_, i) => {
      const role = roles[Math.floor(Math.random() * roles.length)];
      const name = getRandomName();
      
      return {
        id: `user-${i + 1}`,
        name,
        email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
        role,
        avatar: `https://picsum.photos/seed/user${i + 1}/100`
      };
    });
  };

  const generateMockUserGroups = (users) => {
    const groups = [
      {
        id: 'group-1',
        name: 'Science Department',
        description: 'All science teachers and teaching assistants',
        members: []
      },
      {
        id: 'group-2',
        name: 'Math Department',
        description: 'All math teachers and teaching assistants',
        members: []
      },
      {
        id: 'group-3',
        name: 'Administrators',
        description: 'School administrators and department heads',
        members: []
      },
      {
        id: 'group-4',
        name: 'Senior Students',
        description: 'All senior year students',
        members: []
      }
    ];
    
    // Assign random users to groups
    users.forEach(user => {
      const randomGroupCount = Math.floor(Math.random() * 2) + 1; // 1-2 groups per user
      
      for (let i = 0; i < randomGroupCount; i++) {
        const randomGroupIndex = Math.floor(Math.random() * groups.length);
        if (!groups[randomGroupIndex].members.includes(user.id)) {
          groups[randomGroupIndex].members.push(user.id);
        }
      }
    });
    
    return groups;
  };

  const generateMockAccessLogs = (users, resources) => {
    const actions = ['viewed', 'downloaded', 'shared', 'edited'];
    const logs = [];
    
    // Generate 50 random access logs
    for (let i = 0; i < 50; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const resource = resources[Math.floor(Math.random() * resources.length)];
      const action = actions[Math.floor(Math.random() * actions.length)];
      
      // Random date within the last 30 days
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      logs.push({
        id: `log-${i + 1}`,
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        resourceId: resource.id,
        resourceTitle: resource.title,
        action,
        timestamp: date.toISOString(),
        ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
      });
    }
    
    // Sort logs by timestamp (newest first)
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const getRandomName = () => {
    const firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 
      'William', 'Elizabeth', 'David', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah'
    ];
    
    const lastNames = [
      'Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson', 
      'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin'
    ];
    
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleRoleFilter = (e) => {
    setFilterRole(e.target.value);
  };

  const handleEditAccess = (user) => {
    setSelectedUser(user);
    
    // Generate mock access settings for the user
    const userAccess = resources.map(resource => {
      const randomAccess = ['none', 'view', 'edit', 'admin'][Math.floor(Math.random() * 4)];
      const hasExpiry = Math.random() > 0.7;
      
      // Random expiry date within the next 90 days
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + Math.floor(Math.random() * 90) + 1);
      
      return {
        resourceId: resource.id,
        resourceTitle: resource.title,
        accessLevel: randomAccess,
        expiryDate: hasExpiry ? expiryDate.toISOString().split('T')[0] : null
      };
    });
    
    setSelectedUserAccess(userAccess);
    setShowEditModal(true);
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

  const handleSaveAccess = () => {
    // In a real application, this would save the access settings to the backend
    alert(t('Access settings saved successfully for {{name}}', { name: selectedUser.name }));
    setShowEditModal(false);
    setSelectedUser(null);
    setSelectedUserAccess([]);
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

  const handleSaveGroup = () => {
    if (isEditingGroup) {
      // Update existing group
      setUserGroups(prev => 
        prev.map(group => 
          group.id === groupForm.id ? { ...groupForm } : group
        )
      );
    } else {
      // Add new group
      const newGroup = {
        ...groupForm,
        id: `group-${Date.now()}`
      };
      setUserGroups([...userGroups, newGroup]);
    }
    
    setShowGroupModal(false);
  };

  const handleDeleteGroup = (groupId) => {
    if (window.confirm(t('Are you sure you want to delete this group?'))) {
      setUserGroups(prev => prev.filter(group => group.id !== groupId));
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  };

  const getAccessLevelClass = (level) => {
    switch (level) {
      case 'admin': return 'access-level-admin';
      case 'edit': return 'access-level-edit';
      case 'view': return 'access-level-view';
      case 'none': return 'access-level-none';
      default: return '';
    }
  };

  const getAccessLevelIcon = (level) => {
    switch (level) {
      case 'admin': return <FaUserShield />;
      case 'edit': return <FaPen />;
      case 'view': return <FaEye />;
      case 'none': return <FaBan />;
      default: return null;
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === '' || 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    
    return matchesSearch && matchesRole;
  });

  const getUserById = (userId) => {
    return users.find(user => user.id === userId) || { name: 'Unknown User' };
  };

  const renderUsersTab = () => {
    return (
      <div className="access-users-tab">
        <div className="tab-actions">
          <div className="search-filter-container">
            <div className="search-input-container">
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                className="form-control search-input"
                placeholder={t('Search users...')}
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
            
            <select 
              className="form-control filter-dropdown"
              value={filterRole}
              onChange={handleRoleFilter}
            >
              <option value="all">{t('All Roles')}</option>
              <option value="Teacher">{t('Teachers')}</option>
              <option value="Administrator">{t('Administrators')}</option>
              <option value="Student">{t('Students')}</option>
              <option value="Teaching Assistant">{t('Teaching Assistants')}</option>
            </select>
          </div>
        </div>
        
        <table className="access-table">
          <thead>
            <tr>
              <th>{t('User')}</th>
              <th>{t('Email')}</th>
              <th>{t('Role')}</th>
              <th>{t('Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="user-info">
                      <div className="user-avatar">
                        <img src={user.avatar} alt={user.name} />
                      </div>
                      <span className="user-name">{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <div className="access-actions">
                      <button 
                        className="btn btn-outline" 
                        onClick={() => handleEditAccess(user)}
                      >
                        <FaEdit className="icon" /> {t('Edit Access')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-results">
                  <FaInfoCircle className="icon" />
                  <p>{t('No users found matching your criteria.')}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const renderGroupsTab = () => {
    return (
      <div className="access-groups-tab">
        <div className="tab-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleAddGroup}
          >
            <FaUsers className="icon" /> {t('Add User Group')}
          </button>
        </div>
        
        <div className="groups-container">
          {userGroups.length > 0 ? (
            userGroups.map(group => (
              <div key={group.id} className="group-card">
                <div className="group-header">
                  <h3 className="group-name">{group.name}</h3>
                  <div className="group-actions">
                    <button 
                      className="btn btn-icon" 
                      onClick={() => handleEditGroup(group)}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="btn btn-icon" 
                      onClick={() => handleDeleteGroup(group.id)}
                    >
                      <FaTimes />
                    </button>
                  </div>
                </div>
                <p className="group-description">{group.description}</p>
                <div className="group-members">
                  <h4>{t('Members')} ({group.members.length})</h4>
                  <div className="members-list">
                    {group.members.slice(0, 5).map(memberId => {
                      const user = getUserById(memberId);
                      return (
                        <div key={memberId} className="member-item">
                          <div className="member-avatar">
                            <img src={user.avatar} alt={user.name} />
                          </div>
                          <span className="member-name">{user.name}</span>
                        </div>
                      );
                    })}
                    {group.members.length > 5 && (
                      <div className="more-members">
                        +{group.members.length - 5} {t('more')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-groups">
              <FaInfoCircle className="icon" />
              <p>{t('No user groups have been created yet.')}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderLogsTab = () => {
    return (
      <div className="access-logs-tab">
        <div className="tab-actions">
          <div className="search-filter-container">
            <div className="search-input-container">
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                className="form-control search-input"
                placeholder={t('Search logs...')}
              />
            </div>
            
            <select className="form-control filter-dropdown">
              <option value="all">{t('All Actions')}</option>
              <option value="viewed">{t('Viewed')}</option>
              <option value="downloaded">{t('Downloaded')}</option>
              <option value="shared">{t('Shared')}</option>
              <option value="edited">{t('Edited')}</option>
            </select>
            
            <input 
              type="date" 
              className="form-control date-filter"
              placeholder={t('Filter by date')}
            />
          </div>
        </div>
        
        <table className="access-table">
          <thead>
            <tr>
              <th>{t('User')}</th>
              <th>{t('Resource')}</th>
              <th>{t('Action')}</th>
              <th>{t('Date & Time')}</th>
              <th>{t('IP Address')}</th>
            </tr>
          </thead>
          <tbody>
            {accessLogs.slice(0, 10).map(log => (
              <tr key={log.id}>
                <td>
                  <div className="user-info">
                    <span className="user-name">{log.userName}</span>
                    <span className="user-role">({log.userRole})</span>
                  </div>
                </td>
                <td>{log.resourceTitle}</td>
                <td>
                  <span className={`action-${log.action}`}>{log.action}</span>
                </td>
                <td>
                  <div className="log-timestamp">
                    <div>{formatDate(log.timestamp)}</div>
                    <div>{formatTime(log.timestamp)}</div>
                  </div>
                </td>
                <td>{log.ipAddress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="resources-container">
      <div className="page-header">
        <h1 className="page-title">{t('Resource Access Control')}</h1>
        <p className="page-description">
          {t('Manage access permissions for resources and track resource usage.')}
        </p>
      </div>

      <div className="access-control-container">
        <div className="access-control-tabs">
          <div 
            className={`access-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <FaUsers className="icon" /> {t('User Access')}
          </div>
          <div 
            className={`access-tab ${activeTab === 'groups' ? 'active' : ''}`}
            onClick={() => setActiveTab('groups')}
          >
            <FaUserShield className="icon" /> {t('User Groups')}
          </div>
          <div 
            className={`access-tab ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
          >
            <FaUserClock className="icon" /> {t('Access Logs')}
          </div>
        </div>

        {activeTab === 'users' && renderUsersTab()}
        {activeTab === 'groups' && renderGroupsTab()}
        {activeTab === 'logs' && renderLogsTab()}
      </div>

      {/* Edit User Access Modal */}
      {showEditModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-container" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('Edit Access for {{name}}', { name: selectedUser.name })}</h2>
              <button className="close-button" onClick={() => setShowEditModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="user-detail">
                <div className="user-avatar">
                  <img src={selectedUser.avatar} alt={selectedUser.name} />
                </div>
                <div className="user-info">
                  <h3 className="user-name">{selectedUser.name}</h3>
                  <div className="user-meta">
                    <div>{selectedUser.email}</div>
                    <div>{selectedUser.role}</div>
                  </div>
                </div>
              </div>
              
              <table className="access-table">
                <thead>
                  <tr>
                    <th>{t('Resource')}</th>
                    <th>{t('Access Level')}</th>
                    <th>{t('Expiry Date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUserAccess.map(access => (
                    <tr key={access.resourceId}>
                      <td>{access.resourceTitle}</td>
                      <td>
                        <select 
                          className="form-control"
                          value={access.accessLevel}
                          onChange={(e) => handleAccessLevelChange(access.resourceId, e.target.value)}
                        >
                          <option value="none">{t('No Access')}</option>
                          <option value="view">{t('View Only')}</option>
                          <option value="edit">{t('Edit')}</option>
                          <option value="admin">{t('Admin')}</option>
                        </select>
                      </td>
                      <td>
                        <input 
                          type="date" 
                          className="form-control"
                          value={access.expiryDate || ''}
                          onChange={(e) => handleExpiryDateChange(access.resourceId, e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowEditModal(false)}
              >
                {t('Cancel')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSaveAccess}
              >
                <FaCheck className="icon" /> {t('Save Access Settings')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Group Modal */}
      {showGroupModal && (
        <div className="modal-overlay" onClick={() => setShowGroupModal(false)}>
          <div className="modal-container" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isEditingGroup ? t('Edit User Group') : t('Add User Group')}</h2>
              <button className="close-button" onClick={() => setShowGroupModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">{t('Group Name')}:</label>
                <input 
                  type="text" 
                  className="form-control"
                  name="name"
                  value={groupForm.name}
                  onChange={handleGroupInputChange}
                  placeholder={t('Enter group name')}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Description')}:</label>
                <textarea 
                  className="form-control"
                  name="description"
                  value={groupForm.description}
                  onChange={handleGroupInputChange}
                  placeholder={t('Enter group description')}
                  rows="2"
                ></textarea>
              </div>
              
              <div className="form-group">
                <label className="form-label">{t('Group Members')}:</label>
                <div className="search-input-container">
                  <FaSearch className="search-icon" />
                  <input 
                    type="text" 
                    className="form-control search-input"
                    placeholder={t('Search users to add...')}
                  />
                </div>
              </div>
              
              <div className="users-list">
                {users.map(user => (
                  <div key={user.id} className="user-item">
                    <div className="user-avatar">
                      <img src={user.avatar} alt={user.name} />
                    </div>
                    <div className="user-name">{user.name}</div>
                    <div className="user-role">{user.role}</div>
                    <input 
                      type="checkbox" 
                      className="user-checkbox"
                      checked={groupForm.members.includes(user.id)}
                      onChange={() => toggleGroupMember(user.id)}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowGroupModal(false)}
              >
                {t('Cancel')}
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSaveGroup}
              >
                <FaCheck className="icon" /> {isEditingGroup ? t('Update Group') : t('Create Group')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourceAccessControl;
