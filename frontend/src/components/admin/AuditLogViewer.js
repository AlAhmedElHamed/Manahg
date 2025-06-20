import React, {useState, useEffect, useCallback} from 'react';
import { Card, Table, Form, Button, Row, Col, Spinner, Alert, Pagination, Badge, Dropdown, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faFilter, faDownload, faCalendarAlt, faInfoCircle, faSync, faUserShield, faLock, faClipboardList } from '@fortawesome/free-solid-svg-icons';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import AdminService from '../../services/admin.service';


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

  // Fetch audit logs from API
  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Prepare query parameters
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      // Add date range if set
      if (filters.dateRange?.startDate) {
        params.startDate = filters.dateRange.startDate.toISOString();
      }
      if (filters.dateRange?.endDate) {
        params.endDate = filters.dateRange.endDate.toISOString();
      }
      
      // Call the API
      const response = await AdminService.getAuditLogs(params);
      
      // Update state with response data
      setLogs(response.logs);
      setPagination({
        total: response.total,
        page: response.page,
        limit: response.limit,
        pages: Math.ceil(response.total / response.limit)
      });
      
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      setError('Failed to load audit logs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Define fetchLogs with useCallback to avoid dependency issues
  const fetchLogs = useCallback(async () => {
    await fetchAuditLogs();
  }, [pagination.page, pagination.limit, filters]);
  
  // Fetch users from API
  const fetchUsers = async () => {
    try {
      // In a real implementation, this would be a separate API call
      // For now, we'll get users from the same admin service
      const response = await AdminService.getPermissions();
      setUsers(response.users || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    }
  };
  
  // Initial data fetching - load users and initial logs
  useEffect(() => {
    fetchUsers();
    // Initial fetch will happen after component mounts
  }, []);  // Empty dependency array to run only once
  
  // Fetch logs when users, filters, or search term changes
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handlePageChange = (page) => {
    setPagination({ ...pagination, page });
    fetchLogs();
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    
    // Reset to first page when filters change
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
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
