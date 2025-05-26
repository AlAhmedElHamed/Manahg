import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Table, Form, Button, Modal, Alert, Spinner, Badge, Tabs, Tab, InputGroup } from 'react-bootstrap';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShield, faEdit, faTrash, faPlus, faCheck, faTimes, faInfoCircle, faSave, faSearch, faFilter, faDownload, faLock } from '@fortawesome/free-solid-svg-icons';

const PermissionManagement = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [permissionCategories, setPermissionCategories] = useState([]);
  const [filteredPermissions, setFilteredPermissions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [newPermission, setNewPermission] = useState({
    name: '',
    description: '',
    category: '',
    isCustom: true,
    availableTiers: []
  });
  const [subscriptionTiers, setSubscriptionTiers] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  
const fetchData = useCallback(async () => {
      try {
        setLoading(true);
        
        // In a real implementation, these would be actual API calls
        // For this demo, we'll simulate the data
        
        // Simulate API call for permissions
        setTimeout(() => {
          const mockPermissions = [
            // Course permissions
            { id: 1, name: 'create:course', category: 'course', description: 'Create courses', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            { id: 2, name: 'edit:course', category: 'course', description: 'Edit courses', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            { id: 3, name: 'delete:course', category: 'course', description: 'Delete courses', isCustom: false, availableTiers: ['Enterprise'] },
            { id: 4, name: 'view:course', category: 'course', description: 'View courses', isCustom: false, availableTiers: ['Free', 'Basic', 'Professional', 'Enterprise'] },
            
            // User permissions
            { id: 5, name: 'manage:users', category: 'user', description: 'Manage users', isCustom: false, availableTiers: ['Enterprise'] },
            { id: 6, name: 'edit:profile', category: 'user', description: 'Edit profile', isCustom: false, availableTiers: ['Free', 'Basic', 'Professional', 'Enterprise'] },
            { id: 7, name: 'assign:roles', category: 'user', description: 'Assign roles to users', isCustom: false, availableTiers: ['Enterprise'] },
            
            // Content permissions
            { id: 8, name: 'create:content', category: 'content', description: 'Create content', isCustom: false, availableTiers: ['Basic', 'Professional', 'Enterprise'] },
            { id: 9, name: 'edit:content', category: 'content', description: 'Edit content', isCustom: false, availableTiers: ['Basic', 'Professional', 'Enterprise'] },
            { id: 10, name: 'delete:content', category: 'content', description: 'Delete content', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            
            // Enrollment permissions
            { id: 11, name: 'enroll:course', category: 'enrollment', description: 'Enroll in courses', isCustom: false, availableTiers: ['Free', 'Basic', 'Professional', 'Enterprise'] },
            { id: 12, name: 'manage:enrollments', category: 'enrollment', description: 'Manage enrollments', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            
            // Analytics permissions
            { id: 13, name: 'view:analytics', category: 'analytics', description: 'View analytics', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            { id: 14, name: 'export:analytics', category: 'analytics', description: 'Export analytics', isCustom: false, availableTiers: ['Enterprise'] },
            
            // Team permissions
            { id: 15, name: 'manage:team', category: 'team', description: 'Manage team', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            { id: 16, name: 'view:team:analytics', category: 'team', description: 'View team analytics', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            
            // Funnel permissions
            { id: 17, name: 'create:funnel', category: 'funnel', description: 'Create funnels', isCustom: false, availableTiers: ['Basic', 'Professional', 'Enterprise'] },
            { id: 18, name: 'edit:funnel', category: 'funnel', description: 'Edit funnels', isCustom: false, availableTiers: ['Basic', 'Professional', 'Enterprise'] },
            { id: 19, name: 'delete:funnel', category: 'funnel', description: 'Delete funnels', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            { id: 20, name: 'view:funnel', category: 'funnel', description: 'View funnels', isCustom: false, availableTiers: ['Free', 'Basic', 'Professional', 'Enterprise'] },
            
            // Affiliate permissions
            { id: 21, name: 'manage:affiliates', category: 'affiliate', description: 'Manage affiliates', isCustom: false, availableTiers: ['Professional', 'Enterprise'] },
            { id: 22, name: 'view:commissions', category: 'affiliate', description: 'View commissions', isCustom: false, availableTiers: ['Basic', 'Professional', 'Enterprise'] },
            { id: 23, name: 'create:affiliate:links', category: 'affiliate', description: 'Create affiliate links', isCustom: false, availableTiers: ['Basic', 'Professional', 'Enterprise'] },
            
            // Subscription permissions
            { id: 24, name: 'manage:subscriptions', category: 'subscription', description: 'Manage subscriptions', isCustom: false, availableTiers: ['Enterprise'] },
            { id: 25, name: 'view:billing', category: 'subscription', description: 'View billing information', isCustom: false, availableTiers: ['Free', 'Basic', 'Professional', 'Enterprise'] },
            
            // Custom permissions
            { id: 26, name: 'custom:export:students', category: 'custom', description: 'Export student data', isCustom: true, availableTiers: ['Professional', 'Enterprise'] },
            { id: 27, name: 'custom:advanced:reporting', category: 'custom', description: 'Access advanced reporting', isCustom: true, availableTiers: ['Enterprise'] },
            { id: 28, name: 'custom:bulk:email', category: 'custom', description: 'Send bulk emails', isCustom: true, availableTiers: ['Professional', 'Enterprise'] }
          ];
          
          setPermissions(mockPermissions);
          setFilteredPermissions(mockPermissions);
          
          // Extract unique categories
          const categories = [...new Set(mockPermissions.map(p => p.category))];
          setPermissionCategories(categories);
          
          // Subscription tiers
          setSubscriptionTiers([
            { id: 1, name: 'Free', description: 'Free tier with limited features' },
            { id: 2, name: 'Basic', description: 'Basic tier with essential features' },
            { id: 3, name: 'Professional', description: 'Professional tier with advanced features' },
            { id: 4, name: 'Enterprise', description: 'Enterprise tier with all features' }
          ]);
          
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Error fetching permission management data:', err);
        setError('Failed to load permission management data');
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Filter permissions based on search term and category filter
    const filtered = permissions.filter(permission => {
      const matchesSearch = 
        permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || permission.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });
    
    setFilteredPermissions(filtered);
  }, [searchTerm, categoryFilter, permissions]);

  const handleAddPermission = () => {
    setNewPermission({
      name: '',
      description: '',
      category: permissionCategories[0] || 'custom',
      isCustom: true,
      availableTiers: []
    });
    setShowAddModal(true);
  };

  const handleEditPermission = (permission) => {
    setSelectedPermission(permission);
    setNewPermission({
      name: permission.name,
      description: permission.description,
      category: permission.category,
      isCustom: permission.isCustom,
      availableTiers: permission.availableTiers
    });
    setShowEditModal(true);
  };

  const handleDeletePermission = (permission) => {
    setSelectedPermission(permission);
    setShowDeleteConfirm(true);
  };

  const confirmDeletePermission = () => {
    // In a real implementation, you would make an API call to delete the permission
    // For this demo, we'll update the local state
    
    const updatedPermissions = permissions.filter(p => p.id !== selectedPermission.id);
    setPermissions(updatedPermissions);
    setFilteredPermissions(updatedPermissions.filter(permission => {
      const matchesSearch = 
        permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || permission.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    }));
    
    setShowDeleteConfirm(false);
  };

  const handleSaveNewPermission = () => {
    // Validate permission name format (lowercase with colons)
    if (!/^[a-z]+:[a-z]+(:[a-z]+)*$/.test(newPermission.name)) {
      alert('Permission name must be in format: scope:action or scope:action:resource (all lowercase with colons)');
      return;
    }
    
    // In a real implementation, you would make an API call to create the permission
    // For this demo, we'll update the local state
    
    const newPermissionObj = {
      id: permissions.length + 1,
      ...newPermission
    };
    
    const updatedPermissions = [...permissions, newPermissionObj];
    setPermissions(updatedPermissions);
    
    // Update filtered permissions if the new permission matches current filters
    const matchesSearch = 
      newPermissionObj.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      newPermissionObj.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || newPermissionObj.category === categoryFilter;
    
    if (matchesSearch && matchesCategory) {
      setFilteredPermissions([...filteredPermissions, newPermissionObj]);
    }
    
    // Add category if it's new
    if (!permissionCategories.includes(newPermissionObj.category)) {
      setPermissionCategories([...permissionCategories, newPermissionObj.category]);
    }
    
    setShowAddModal(false);
  };

  const handleUpdatePermission = () => {
    // Validate permission name format (lowercase with colons)
    if (!/^[a-z]+:[a-z]+(:[a-z]+)*$/.test(newPermission.name)) {
      alert('Permission name must be in format: scope:action or scope:action:resource (all lowercase with colons)');
      return;
    }
    
    // In a real implementation, you would make an API call to update the permission
    // For this demo, we'll update the local state
    
    const updatedPermissions = permissions.map(p => {
      if (p.id === selectedPermission.id) {
        return {
          ...p,
          name: newPermission.name,
          description: newPermission.description,
          category: newPermission.category,
          availableTiers: newPermission.availableTiers
        };
      }
      return p;
    });
    
    setPermissions(updatedPermissions);
    setFilteredPermissions(updatedPermissions.filter(permission => {
      const matchesSearch = 
        permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || permission.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    }));
    
    // Add category if it's new
    if (!permissionCategories.includes(newPermission.category)) {
      setPermissionCategories([...permissionCategories, newPermission.category]);
    }
    
    setShowEditModal(false);
  };

  const handleTierToggle = (tier) => {
    if (newPermission.availableTiers.includes(tier)) {
      setNewPermission({
        ...newPermission,
        availableTiers: newPermission.availableTiers.filter(t => t !== tier)
      });
    } else {
      setNewPermission({
        ...newPermission,
        availableTiers: [...newPermission.availableTiers, tier]
      });
    }
  };

  const renderPermissionTable = () => {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
          <h6 className="m-0 font-weight-bold text-primary">Permission Management</h6>
          <div className="d-flex">
            <InputGroup className="me-2" style={{ maxWidth: '200px' }}>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faSearch} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Form.Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ maxWidth: '150px' }}
              className="me-2"
            >
              <option value="all">All Categories</option>
              {permissionCategories.map((category, index) => (
                <option key={index} value={category}>{category}</option>
              ))}
            </Form.Select>
            <Button variant="primary" onClick={handleAddPermission}>
              <FontAwesomeIcon icon={faPlus} className="me-1" /> Add Permission
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th>Available In Tiers</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPermissions.map(permission => (
                <tr key={permission.id}>
                  <td>
                    <code>{permission.name}</code>
                  </td>
                  <td>{permission.description}</td>
                  <td>
                    <Badge bg="info" className="text-capitalize">
                      {permission.category}
                    </Badge>
                  </td>
                  <td>
                    {permission.isCustom ? (
                      <Badge bg="warning">Custom</Badge>
                    ) : (
                      <Badge bg="secondary">System</Badge>
                    )}
                  </td>
                  <td>
                    {permission.availableTiers.map((tier, index) => (
                      <Badge 
                        key={index} 
                        bg={
                          tier === 'Free' ? 'light' :
                          tier === 'Basic' ? 'success' :
                          tier === 'Professional' ? 'primary' :
                          'danger'
                        }
                        text={tier === 'Free' ? 'dark' : 'white'}
                        className="me-1"
                      >
                        {tier}
                      </Badge>
                    ))}
                  </td>
                  <td>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-2"
                      onClick={() => handleEditPermission(permission)}
                      disabled={!permission.isCustom}
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </Button>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDeletePermission(permission)}
                      disabled={!permission.isCustom}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {filteredPermissions.length === 0 && (
            <div className="text-center py-3">
              <p className="text-muted">No permissions found matching your search criteria.</p>
            </div>
          )}
        </Card.Body>
      </Card>
    );
  };

  const renderPermissionMappingTable = () => {
    // Group permissions by tier
    const tierPermissions = {};
    
    subscriptionTiers.forEach(tier => {
      tierPermissions[tier.name] = permissions.filter(p => 
        p.availableTiers.includes(tier.name)
      );
    });
    
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">Permission Mapping by Subscription Tier</h6>
        </Card.Header>
        <Card.Body>
          <Tabs defaultActiveKey="Free" className="mb-3">
            {subscriptionTiers.map(tier => (
              <Tab eventKey={tier.name} title={tier.name} key={tier.id}>
                <Alert variant="info">
                  <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                  {tier.description}
                </Alert>
                
                <div className="permission-groups">
                  {permissionCategories.map(category => {
                    const categoryPermissions = tierPermissions[tier.name].filter(p => p.category === category);
                    
                    if (categoryPermissions.length === 0) return null;
                    
                    return (
                      <div key={category} className="mb-4">
                        <h6 className="text-capitalize border-bottom pb-2">{category} Permissions</h6>
                        <Row>
                          {categoryPermissions.map(permission => (
                            <Col md={4} key={permission.id} className="mb-2">
                              <div className="d-flex align-items-center">
                                <FontAwesomeIcon icon={faCheck} className="text-success me-2" />
                                <span>{permission.description}</span>
                                {permission.isCustom && (
                                  <Badge bg="warning" className="ms-2">Custom</Badge>
                                )}
                              </div>
                            </Col>
                          ))}
                        </Row>
                      </div>
                    );
                  })}
                </div>
              </Tab>
            ))}
          </Tabs>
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
        <p className="mt-3">Loading permission management data...</p>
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
        <h1 className="h3 mb-0 text-gray-800">
          <FontAwesomeIcon icon={faLock} className="me-2" />
          Permission Management
        </h1>
      </div>
      
      <Tabs defaultActiveKey="permissions" className="mb-4">
        <Tab eventKey="permissions" title="Permissions List">
          {renderPermissionTable()}
        </Tab>
        <Tab eventKey="mapping" title="Tier Mapping">
          {renderPermissionMappingTable()}
        </Tab>
      </Tabs>
      
      {/* Add Permission Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Permission</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Permission Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., custom:action:resource"
                value={newPermission.name}
                onChange={(e) => setNewPermission({...newPermission, name: e.target.value})}
              />
              <Form.Text className="text-muted">
                Use format: scope:action or scope:action:resource (all lowercase with colons)
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                placeholder="Describe what this permission allows"
                value={newPermission.description}
                onChange={(e) => setNewPermission({...newPermission, description: e.target.value})}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select
                value={newPermission.category}
                onChange={(e) => setNewPermission({...newPermission, category: e.target.value})}
              >
                {permissionCategories.map((category, index) => (
                  <option key={index} value={category}>{category}</option>
                ))}
                <option value="custom">custom</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Available in Subscription Tiers</Form.Label>
              {subscriptionTiers.map(tier => (
                <Form.Check
                  key={tier.id}
                  type="checkbox"
                  id={`tier-${tier.id}`}
                  label={tier.name}
                  checked={newPermission.availableTiers.includes(tier.name)}
                  onChange={() => handleTierToggle(tier.name)}
                />
              ))}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveNewPermission}>
            <FontAwesomeIcon icon={faSave} className="me-1" /> Save Permission
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Permission Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Permission</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Permission Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., custom:action:resource"
                value={newPermission.name}
                onChange={(e) => setNewPermission({...newPermission, name: e.target.value})}
              />
              <Form.Text className="text-muted">
                Use format: scope:action or scope:action:resource (all lowercase with colons)
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                placeholder="Describe what this permission allows"
                value={newPermission.description}
                onChange={(e) => setNewPermission({...newPermission, description: e.target.value})}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select
                value={newPermission.category}
                onChange={(e) => setNewPermission({...newPermission, category: e.target.value})}
              >
                {permissionCategories.map((category, index) => (
                  <option key={index} value={category}>{category}</option>
                ))}
                <option value="custom">custom</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Available in Subscription Tiers</Form.Label>
              {subscriptionTiers.map(tier => (
                <Form.Check
                  key={tier.id}
                  type="checkbox"
                  id={`edit-tier-${tier.id}`}
                  label={tier.name}
                  checked={newPermission.availableTiers.includes(tier.name)}
                  onChange={() => handleTierToggle(tier.name)}
                />
              ))}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdatePermission}>
            <FontAwesomeIcon icon={faSave} className="me-1" /> Update Permission
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteConfirm} onHide={() => setShowDeleteConfirm(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPermission && (
            <p>
              Are you sure you want to delete the permission <code>{selectedPermission.name}</code>?
              <br />
              <br />
              This action cannot be undone and may affect users who have this permission assigned.
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDeletePermission}>
            Delete Permission
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default PermissionManagement;
