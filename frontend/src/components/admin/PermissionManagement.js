import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Row, Col, Card, Table, Form, Button, Modal, Alert, Spinner, Badge, Tabs, Tab, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShield, faEdit, faTrash, faPlus, faCheck, faTimes, faInfoCircle, faSave, faSearch, faFilter, faDownload, faLock } from '@fortawesome/free-solid-svg-icons';
import AdminService from '../../services/admin.service';



const PermissionManagement = () => {
  const { t } = useTranslation('admin');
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
      setError('');
      
      // Fetch permissions data from API
      const permissionsData = await AdminService.getPermissions();
      
      // Set permissions state
      setPermissions(permissionsData.permissions || []);
      setFilteredPermissions(permissionsData.permissions || []);
      
      // Extract unique categories
      const categories = [...new Set(permissionsData.permissions.map(p => p.category))];
      setPermissionCategories(categories);
      
      // Set subscription tiers
      setSubscriptionTiers(permissionsData.subscriptionTiers || []);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching permissions data:', err);
      setError('Failed to load permissions data. Please try again.');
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

  const confirmDeletePermission = async () => {
    try {
      setLoading(true);
      
      // Make API call to delete the permission
      await AdminService.deletePermission(selectedPermission.id);
      
      // Update local state after successful deletion
      const updatedPermissions = permissions.filter(p => p.id !== selectedPermission.id);
      setPermissions(updatedPermissions);
      setFilteredPermissions(updatedPermissions.filter(permission => {
        const matchesSearch = 
          permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          permission.description.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategory = categoryFilter === 'all' || permission.category === categoryFilter;
        
        return matchesSearch && matchesCategory;
      }));
      
      setError('');
    } catch (err) {
      console.error('Error deleting permission:', err);
      setError('Failed to delete permission. Please try again.');
    } finally {
      setLoading(false);
    }
    
    setShowDeleteConfirm(false);
  };

  const handleSaveNewPermission = async () => {
    try {
      // Validate permission name format (lowercase with colons)
      if (!/^[a-z]+:[a-z]+(:[a-z]+)*$/.test(newPermission.name)) {
        setError('Permission name must be in format: scope:action or scope:action:resource (all lowercase with colons)');
        return;
      }
      
      setLoading(true);
      
      // Prepare permission data for API
      const permissionData = {
        name: newPermission.name,
        description: newPermission.description,
        category: newPermission.category,
        defaultRoles: newPermission.defaultRoles || [],
        custom: true,
        availableTiers: newPermission.availableTiers || []
      };
      
      // Make API call to create the permission
      const response = await AdminService.createPermission(permissionData);
      const newPermissionObj = response.permission;
      
      // Update local state with the new permission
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
      
      setError('');
      setShowAddModal(false);
    } catch (err) {
      console.error('Error creating permission:', err);
      setError('Failed to create permission. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePermission = async () => {
    try {
      // Validate permission name format (lowercase with colons)
      if (!/^[a-z]+:[a-z]+(:[a-z]+)*$/.test(newPermission.name)) {
        setError('Permission name must be in format: scope:action or scope:action:resource (all lowercase with colons)');
        return;
      }
      
      setLoading(true);
      
      // Prepare permission data for API
      const permissionData = {
        name: newPermission.name,
        description: newPermission.description,
        category: newPermission.category,
        availableTiers: newPermission.availableTiers
      };
      
      // Make API call to update the permission
      await AdminService.updatePermission(selectedPermission.id, permissionData);
      
      // Update local state after successful update
      const updatedPermissions = permissions.map(p => {
        if (p.id === selectedPermission.id) {
          return {
            ...p,
            ...permissionData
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
      
      setError('');
      setShowEditModal(false);
    } catch (err) {
      console.error('Error updating permission:', err);
      setError('Failed to update permission. Please try again.');
    } finally {
      setLoading(false);
    }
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
          <h6 className="m-0 font-weight-bold text-primary">{t('admin.permissionManagement')}</h6>
          <div className="d-flex">
            <InputGroup className="me-2" style={{ maxWidth: '200px' }}>
              <InputGroup.Text>
                <FontAwesomeIcon icon={faSearch} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder={t('admin.search') || "Search..."}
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
              <option value="all">{t('admin.allCategories')}</option>
              {permissionCategories.map((category, index) => (
                <option key={index} value={category}>{category}</option>
              ))}
            </Form.Select>
            <Button variant="primary" onClick={handleAddPermission}>
              <FontAwesomeIcon icon={faPlus} className="me-1" /> {t('admin.addPermission') || "Add Permission"}
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('admin.permissionName')}</th>
                <th>{t('admin.permissionDescription')}</th>
                <th>{t('admin.permissionCategory')}</th>
                <th>{t('admin.permissionType')}</th>
                <th>{t('admin.availableInTiers')}</th>
                <th>{t('admin.actionsColumn')}</th>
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
                      <Badge bg="warning">{t('admin.customPermission')}</Badge>
                    ) : (
                      <Badge bg="secondary">{t('admin.systemPermission')}</Badge>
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
                        {t(`admin.tier${tier}`) || tier}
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
              <p className="text-muted">{t('admin.noPermissionsFound')}</p>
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
          <h6 className="m-0 font-weight-bold text-primary">{t('admin.permissionMappingByTier')}</h6>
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
                        <h6 className="text-capitalize border-bottom pb-2">{category} {t('admin.permissions')}</h6>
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
        <p className="mt-3">{t('admin.loadingPermissionData')}</p>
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
          {t('admin.permissionManagement')}
        </h1>
      </div>
      
      <Tabs defaultActiveKey="permissions" className="mb-4">
        <Tab eventKey="permissions" title={t('admin.permissionsList')}>
          {renderPermissionTable()}
        </Tab>
        <Tab eventKey="mapping" title={t('admin.tierMapping')}>
          {renderPermissionMappingTable()}
        </Tab>
      </Tabs>
      
      {/* Add Permission Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{t('admin.addNewPermission')}</Modal.Title>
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
                {t('admin.permissionNameFormat')}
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
