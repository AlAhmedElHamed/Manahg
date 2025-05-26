import React, {useState, useCallback} from 'react';
import { Card, Table, Button, Modal, Form, Row, Col, Badge, ListGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faTrash, faSave, faTimes, faCheck, faInfoCircle, faLock } from '@fortawesome/free-solid-svg-icons';

const UserRoles = () => {
  const [roles, setRoles] = useState([
    {
      id: 1,
      name: 'Admin',
      description: 'Full system access',
      permissions: ['admin:access', 'admin:manage_users', 'admin:manage_roles', 'admin:view_analytics', 'content:create', 'content:edit', 'content:delete'],
      isSystem: true
    },
    {
      id: 2,
      name: 'Instructor',
      description: 'Content creation and student management',
      permissions: ['content:create', 'content:edit', 'content:delete', 'students:view', 'students:manage'],
      isSystem: true
    },
    {
      id: 3,
      name: 'Student',
      description: 'Course consumption and community participation',
      permissions: ['courses:view', 'community:participate'],
      isSystem: true
    },
    {
      id: 4,
      name: 'Manager',
      description: 'Analytics and team management',
      permissions: ['analytics:view', 'team:manage', 'content:view'],
      isSystem: true
    },
    {
      id: 5,
      name: 'Affiliate',
      description: 'Marketing and referral tools',
      permissions: ['affiliate:dashboard', 'affiliate:links', 'affiliate:reports'],
      isSystem: true
    },
    {
      id: 6,
      name: 'Content Reviewer',
      description: 'Reviews and approves content',
      permissions: ['content:view', 'content:review', 'content:approve'],
      isSystem: false
    }
  ]);

  const [permissions, setPermissions] = useState([
    { id: 1, name: 'admin:access', description: 'Access admin dashboard', category: 'Admin' },
    { id: 2, name: 'admin:manage_users', description: 'Manage users', category: 'Admin' },
    { id: 3, name: 'admin:manage_roles', description: 'Manage roles and permissions', category: 'Admin' },
    { id: 4, name: 'admin:view_analytics', description: 'View admin analytics', category: 'Admin' },
    { id: 5, name: 'content:create', description: 'Create content', category: 'Content' },
    { id: 6, name: 'content:edit', description: 'Edit content', category: 'Content' },
    { id: 7, name: 'content:delete', description: 'Delete content', category: 'Content' },
    { id: 8, name: 'content:view', description: 'View content', category: 'Content' },
    { id: 9, name: 'content:review', description: 'Review content', category: 'Content' },
    { id: 10, name: 'content:approve', description: 'Approve content', category: 'Content' },
    { id: 11, name: 'students:view', description: 'View students', category: 'Students' },
    { id: 12, name: 'students:manage', description: 'Manage students', category: 'Students' },
    { id: 13, name: 'courses:view', description: 'View courses', category: 'Courses' },
    { id: 14, name: 'community:participate', description: 'Participate in community', category: 'Community' },
    { id: 15, name: 'analytics:view', description: 'View analytics', category: 'Analytics' },
    { id: 16, name: 'team:manage', description: 'Manage team', category: 'Team' },
    { id: 17, name: 'affiliate:dashboard', description: 'Access affiliate dashboard', category: 'Affiliate' },
    { id: 18, name: 'affiliate:links', description: 'Manage affiliate links', category: 'Affiliate' },
    { id: 19, name: 'affiliate:reports', description: 'View affiliate reports', category: 'Affiliate' }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [permissionFilter, setPermissionFilter] = useState('All');

  const permissionCategories = ['All', ...new Set(permissions.map(p => p.category))];

  const handleClose = () => {
    setShowModal(false);
    setCurrentRole(null);
    setIsEditing(false);
  };

  const handleShow = (role = null, editing = false) => {
    setCurrentRole(role || {
      name: '',
      description: '',
      permissions: [],
      isSystem: false
    });
    setIsEditing(editing);
    setShowModal(true);
  };

  const handleSave = () => {
    if (isEditing) {
      setRoles(roles.map(role => role.id === currentRole.id ? currentRole : role));
    } else {
      setRoles([...roles, { ...currentRole, id: roles.length + 1 }]);
    }
    handleClose();
  };

  const handleDelete = (id) => {
    setRoles(roles.filter(role => role.id !== id));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentRole({ ...currentRole, [name]: value });
  };

  const handlePermissionToggle = (permissionName) => {
    const updatedPermissions = currentRole.permissions.includes(permissionName)
      ? currentRole.permissions.filter(p => p !== permissionName)
      : [...currentRole.permissions, permissionName];
    
    setCurrentRole({ ...currentRole, permissions: updatedPermissions });
  };

  const filteredPermissions = permissionFilter === 'All'
    ? permissions
    : permissions.filter(p => p.category === permissionFilter);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>User Roles</h4>
        <Button variant="primary" onClick={() => handleShow()}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Add New Role
        </Button>
      </div>

      <Card className="shadow mb-4">
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Role Name</th>
                <th>Description</th>
                <th>Permissions</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(role => (
                <tr key={role.id}>
                  <td>{role.name}</td>
                  <td>{role.description}</td>
                  <td>
                    {role.permissions.length} permissions
                    <div className="small text-muted">
                      {role.permissions.slice(0, 3).join(', ')}
                      {role.permissions.length > 3 && ', ...'}
                    </div>
                  </td>
                  <td>
                    <Badge bg={role.isSystem ? 'secondary' : 'info'}>
                      {role.isSystem ? 'System' : 'Custom'}
                    </Badge>
                  </td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-2" 
                      onClick={() => handleShow(role, true)}
                      disabled={role.isSystem}
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </Button>
                    <Button 
                      variant="outline-danger" 
                      size="sm" 
                      disabled={role.isSystem}
                      onClick={() => handleDelete(role.id)}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Edit Role' : 'Add New Role'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Role Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="name" 
                    value={currentRole?.name || ''} 
                    onChange={handleInputChange}
                    placeholder="e.g. Content Manager, Support Agent"
                    disabled={currentRole?.isSystem}
                  />
                  {currentRole?.isSystem && (
                    <Form.Text className="text-muted">
                      <FontAwesomeIcon icon={faLock} className="me-1" />
                      System roles cannot be renamed.
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Role Type</Form.Label>
                  <Form.Control 
                    plaintext 
                    readOnly 
                    value={currentRole?.isSystem ? 'System Role' : 'Custom Role'} 
                    className="form-control-plaintext"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                type="text" 
                name="description" 
                value={currentRole?.description || ''} 
                onChange={handleInputChange}
                placeholder="Brief description of the role's purpose"
                disabled={currentRole?.isSystem}
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Permissions</Form.Label>
              <div className="d-flex mb-3">
                <Form.Select 
                  value={permissionFilter} 
                  onChange={(e) => setPermissionFilter(e.target.value)}
                  className="w-auto"
                >
                  {permissionCategories.map((category, index) => (
                    <option key={index} value={category}>{category}</option>
                  ))}
                </Form.Select>
                <div className="ms-3">
                  <Badge bg="primary" className="me-2">
                    {currentRole?.permissions?.length || 0} Selected
                  </Badge>
                </div>
              </div>

              <ListGroup className="permission-list" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {filteredPermissions.map(permission => (
                  <ListGroup.Item key={permission.id} className="d-flex align-items-center">
                    <Form.Check 
                      type="checkbox"
                      id={`permission-${permission.id}`}
                      checked={currentRole?.permissions?.includes(permission.name) || false}
                      onChange={() => handlePermissionToggle(permission.name)}
                      disabled={currentRole?.isSystem}
                      label={
                        <div>
                          <div><strong>{permission.name}</strong></div>
                          <div className="text-muted small">{permission.description}</div>
                        </div>
                      }
                      className="w-100"
                    />
                    <Badge bg="secondary" className="ms-auto">{permission.category}</Badge>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              
              {currentRole?.isSystem && (
                <Form.Text className="text-muted mt-2">
                  <FontAwesomeIcon icon={faInfoCircle} className="me-1" />
                  System role permissions cannot be modified. Create a custom role if you need different permissions.
                </Form.Text>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={currentRole?.isSystem}
          >
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {isEditing ? 'Update Role' : 'Save Role'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default UserRoles;
