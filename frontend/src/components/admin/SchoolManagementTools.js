import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaSchool, 
  FaUserGraduate, 
  FaChalkboardTeacher, 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaDownload,
  FaUpload
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './SchoolManagementTools.css';

const SchoolManagementTools = () => {
  const { t } = useTranslation();
  const [schools, setSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [showSchoolDetails, setShowSchoolDetails] = useState(false);

  // Fetch schools data
  useEffect(() => {
    const fetchSchools = async () => {
      setIsLoading(true);
      try {
        // This would be replaced with an actual API call
        const mockSchools = [
          {
            id: 1,
            name: "Springfield Academy",
            logo: "https://picsum.photos/seed/school1/100",
            status: "active",
            subscription: "premium",
            teachers: 15,
            students: 320,
            courses: 24,
            createdAt: "2023-01-15",
            lastActive: "2025-05-24"
          },
          {
            id: 2,
            name: "Westfield High School",
            logo: "https://picsum.photos/seed/school2/100",
            status: "active",
            subscription: "standard",
            teachers: 8,
            students: 180,
            courses: 12,
            createdAt: "2023-03-22",
            lastActive: "2025-05-23"
          },
          {
            id: 3,
            name: "Oakridge Learning Center",
            logo: "https://picsum.photos/seed/school3/100",
            status: "pending",
            subscription: "basic",
            teachers: 5,
            students: 75,
            courses: 8,
            createdAt: "2023-04-10",
            lastActive: "2025-05-20"
          },
          {
            id: 4,
            name: "Riverdale School of Arts",
            logo: "https://picsum.photos/seed/school4/100",
            status: "active",
            subscription: "premium",
            teachers: 12,
            students: 210,
            courses: 18,
            createdAt: "2023-02-05",
            lastActive: "2025-05-24"
          },
          {
            id: 5,
            name: "Tech Innovation Academy",
            logo: "https://picsum.photos/seed/school5/100",
            status: "inactive",
            subscription: "standard",
            teachers: 7,
            students: 120,
            courses: 10,
            createdAt: "2023-01-30",
            lastActive: "2025-04-15"
          }
        ];
        
        setSchools(mockSchools);
        setFilteredSchools(mockSchools);
      } catch (error) {
        console.error("Error fetching schools:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchools();
  }, []);

  // Filter and sort schools
  useEffect(() => {
    let result = [...schools];
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(school => 
        school.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(school => school.status === filterStatus);
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'students') {
        comparison = a.students - b.students;
      } else if (sortField === 'teachers') {
        comparison = a.teachers - b.teachers;
      } else if (sortField === 'lastActive') {
        comparison = new Date(a.lastActive) - new Date(b.lastActive);
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    
    setFilteredSchools(result);
  }, [schools, searchTerm, filterStatus, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSchoolSelect = (school) => {
    setSelectedSchool(school);
    setShowSchoolDetails(true);
  };

  const handleCloseDetails = () => {
    setShowSchoolDetails(false);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'status-badge-success';
      case 'pending':
        return 'status-badge-warning';
      case 'inactive':
        return 'status-badge-danger';
      default:
        return 'status-badge-default';
    }
  };

  const getSubscriptionBadgeClass = (subscription) => {
    switch (subscription) {
      case 'premium':
        return 'subscription-badge-premium';
      case 'standard':
        return 'subscription-badge-standard';
      case 'basic':
        return 'subscription-badge-basic';
      default:
        return 'subscription-badge-default';
    }
  };

  return (
    <div className="school-management-tools">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaSchool className="header-icon" />
            {t('admin.schoolManagement', 'School Management Tools')}
          </h1>
          <p className="page-description">
            {t('admin.schoolManagementDescription', 'Manage schools, view statistics, and handle school-related operations')}
          </p>
        </div>
        <div className="header-actions">
          <Link to="/admin/schools/create" className="btn btn-primary">
            <FaPlus className="btn-icon" />
            {t('admin.createSchool', 'Create School')}
          </Link>
          <button className="btn btn-secondary">
            <FaDownload className="btn-icon" />
            {t('admin.exportData', 'Export')}
          </button>
          <button className="btn btn-secondary">
            <FaUpload className="btn-icon" />
            {t('admin.importData', 'Import')}
          </button>
        </div>
      </div>

      <div className="filter-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('admin.searchSchools', 'Search schools...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">{t('admin.allStatuses', 'All Statuses')}</option>
              <option value="active">{t('admin.active', 'Active')}</option>
              <option value="pending">{t('admin.pending', 'Pending')}</option>
              <option value="inactive">{t('admin.inactive', 'Inactive')}</option>
            </select>
          </div>
          <div className="filter-group">
            <FaSortAmountDown className="filter-icon" />
            <select
              value={sortField}
              onChange={(e) => handleSort(e.target.value)}
            >
              <option value="name">{t('admin.sortByName', 'Sort by Name')}</option>
              <option value="students">{t('admin.sortByStudents', 'Sort by Students')}</option>
              <option value="teachers">{t('admin.sortByTeachers', 'Sort by Teachers')}</option>
              <option value="lastActive">{t('admin.sortByActivity', 'Sort by Activity')}</option>
            </select>
            <button 
              className="sort-direction-btn"
              onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
            >
              {sortDirection === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-indicator">
          <div className="spinner"></div>
          <p>{t('common.loading', 'Loading...')}</p>
        </div>
      ) : (
        <div className="schools-grid">
          {filteredSchools.length === 0 ? (
            <div className="no-results">
              <p>{t('admin.noSchoolsFound', 'No schools found matching your criteria')}</p>
            </div>
          ) : (
            filteredSchools.map(school => (
              <div className="school-card" key={school.id} onClick={() => handleSchoolSelect(school)}>
                <div className="school-header">
                  <img src={school.logo} alt={school.name} className="school-logo" />
                  <div className="school-badges">
                    <span className={`status-badge ${getStatusBadgeClass(school.status)}`}>
                      {t(`admin.${school.status}`, school.status)}
                    </span>
                    <span className={`subscription-badge ${getSubscriptionBadgeClass(school.subscription)}`}>
                      {t(`admin.${school.subscription}`, school.subscription)}
                    </span>
                  </div>
                </div>
                <h3 className="school-name">{school.name}</h3>
                <div className="school-stats">
                  <div className="stat-item">
                    <FaChalkboardTeacher className="stat-icon" />
                    <span className="stat-value">{school.teachers}</span>
                    <span className="stat-label">{t('admin.teachers', 'Teachers')}</span>
                  </div>
                  <div className="stat-item">
                    <FaUserGraduate className="stat-icon" />
                    <span className="stat-value">{school.students}</span>
                    <span className="stat-label">{t('admin.students', 'Students')}</span>
                  </div>
                </div>
                <div className="school-footer">
                  <span className="last-active">
                    {t('admin.lastActive', 'Last active')}: {school.lastActive}
                  </span>
                  <div className="school-actions">
                    <Link to={`/admin/schools/${school.id}/edit`} className="action-btn edit-btn" onClick={(e) => e.stopPropagation()}>
                      <FaEdit />
                    </Link>
                    <button className="action-btn delete-btn" onClick={(e) => { e.stopPropagation(); /* Delete logic */ }}>
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showSchoolDetails && selectedSchool && (
        <div className="school-details-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{selectedSchool.name}</h2>
              <button className="close-btn" onClick={handleCloseDetails}>×</button>
            </div>
            <div className="modal-body">
              <div className="school-profile">
                <img src={selectedSchool.logo} alt={selectedSchool.name} className="school-detail-logo" />
                <div className="school-detail-badges">
                  <span className={`status-badge ${getStatusBadgeClass(selectedSchool.status)}`}>
                    {t(`admin.${selectedSchool.status}`, selectedSchool.status)}
                  </span>
                  <span className={`subscription-badge ${getSubscriptionBadgeClass(selectedSchool.subscription)}`}>
                    {t(`admin.${selectedSchool.subscription}`, selectedSchool.subscription)}
                  </span>
                </div>
              </div>
              
              <div className="school-detail-stats">
                <div className="detail-stat-group">
                  <div className="detail-stat">
                    <FaChalkboardTeacher className="detail-stat-icon" />
                    <span className="detail-stat-value">{selectedSchool.teachers}</span>
                    <span className="detail-stat-label">{t('admin.teachers', 'Teachers')}</span>
                  </div>
                  <div className="detail-stat">
                    <FaUserGraduate className="detail-stat-icon" />
                    <span className="detail-stat-value">{selectedSchool.students}</span>
                    <span className="detail-stat-label">{t('admin.students', 'Students')}</span>
                  </div>
                </div>
                <div className="detail-info-group">
                  <div className="detail-info-item">
                    <span className="detail-info-label">{t('admin.courses', 'Courses')}:</span>
                    <span className="detail-info-value">{selectedSchool.courses}</span>
                  </div>
                  <div className="detail-info-item">
                    <span className="detail-info-label">{t('admin.created', 'Created')}:</span>
                    <span className="detail-info-value">{selectedSchool.createdAt}</span>
                  </div>
                  <div className="detail-info-item">
                    <span className="detail-info-label">{t('admin.lastActive', 'Last Active')}:</span>
                    <span className="detail-info-value">{selectedSchool.lastActive}</span>
                  </div>
                </div>
              </div>
              
              <div className="school-detail-actions">
                <Link to={`/admin/schools/${selectedSchool.id}/dashboard`} className="detail-action-btn">
                  {t('admin.viewDashboard', 'View Dashboard')}
                </Link>
                <Link to={`/admin/schools/${selectedSchool.id}/teachers`} className="detail-action-btn">
                  {t('admin.manageTeachers', 'Manage Teachers')}
                </Link>
                <Link to={`/admin/schools/${selectedSchool.id}/students`} className="detail-action-btn">
                  {t('admin.manageStudents', 'Manage Students')}
                </Link>
                <Link to={`/admin/schools/${selectedSchool.id}/subscription`} className="detail-action-btn">
                  {t('admin.manageSubscription', 'Manage Subscription')}
                </Link>
              </div>
            </div>
            <div className="modal-footer">
              <Link to={`/admin/schools/${selectedSchool.id}/edit`} className="btn btn-primary">
                {t('admin.editSchool', 'Edit School')}
              </Link>
              <button className="btn btn-danger">
                {t('admin.deactivateSchool', 'Deactivate School')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolManagementTools;
