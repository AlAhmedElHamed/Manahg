import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import {
  FaSearch,
  FaFilter,
  FaUserPlus,
  FaEdit,
  FaTrash,
  FaBan,
  FaCheckCircle,
  FaExclamationTriangle,
  FaEye,
  FaDownload,
  FaSort
} from 'react-icons/fa';
import './UserManagement.css';

const UserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(10);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterAndSortUsers();
  }, [users, searchTerm, filterStatus, filterRole, sortBy, sortOrder]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Simulate API call
      const mockUsers = [
        {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@email.com',
          role: 'user',
          status: 'active',
          created_at: '2024-01-15',
          last_login: '2024-01-20',
          total_purchases: 5,
          total_spent: 299.95
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@email.com',
          role: 'vendor',
          status: 'active',
          created_at: '2024-01-10',
          last_login: '2024-01-19',
          total_purchases: 0,
          total_spent: 0,
          vendor_earnings: 1250.00
        },
        {
          id: 3,
          name: 'Mike Johnson',
          email: 'mike.johnson@email.com',
          role: 'user',
          status: 'suspended',
          created_at: '2024-01-05',
          last_login: '2024-01-18',
          total_purchases: 2,
          total_spent: 89.98
        },
        {
          id: 4,
          name: 'Sarah Wilson',
          email: 'sarah.wilson@email.com',
          role: 'admin',
          status: 'active',
          created_at: '2023-12-01',
          last_login: '2024-01-20',
          total_purchases: 0,
          total_spent: 0
        },
        {
          id: 5,
          name: 'Tech Corp',
          email: 'contact@techcorp.com',
          role: 'vendor',
          status: 'pending',
          created_at: '2024-01-18',
          last_login: null,
          total_purchases: 0,
          total_spent: 0,
          vendor_earnings: 0
        }
      ];
      
      setUsers(mockUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortUsers = () => {
    let filtered = users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      
      return matchesSearch && matchesStatus && matchesRole;
    });

    // Sort users
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === 'created_at' || sortBy === 'last_login') {
        aValue = new Date(aValue || 0);
        bValue = new Date(bValue || 0);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredUsers(filtered);
    setCurrentPage(1);
  };

  const handleUserAction = async (userId, action) => {
    try {
      console.log(`Performing ${action} on user ${userId}`);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (action === 'suspend' || action === 'activate' || action === 'delete') {
        await fetchUsers(); // Refresh the list
      }
    } catch (error) {
      console.error(`Error performing ${action}:`, error);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) return;
    
    try {
      console.log(`Performing bulk ${action} on users:`, selectedUsers);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSelectedUsers([]);
      await fetchUsers();
    } catch (error) {
      console.error(`Error performing bulk ${action}:`, error);
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    const currentPageUsers = getCurrentPageUsers();
    const allSelected = currentPageUsers.every(user => selectedUsers.includes(user.id));
    
    if (allSelected) {
      setSelectedUsers(prev => prev.filter(id => !currentPageUsers.map(u => u.id).includes(id)));
    } else {
      setSelectedUsers(prev => [...new Set([...prev, ...currentPageUsers.map(u => u.id)])]);
    }
  };

  const getCurrentPageUsers = () => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    return filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  };

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'success', icon: FaCheckCircle, text: 'Active' },
      suspended: { color: 'error', icon: FaBan, text: 'Suspended' },
      pending: { color: 'warning', icon: FaExclamationTriangle, text: 'Pending' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <span className={`status-badge ${config.color}`}>
        <Icon />
        {config.text}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      admin: 'admin',
      vendor: 'vendor',
      user: 'user'
    };
    
    return (
      <span className={`role-badge ${roleColors[role]}`}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="user-management">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management">
      <div className="management-header">
        <h1>User Management</h1>
        <p>Manage users, vendors, and permissions</p>
      </div>

      <div className="management-controls">
        <div className="search-filter-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              <option value="pending">Pending</option>
            </select>
            
            <select 
              value={filterRole} 
              onChange={(e) => setFilterRole(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Roles</option>
              <option value="user">Users</option>
              <option value="vendor">Vendors</option>
              <option value="admin">Admins</option>
            </select>
            
            <select 
              value={`${sortBy}-${sortOrder}`} 
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order);
              }}
              className="filter-select"
            >
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
              <option value="last_login-desc">Recent Login</option>
            </select>
          </div>
        </div>
        
        <div className="action-buttons">
          <button className="btn primary">
            <FaUserPlus />
            Add User
          </button>
          <button className="btn secondary">
            <FaDownload />
            Export
          </button>
        </div>
      </div>

      {selectedUsers.length > 0 && (
        <div className="bulk-actions">
          <span>{selectedUsers.length} users selected</span>
          <div className="bulk-buttons">
            <button 
              className="btn warning"
              onClick={() => handleBulkAction('suspend')}
            >
              <FaBan />
              Suspend
            </button>
            <button 
              className="btn success"
              onClick={() => handleBulkAction('activate')}
            >
              <FaCheckCircle />
              Activate
            </button>
            <button 
              className="btn danger"
              onClick={() => handleBulkAction('delete')}
            >
              <FaTrash />
              Delete
            </button>
          </div>
        </div>
      )}

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={getCurrentPageUsers().length > 0 && getCurrentPageUsers().every(user => selectedUsers.includes(user.id))}
                  onChange={handleSelectAll}
                />
              </th>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th>Last Login</th>
              <th>Activity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {getCurrentPageUsers().map(user => (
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
                    </div>
                  </div>
                </td>
                <td>{getRoleBadge(user.role)}</td>
                <td>{getStatusBadge(user.status)}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>{user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}</td>
                <td>
                  <div className="activity-stats">
                    {user.role === 'vendor' ? (
                      <span className="stat">Earnings: ${user.vendor_earnings?.toFixed(2) || '0.00'}</span>
                    ) : (
                      <>
                        <span className="stat">{user.total_purchases} purchases</span>
                        <span className="stat">${user.total_spent?.toFixed(2) || '0.00'} spent</span>
                      </>
                    )}
                  </div>
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="action-btn view"
                      onClick={() => {
                        setSelectedUser(user);
                        setShowUserModal(true);
                      }}
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="action-btn edit"
                      onClick={() => handleUserAction(user.id, 'edit')}
                      title="Edit User"
                    >
                      <FaEdit />
                    </button>
                    {user.status === 'active' ? (
                      <button 
                        className="action-btn suspend"
                        onClick={() => handleUserAction(user.id, 'suspend')}
                        title="Suspend User"
                      >
                        <FaBan />
                      </button>
                    ) : (
                      <button 
                        className="action-btn activate"
                        onClick={() => handleUserAction(user.id, 'activate')}
                        title="Activate User"
                      >
                        <FaCheckCircle />
                      </button>
                    )}
                    <button 
                      className="action-btn delete"
                      onClick={() => handleUserAction(user.id, 'delete')}
                      title="Delete User"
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

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
          >
            Previous
          </button>
          
          <div className="pagination-info">
            Page {currentPage} of {totalPages} ({filteredUsers.length} users)
          </div>
          
          <button 
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default UserManagement;