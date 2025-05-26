import React, {useState, useEffect, useCallback} from 'react';
import { Card, Table, Form, Button, Row, Col, Spinner, Alert, Pagination, Badge, Dropdown, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faFilter, faDownload, faCalendarAlt, faInfoCircle, faSync, faUserShield, faLock, faClipboardList } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const AuditLogViewer = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    pages: 0
  });
  const [filters, setFilters] = useState({
    userId: '',
    targetUserId: '',
    action: '',
    startDate: null,
    endDate: null
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [actions, setActions] = useState([
    { value: 'role_change', label: 'Role Change' },
    { value: 'permission_add', label: 'Permission Added' },
    { value: 'permission_remove', label: 'Permission Removed' },
    { value: 'custom_permission_add', label: 'Custom Permission Added' },
    { value: 'custom_permission_remove', label: 'Custom Permission Removed' }
  ]);

  // Generate mock logs function
  const generateMockLogs = () => {
    const mockLogs = [];
    
    for (let i = 0; i < 20; i++) {
      const actionTypes = ['role_change', 'permission_add', 'permission_remove', 'custom_permission_add', 'custom_permission_remove'];
      const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)];
      
      const userIndex = Math.floor(Math.random() * users.length);
      const targetUserIndex = Math.floor(Math.random() * users.length);
      
      const roles = ['admin', 'instructor', 'student', 'manager', 'affiliate'];
      const permissions = ['create:course', 'edit:course', 'delete:course', 'view:analytics', 'manage:team', 'create:funnel'];
      
      let details = {};
      
      if (actionType === 'role_change') {
        const prevRole = roles[Math.floor(Math.random() * roles.length)];
        let newRole;
        do {
          newRole = roles[Math.floor(Math.random() * roles.length)];
        } while (newRole === prevRole);
        
        details = {
          previousRole: prevRole,
          newRole: newRole,
          description: `Changed role from ${prevRole} to ${newRole}`
        };
      } else if (actionType === 'permission_add' || actionType === 'custom_permission_add') {
        const permission = permissions[Math.floor(Math.random() * permissions.length)];
        details = {
          permission: permission,
          description: `Added permission: ${permission}`
        };
      } else {
        const permission = permissions[Math.floor(Math.random() * permissions.length)];
        details = {
          permission: permission,
          description: `Removed permission: ${permission}`
        };
      }
      
      // Generate a random date within the last month
      const timestamp = new Date();
      timestamp.setDate(timestamp.getDate() - Math.floor(Math.random() * 30));
      
      mockLogs.push({
        id: i + 1,
        user: users[userIndex],
        targetUser: users[targetUserIndex],
        action: actionType,
        details: details,
        ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        timestamp: timestamp.toISOString()
      });
    }
    
    return mockLogs;
  };

  // Define fetchLogs without useCallback to avoid dependency issues
  const fetchLogs = (page = 1) => {
    try {
      setLoading(true);
      
      // In a real implementation, this would be an API call
      // For this demo, we'll simulate the response
      setTimeout(() => {
        // Generate mock logs using the helper function
        const mockLogs = generateMockLogs();
        
        // Sort logs by timestamp (newest first)
        mockLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // Apply filters if any
        let filteredLogs = mockLogs;
        
        if (filters.userId) {
          filteredLogs = filteredLogs.filter(log => log.user.id === parseInt(filters.userId));
        }
        
        if (filters.targetUserId) {
          filteredLogs = filteredLogs.filter(log => log.targetUser.id === parseInt(filters.targetUserId));
        }
        
        if (filters.action) {
          filteredLogs = filteredLogs.filter(log => log.action === filters.action);
        }
        
        if (filters.startDate && filters.endDate) {
          filteredLogs = filteredLogs.filter(log => {
            const logDate = new Date(log.timestamp);
            return logDate >= filters.startDate && logDate <= filters.endDate;
          });
        }
        
        // Apply search term if any
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          filteredLogs = filteredLogs.filter(log => {
            // Safely check properties that might be undefined
            const userName = log.user && log.user.name ? log.user.name.toLowerCase() : '';
            const targetUserName = log.targetUser && log.targetUser.name ? log.targetUser.name.toLowerCase() : '';
            const description = log.details && log.details.description ? log.details.description.toLowerCase() : '';
            
            return userName.includes(term) || 
                   targetUserName.includes(term) || 
                   description.includes(term);
          });
        }
        
        setLogs(filteredLogs);
        
        setPagination({
          total: filteredLogs.length,
          page: page,
          limit: 20,
          pages: Math.ceil(filteredLogs.length / 20)
        });
        
        setLoading(false);
      }, 1000);
      
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      setError('Failed to load audit logs');
      setLoading(false);
    }
  };
  
  // Initial data fetching - load users and initial logs
  useEffect(() => {
    // In a real implementation, this would fetch users from the API
    // For this demo, we'll use mock data
    const mockUsers = [
      { id: 1, name: 'Admin User', email: 'admin@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com' },
      { id: 3, name: 'Robert Johnson', email: 'robert.johnson@example.com' },
      { id: 4, name: 'Sarah Williams', email: 'sarah.williams@example.com' },
      { id: 5, name: 'Michael Brown', email: 'michael.brown@example.com' }
    ];
    
    setUsers(mockUsers);
    // Initial fetch will happen when users are set
  }, []);  // Empty dependency array to run only once
  
  // Fetch logs when users, filters, or search term changes
  useEffect(() => {
    // Only fetch logs if users array has been populated
    if (users.length > 0) {
      fetchLogs();
    }
  }, [users, filters, searchTerm]);

  const handlePageChange = (page) => {
    setPagination({ ...pagination, page });
    fetchLogs(page);
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      userId: '',
      targetUserId: '',
      action: '',
      startDate: null,
      endDate: null
    });
    setSearchTerm('');
    fetchLogs();
  };

  const handleExport = () => {
    // In a real implementation, this would generate a CSV or PDF file
    alert('Export functionality would be implemented here');
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatActionType = (action) => {
    const actionObj = actions.find(a => a.value === action);
    return actionObj ? actionObj.label : action;
  };

  const getActionBadgeColor = (action) => {
    switch (action) {
      case 'role_change':
        return 'primary';
      case 'permission_add':
      case 'custom_permission_add':
        return 'success';
      case 'permission_remove':
      case 'custom_permission_remove':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const renderPagination = () => {
    if (pagination.pages <= 1) return null;
    
    const items = [];
    const maxPages = 5; // Show at most 5 page numbers
    
    let startPage = Math.max(1, pagination.page - Math.floor(maxPages / 2));
    let endPage = Math.min(pagination.pages, startPage + maxPages - 1);
    
    // Adjust if we're near the end
    if (endPage - startPage + 1 < maxPages && startPage > 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }
    
    // Previous button
    items.push(
      <Pagination.Prev 
        key="prev"
        disabled={pagination.page === 1}
        onClick={() => handlePageChange(pagination.page - 1)}
      />
    );
    
    // First page
    if (startPage > 1) {
      items.push(
        <Pagination.Item 
          key={1} 
          onClick={() => handlePageChange(1)}
        >
          1
        </Pagination.Item>
      );
      
      if (startPage > 2) {
        items.push(<Pagination.Ellipsis key="ellipsis1" />);
      }
    }
    
    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item 
          key={i} 
          active={i === pagination.page}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    
    // Last page
    if (endPage < pagination.pages) {
      if (endPage < pagination.pages - 1) {
        items.push(<Pagination.Ellipsis key="ellipsis2" />);
      }
      
      items.push(
        <Pagination.Item 
          key={pagination.pages} 
          onClick={() => handlePageChange(pagination.pages)}
        >
          {pagination.pages}
        </Pagination.Item>
      );
    }
    
    // Next button
    items.push(
      <Pagination.Next 
        key="next"
        disabled={pagination.page === pagination.pages}
        onClick={() => handlePageChange(pagination.page + 1)}
      />
    );
    
    return (
      <div className="d-flex justify-content-center mt-4">
        <Pagination>{items}</Pagination>
      </div>
    );
  };

  if (loading && logs.length === 0) {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">Role & Permission Audit Logs</h6>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading audit logs...</p>
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">Role & Permission Audit Logs</h6>
        </Card.Header>
        <Card.Body>
          <Alert variant="danger">
            <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
            {error}
          </Alert>
          <div className="text-center mt-3">
            <Button variant="primary" onClick={() => fetchLogs()}>
              <FontAwesomeIcon icon={faSync} className="me-2" />
              Retry
            </Button>
          </div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="shadow mb-4">
      <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
        <h6 className="m-0 font-weight-bold text-primary">
          <FontAwesomeIcon icon={faClipboardList} className="me-2" />
          Role & Permission Audit Logs
        </h6>
        <Button variant="outline-primary" size="sm" onClick={handleExport}>
          <FontAwesomeIcon icon={faDownload} className="me-2" />
          Export
        </Button>
      </Card.Header>
      <Card.Body>
        <Form onSubmit={handleSearch} className="mb-4">
          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>User</Form.Label>
                <Form.Select
                  value={filters.userId}
                  onChange={(e) => handleFilterChange('userId', e.target.value)}
                >
                  <option value="">All Users</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Target User</Form.Label>
                <Form.Select
                  value={filters.targetUserId}
                  onChange={(e) => handleFilterChange('targetUserId', e.target.value)}
                >
                  <option value="">All Users</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Action Type</Form.Label>
                <Form.Select
                  value={filters.action}
                  onChange={(e) => handleFilterChange('action', e.target.value)}
                >
                  <option value="">All Actions</option>
                  {actions.map(action => (
                    <option key={action.value} value={action.value}>{action.label}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Search</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Button type="submit" variant="primary">
                    <FontAwesomeIcon icon={faSearch} />
                  </Button>
                </InputGroup>
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Start Date</Form.Label>
                <DatePicker
                  selected={filters.startDate}
                  onChange={(date) => handleFilterChange('startDate', date)}
                  selectsStart
                  startDate={filters.startDate}
                  endDate={filters.endDate}
                  className="form-control"
                  placeholderText="Start date"
                  dateFormat="MM/dd/yyyy"
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>End Date</Form.Label>
                <DatePicker
                  selected={filters.endDate}
                  onChange={(date) => handleFilterChange('endDate', date)}
                  selectsEnd
                  startDate={filters.startDate}
                  endDate={filters.endDate}
                  minDate={filters.startDate}
                  className="form-control"
                  placeholderText="End date"
                  dateFormat="MM/dd/yyyy"
                />
              </Form.Group>
            </Col>
            <Col md={6} className="d-flex align-items-end mb-3">
              <Button variant="primary" type="submit" className="me-2">
                <FontAwesomeIcon icon={faFilter} className="me-2" />
                Apply Filters
              </Button>
              <Button variant="outline-secondary" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            </Col>
          </Row>
        </Form>
        
        {logs.length === 0 ? (
          <Alert variant="info">
            <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
            No audit logs found matching your criteria.
          </Alert>
        ) : (
          <>
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Target User</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice((pagination.page - 1) * pagination.limit, pagination.page * pagination.limit).map(log => (
                  <tr key={log.id}>
                    <td>{log.id}</td>
                    <td>{formatTimestamp(log.timestamp)}</td>
                    <td>{log.user ? log.user.name : 'Unknown User'}</td>
                    <td>{log.targetUser ? log.targetUser.name : 'Unknown User'}</td>
                    <td>
                      <Badge bg={getActionBadgeColor(log.action)}>
                        {formatActionType(log.action)}
                      </Badge>
                    </td>
                    <td>{log.details.description}</td>
                    <td>{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            
            {renderPagination()}
            
            <div className="text-muted small text-center mt-3">
              Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} entries
            </div>
          </>
        )}
      </Card.Body>
    </Card>
  );
};

export default AuditLogViewer;
