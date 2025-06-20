import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Modal, Alert, Spinner, Badge, Tabs, Tab } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserShield, faEdit, faTrash, faPlus, faCheck, faTimes, faInfoCircle, faSave, faSearch, faFilter, faDownload, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const RoleManagement = () => {
  const { t } = useTranslation(['common', 'admin']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [customPermissions, setCustomPermissions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Make actual API calls to get the data
      const [usersResponse, rolesResponse, permissionsResponse, auditLogsResponse] = await Promise.all([
        axios.get('/api/admin/users'),
        axios.get('/api/admin/roles'),
        axios.get('/api/admin/permissions'),
        axios.get('/api/admin/audit-logs')
      ]);
      
      const fetchedUsers = usersResponse.data;
      setUsers(fetchedUsers);
      setFilteredUsers(fetchedUsers);
      
      setRoles(rolesResponse.data);
      setPermissions(permissionsResponse.data);
      setAuditLogs(auditLogsResponse.data);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data');
      setLoading(false);
      console.error('Error fetching data:', err);
    }
  }, []);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  useEffect(() => {
    // Filter users based on search term and role filter
    let filtered = [...users];
    
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }
    
    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter]);
  
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };
  
  const handleRoleFilterChange = (e) => {
    setRoleFilter(e.target.value);
  };
  
  const handleEditRole = (user) => {
    setSelectedUser(user);
    setSelectedRole(user.role);
    setShowEditModal(true);
  };

  const handleSaveRole = () => {
    // In a real implementation, you would make an API call to update the user's role
    // For this demo, we'll update the local state
    
    const updatedUsers = users.map(user => {
      if (user.id === selectedUser.id) {
        return { ...user, role: selectedRole };
      }
      return user;
    });
    
    setUsers(updatedUsers);
    
    const newLog = {
      id: `log-${Date.now()}`,
      userId: selectedUser.id,
      username: selectedUser.name,
      action: 'role_update',
      details: `Changed role to ${selectedRole}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ip: '192.168.1.1'
    };
    
    setAuditLogs([newLog, ...auditLogs]);
    
    setShowEditModal(false);
  };

  const handleManagePermissions = (user) => {
    setSelectedUser(user);
    setSelectedPermissions([...user.permissions]);
    setCustomPermissions([...user.customPermissions || []]);
    setShowPermissionModal(true);
  };
  
  const handleSavePermissions = () => {
    // In a real implementation, you would make an API call to update the user's permissions
    // For this demo, we'll update the local state
    
    const updatedUsers = users.map(user => {
      if (user.id === selectedUser.id) {
        return { 
          ...user, 
          permissions: [...selectedPermissions],
          customPermissions: [...customPermissions]
        };
      }
      return user;
    });
    
    setUsers(updatedUsers);
    
    const newLog = {
      id: `log-${Date.now()}`,
      userId: selectedUser.id,
      username: selectedUser.name,
      action: 'permission_update',
      details: `Updated permissions for ${selectedUser.name}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ip: '192.168.1.1'
    };
    
    setAuditLogs([newLog, ...auditLogs]);
    
    setShowPermissionModal(false);
  };
  
  const handleTogglePermission = (permissionId) => {
    if (selectedPermissions.includes(permissionId)) {
      setSelectedPermissions(selectedPermissions.filter(id => id !== permissionId));
    } else {
      setSelectedPermissions([...selectedPermissions, permissionId]);
    }
  };
  
  const handleToggleCustomPermission = (permissionName) => {
    if (customPermissions.includes(permissionName)) {
      setCustomPermissions(customPermissions.filter(name => name !== permissionName));
    } else {
      setCustomPermissions([...customPermissions, permissionName]);
    }
  };
  
  const renderRoleTable = () => {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
          <h6 className="m-0 font-weight-bold text-primary">{t('admin.roleManagement.userList')}</h6>
          <div className="d-flex">
            <Form.Control
              type="text"
              placeholder={t('common.search')}
              value={searchTerm}
              onChange={handleSearch}
              className="me-2"
              style={{ maxWidth: '200px' }}
            />
            <Form.Select 
              value={roleFilter} 
              onChange={handleRoleFilterChange}
              style={{ maxWidth: '150px' }}
            >
              <option value="all">{t('admin.roleManagement.allRoles')}</option>
              {roles.map(role => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </Form.Select>
          </div>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('common.name')}</th>
                <th>{t('common.email')}</th>
                <th>{t('admin.roleManagement.role')}</th>
                <th>{t('admin.roleManagement.lastActive')}</th>
                <th>{t('admin.roleManagement.subscription')}</th>
                <th>{t('admin.roleManagement.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={user.role === 'admin' ? 'danger' : user.role === 'manager' ? 'warning' : 'info'}>
                      {roles.find(r => r.id === user.role)?.name || user.role}
                    </Badge>
                  </td>
                  <td>{user.lastActive}</td>
                  <td>{user.subscription}</td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-1"
                      onClick={() => handleEditRole(user)}
                    >
                      <FontAwesomeIcon icon={faEdit} /> {t('common.edit')}
                    </Button>
                    <Button 
                      variant="outline-info" 
                      size="sm"
                      onClick={() => handleManagePermissions(user)}
                    >
                      <FontAwesomeIcon icon={faUserShield} /> {t('admin.roleManagement.managePermissions')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          
          {loading && (
            <div className="text-center my-3">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">{t('common.loading')}</span>
              </Spinner>
            </div>
          )}
          
          {!loading && filteredUsers.length === 0 && (
            <Alert variant="info">
              {t('admin.roleManagement.noUsersFound')}
            </Alert>
          )}
        </Card.Body>
      </Card>
    );
  };
  
  const renderAuditLog = () => {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">{t('admin.roleManagement.auditLog')}</h6>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('admin.roleManagement.timestamp')}</th>
                <th>{t('admin.roleManagement.user')}</th>
                <th>{t('admin.roleManagement.action')}</th>
                <th>{t('admin.roleManagement.details')}</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log, index) => (
                <tr key={index}>
                  <td>{log.timestamp}</td>
                  <td>{log.user}</td>
                  <td>{log.action}</td>
                  <td>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          
          {auditLogs.length === 0 && (
            <Alert variant="info">
              {t('admin.roleManagement.noLogsFound')}
            </Alert>
          )}
        </Card.Body>
      </Card>
    );
  };
  
  const renderEditRoleModal = () => {
    if (!selectedUser) return null;
    
    return (
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{t('admin.roleManagement.editUserRole')}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>{t('common.name')}</Form.Label>
              <Form.Control type="text" value={selectedUser.name} disabled />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>{t('admin.roleManagement.selectRole')}</Form.Label>
              <Form.Select 
                value={selectedRole} 
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" onClick={handleSaveRole}>
            <FontAwesomeIcon icon={faSave} className="me-1" />
            {t('common.save')}
          </Button>
        </Modal.Footer>
      </Modal>
    );
  };
  
  const renderPermissionsModal = () => {
    if (!selectedUser) return null;
    
    // Group permissions by category
    const permissionsByCategory = {};
    permissions.forEach(permission => {
      if (!permissionsByCategory[permission.category]) {
        permissionsByCategory[permission.category] = [];
      }
      permissionsByCategory[permission.category].push(permission);
    });
    
    return (
      <Modal 
        show={showPermissionModal} 
        onHide={() => setShowPermissionModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>{t('admin.roleManagement.managePermissions')}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Alert variant="info">
              <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
              {t('admin.roleManagement.permissionsInfo')}
            </Alert>
            
            <h5>{t('admin.roleManagement.standardPermissions')}</h5>
            
            {Object.keys(permissionsByCategory).map(category => (
              <div key={category} className="mb-4">
                <h6>{t(`admin.roleManagement.category.${category}`)}</h6>
                <Row>
                  {permissionsByCategory[category].map(permission => (
                    <Col md={6} key={permission.id}>
                      <Form.Check 
                        type="checkbox"
                        id={`perm-${permission.id}`}
                        label={`${permission.description} (${permission.name})`}
                        checked={selectedPermissions.includes(permission.id)}
                        onChange={() => handleTogglePermission(permission.id)}
                      />
                    </Col>
                  ))}
                </Row>
              </div>
            ))}
            
            <h5>{t('admin.roleManagement.customPermissions')}</h5>
            <Row>
              <Col md={6}>
                <Form.Check 
                  type="checkbox"
                  id="custom-permission-add"
                  label={t('admin.roleManagement.customPermissionAdd')}
                  checked={customPermissions.includes('custom_permission_add')}
                  onChange={() => handleToggleCustomPermission('custom_permission_add')}
                />
              </Col>
              <Col md={6}>
                <Form.Check 
                  type="checkbox"
                  id="custom-permission-remove"
                  label={t('admin.roleManagement.customPermissionRemove')}
                  checked={customPermissions.includes('custom_permission_remove')}
                  onChange={() => handleToggleCustomPermission('custom_permission_remove')}
                />
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPermissionModal(false)}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" onClick={handleSavePermissions}>
            <FontAwesomeIcon icon={faSave} className="me-1" />
            {t('common.save')}
          </Button>
        </Modal.Footer>
      </Modal>
    );
  };
  
  // Main render function
  const renderContent = () => {
    return (
      <Container fluid>
        <h1 className="h3 mb-4 text-gray-800">
          <FontAwesomeIcon icon={faUserShield} className="me-2" />
          {t('admin.roleManagement.title')}
        </h1>
        
        <Tabs defaultActiveKey="users" className="mb-4">
          <Tab eventKey="users" title={t('admin.roleManagement.userManagementTab')}>
            {renderRoleTable()}
          </Tab>
          <Tab eventKey="audit" title={t('admin.roleManagement.auditLogTab')}>
            {renderAuditLog()}
          </Tab>
        </Tabs>
        
        {renderEditRoleModal()}
        {renderPermissionsModal()}
      </Container>
    );
  };
  
  return renderContent();
};

export default RoleManagement;
