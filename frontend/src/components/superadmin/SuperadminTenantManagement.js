import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaBuilding,
  FaUsers,
  FaCreditCard,
  FaCalendarAlt,
  FaSearch,
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaPause,
  FaPlay,
  FaDownload,
  FaUpload,
  FaCog,
  FaChartLine,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaSort,
  FaSortUp,
  FaSortDown
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminTenantManagement = () => {
  const { t } = useTranslation();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlan, setFilterPlan] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedTenants, setSelectedTenants] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockTenants = [
        {
          id: 1,
          name: 'TechEdu Academy',
          domain: 'techedu.coursefunnels.com',
          plan: 'Enterprise',
          status: 'active',
          users: 1250,
          courses: 45,
          revenue: 12500,
          createdAt: new Date('2023-01-15'),
          lastLogin: new Date('2024-01-27'),
          storageUsed: 2.4,
          bandwidthUsed: 1.8,
          adminEmail: 'admin@techedu.com',
          adminName: 'John Smith'
        },
        {
          id: 2,
          name: 'EduCorp',
          domain: 'educorp.coursefunnels.com',
          plan: 'Professional',
          status: 'active',
          users: 2100,
          courses: 78,
          revenue: 25000,
          createdAt: new Date('2022-08-20'),
          lastLogin: new Date('2024-01-26'),
          storageUsed: 4.1,
          bandwidthUsed: 3.2,
          adminEmail: 'admin@educorp.com',
          adminName: 'Sarah Johnson'
        },
        {
          id: 3,
          name: 'GlobalLearn',
          domain: 'globallearn.coursefunnels.com',
          plan: 'Standard',
          status: 'suspended',
          users: 890,
          courses: 23,
          revenue: 8900,
          createdAt: new Date('2023-05-10'),
          lastLogin: new Date('2024-01-20'),
          storageUsed: 1.2,
          bandwidthUsed: 0.8,
          adminEmail: 'admin@globallearn.com',
          adminName: 'Mike Chen'
        },
        {
          id: 4,
          name: 'SkillBuilder',
          domain: 'skillbuilder.coursefunnels.com',
          plan: 'Enterprise',
          status: 'active',
          users: 1560,
          courses: 67,
          revenue: 18720,
          createdAt: new Date('2022-11-30'),
          lastLogin: new Date('2024-01-27'),
          storageUsed: 3.8,
          bandwidthUsed: 2.9,
          adminEmail: 'admin@skillbuilder.com',
          adminName: 'Lisa Wang'
        },
        {
          id: 5,
          name: 'LearnHub',
          domain: 'learnhub.coursefunnels.com',
          plan: 'Standard',
          status: 'trial',
          users: 750,
          courses: 15,
          revenue: 0,
          createdAt: new Date('2024-01-15'),
          lastLogin: new Date('2024-01-27'),
          storageUsed: 0.5,
          bandwidthUsed: 0.3,
          adminEmail: 'admin@learnhub.com',
          adminName: 'David Brown'
        }
      ];
      
      setTenants(mockTenants);
    } catch (error) {
      console.error('Error fetching tenants:', error);
    } finally {
      setLoading(false);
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

  const filteredAndSortedTenants = tenants
    .filter(tenant => {
      const matchesSearch = tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           tenant.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           tenant.adminEmail.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || tenant.status === filterStatus;
      const matchesPlan = filterPlan === 'all' || tenant.plan === filterPlan;
      return matchesSearch && matchesStatus && matchesPlan;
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

  const paginatedTenants = filteredAndSortedTenants.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredAndSortedTenants.length / itemsPerPage);

  const handleSelectTenant = (tenantId) => {
    setSelectedTenants(prev => 
      prev.includes(tenantId) 
        ? prev.filter(id => id !== tenantId)
        : [...prev, tenantId]
    );
  };

  const handleSelectAll = () => {
    if (selectedTenants.length === paginatedTenants.length) {
      setSelectedTenants([]);
    } else {
      setSelectedTenants(paginatedTenants.map(tenant => tenant.id));
    }
  };

  const handleStatusChange = async (tenantId, newStatus) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setTenants(prev => prev.map(tenant => 
        tenant.id === tenantId ? { ...tenant, status: newStatus } : tenant
      ));
    } catch (error) {
      console.error('Error updating tenant status:', error);
    }
  };

  const handleDeleteTenant = async (tenantId) => {
    if (window.confirm('Are you sure you want to delete this tenant? This action cannot be undone.')) {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setTenants(prev => prev.filter(tenant => tenant.id !== tenantId));
        setSelectedTenants(prev => prev.filter(id => id !== tenantId));
      } catch (error) {
        console.error('Error deleting tenant:', error);
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <FaCheckCircle className="text-green-500" />;
      case 'suspended':
        return <FaPause className="text-yellow-500" />;
      case 'trial':
        return <FaExclamationTriangle className="text-blue-500" />;
      case 'inactive':
        return <FaTimesCircle className="text-red-500" />;
      default:
        return <FaCheckCircle className="text-gray-500" />;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatBytes = (bytes) => {
    return `${bytes.toFixed(1)} GB`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-tenant-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaBuilding className="title-icon" />
            {t('superadmin.tenants.title', 'Tenant Management')}
          </h1>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-value">{tenants.length}</span>
              <span className="stat-label">Total Tenants</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{tenants.filter(t => t.status === 'active').length}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{tenants.filter(t => t.status === 'trial').length}</span>
              <span className="stat-label">Trial</span>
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
              placeholder="Search tenants..."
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
              <option value="trial">Trial</option>
              <option value="inactive">Inactive</option>
            </select>
            
            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Plans</option>
              <option value="Standard">Standard</option>
              <option value="Professional">Professional</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
        </div>
        
        <div className="action-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus className="mr-2" />
            Add Tenant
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
      {selectedTenants.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">
            {selectedTenants.length} tenant(s) selected
          </span>
          <div className="bulk-buttons">
            <button className="bulk-btn activate">
              <FaPlay className="mr-1" />
              Activate
            </button>
            <button className="bulk-btn suspend">
              <FaPause className="mr-1" />
              Suspend
            </button>
            <button className="bulk-btn delete">
              <FaTrash className="mr-1" />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Tenants Table */}
      <div className="tenants-table-container">
        <table className="tenants-table">
          <thead>
            <tr>
              <th className="checkbox-column">
                <input
                  type="checkbox"
                  checked={selectedTenants.length === paginatedTenants.length && paginatedTenants.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th className="sortable" onClick={() => handleSort('name')}>
                <div className="sort-header">
                  Tenant Name
                  {getSortIcon('name')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('domain')}>
                <div className="sort-header">
                  Domain
                  {getSortIcon('domain')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('plan')}>
                <div className="sort-header">
                  Plan
                  {getSortIcon('plan')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('status')}>
                <div className="sort-header">
                  Status
                  {getSortIcon('status')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('users')}>
                <div className="sort-header">
                  Users
                  {getSortIcon('users')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('revenue')}>
                <div className="sort-header">
                  Revenue
                  {getSortIcon('revenue')}
                </div>
              </th>
              <th className="sortable" onClick={() => handleSort('lastLogin')}>
                <div className="sort-header">
                  Last Login
                  {getSortIcon('lastLogin')}
                </div>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedTenants.map((tenant) => (
              <tr key={tenant.id} className={selectedTenants.includes(tenant.id) ? 'selected' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedTenants.includes(tenant.id)}
                    onChange={() => handleSelectTenant(tenant.id)}
                  />
                </td>
                <td>
                  <div className="tenant-info">
                    <div className="tenant-name">{tenant.name}</div>
                    <div className="tenant-admin">{tenant.adminName}</div>
                  </div>
                </td>
                <td>
                  <div className="domain-info">
                    <div className="domain">{tenant.domain}</div>
                    <div className="admin-email">{tenant.adminEmail}</div>
                  </div>
                </td>
                <td>
                  <span className={`plan-badge ${tenant.plan.toLowerCase()}`}>
                    {tenant.plan}
                  </span>
                </td>
                <td>
                  <div className="status-cell">
                    {getStatusIcon(tenant.status)}
                    <span className={`status-text ${tenant.status}`}>
                      {tenant.status.charAt(0).toUpperCase() + tenant.status.slice(1)}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="metrics">
                    <div className="metric-value">{formatNumber(tenant.users)}</div>
                    <div className="metric-label">{tenant.courses} courses</div>
                  </div>
                </td>
                <td>
                  <div className="revenue">
                    {formatCurrency(tenant.revenue)}
                  </div>
                </td>
                <td>
                  <div className="last-login">
                    {tenant.lastLogin.toLocaleDateString()}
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
                      title="Edit Tenant"
                      onClick={() => {
                        setEditingTenant(tenant);
                        setShowEditModal(true);
                      }}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className="action-btn analytics"
                      title="View Analytics"
                    >
                      <FaChartLine />
                    </button>
                    <button 
                      className="action-btn settings"
                      title="Settings"
                    >
                      <FaCog />
                    </button>
                    {tenant.status === 'active' ? (
                      <button 
                        className="action-btn suspend"
                        title="Suspend Tenant"
                        onClick={() => handleStatusChange(tenant.id, 'suspended')}
                      >
                        <FaPause />
                      </button>
                    ) : (
                      <button 
                        className="action-btn activate"
                        title="Activate Tenant"
                        onClick={() => handleStatusChange(tenant.id, 'active')}
                      >
                        <FaPlay />
                      </button>
                    )}
                    <button 
                      className="action-btn delete"
                      title="Delete Tenant"
                      onClick={() => handleDeleteTenant(tenant.id)}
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
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAndSortedTenants.length)} of {filteredAndSortedTenants.length} tenants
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

export default SuperadminTenantManagement;
