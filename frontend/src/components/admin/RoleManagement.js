import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Modal, Alert, Spinner, Badge, Tabs, Tab } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserShield, faEdit, faTrash, faPlus, faCheck, faTimes, faInfoCircle, faSave, faSearch, faFilter, faDownload } from '@fortawesome/free-solid-svg-icons';

const RoleManagement = () => {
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
  const [activeTab, setActiveTab] = useState('users');

  
const fetchData = useCallback(async () => {
      try {
        setLoading(true);
        
        // In a real implementation, these would be actual API calls
        // For this demo, we'll simulate the data
        
        // Simulate API call for users
        setTimeout(() => {
          const mockUsers = [
            { id: 1, name: 'John Doe', email: 'john.doe@example.com', role: 'admin', subscription: 'Enterprise', customPermissions: true },
            { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com', role: 'instructor', subscription: 'Professional', customPermissions: false },
            { id: 3, name: 'Robert Johnson', email: 'robert.johnson@example.com', role: 'student', subscription: 'Basic', customPermissions: false },
            { id: 4, name: 'Sarah Williams', email: 'sarah.williams@example.com', role: 'manager', subscription: 'Professional', customPermissions: true },
            { id: 5, name: 'Michael Brown', email: 'michael.brown@example.com', role: 'affiliate', subscription: 'Basic', customPermissions: false },
            { id: 6, name: 'Emily Davis', email: 'emily.davis@example.com', role: 'instructor', subscription: 'Professional', customPermissions: false },
            { id: 7, name: 'David Miller', email: 'david.miller@example.com', role: 'student', subscription: 'Free', customPermissions: false },
            { id: 8, name: 'Jennifer Wilson', email: 'jennifer.wilson@example.com', role: 'manager', subscription: 'Enterprise', customPermissions: true },
            { id: 9, name: 'James Taylor', email: 'james.taylor@example.com', role: 'admin', subscription: 'Enterprise', customPermissions: false },
            { id: 10, name: 'Lisa Anderson', email: 'lisa.anderson@example.com', role: 'affiliate', subscription: 'Professional', customPermissions: true }
          ];
          
          setUsers(mockUsers);
          setFilteredUsers(mockUsers);
          
          // Simulate roles
          setRoles([
            { id: 1, name: 'admin', displayName: 'Admin', description: 'Full system access' },
            { id: 2, name: 'instructor', displayName: 'Instructor', description: 'Content creation and student management' },
            { id: 3, name: 'student', displayName: 'Student', description: 'Course consumption and community participation' },
            { id: 4, name: 'manager', displayName: 'Manager', description: 'Analytics and team management' },
            { id: 5, name: 'affiliate', displayName: 'Affiliate', description: 'Marketing and referral tools' }
          ]);
          
          // Simulate permissions
          setPermissions([
            // Course permissions
            { id: 1, name: 'create:course', category: 'course', description: 'Create courses' },
            { id: 2, name: 'edit:course', category: 'course', description: 'Edit courses' },
            { id: 3, name: 'delete:course', category: 'course', description: 'Delete courses' },
            { id: 4, name: 'view:course', category: 'course', description: 'View courses' },
            
            // User permissions
            { id: 5, name: 'manage:users', category: 'user', description: 'Manage users' },
            { id: 6, name: 'edit:profile', category: 'user', description: 'Edit profile' },
            { id: 7, name: 'assign:roles', category: 'user', description: 'Assign roles to users' },
            
            // Content permissions
            { id: 8, name: 'create:content', category: 'content', description: 'Create content' },
            { id: 9, name: 'edit:content', category: 'content', description: 'Edit content' },
            { id: 10, name: 'delete:content', category: 'content', description: 'Delete content' },
            
            // Enrollment permissions
            { id: 11, name: 'enroll:course', category: 'enrollment', description: 'Enroll in courses' },
            { id: 12, name: 'manage:enrollments', category: 'enrollment', description: 'Manage enrollments' },
            
            // Analytics permissions
            { id: 13, name: 'view:analytics', category: 'analytics', description: 'View analytics' },
            { id: 14, name: 'export:analytics', category: 'analytics', description: 'Export analytics' },
            
            // Team permissions
            { id: 15, name: 'manage:team', category: 'team', description: 'Manage team' },
            { id: 16, name: 'view:team:analytics', category: 'team', description: 'View team analytics' },
            
            // Funnel permissions
            { id: 17, name: 'create:funnel', category: 'funnel', description: 'Create funnels' },
            { id: 18, name: 'edit:funnel', category: 'funnel', description: 'Edit funnels' },
            { id: 19, name: 'delete:funnel', category: 'funnel', description: 'Delete funnels' },
            { id: 20, name: 'view:funnel', category: 'funnel', description: 'View funnels' },
            
            // Affiliate permissions
            { id: 21, name: 'manage:affiliates', category: 'affiliate', description: 'Manage affiliates' },
            { id: 22, name: 'view:commissions', category: 'affiliate', description: 'View commissions' },
            { id: 23, name: 'create:affiliate:links', category: 'affiliate', description: 'Create affiliate links' },
            
            // Subscription permissions
            { id: 24, name: 'manage:subscriptions', category: 'subscription', description: 'Manage subscriptions' },
            { id: 25, name: 'view:billing', category: 'subscription', description: 'View billing information' }
          ]);
          
          // Simulate audit logs
          setAuditLogs([
            { id: 1, userId: 1, userName: 'Admin User', action: 'Changed role', details: 'Changed Jane Smith from student to instructor', timestamp: '2025-05-16 23:45:12' },
            { id: 2, userId: 1, userName: 'Admin User', action: 'Added custom permission', details: 'Added manage:team to Sarah Williams', timestamp: '2025-05-16 22:30:05' },
            { id: 3, userId: 1, userName: 'Admin User', action: 'Removed permission', details: 'Removed delete:course from Robert Johnson', timestamp: '2025-05-16 21:15:33' },
            { id: 4, userId: 1, userName: 'Admin User', action: 'Changed role', details: 'Changed Michael Brown from instructor to affiliate', timestamp: '2025-05-15 18:20:45' },
            { id: 5, userId: 9, userName: 'James Taylor', action: 'Added custom permission', details: 'Added view:analytics to Emily Davis', timestamp: '2025-05-15 16:10:22' },
            { id: 6, userId: 9, userName: 'James Taylor', action: 'Changed role', details: 'Changed David Miller from manager to student', timestamp: '2025-05-14 14:05:18' },
            { id: 7, userId: 1, userName: 'Admin User', action: 'Removed permission', details: 'Removed manage:subscriptions from Jennifer Wilson', timestamp: '2025-05-14 11:30:40' },
            { id: 8, userId: 1, userName: 'Admin User', action: 'Added custom permission', details: 'Added create:funnel to Lisa Anderson', timestamp: '2025-05-13 09:45:15' }
          ]);
          
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Error fetching role management data:', err);
        setError('Failed to load role management data');
        setLoading(false);
      }
    }, []);
const handleEditUser = useCallback((user) => {
    setSelectedUser(user);
    setSelectedRole(user.role);
    setShowEditModal(true);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Filter users based on search term and role filter
    const filtered = users.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      
      return matchesSearch && matchesRole;
    });
    
    setFilteredUsers(filtered);
  }, [searchTerm, roleFilter, users]);

  

  const handleManagePermissions = (user) => {
    setSelectedUser(user);
    
    // In a real implementation, you would fetch the user's current permissions
    // For this demo, we'll simulate it
    const userPermissions = user.role === 'admin' ? 
      permissions.map(p => p.name) : 
      permissions
        .filter(p => ['view:course', 'edit:profile', 'enroll:course'].includes(p.name) || 
                    (user.role === 'instructor' && ['create:course', 'edit:course', 'create:content'].includes(p.name)) ||
                    (user.role === 'manager' && ['view:analytics', 'manage:team'].includes(p.name)) ||
                    (user.role === 'affiliate' && ['view:commissions', 'create:affiliate:links'].includes(p.name)))
        .map(p => p.name);
    
    setSelectedPermissions(userPermissions);
    
    // Simulate custom permissions
    if (user.customPermissions) {
      if (user.role === 'instructor') {
        setCustomPermissions(['view:analytics', 'export:analytics']);
      } else if (user.role === 'manager') {
        setCustomPermissions(['create:content', 'edit:content']);
      } else if (user.role === 'affiliate') {
        setCustomPermissions(['view:analytics']);
      } else {
        setCustomPermissions([]);
      }
    } else {
      setCustomPermissions([]);
    }
    
    setShowPermissionModal(true);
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
    
    // Add to audit log
    const newLog = {
      id: auditLogs.length + 1,
      userId: 1, // Assuming current user is Admin
      userName: 'Admin User',
      action: 'Changed role',
      details: `Changed ${selectedUser.name} from ${selectedUser.role} to ${selectedRole}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    
    setAuditLogs([newLog, ...auditLogs]);
    
    setShowEditModal(false);
  };

  const handleSavePermissions = () => {
    // In a real implementation, you would make an API call to update the user's permissions
    // For this demo, we'll update the local state
    
    const updatedUsers = users.map(user => {
      if (user.id === selectedUser.id) {
        return { 
          ...user, 
          customPermissions: customPermissions.length > 0
        };
      }
      return user;
    });
    
    setUsers(updatedUsers);
    
    // Add to audit log
    const newLog = {
      id: auditLogs.length + 1,
      userId: 1, // Assuming current user is Admin
      userName: 'Admin User',
      action: 'Updated permissions',
      details: `Updated permissions for ${selectedUser.name}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    
    setAuditLogs([newLog, ...auditLogs]);
    
    setShowPermissionModal(false);
  };

  const handleTogglePermission = (permissionName) => {
    if (selectedPermissions.includes(permissionName)) {
      setSelectedPermissions(selectedPermissions.filter(p => p !== permissionName));
    } else {
      setSelectedPermissions([...selectedPermissions, permissionName]);
    }
  };

  const handleToggleCustomPermission = (permissionName) => {
    if (customPermissions.includes(permissionName)) {
      setCustomPermissions(customPermissions.filter(p => p !== permissionName));
    } else {
      setCustomPermissions([...customPermissions, permissionName]);
    }
  };

  const groupPermissionsByCategory = (permissionsList) => {
    const grouped = {};
    
    permissions.forEach(permission => {
      if (!grouped[permission.category]) {
        grouped[permission.category] = [];
      }
      
      grouped[permission.category].push({
        ...permission,
        enabled: permissionsList.includes(permission.name)
      });
    });
    
    return grouped;
  };

  const renderUserTable = () => {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
          <h6 className="m-0 font-weight-bold text-primary">User Role Management</h6>
          <div className="d-flex">
            <Form.Control
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="me-2"
              style={{ maxWidth: '200px' }}
            />
            <Form.Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ maxWidth: '150px' }}
            >
              <option value="all">All Roles</option>
              {roles.map(role => (
                <option key={role.id} value={role.name}>{role.displayName}</option>
              ))}
            </Form.Select>
          </div>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Subscription</th>
                <th>Custom Permissions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={
                      user.role === 'admin' ? 'danger' :
                      user.role === 'instructor' ? 'primary' :
                      user.role === 'student' ? 'success' :
                      user.role === 'manager' ? 'info' :
                      'warning'
                    }>
                      {user.role}
                    </Badge>
                  </td>
                  <td>{user.subscription}</td>
                  <td>
                    {user.customPermissions ? 
                      <FontAwesomeIcon icon={faCheck} className="text-success" /> : 
                      <FontAwesomeIcon icon={faTimes} className="text-danger" />
                    }
                  </td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-2"
                      onClick={() => handleEditUser(user)}
                    >
                      <FontAwesomeIcon icon={faEdit} /> Role
                    </Button>
                    <Button 
                      variant="outline-info" 
                      size="sm"
                      onClick={() => handleManagePermissions(user)}
                    >
                      <FontAwesomeIcon icon={faUserShield} /> Permissions
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {filteredUsers.length === 0 && (
            <div className="text-center py-3">
              <p className="text-muted">No users found matching your search criteria.</p>
            </div>
          )}
        </Card.Body>
      </Card>
    );
  };

  const renderRoleTable = () => {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">Role Definitions</h6>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Role</th>
                <th>Description</th>
                <th>Default Permissions</th>
                <th>Available in Tiers</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Badge bg="danger">Admin</Badge>
                </td>
                <td>Full system access</td>
                <td>All permissions</td>
                <td>Enterprise</td>
              </tr>
              <tr>
                <td>
                  <Badge bg="primary">Instructor</Badge>
                </td>
                <td>Content creation and student management</td>
                <td>
                  Create/edit courses, manage content, view analytics
                </td>
                <td>Professional, Enterprise</td>
              </tr>
              <tr>
                <td>
                  <Badge bg="success">Student</Badge>
                </td>
                <td>Course consumption and community participation</td>
                <td>
                  View courses, enroll in courses, edit profile
                </td>
                <td>Free, Basic, Professional, Enterprise</td>
              </tr>
              <tr>
                <td>
                  <Badge bg="info">Manager</Badge>
                </td>
                <td>Analytics and team management</td>
                <td>
                  View analytics, manage team, view reports
                </td>
                <td>Professional, Enterprise</td>
              </tr>
              <tr>
                <td>
                  <Badge bg="warning">Affiliate</Badge>
                </td>
                <td>Marketing and referral tools</td>
                <td>
                  Create affiliate links, view commissions
                </td>
                <td>Basic, Professional, Enterprise</td>
              </tr>
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    );
  };

  const renderAuditLog = () => {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
          <h6 className="m-0 font-weight-bold text-primary">Role Change Audit Log</h6>
          <Button variant="outline-secondary" size="sm">
            <FontAwesomeIcon icon={faDownload} className="me-1" /> Export Log
          </Button>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Admin</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map(log => (
                <tr key={log.id}>
                  <td>{log.timestamp}</td>
                  <td>{log.userName}</td>
                  <td>{log.action}</td>
                  <td>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    );
  };

  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading role management data...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">
          <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="my-4">
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Role & Permission Management</h1>
      </div>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="users" title="User Management">
          {renderUserTable()}
        </Tab>
        <Tab eventKey="roles" title="Role Definitions">
          {renderRoleTable()}
        </Tab>
        <Tab eventKey="audit" title="Audit Log">
          {renderAuditLog()}
        </Tab>
      </Tabs>
      
      {/* Edit Role Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit User Role</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <>
              <p>
                <strong>User:</strong> {selectedUser.name} ({selectedUser.email}, [handleEditUser])
              </p>
              <p>
                <strong>Current Role:</strong> {selectedUser.role}
              </p>
              <p>
                <strong>Subscription Tier:</strong> {selectedUser.subscription}
              </p>
              
              <Form.Group className="mb-3">
                <Form.Label>Select New Role</Form.Label>
                <Form.Select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  {roles.map(role => (
                    <option key={role.id} value={role.name}>{role.displayName}</option>
                  ))}
                </Form.Select>
              </Form.Group>
              
              <Alert variant="info">
                <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                Changing a user's role will update their permissions accordingly. Any custom permissions will be preserved.
              </Alert>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveRole}>
            <FontAwesomeIcon icon={faSave} className="me-1" /> Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Permissions Modal */}
      <Modal 
        show={showPermissionModal} 
        onHide={() => setShowPermissionModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Manage User Permissions</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <>
              <p>
                <strong>User:</strong> {selectedUser.name} ({selectedUser.email})
              </p>
              <p>
                <strong>Role:</strong> {selectedUser.role}
              </p>
              
              <Alert variant="info">
                <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                Default permissions are based on the user's role. You can add custom permissions below.
              </Alert>
              
              <Tabs defaultActiveKey="default" className="mb-3">
                <Tab eventKey="default" title="Default Permissions">
                  <div className="permission-groups">
                    {Object.entries(groupPermissionsByCategory(selectedPermissions)).map(([category, perms]) => (
                      <div key={category} className="mb-4">
                        <h6 className="text-capitalize border-bottom pb-2">{category} Permissions</h6>
                        <Row>
                          {perms.map(permission => (
                            <Col md={6} key={permission.id} className="mb-2">
                              <div className="d-flex align-items-center">
                                <Badge bg={permission.enabled ? 'success' : 'secondary'} className="me-2">
                                  {permission.enabled ? 'Enabled' : 'Disabled'}
                                </Badge>
                                <span>{permission.description}</span>
                              </div>
                            </Col>
                          ))}
                        </Row>
                      </div>
                    ))}
                  </div>
                </Tab>
                <Tab eventKey="custom" title="Custom Permissions">
                  <div className="permission-groups">
                    {Object.entries(groupPermissionsByCategory([])).map(([category, perms]) => (
                      <div key={category} className="mb-4">
                        <h6 className="text-capitalize border-bottom pb-2">{category} Permissions</h6>
                        <Row>
                          {perms.map(permission => (
                            <Col md={6} key={permission.id} className="mb-2">
                              <Form.Check
                                type="switch"
                                id={`custom-${permission.id}`}
                                label={permission.description}
                                checked={customPermissions.includes(permission.name)}
                                onChange={() => handleToggleCustomPermission(permission.name)}
                              />
                            </Col>
                          ))}
                        </Row>
                      </div>
                    ))}
                  </div>
                </Tab>
              </Tabs>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPermissionModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSavePermissions}>
            <FontAwesomeIcon icon={faSave} className="me-1" /> Save Permissions
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RoleManagement;
