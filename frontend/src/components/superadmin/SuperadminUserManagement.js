import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaUsers,
  FaUser,
  FaUserShield,
  FaUserTie,
  FaUserGraduate,
  FaSearch,
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaBan,
  FaUnlock,
  FaDownload,
  FaUpload,
  FaCog,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaBuilding,
  FaCalendarAlt,
  FaEnvelope,
  FaPhone,
  FaGlobe,
  FaShieldAlt,
  FaHistory,
  FaKey,
  FaUserClock
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminUserManagement = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [filterTenant, setFilterTenant] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [tenants, setTenants] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    newUsersToday: 0
  });

  useEffect(() => {
    fetchUsers();
    fetchTenants();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const mockUsers = [
        {
          id: 1,
          name: 'John Smith',
          email: 'john.smith@techedu.com',
          role: 'admin',
          status: 'active',
          tenantId: 1,
          tenantName: 'TechEdu Academy',
          lastLogin: new Date('2024-01-27T10:30:00Z'),
          createdAt: new Date('2023-01-15T09:00:00Z'),
          phone: '+1-555-0123',
          country: 'United States',
          loginCount: 245,
          coursesEnrolled: 0,
          coursesCreated: 12,
          lastActivity: new Date('2024-01-27T14:20:00Z'),
          ipAddress: '192.168.1.100',
          userAgent: 'Chrome 120.0.0.0',
          twoFactorEnabled: true
        },
        {
          id: 2,
          name: 'Sarah Johnson',
          email: 'sarah.johnson@educorp.com',
          role: 'admin',
          status: 'active',
          tenantId: 2,
          tenantName: 'EduCorp',
          lastLogin: new Date('2024-01-26T16:45:00Z'),
          createdAt: new Date('2022-08-20T11:30:00Z'),
          phone: '+1-555-0456',
          country: 'Canada',
          loginCount: 892,
          coursesEnrolled: 0,
          coursesCreated: 28,
          lastActivity: new Date('2024-01-26T18:10:00Z'),
          ipAddress: '192.168.2.150',
          userAgent: 'Firefox 121.0',
          twoFactorEnabled: true
        },
        {
          id: 3,
          name: 'Mike Chen',
          email: 'mike.chen@globallearn.com',
          role: 'admin',
          status: 'suspended',
          tenantId: 3,
          tenantName: 'GlobalLearn',
          lastLogin: new Date('2024-01-20T08:15:00Z'),
          createdAt: new Date('2023-05-10T14:20:00Z'),
          phone: '+1-555-0789',
          country: 'United States',
          loginCount: 156,
          coursesEnrolled: 0,
          coursesCreated: 8,
          lastActivity: new Date('2024-01-20T12:30:00Z'),
          ipAddress: '192.168.3.200',
          userAgent: 'Safari 17.2',
          twoFactorEnabled: false
        },
        {
          id: 4,
          name: 'Lisa Wang',
          email: 'lisa.wang@skillbuilder.com',
          role: 'admin',
          status: 'active',
          tenantId: 4,
          tenantName: 'SkillBuilder',
          lastLogin: new Date('2024-01-27T09:20:00Z'),
          createdAt: new Date('2022-11-30T16:45:00Z'),
          phone: '+1-555-0321',
          country: 'United States',
          loginCount: 678,
          coursesEnrolled: 0,
          coursesCreated: 35,
          lastActivity: new Date('2024-01-27T13:45:00Z'),
          ipAddress: '192.168.4.75',
          userAgent: 'Chrome 120.0.0.0',
          twoFactorEnabled: true
        },
        {
          id: 5,
          name: 'David Brown',
          email: 'david.brown@learnhub.com',
          role: 'admin',
          status: 'active',
          tenantId: 5,
          tenantName: 'LearnHub',
          lastLogin: new Date('2024-01-27T11:10:00Z'),
          createdAt: new Date('2024-01-15T10:00:00Z'),
          phone: '+1-555-0654',
          country: 'United Kingdom',
          loginCount: 23,
          coursesEnrolled: 0,
          coursesCreated: 3,
          lastActivity: new Date('2024-01-27T15:30:00Z'),
          ipAddress: '192.168.5.120',
          userAgent: 'Edge 120.0.0.0',
          twoFactorEnabled: false
        },
        {
          id: 6,
          name: 'Emily Davis',
          email: 'emily.davis@techedu.com',
          role: 'instructor',
          status: 'active',
          tenantId: 1,
          tenantName: 'TechEdu Academy',
          lastLogin: new Date('2024-01-27T13:25:00Z'),
          createdAt: new Date('2023-03-20T12:15:00Z'),
          phone: '+1-555-0987',
          country: 'United States',
          loginCount: 445,
          coursesEnrolled: 5,
          coursesCreated: 18,
          lastActivity: new Date('2024-01-27T16:40:00Z'),
          ipAddress: '192.168.1.101',
          userAgent: 'Chrome 120.0.0.0',
          twoFactorEnabled: true
        },
        {
          id: 7,
          name: 'Robert Wilson',
          email: 'robert.wilson@educorp.com',
          role: 'instructor',
          status: 'active',
          tenantId: 2,
          tenantName: 'EduCorp',
          lastLogin: new Date('2024-01-26T14:50:00Z'),
          createdAt: new Date('2023-01-10T09:30:00Z'),
          phone: '+1-555-0147',
          country: 'Canada',
          loginCount: 523,
          coursesEnrolled: 8,
          coursesCreated: 22,
          lastActivity: new Date('2024-01-26T17:20:00Z'),
          ipAddress: '192.168.2.151',
          userAgent: 'Firefox 121.0',
          twoFactorEnabled: false
        },
        {
          id: 8,
          name: 'Jennifer Martinez',
          email: 'jennifer.martinez@skillbuilder.com',
          role: 'student',
          status: 'active',
          tenantId: 4,
          tenantName: 'SkillBuilder',
          lastLogin: new Date('2024-01-27T12:35:00Z'),
          createdAt: new Date('2023-09-05T14:20:00Z'),
          phone: '+1-555-0258',
          country: 'Mexico',
          loginCount: 189,
          coursesEnrolled: 12,
          coursesCreated: 0,
          lastActivity: new Date('2024-01-27T15:15:00Z'),
          ipAddress: '192.168.4.76',
          userAgent: 'Chrome 120.0.0.0',
          twoFactorEnabled: false
        },
        {
          id: 9,
          name: 'Michael Thompson',
          email: 'michael.thompson@globallearn.com',
          role: 'student',
          status: 'inactive',
          tenantId: 3,
          tenantName: 'GlobalLearn',
          lastLogin: new Date('2024-01-15T10:20:00Z'),
          createdAt: new Date('2023-07-12T11:45:00Z'),
          phone: '+1-555-0369',
          country: 'Australia',
          loginCount: 67,
          coursesEnrolled: 6,
          coursesCreated: 0,
          lastActivity: new Date('2024-01-15T14:30:00Z'),
          ipAddress: '192.168.3.201',
          userAgent: 'Safari 17.2',
          twoFactorEnabled: false
        },
        {
          id: 10,
          name: 'Amanda Garcia',
          email: 'amanda.garcia@learnhub.com',
          role: 'student',
          status: 'active',
          tenantId: 5,
          tenantName: 'LearnHub',
          lastLogin: new Date('2024-01-27T15:40:00Z'),
          createdAt: new Date('2024-01-20T13:10:00Z'),
          phone: '+1-555-0741',
          country: 'Spain',
          loginCount: 15,
          coursesEnrolled: 3,
          coursesCreated: 0,
          lastActivity: new Date('2024-01-27T16:25:00Z'),
          ipAddress: '192.168.5.121',
          userAgent: 'Firefox 121.0',
          twoFactorEnabled: true
        }
      ];
      
      setUsers(mockUsers);
      
      // Calculate stats
      const totalUsers = mockUsers.length;
      const activeUsers = mockUsers.filter(u => u.status === 'active').length;
      const suspendedUsers = mockUsers.filter(u => u.status === 'suspended').length;
      const today = new Date();
      const newUsersToday = mockUsers.filter(u => {
        const createdDate = new Date(u.createdAt);
        return createdDate.toDateString() === today.toDateString();
      }).length;
      
      setStats({
        totalUsers,
        activeUsers,
        suspendedUsers,
        newUsersToday
      });
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTenants = async () => {
    try {
      // Simulate API call for tenants
      const mockTenants = [
        { id: 1, name: 'TechEdu Academy' },
        { id: 2, name: 'EduCorp' },
        { id: 3, name: 'GlobalLearn' },
        { id: 4, name: 'SkillBuilder' },
        { id: 5, name: 'LearnHub' }
      ];
      setTenants(mockTenants);
    } catch (error) {
      console.error('Error fetching tenants:', error);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return <FaSort className="text-gray-400" />;
    return sortDirection === 'asc' ? 
      <FaSortUp className="text-blue-600" /> : 
      <FaSortDown className="text-blue-600" />;
  };

  const filteredAndSortedUsers = users
    .filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.tenantName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      const matchesTenant = filterTenant === 'all' || user.tenantId.toString() === filterTenant;
      return matchesSearch && matchesStatus && matchesRole && matchesTenant;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

  const paginatedUsers = filteredAndSortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredAndSortedUsers.length / itemsPerPage);

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === paginatedUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(paginatedUsers.map(user => user.id));
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status: newStatus } : user
      ));
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setUsers(prev => prev.filter(user => user.id !== userId));
        setSelectedUsers(prev => prev.filter(id => id !== userId));
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <FaCheckCircle className="text-green-500" />;
      case 'suspended':
        return <FaBan className="text-red-500" />;
      case 'inactive':
        return <FaUserClock className="text-yellow-500" />;
      case 'pending':
        return <FaExclamationTriangle className="text-blue-500" />;
      default:
        return <FaCheckCircle className="text-gray-500" />;
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <FaUserShield className="text-red-500" />;
      case 'instructor':
        return <FaUserTie className="text-blue-500" />;
      case 'student':
        return <FaUserGraduate className="text-green-500" />;
      default:
        return <FaUser className="text-gray-500" />;
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getTimeSince = (date) => {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-user-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaUsers className="title-icon" />
            {t('superadmin.users.title', 'User Management')}
          </h1>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-value">{formatNumber(stats.totalUsers)}</span>
              <span className="stat-label">Total Users</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{formatNumber(stats.activeUsers)}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{formatNumber(stats.suspendedUsers)}</span>
              <span className="stat-label">Suspended</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{formatNumber(stats.newUsersToday)}</span>
              <span className="stat-label">New Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <div className="search-filters">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filters">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
            
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="instructor">Instructor</option>
              <option value="student">Student</option>
            </select>
            
            <select
              value={filterTenant}
              onChange={(e) => setFilterTenant(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Tenants</option>
              {tenants.map(tenant => (
                <option key={tenant.id} value={tenant.id.toString()}>
                  {tenant.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="action-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus className="mr-2" />
            Add User
          </button>
          <button className="btn btn-secondary">
            <FaDownload className="mr-2" />
            Export
          </button>
          <button className="btn btn-secondary">
            <FaUpload className="mr-2" />
            Import
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">
            {selectedUsers.length} user(s) selected
          </span>
          <div className="bulk-buttons">
            <button className="bulk-btn activate">
              <FaCheckCircle className="mr-1" />
              Activate
            </button>
            <button className="bulk-btn suspend">
              <FaBan className="mr-1" />
              Suspend
            </button>
            <button className="bulk-btn delete">
              <FaTrash className="mr-1" />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th className="checkbox-column">
                <input
                  type="checkbox"
                  checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th className="sortable" onClick={() => handleSort('name')}>
                <div className="sort-header">
                  User
                  {getSortIcon('name')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('role')}>
                <div className="sort-header">
                  Role
                  {getSortIcon('role')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('tenantName')}>
                <div className="sort-header">
                  Tenant
                  {getSortIcon('tenantName')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('status')}>
                <div className="sort-header">
                  Status
                  {getSortIcon('status')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('lastLogin')}>
                <div className="sort-header">
                  Last Login
                  {getSortIcon('lastLogin')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('loginCount')}>
                <div className="sort-header">
                  Activity
                  {getSortIcon('loginCount')}
                </div>
              </th>
              <th>Security</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.map((user) => (
              <tr key={user.id} className={selectedUsers.includes(user.id) ? 'selected' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => handleSelectUser(user.id)}
                  />
                </td>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <div className="user-name">{user.name}</div>
                      <div className="user-email">{user.email}</div>
                      <div className="user-location">
                        <FaGlobe className="location-icon" />
                        {user.country}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="role-cell">
                    {getRoleIcon(user.role)}
                    <span className={`role-text ${user.role}`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="tenant-info">
                    <FaBuilding className="tenant-icon" />
                    <span className="tenant-name">{user.tenantName}</span>
                  </div>
                </td>
                <td>
                  <div className="status-cell">
                    {getStatusIcon(user.status)}
                    <span className={`status-text ${user.status}`}>
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="login-info">
                    <div className="last-login">{getTimeSince(user.lastLogin)}</div>
                    <div className="login-details">
                      {formatDate(user.lastLogin)}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="activity-info">
                    <div className="login-count">{formatNumber(user.loginCount)} logins</div>
                    <div className="course-info">
                      {user.role === 'student' ? (
                        <span>{user.coursesEnrolled} enrolled</span>
                      ) : user.role === 'instructor' ? (
                        <span>{user.coursesCreated} created</span>
                      ) : (
                        <span>{user.coursesCreated} courses</span>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="security-info">
                    <div className="security-item">
                      {user.twoFactorEnabled ? (
                        <>
                          <FaShieldAlt className="text-green-500" />
                          <span className="text-green-600">2FA</span>
                        </>
                      ) : (
                        <>
                          <FaExclamationTriangle className="text-yellow-500" />
                          <span className="text-yellow-600">No 2FA</span>
                        </>
                      )}
                    </div>
                    <div className="ip-info">
                      {user.ipAddress}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="action-btn view"
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="action-btn edit"
                      title="Edit User"
                      onClick={() => {
                        setEditingUser(user);
                        setShowEditModal(true);
                      }}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="action-btn history"
                      title="Login History"
                    >
                      <FaHistory />
                    </button>
                    <button 
                      className="action-btn security"
                      title="Security Settings"
                    >
                      <FaKey />
                    </button>
                    {user.status === 'active' ? (
                      <button 
                        className="action-btn suspend"
                        title="Suspend User"
                        onClick={() => handleStatusChange(user.id, 'suspended')}
                      >
                        <FaBan />
                      </button>
                    ) : (
                      <button 
                        className="action-btn activate"
                        title="Activate User"
                        onClick={() => handleStatusChange(user.id, 'active')}
                      >
                        <FaUnlock />
                      </button>
                    )}
                    <button 
                      className="action-btn delete"
                      title="Delete User"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="pagination-info">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedUsers.length)} of {filteredAndSortedUsers.length} users
        </div>
        <div className="pagination-controls">
          <button 
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}
          <button 
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuperadminUserManagement;