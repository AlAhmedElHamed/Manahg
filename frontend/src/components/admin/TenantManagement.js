import React, {useState, useCallback} from 'react';
import { Card, Table, Button, Modal, Form, Row, Col, Badge, InputGroup, Dropdown, DropdownButton } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faEdit, 
  faTrash, 
  faSave, 
  faTimes, 
  faSearch, 
  faFilter, 
  faBuilding, 
  faUser, 
  faEnvelope, 
  faGlobe, 
  faCalendarAlt,
  faEye,
  faLock,
  faUnlock,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';

const TenantManagement = () => {
  const [tenants, setTenants] = useState([
    {
      id: 1,
      name: 'Acme University',
      domain: 'acmeuniversity.com',
      plan: 'Enterprise',
      users: 124,
      status: 'active',
      createdAt: '2024-10-15',
      owner: {
        name: 'John Smith',
        email: 'john.smith@acmeuniversity.com'
      }
    },
    {
      id: 2,
      name: 'Tech Training Inc',
      domain: 'techtraining.io',
      plan: 'Professional',
      users: 56,
      status: 'active',
      createdAt: '2024-11-02',
      owner: {
        name: 'Sarah Johnson',
        email: 'sarah@techtraining.io'
      }
    },
    {
      id: 3,
      name: 'Global Learning Academy',
      domain: 'globallearning.edu',
      plan: 'Enterprise',
      users: 210,
      status: 'active',
      createdAt: '2024-09-18',
      owner: {
        name: 'Michael Brown',
        email: 'michael.brown@globallearning.edu'
      }
    },
    {
      id: 4,
      name: 'Digital Skills Hub',
      domain: 'digitalskills.co',
      plan: 'Basic',
      users: 18,
      status: 'active',
      createdAt: '2025-01-10',
      owner: {
        name: 'Emily Davis',
        email: 'emily@digitalskills.co'
      }
    },
    {
      id: 5,
      name: 'Startup Mentors',
      domain: 'startupmentors.net',
      plan: 'Professional',
      users: 42,
      status: 'suspended',
      createdAt: '2024-12-05',
      owner: {
        name: 'Robert Wilson',
        email: 'robert@startupmentors.net'
      }
    },
    {
      id: 6,
      name: 'Creative Design School',
      domain: 'creativedesign.school',
      plan: 'Basic',
      users: 24,
      status: 'active',
      createdAt: '2025-02-20',
      owner: {
        name: 'Jennifer Lee',
        email: 'jennifer@creativedesign.school'
      }
    },
    {
      id: 7,
      name: 'Business Leadership Institute',
      domain: 'businessleadership.org',
      plan: 'Enterprise',
      users: 86,
      status: 'active',
      createdAt: '2024-08-12',
      owner: {
        name: 'David Miller',
        email: 'david@businessleadership.org'
      }
    },
    {
      id: 8,
      name: 'Coding Bootcamp Pro',
      domain: 'codingbootcamp.pro',
      plan: 'Professional',
      users: 35,
      status: 'trial',
      createdAt: '2025-04-01',
      owner: {
        name: 'Lisa Anderson',
        email: 'lisa@codingbootcamp.pro'
      }
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [currentTenant, setCurrentTenant] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');

  const handleClose = () => {
    setShowModal(false);
    setCurrentTenant(null);
    setIsEditing(false);
  };

  const handleShow = (tenant = null, editing = false) => {
    setCurrentTenant(tenant || {
      name: '',
      domain: '',
      plan: 'Basic',
      status: 'active',
      owner: {
        name: '',
        email: ''
      }
    });
    setIsEditing(editing);
    setShowModal(true);
  };

  const handleSave = () => {
    if (isEditing) {
      setTenants(tenants.map(tenant => tenant.id === currentTenant.id ? currentTenant : tenant));
    } else {
      const newTenant = {
        ...currentTenant,
        id: tenants.length + 1,
        users: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setTenants([...tenants, newTenant]);
    }
    handleClose();
  };

  const handleDeleteShow = (tenant) => {
    setTenantToDelete(tenant);
    setShowDeleteModal(true);
  };

  const handleDeleteClose = () => {
    setShowDeleteModal(false);
    setTenantToDelete(null);
  };

  const handleDelete = () => {
    setTenants(tenants.filter(tenant => tenant.id !== tenantToDelete.id));
    handleDeleteClose();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setCurrentTenant({
        ...currentTenant,
        [parent]: {
          ...currentTenant[parent],
          [child]: value
        }
      });
    } else {
      setCurrentTenant({ ...currentTenant, [name]: value });
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setTenants(tenants.map(tenant => 
      tenant.id === id ? { ...tenant, status: newStatus } : tenant
    ));
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge bg="success">Active</Badge>;
      case 'suspended':
        return <Badge bg="danger">Suspended</Badge>;
      case 'trial':
        return <Badge bg="info">Trial</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tenant.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tenant.owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tenant.owner.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || tenant.status === statusFilter;
    const matchesPlan = planFilter === 'all' || tenant.plan === planFilter;
    
    return matchesSearch && matchesStatus && matchesPlan;
  });

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>Tenant Management</h4>
        <Button variant="primary" onClick={() => handleShow()}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Add New Tenant
        </Button>
      </div>

      <Card className="shadow mb-4">
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <FontAwesomeIcon icon={faSearch} />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search tenants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <InputGroup>
                <InputGroup.Text>
                  <FontAwesomeIcon icon={faFilter} />
                </InputGroup.Text>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="trial">Trial</option>
                </Form.Select>
              </InputGroup>
            </Col>
            <Col md={3}>
              <InputGroup>
                <InputGroup.Text>
                  <FontAwesomeIcon icon={faFilter} />
                </InputGroup.Text>
                <Form.Select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                >
                  <option value="all">All Plans</option>
                  <option value="Basic">Basic</option>
                  <option value="Professional">Professional</option>
                  <option value="Enterprise">Enterprise</option>
                </Form.Select>
              </InputGroup>
            </Col>
          </Row>

          <Table responsive hover>
            <thead>
              <tr>
                <th>Tenant</th>
                <th>Domain</th>
                <th>Plan</th>
                <th>Users</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map(tenant => (
                <tr key={tenant.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      <div className="tenant-icon me-2 bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px' }}>
                        <FontAwesomeIcon icon={faBuilding} />
                      </div>
                      <div>{tenant.name}</div>
                    </div>
                  </td>
                  <td>{tenant.domain}</td>
                  <td>{tenant.plan}</td>
                  <td>{tenant.users}</td>
                  <td>
                    <div>{tenant.owner.name}</div>
                    <div className="small text-muted">{tenant.owner.email}</div>
                  </td>
                  <td>{getStatusBadge(tenant.status)}</td>
                  <td>{tenant.createdAt}</td>
                  <td>
                    <Dropdown>
                      <Dropdown.Toggle variant="light" size="sm" id={`dropdown-tenant-${tenant.id}`}>
                        Actions
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => handleShow(tenant, true)}>
                          <FontAwesomeIcon icon={faEdit} className="me-2" />
                          Edit
                        </Dropdown.Item>
                        <Dropdown.Item href={`/admin/tenants/${tenant.id}`}>
                          <FontAwesomeIcon icon={faEye} className="me-2" />
                          View Details
                        </Dropdown.Item>
                        {tenant.status === 'active' ? (
                          <Dropdown.Item onClick={() => handleStatusChange(tenant.id, 'suspended')}>
                            <FontAwesomeIcon icon={faLock} className="me-2" />
                            Suspend
                          </Dropdown.Item>
                        ) : (
                          <Dropdown.Item onClick={() => handleStatusChange(tenant.id, 'active')}>
                            <FontAwesomeIcon icon={faUnlock} className="me-2" />
                            Activate
                          </Dropdown.Item>
                        )}
                        <Dropdown.Divider />
                        <Dropdown.Item 
                          className="text-danger"
                          onClick={() => handleDeleteShow(tenant)}
                        >
                          <FontAwesomeIcon icon={faTrash} className="me-2" />
                          Delete
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </td>
                </tr>
              ))}
              {filteredTenants.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    No tenants found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Add/Edit Tenant Modal */}
      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Edit Tenant' : 'Add New Tenant'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tenant Name</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <FontAwesomeIcon icon={faBuilding} />
                    </InputGroup.Text>
                    <Form.Control 
                      type="text" 
                      name="name" 
                      value={currentTenant?.name || ''} 
                      onChange={handleInputChange}
                      placeholder="e.g. Acme University"
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Domain</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <FontAwesomeIcon icon={faGlobe} />
                    </InputGroup.Text>
                    <Form.Control 
                      type="text" 
                      name="domain" 
                      value={currentTenant?.domain || ''} 
                      onChange={handleInputChange}
                      placeholder="e.g. acmeuniversity.com"
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Subscription Plan</Form.Label>
                  <Form.Select
                    name="plan"
                    value={currentTenant?.plan || 'Basic'}
                    onChange={handleInputChange}
                  >
                    <option value="Basic">Basic</option>
                    <option value="Professional">Professional</option>
                    <option value="Enterprise">Enterprise</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={currentTenant?.status || 'active'}
                    onChange={handleInputChange}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="trial">Trial</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <h5 className="mt-4 mb-3">Owner Information</h5>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Owner Name</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <FontAwesomeIcon icon={faUser} />
                    </InputGroup.Text>
                    <Form.Control 
                      type="text" 
                      name="owner.name" 
                      value={currentTenant?.owner?.name || ''} 
                      onChange={handleInputChange}
                      placeholder="e.g. John Smith"
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Owner Email</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <FontAwesomeIcon icon={faEnvelope} />
                    </InputGroup.Text>
                    <Form.Control 
                      type="email" 
                      name="owner.email" 
                      value={currentTenant?.owner?.email || ''} 
                      onChange={handleInputChange}
                      placeholder="e.g. john@example.com"
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {isEditing ? 'Update Tenant' : 'Save Tenant'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={handleDeleteClose}>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">
            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
            Delete Tenant
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the tenant <strong>{tenantToDelete?.name}</strong>?</p>
          <p className="text-danger">This action cannot be undone. All data associated with this tenant will be permanently deleted.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleDeleteClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete Permanently
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default TenantManagement;
