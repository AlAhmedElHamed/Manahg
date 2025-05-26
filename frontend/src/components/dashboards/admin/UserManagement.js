import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import './UserManagement.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    role: 'all',
    status: 'all',
    dateRange: 'all'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [userForm, setUserForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'student',
    status: 'active'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({
    key: 'createdAt',
    direction: 'desc'
  });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkActionOpen, setBulkActionOpen] = useState(false);
  
  

const paginate = useCallback(() => {, [useCallback, pageNumber, handleSearchChange, e, target, value]);const fetchUsers = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock users data
      const mockUsers = [
        {
          id: 'user-1',
          firstName: 'John',
          lastName: 'Smith',
          email: 'john.smith@example.com',
          role: 'student',
          status: 'active',
          createdAt: '2025-01-15T10:30:00',
          lastLogin: '2025-05-20T14:25:00',
          courses: ['React Fundamentals', 'Advanced JavaScript'],
          profileImage: 'https://i.pravatar.cc/150?img=1',
          verificationStatus: 'verified',
          subscriptionPlan: 'basic',
          billingInfo: {
            address: '123 Main St, City, Country',
            paymentMethod: 'Credit Card'
          }
        },
        {
          id: 'user-2',
          firstName: 'Sarah',
          lastName: 'Johnson',
          email: 'sarah.johnson@example.com',
          role: 'instructor',
          status: 'active',
          createdAt: '2024-11-05T09:15:00',
          lastLogin: '2025-05-21T11:10:00',
          courses: ['UI/UX Design Fundamentals', 'Web Design Principles'],
          profileImage: 'https://i.pravatar.cc/150?img=5',
          verificationStatus: 'verified',
          subscriptionPlan: 'pro',
          billingInfo: {
            address: '456 Oak Ave, Town, Country',
            paymentMethod: 'PayPal'
          }
        },
        {
          id: 'user-3',
          firstName: 'Michael',
          lastName: 'Chen',
          email: 'michael.chen@example.com',
          role: 'student',
          status: 'inactive',
          createdAt: '2025-03-20T16:45:00',
          lastLogin: '2025-04-15T08:30:00',
          courses: ['Node.js Microservices'],
          profileImage: 'https://i.pravatar.cc/150?img=3',
          verificationStatus: 'pending',
          subscriptionPlan: 'basic',
          billingInfo: {
            address: '789 Pine Rd, Village, Country',
            paymentMethod: 'Credit Card'
          }
        },
        {
          id: 'user-4',
          firstName: 'Emily',
          lastName: 'Rodriguez',
          email: 'emily.rodriguez@example.com',
          role: 'student',
          status: 'active',
          createdAt: '2025-02-10T13:20:00',
          lastLogin: '2025-05-19T17:45:00',
          courses: ['Full Stack Development', 'Database Design'],
          profileImage: 'https://i.pravatar.cc/150?img=9',
          verificationStatus: 'verified',
          subscriptionPlan: 'premium',
          billingInfo: {
            address: '321 Elm St, City, Country',
            paymentMethod: 'Credit Card'
          }
        },
        {
          id: 'user-5',
          firstName: 'David',
          lastName: 'Kim',
          email: 'david.kim@example.com',
          role: 'admin',
          status: 'active',
          createdAt: '2024-10-01T08:00:00',
          lastLogin: '2025-05-22T09:05:00',
          courses: [],
          profileImage: 'https://i.pravatar.cc/150?img=7',
          verificationStatus: 'verified',
          subscriptionPlan: 'enterprise',
          billingInfo: {
            address: '555 Maple Dr, City, Country',
            paymentMethod: 'Bank Transfer'
          }
        },
        {
          id: 'user-6',
          firstName: 'Jessica',
          lastName: 'Taylor',
          email: 'jessica.taylor@example.com',
          role: 'instructor',
          status: 'active',
          createdAt: '2025-01-05T11:30:00',
          lastLogin: '2025-05-21T16:20:00',
          courses: ['Mobile App Development', 'iOS Development with Swift'],
          profileImage: 'https://i.pravatar.cc/150?img=6',
          verificationStatus: 'verified',
          subscriptionPlan: 'pro',
          billingInfo: {
            address: '777 Cedar Ln, Town, Country',
            paymentMethod: 'Credit Card'
          }
        },
        {
          id: 'user-7',
          firstName: 'Robert',
          lastName: 'Wilson',
          email: 'robert.wilson@example.com',
          role: 'student',
          status: 'suspended',
          createdAt: '2025-02-15T14:10:00',
          lastLogin: '2025-04-01T10:45:00',
          courses: ['Python Programming'],
          profileImage: 'https://i.pravatar.cc/150?img=4',
          verificationStatus: 'verified',
          subscriptionPlan: 'basic',
          billingInfo: {
            address: '888 Birch St, Village, Country',
            paymentMethod: 'PayPal'
          }
        },
        {
          id: 'user-8',
          firstName: 'Amanda',
          lastName: 'Lee',
          email: 'amanda.lee@example.com',
          role: 'student',
          status: 'active',
          createdAt: '2025-03-10T09:45:00',
          lastLogin: '2025-05-20T13:15:00',
          courses: ['Data Science Fundamentals', 'Machine Learning Basics'],
          profileImage: 'https://i.pravatar.cc/150?img=10',
          verificationStatus: 'verified',
          subscriptionPlan: 'premium',
          billingInfo: {
            address: '999 Aspen Ave, City, Country',
            paymentMethod: 'Credit Card'
          }
        },
        {
          id: 'user-9',
          firstName: 'Thomas',
          lastName: 'Brown',
          email: 'thomas.brown@example.com',
          role: 'instructor',
          status: 'inactive',
          createdAt: '2024-12-20T15:30:00',
          lastLogin: '2025-03-15T11:20:00',
          courses: ['Graphic Design Masterclass'],
          profileImage: 'https://i.pravatar.cc/150?img=8',
          verificationStatus: 'verified',
          subscriptionPlan: 'pro',
          billingInfo: {
            address: '111 Walnut Rd, Town, Country',
            paymentMethod: 'Credit Card'
          }
        },
        {
          id: 'user-10',
          firstName: 'Lisa',
          lastName: 'Garcia',
          email: 'lisa.garcia@example.com',
          role: 'student',
          status: 'pending',
          createdAt: '2025-04-05T10:15:00',
          lastLogin: null,
          courses: [],
          profileImage: 'https://i.pravatar.cc/150?img=2',
          verificationStatus: 'pending',
          subscriptionPlan: 'basic',
          billingInfo: {
            address: '222 Spruce St, Village, Country',
            paymentMethod: 'Credit Card'
          }
        }
      ];
      
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchUsers();
  }, []);
  
  const applyFiltersAndSearch = useCallback(() => {
    let result = [...users];
    
    // Apply role filter
    if (filters.role !== 'all') {
      result = result.filter(user => user.role === filters.role);
    }
    
    // Apply status filter
    if (filters.status !== 'all') {
      result = result.filter(user => user.status === filters.status);
    }
    
    // Apply date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate;
      
      switch (filters.dateRange) {
        case 'last7days':
          cutoffDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'last30days':
          cutoffDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case 'last90days':
          cutoffDate = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          cutoffDate = null;
      }
      
      if (cutoffDate) {
        result = result.filter(user => new Date(user.createdAt) >= cutoffDate);
      }
    }
    
    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(user => 
        user.firstName.toLowerCase().includes(query) ||
        user.lastName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    
    setFilteredUsers(result);
    setCurrentPage(1);
  }, [users, filters, searchQuery, sortConfig]);
  
  useEffect(() => {
    applyFiltersAndSearch();
  }, [applyFiltersAndSearch]);
  
  
  
  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  
  
  
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };
  
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setIsEditing(false);
    setUserForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status
    });
  };
  
  const handleEditUser = () => {
    setIsEditing(true);
  };
  
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setUserForm(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    if (selectedUser) {
      setUserForm({
        firstName: selectedUser.firstName,
        lastName: selectedUser.lastName,
        email: selectedUser.email,
        role: selectedUser.role,
        status: selectedUser.status
      });
    }
  };
  
  const handleSaveUser = () => {
    if (!userForm.firstName || !userForm.lastName || !userForm.email) {
      alert(t('admin.users.validationError'));
      return;
    }
    
    const updatedUsers = users.map(user => 
      user.id === selectedUser.id 
        ? { 
            ...user, 
            firstName: userForm.firstName,
            lastName: userForm.lastName,
            email: userForm.email,
            role: userForm.role,
            status: userForm.status
          } 
        : user
    );
    
    setUsers(updatedUsers);
    setSelectedUser({
      ...selectedUser,
      firstName: userForm.firstName,
      lastName: userForm.lastName,
      email: userForm.email,
      role: userForm.role,
      status: userForm.status
    });
    setIsEditing(false);
  };
  
  const handleCreateUser = () => {
    setSelectedUser(null);
    setIsEditing(true);
    setUserForm({
      firstName: '',
      lastName: '',
      email: '',
      role: 'student',
      status: 'active'
    });
  };
  
  const handleSaveNewUser = () => {
    if (!userForm.firstName || !userForm.lastName || !userForm.email) {
      alert(t('admin.users.validationError'));
      return;
    }
    
    const newUser = {
      id: `user-${Date.now()}`,
      firstName: userForm.firstName,
      lastName: userForm.lastName,
      email: userForm.email,
      role: userForm.role,
      status: userForm.status,
      createdAt: new Date().toISOString(),
      lastLogin: null,
      courses: [],
      profileImage: 'https://i.pravatar.cc/150?img=11',
      verificationStatus: 'pending',
      subscriptionPlan: 'basic',
      billingInfo: {
        address: '',
        paymentMethod: ''
      }
    };
    
    setUsers([newUser, ...users]);
    setSelectedUser(newUser);
    setIsEditing(false);
  };
  
  const handleDeleteUser = (userId) => {
    if (window.confirm(t('admin.users.confirmDelete'))) {
      const updatedUsers = users.filter(user => user.id !== userId);
      setUsers(updatedUsers);
      
      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser(null);
        setIsEditing(false);
      }
    }
  };
  
  const handleSelectAllUsers = (e) => {
    if (e.target.checked) {
      setSelectedUsers(currentUsers.map(user => user.id));
    } else {
      setSelectedUsers([]);
    }
  };
  
  const handleSelectUserCheckbox = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };
  
  const handleBulkAction = (action) => {
    if (selectedUsers.length === 0) {
      alert(t('admin.users.noUsersSelected'));
      return;
    }
    
    let updatedUsers = [...users];
    
    switch (action) {
      case 'activate':
        updatedUsers = users.map(user => 
          selectedUsers.includes(user.id) 
            ? { ...user, status: 'active' } 
            : user
        );
        break;
      case 'deactivate':
        updatedUsers = users.map(user => 
          selectedUsers.includes(user.id) 
            ? { ...user, status: 'inactive' } 
            : user
        );
        break;
      case 'delete':
        if (window.confirm(t('admin.users.confirmBulkDelete'))) {
          updatedUsers = users.filter(user => !selectedUsers.includes(user.id));
          
          if (selectedUser && selectedUsers.includes(selectedUser.id)) {
            setSelectedUser(null);
            setIsEditing(false);
          }
        } else {
          return;
        }
        break;
      default:
        break;
    }
    
    setUsers(updatedUsers);
    setSelectedUsers([]);
    setBulkActionOpen(false);
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'status-active';
      case 'inactive':
        return 'status-inactive';
      case 'suspended':
        return 'status-suspended';
      case 'pending':
        return 'status-pending';
      default:
        return '';
    }
  };
  
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin':
        return 'role-admin';
      case 'instructor':
        return 'role-instructor';
      case 'student':
        return 'role-student';
      default:
        return '';
    }
  };
  
  // Render user list
  const renderUserList = () => {
    return (
      <div className="user-list-container">
        <div className="list-header">
          <div className="search-filter-container">
            <div className="search-container">
              <input 
                type="text"
                className="search-input"
                placeholder={t('admin.users.searchPlaceholder')}
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <i className="fas fa-search search-icon"></i>
            </div>
            
            <div className="filter-container">
              <div className="filter-group">
                <label>{t('admin.users.filterByRole')}</label>
                <select 
                  value={filters.role} 
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                >
                  <option value="all">{t('admin.users.allRoles')}</option>
                  <option value="admin">{t('admin.users.roleAdmin')}</option>
                  <option value="instructor">{t('admin.users.roleInstructor')}</option>
                  <option value="student">{t('admin.users.roleStudent')}</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label>{t('admin.users.filterByStatus')}</label>
                <select 
                  value={filters.status} 
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="all">{t('admin.users.allStatuses')}</option>
                  <option value="active">{t('admin.users.statusActive')}</option>
                  <option value="inactive">{t('admin.users.statusInactive')}</option>
                  <option value="suspended">{t('admin.users.statusSuspended')}</option>
                  <option value="pending">{t('admin.users.statusPending')}</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label>{t('admin.users.filterByDate')}</label>
                <select 
                  value={filters.dateRange} 
                  onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                >
                  <option value="all">{t('admin.users.allTime')}</option>
                  <option value="last7days">{t('admin.users.last7Days')}</option>
                  <option value="last30days">{t('admin.users.last30Days')}</option>
                  <option value="last90days">{t('admin.users.last90Days')}</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="action-buttons">
            <button 
              className="create-user-btn"
              onClick={handleCreateUser}
            >
              <i className="fas fa-plus"></i> {t('admin.users.createUser')}
            </button>
            
            <div className="bulk-actions">
              <button 
                className="bulk-action-btn"
                onClick={() => setBulkActionOpen(!bulkActionOpen)}
                disabled={selectedUsers.length === 0}
              >
                {t('admin.users.bulkActions')} <i className="fas fa-caret-down"></i>
              </button>
              
              {bulkActionOpen && (
                <div className="bulk-action-dropdown">
                  <button onClick={() => handleBulkAction('activate')}>
                    <i className="fas fa-check-circle"></i> {t('admin.users.activate')}
                  </button>
                  <button onClick={() => handleBulkAction('deactivate')}>
                    <i className="fas fa-times-circle"></i> {t('admin.users.deactivate')}
                  </button>
                  <button onClick={() => handleBulkAction('delete')} className="delete-action">
                    <i className="fas fa-trash"></i> {t('admin.users.delete')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="user-table">
          <table>
            <thead>
              <tr>
                <th className="checkbox-column">
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAllUsers}
                    checked={currentUsers.length > 0 && selectedUsers.length === currentUsers.length}
                  />
                </th>
                <th 
                  className={`sortable ${sortConfig.key === 'firstName' ? 'sorted-' + sortConfig.direction : ''}`}
                  onClick={() => handleSort('firstName')}
                >
                  {t('admin.users.name')}
                  <i className="fas fa-sort"></i>
                </th>
                <th 
                  className={`sortable ${sortConfig.key === 'email' ? 'sorted-' + sortConfig.direction : ''}`}
                  onClick={() => handleSort('email')}
                >
                  {t('admin.users.email')}
                  <i className="fas fa-sort"></i>
                </th>
                <th 
                  className={`sortable ${sortConfig.key === 'role' ? 'sorted-' + sortConfig.direction : ''}`}
                  onClick={() => handleSort('role')}
                >
                  {t('admin.users.role')}
                  <i className="fas fa-sort"></i>
                </th>
                <th 
                  className={`sortable ${sortConfig.key === 'status' ? 'sorted-' + sortConfig.direction : ''}`}
                  onClick={() => handleSort('status')}
                >
                  {t('admin.users.status')}
                  <i className="fas fa-sort"></i>
                </th>
                <th 
                  className={`sortable ${sortConfig.key === 'createdAt' ? 'sorted-' + sortConfig.direction : ''}`}
                  onClick={() => handleSort('createdAt')}
                >
                  {t('admin.users.created')}
                  <i className="fas fa-sort"></i>
                </th>
                <th 
                  className={`sortable ${sortConfig.key === 'lastLogin' ? 'sorted-' + sortConfig.direction : ''}`}
                  onClick={() => handleSort('lastLogin')}
                >
                  {t('admin.users.lastLogin')}
                  <i className="fas fa-sort"></i>
                </th>
                <th>{t('admin.users.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="no-results">
                    {searchQuery || filters.role !== 'all' || filters.status !== 'all' || filters.dateRange !== 'all'
                      ? t('admin.users.noSearchResults')
                      : t('admin.users.noUsers')}
                  </td>
                </tr>
              ) : (
                currentUsers.map(user => (
                  <tr 
                    key={user.id} 
                    className={selectedUser?.id === user.id ? 'selected-row' : ''}
                    onClick={() => handleSelectUser(user)}
                  >
                    <td className="checkbox-column" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUserCheckbox(user.id)}
                      />
                    </td>
                    <td className="user-name-cell">
                      <div className="user-avatar">
                        <img src={user.profileImage} alt={`${user.firstName} ${user.lastName}`} />
                      </div>
                      <div className="user-name">
                        {user.firstName} {user.lastName}
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${getRoleBadgeClass(user.role)}`}>
                        {t(`admin.users.role${user.role.charAt(0).toUpperCase() + user.role.slice(1)}`)}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(user.status)}`}>
                        {t(`admin.users.status${user.status.charAt(0).toUpperCase() + user.status.slice(1)}`)}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>{formatDate(user.lastLogin)}</td>
                    <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                      <button 
                        className="edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectUser(user);
                          handleEditUser();
                        }}
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button 
                        className="delete-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUser(user.id);
                        }}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {filteredUsers.length > usersPerPage && (
          <div className="pagination">
            <button 
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => paginate(currentPage - 1)}
            >
              <i className="fas fa-chevron-left"></i>
            </button>
            
            <div className="page-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                <button
                  key={number}
                  className={`page-number ${currentPage === number ? 'active' : ''}`}
                  onClick={() => paginate(number)}
                >
                  {number}
                </button>
              ))}
            </div>
            
            <button 
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => paginate(currentPage + 1)}
            >
              <i className="fas fa-chevron-right"></i>
            </button>
          </div>
        )}
      </div>
    );
  };
  
  // Render user details
  const renderUserDetails = () => {
    if (!selectedUser) {
      return (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="fas fa-user-circle"></i>
          </div>
          <h3>{t('admin.users.selectUser')}</h3>
          <p>{t('admin.users.selectUserDesc')}</p>
        </div>
      );
    }
    
    if (isEditing) {
      return (
        <div className="user-form">
          <div className="form-header">
            <h3>
              {selectedUser.id ? t('admin.users.editUser') : t('admin.users.createUser')}
            </h3>
          </div>
          
          <div className="form-content">
            <div className="form-group">
              <label htmlFor="firstName">{t('admin.users.firstName')}</label>
              <input 
                type="text" 
                id="firstName" 
                name="firstName" 
                value={userForm.firstName} 
                onChange={handleFormChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="lastName">{t('admin.users.lastName')}</label>
              <input 
                type="text" 
                id="lastName" 
                name="lastName" 
                value={userForm.lastName} 
                onChange={handleFormChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">{t('admin.users.email')}</label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                value={userForm.email} 
                onChange={handleFormChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="role">{t('admin.users.role')}</label>
              <select 
                id="role" 
                name="role" 
                value={userForm.role} 
                onChange={handleFormChange}
              >
                <option value="admin">{t('admin.users.roleAdmin')}</option>
                <option value="instructor">{t('admin.users.roleInstructor')}</option>
                <option value="student">{t('admin.users.roleStudent')}</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="status">{t('admin.users.status')}</label>
              <select 
                id="status" 
                name="status" 
                value={userForm.status} 
                onChange={handleFormChange}
              >
                <option value="active">{t('admin.users.statusActive')}</option>
                <option value="inactive">{t('admin.users.statusInactive')}</option>
                <option value="suspended">{t('admin.users.statusSuspended')}</option>
                <option value="pending">{t('admin.users.statusPending')}</option>
              </select>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              className="cancel-btn"
              onClick={handleCancelEdit}
            >
              {t('admin.users.cancel')}
            </button>
            <button 
              className="save-btn"
              onClick={selectedUser.id ? handleSaveUser : handleSaveNewUser}
            >
              {t('admin.users.save')}
            </button>
          </div>
        </div>
      );
    }
    
    return (
      <div className="user-details">
        <div className="details-header">
          <div className="user-profile">
            <div className="user-avatar">
              <img src={selectedUser.profileImage} alt={`${selectedUser.firstName} ${selectedUser.lastName}`} />
            </div>
            <div className="user-info">
              <h3>{selectedUser.firstName} {selectedUser.lastName}</h3>
              <div className="user-meta">
                <span className={`role-badge ${getRoleBadgeClass(selectedUser.role)}`}>
                  {t(`admin.users.role${selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)}`)}
                </span>
                <span className={`status-badge ${getStatusBadgeClass(selectedUser.status)}`}>
                  {t(`admin.users.status${selectedUser.status.charAt(0).toUpperCase() + selectedUser.status.slice(1)}`)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="details-actions">
            <button 
              className="edit-btn"
              onClick={handleEditUser}
            >
              <i className="fas fa-edit"></i> {t('admin.users.edit')}
            </button>
            <button 
              className="delete-btn"
              onClick={() => handleDeleteUser(selectedUser.id)}
            >
              <i className="fas fa-trash"></i> {t('admin.users.delete')}
            </button>
          </div>
        </div>
        
        <div className="details-content">
          <div className="detail-section">
            <h4>{t('admin.users.contactInformation')}</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.email')}</div>
                <div className="detail-value">{selectedUser.email}</div>
              </div>
            </div>
          </div>
          
          <div className="detail-section">
            <h4>{t('admin.users.accountInformation')}</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.created')}</div>
                <div className="detail-value">{formatDate(selectedUser.createdAt)}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.lastLogin')}</div>
                <div className="detail-value">{formatDate(selectedUser.lastLogin)}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.verificationStatus')}</div>
                <div className="detail-value">
                  <span className={`verification-badge ${selectedUser.verificationStatus}`}>
                    {t(`admin.users.verification${selectedUser.verificationStatus.charAt(0).toUpperCase() + selectedUser.verificationStatus.slice(1)}`)}
                  </span>
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.subscriptionPlan')}</div>
                <div className="detail-value">
                  <span className="subscription-badge">
                    {t(`admin.users.plan${selectedUser.subscriptionPlan.charAt(0).toUpperCase() + selectedUser.subscriptionPlan.slice(1)}`)}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {selectedUser.role === 'student' && (
            <div className="detail-section">
              <h4>{t('admin.users.enrolledCourses')}</h4>
              {selectedUser.courses.length === 0 ? (
                <div className="empty-courses">
                  {t('admin.users.noCourses')}
                </div>
              ) : (
                <div className="courses-list">
                  {selectedUser.courses.map((course, index) => (
                    <div key={index} className="course-item">
                      {course}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {selectedUser.role === 'instructor' && (
            <div className="detail-section">
              <h4>{t('admin.users.teachingCourses')}</h4>
              {selectedUser.courses.length === 0 ? (
                <div className="empty-courses">
                  {t('admin.users.noCourses')}
                </div>
              ) : (
                <div className="courses-list">
                  {selectedUser.courses.map((course, index) => (
                    <div key={index} className="course-item">
                      {course}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          <div className="detail-section">
            <h4>{t('admin.users.billingInformation')}</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.address')}</div>
                <div className="detail-value">
                  {selectedUser.billingInfo.address || t('admin.users.noAddress')}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">{t('admin.users.paymentMethod')}</div>
                <div className="detail-value">
                  {selectedUser.billingInfo.paymentMethod || t('admin.users.noPaymentMethod')}
                </div>
              </div>
            </div>
          </div>
          
          <div className="detail-section">
            <h4>{t('admin.users.activityLog')}</h4>
            <div className="activity-log">
              <div className="log-item">
                <div className="log-icon"><i className="fas fa-sign-in-alt"></i></div>
                <div className="log-content">
                  <div className="log-action">{t('admin.users.loggedIn')}</div>
                  <div className="log-time">{formatDate(selectedUser.lastLogin)}</div>
                </div>
              </div>
              <div className="log-item">
                <div className="log-icon"><i className="fas fa-user-plus"></i></div>
                <div className="log-content">
                  <div className="log-action">{t('admin.users.accountCreated')}</div>
                  <div className="log-time">{formatDate(selectedUser.createdAt)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('admin.users.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="user-management">
      <div className="user-management-header">
        <h2>{t('admin.users.title')}</h2>
        <p>{t('admin.users.subtitle')}</p>
      </div>
      
      <div className="user-management-content">
        <div className="user-management-list">
          {renderUserList()}
        </div>
        <div className="user-management-details">
          {renderUserDetails()}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
