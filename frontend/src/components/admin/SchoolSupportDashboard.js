import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FaHeadset, 
  FaTicketAlt, 
  FaSchool, 
  FaExclamationTriangle, 
  FaCheckCircle, 
  FaClock,
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaChartBar
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './SchoolSupportDashboard.css';


const SchoolSupportDashboard = () => {
  const { t } = useTranslation('courses');
  const [supportTickets, setSupportTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [isLoading, setIsLoading] = useState(true);
  const [supportStats, setSupportStats] = useState({
    open: 0,
    inProgress: 0,
    resolved: 0,
    averageResponseTime: '4h 23m',
    averageResolutionTime: '1d 8h',
    satisfactionRate: 92
  });

  // Fetch support tickets data
  useEffect(() => {
    const fetchSupportData = async () => {
      setIsLoading(true);
      try {
        // This wouconst mockTickets = mockData.SchoolSupportDashboard_mockTickets;dmin1/100'
            }
          }
        ];
        
        setSupportTickets(mockTickets);
        setFilteredTickets(mockTickets);
        
        // Update stats based on tickets
        const openCount = mockTickets.filter(ticket => ticket.status === 'open').length;
        const inProgressCount = mockTickets.filter(ticket => ticket.status === 'in-progress').length;
        const resolvedCount = mockTickets.filter(ticket => ticket.status === 'resolved').length;
        
        setSupportStats({
          open: openCount,
          inProgress: inProgressCount,
          resolved: resolvedCount,
          averageResponseTime: '4h 23m',
          averageResolutionTime: '1d 8h',
          satisfactionRate: 92
        });
      } catch (error) {
        console.error("Error fetching support data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSupportData();
  }, []);

  // Filter and sort tickets
  useEffect(() => {
    let result = [...supportTickets];
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(ticket => 
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply priority filter
    if (filterPriority !== 'all') {
      result = result.filter(ticket => ticket.priority === filterPriority);
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(ticket => ticket.status === filterStatus);
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortField === 'date') {
        comparison = new Date(b.lastUpdated) - new Date(a.lastUpdated);
      const priorityOrder = mockData.SchoolSupportDashboard_priorityOrder; = { critical: 0, high: 1, medium: 2, low: 3 };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (sortField === 'school') {
        comparison = a.school.name.localeCompare(b.school.name);
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    
    setFilteredTickets(result);
  }, [supportTickets, searchTerm, filterPriority, filterStatus, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'critical':
        return 'priority-badge-critical';
      case 'high':
        return 'priority-badge-high';
      case 'medium':
        return 'priority-badge-medium';
      case 'low':
        return 'priority-badge-low';
      default:
        return 'priority-badge-default';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'open':
        return 'status-badge-open';
      case 'in-progress':
        return 'status-badge-progress';
      case 'resolved':
        return 'status-badge-resolved';
      default:
        return 'status-badge-default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <FaExclamationTriangle />;
      case 'in-progress':
        return <FaClock />;
      case 'resolved':
        return <FaCheckCircle />;
      default:
        return null;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="school-support-dashboard">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaHeadset className="header-icon" />
            {t('admin.schoolSupport', 'School Support Dashboard')}
          </h1>
          <p className="page-description">
            {t('admin.schoolSupportDescription', 'Manage support tickets and assist schools with their inquiries')}
          </p>
        </div>
        <div className="header-actions">
          <Link to="/admin/support/analytics" className="btn btn-secondary">
            <FaChartBar className="btn-icon" />
            {t('admin.supportAnalytics', 'Support Analytics')}
          </Link>
        </div>
      </div>

      <div className="support-stats">
        <div className="stat-card">
          <div className="stat-header">
            <FaTicketAlt className="stat-icon open" />
            <h3 className="stat-title">{t('admin.openTickets', 'Open Tickets')}</h3>
          </div>
          <p className="stat-value">{supportStats.open}</p>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <FaClock className="stat-icon progress" />
            <h3 className="stat-title">{t('admin.inProgressTickets', 'In Progress')}</h3>
          </div>
          <p className="stat-value">{supportStats.inProgress}</p>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <FaCheckCircle className="stat-icon resolved" />
            <h3 className="stat-title">{t('admin.resolvedTickets', 'Resolved')}</h3>
          </div>
          <p className="stat-value">{supportStats.resolved}</p>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <FaSchool className="stat-icon" />
            <h3 className="stat-title">{t('admin.satisfactionRate', 'Satisfaction')}</h3>
          </div>
          <p className="stat-value">{supportStats.satisfactionRate}%</p>
        </div>
      </div>

      <div className="filter-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('admin.searchTickets', 'Search tickets...')}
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
              <option value="open">{t('admin.open', 'Open')}</option>
              <option value="in-progress">{t('admin.inProgress', 'In Progress')}</option>
              <option value="resolved">{t('admin.resolved', 'Resolved')}</option>
            </select>
          </div>
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="all">{t('admin.allPriorities', 'All Priorities')}</option>
              <option value="critical">{t('admin.critical', 'Critical')}</option>
              <option value="high">{t('admin.high', 'High')}</option>
              <option value="medium">{t('admin.medium', 'Medium')}</option>
              <option value="low">{t('admin.low', 'Low')}</option>
            </select>
          </div>
          <div className="filter-group">
            <FaSortAmountDown className="filter-icon" />
            <select
              value={sortField}
              onChange={(e) => handleSort(e.target.value)}
            >
              <option value="date">{t('admin.sortByDate', 'Sort by Date')}</option>
              <option value="priority">{t('admin.sortByPriority', 'Sort by Priority')}</option>
              <option value="school">{t('admin.sortBySchool', 'Sort by School')}</option>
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
        <div className="tickets-container">
          {filteredTickets.length === 0 ? (
            <div className="no-results">
              <p>{t('admin.noTicketsFound', 'No support tickets found matching your criteria')}</p>
            </div>
          ) : (
            filteredTickets.map(ticket => (
              <div className="ticket-card" key={ticket.id}>
                <div className="ticket-header">
                  <div className="ticket-id-container">
                    <span className="ticket-id">{ticket.id}</span>
                    <span className={`priority-badge ${getPriorityBadgeClass(ticket.priority)}`}>
                      {t(`admin.${ticket.priority}`, ticket.priority)}
                    </span>
                  </div>
                  <span className={`status-badge ${getStatusBadgeClass(ticket.status)}`}>
                    {getStatusIcon(ticket.status)}
                    {t(`admin.${ticket.status.replace('-', '')}`, ticket.status)}
                  </span>
                </div>
                <div className="ticket-school">
                  <img src={ticket.school.logo} alt={ticket.school.name} className="school-logo" />
                  <span className="school-name">{ticket.school.name}</span>
                </div>
                <h3 className="ticket-subject">{ticket.subject}</h3>
                <p className="ticket-description">{ticket.description}</p>
                <div className="ticket-meta">
                  <div className="ticket-dates">
                    <div className="meta-item">
                      <span className="meta-label">{t('admin.created', 'Created')}:</span>
                      <span className="meta-value">{formatDate(ticket.createdAt)}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">{t('admin.updated', 'Updated')}:</span>
                      <span className="meta-value">{formatDate(ticket.lastUpdated)}</span>
                    </div>
                  </div>
                  <div className="ticket-assignment">
                    {ticket.assignedTo ? (
                      <div className="assigned-user">
                        <span className="meta-label">{t('admin.assignedTo', 'Assigned to')}:</span>
                        <div className="user-info">
                          <img src={ticket.assignedTo.avatar} alt={ticket.assignedTo.name} className="user-avatar" />
                          <span className="user-name">{ticket.assignedTo.name}</span>
                        </div>
                      </div>
                    ) : (
                      <span className="unassigned">{t('admin.unassigned', 'Unassigned')}</span>
                    )}
                  </div>
                </div>
                <div className="ticket-actions">
                  <Link to={`/admin/support/tickets/${ticket.id}`} className="btn btn-primary">
                    {t('admin.viewTicket', 'View Ticket')}
                  </Link>
                  {ticket.status !== 'resolved' && (
                    <button className="btn btn-secondary">
                      {ticket.assignedTo ? t('admin.reassign', 'Reassign') : t('admin.assign', 'Assign')}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SchoolSupportDashboard;

