import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Row, Col, Alert, Spinner, Table, Badge, Modal, Tabs, Tab } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaKey, FaExternalLinkAlt, FaHistory, FaInfoCircle } from 'react-icons/fa';
import axios from 'axios';
import './APIManagement.css';

const LTIToolManager = () => {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [selectedTool, setSelectedTool] = useState(null);
  const [launches, setLaunches] = useState([]);
  const [launchesLoading, setLaunchesLoading] = useState(false);
  const [launchesPagination, setLaunchesPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1
  });
  
  // Modal states
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [regeneratedCredentials, setRegeneratedCredentials] = useState(null);
  
  // Form state
  const [toolForm, setToolForm] = useState({
    name: '',
    description: '',
    url: '',
    version: '1.3',
    customParameters: {},
    privacy: {
      shareNames: true,
      shareEmail: false,
      shareAvatar: false
    }
  });
  
  // Custom parameters form state
  const [customParamKey, setCustomParamKey] = useState('');
  const [customParamValue, setCustomParamValue] = useState('');
  
  useEffect(() => {
    fetchTools();
  }, []);
  
  const fetchTools = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/lti/tools');
      setTools(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load LTI tools: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const fetchLaunches = async (toolId, page = 1) => {
    try {
      setLaunchesLoading(true);
      const response = await axios.get(`/api/lti/tools/${toolId}/launches?page=${page}&limit=10`);
      setLaunches(response.data.launches);
      setLaunchesPagination(response.data.pagination);
    } catch (err) {
      setError('Failed to load launch history: ' + (err.response?.data?.message || err.message));
    } finally {
      setLaunchesLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('privacy.')) {
      const privacyField = name.split('.')[1];
      setToolForm({
        ...toolForm,
        privacy: {
          ...toolForm.privacy,
          [privacyField]: type === 'checkbox' ? checked : value
        }
      });
    } else {
      setToolForm({
        ...toolForm,
        [name]: type === 'checkbox' ? checked : value
      });
    }
  };
  
  const addCustomParameter = () => {
    if (!customParamKey.trim()) return;
    
    setToolForm({
      ...toolForm,
      customParameters: {
        ...toolForm.customParameters,
        [customParamKey]: customParamValue
      }
    });
    
    setCustomParamKey('');
    setCustomParamValue('');
  };
  
  const removeCustomParameter = (key) => {
    const updatedParams = { ...toolForm.customParameters };
    delete updatedParams[key];
    
    setToolForm({
      ...toolForm,
      customParameters: updatedParams
    });
  };
  
  const resetForm = () => {
    setToolForm({
      name: '',
      description: '',
      url: '',
      version: '1.3',
      customParameters: {},
      privacy: {
        shareNames: true,
        shareEmail: false,
        shareAvatar: false
      }
    });
    setSelectedTool(null);
  };
  
  const handleCreateTool = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const response = await axios.post('/api/lti/tools', toolForm);
      
      // Show credentials modal
      setSelectedTool(response.data.tool);
      setShowCredentialsModal(true);
      
      // Reset form and refresh tools
      resetForm();
      fetchTools();
    } catch (err) {
      setError('Failed to create LTI tool: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditTool = (tool) => {
    setSelectedTool(tool);
    
    setToolForm({
      name: tool.name,
      description: tool.description || '',
      url: tool.url,
      version: tool.version,
      customParameters: tool.customParameters || {},
      privacy: tool.privacy || {
        shareNames: true,
        shareEmail: false,
        shareAvatar: false
      }
    });
    
    setActiveTab('edit');
  };
  
  const handleUpdateTool = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      await axios.put(`/api/lti/tools/${selectedTool._id}`, toolForm);
      
      // Reset form and refresh tools
      resetForm();
      fetchTools();
      setActiveTab('list');
    } catch (err) {
      setError('Failed to update LTI tool: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteTool = async () => {
    try {
      setLoading(true);
      
      await axios.delete(`/api/lti/tools/${selectedTool._id}`);
      
      // Reset form and refresh tools
      resetForm();
      fetchTools();
      setShowDeleteModal(false);
    } catch (err) {
      setError('Failed to delete LTI tool: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleRegenerateCredentials = async () => {
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/lti/tools/${selectedTool._id}/regenerate-credentials`);
      
      // Show regenerated credentials
      setRegeneratedCredentials(response.data.tool);
      setShowRegenerateModal(false);
      setShowCredentialsModal(true);
      
      // Refresh tools
      fetchTools();
    } catch (err) {
      setError('Failed to regenerate credentials: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleViewLaunches = (tool) => {
    setSelectedTool(tool);
    fetchLaunches(tool._id);
    setActiveTab('launches');
  };
  
  const renderToolList = () => {
    if (tools.length === 0) {
      return (
        <Card className="text-center p-5">
          <Card.Body>
            <h4>No LTI Tools</h4>
            <p>You haven't created any LTI tools yet.</p>
            <Button variant="primary" onClick={() => setActiveTab('create')}>
              <FaPlus className="me-2" /> Create Your First LTI Tool
            </Button>
          </Card.Body>
        </Card>
      );
    }
    
    return (
      <Table responsive hover>
        <thead>
          <tr>
            <th>Name</th>
            <th>Version</th>
            <th>URL</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tools.map(tool => (
            <tr key={tool._id}>
              <td>
                <div>
                  <div className="fw-bold">{tool.name}</div>
                  {tool.description && (
                    <small className="text-muted">{tool.description}</small>
                  )}
                </div>
              </td>
              <td>
                <Badge bg="info">LTI {tool.version}</Badge>
              </td>
              <td>
                <a href={tool.url} target="_blank" rel="noopener noreferrer" className="d-flex align-items-center">
                  {new URL(tool.url).hostname} <FaExternalLinkAlt className="ms-1" size="0.8em" />
                </a>
              </td>
              <td>
                <Badge 
                  bg={
                    tool.status === 'active' ? 'success' :
                    tool.status === 'pending' ? 'warning' :
                    'secondary'
                  }
                >
                  {tool.status}
                </Badge>
              </td>
              <td>
                <div className="d-flex">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleEditTool(tool)}
                    title="Edit"
                  >
                    <FaEdit />
                  </Button>
                  <Button 
                    variant="outline-info" 
                    size="sm" 
                    className="me-2"
                    onClick={() => {
                      setSelectedTool(tool);
                      setShowRegenerateModal(true);
                    }}
                    title="Regenerate Credentials"
                  >
                    <FaKey />
                  </Button>
                  <Button 
                    variant="outline-secondary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleViewLaunches(tool)}
                    title="View Launch History"
                  >
                    <FaHistory />
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm"
                    onClick={() => {
                      setSelectedTool(tool);
                      setShowDeleteModal(true);
                    }}
                    title="Delete"
                  >
                    <FaTrash />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };
  
  const renderToolForm = () => {
    return (
      <Form onSubmit={activeTab === 'create' ? handleCreateTool : handleUpdateTool}>
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Basic Information</h5>
          </Card.Header>
          <Card.Body>
            <Form.Group className="mb-3">
              <Form.Label>Tool Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={toolForm.name}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                value={toolForm.description}
                onChange={handleInputChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Tool URL *</Form.Label>
              <Form.Control
                type="url"
                name="url"
                value={toolForm.url}
                onChange={handleInputChange}
                placeholder="https://example.com/lti"
                required
              />
              <Form.Text className="text-muted">
                The URL where the LTI tool will be launched.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>LTI Version *</Form.Label>
              <Form.Select
                name="version"
                value={toolForm.version}
                onChange={handleInputChange}
                disabled={activeTab === 'edit'}
              >
                <option value="1.0">LTI 1.0</option>
                <option value="1.1">LTI 1.1</option>
                <option value="1.3">LTI 1.3 (Recommended)</option>
              </Form.Select>
              <Form.Text className="text-muted">
                {activeTab === 'edit' ? 
                  "LTI version cannot be changed after creation." : 
                  "LTI 1.3 provides enhanced security and features."}
              </Form.Text>
            </Form.Group>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Privacy Settings</h5>
          </Card.Header>
          <Card.Body>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                id="shareNames"
                label="Share user names with the tool"
                name="privacy.shareNames"
                checked={toolForm.privacy.shareNames}
                onChange={handleInputChange}
              />
              <Form.Text className="text-muted">
                The tool will receive the user's first and last name.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                id="shareEmail"
                label="Share user email with the tool"
                name="privacy.shareEmail"
                checked={toolForm.privacy.shareEmail}
                onChange={handleInputChange}
              />
              <Form.Text className="text-muted">
                The tool will receive the user's email address.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                id="shareAvatar"
                label="Share user avatar with the tool"
                name="privacy.shareAvatar"
                checked={toolForm.privacy.shareAvatar}
                onChange={handleInputChange}
              />
              <Form.Text className="text-muted">
                The tool will receive the user's profile picture URL.
              </Form.Text>
            </Form.Group>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Custom Parameters</h5>
          </Card.Header>
          <Card.Body>
            <p className="text-muted mb-3">
              Custom parameters are sent to the tool during each launch. They can be used to configure the tool's behavior.
            </p>
            
            <div className="mb-3">
              {Object.keys(toolForm.customParameters).length > 0 ? (
                <Table size="sm" className="mb-3">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Value</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(toolForm.customParameters).map(([key, value]) => (
                      <tr key={key}>
                        <td>{key}</td>
                        <td>{value}</td>
                        <td>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => removeCustomParameter(key)}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted">No custom parameters added yet.</p>
              )}
            </div>
            
            <Row className="g-2 align-items-end">
              <Col md={5}>
                <Form.Group>
                  <Form.Label>Parameter Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={customParamKey}
                    onChange={(e) => setCustomParamKey(e.target.value)}
                    placeholder="e.g., context_title"
                  />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group>
                  <Form.Label>Parameter Value</Form.Label>
                  <Form.Control
                    type="text"
                    value={customParamValue}
                    onChange={(e) => setCustomParamValue(e.target.value)}
                    placeholder="e.g., My Course"
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Button
                  variant="outline-primary"
                  onClick={addCustomParameter}
                  disabled={!customParamKey.trim()}
                >
                  Add
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>
        
        <div className="d-flex justify-content-between mb-4">
          <Button 
            variant="secondary" 
            onClick={() => {
              resetForm();
              setActiveTab('list');
            }}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                {activeTab === 'create' ? 'Creating...' : 'Updating...'}
              </>
            ) : (
              activeTab === 'create' ? 'Create LTI Tool' : 'Update LTI Tool'
            )}
          </Button>
        </div>
      </Form>
    );
  };
  
  const renderLaunchHistory = () => {
    if (!selectedTool) return null;
    
    return (
      <div className="launch-history">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4>Launch History for {selectedTool.name}</h4>
          <Button 
            variant="secondary" 
            onClick={() => setActiveTab('list')}
          >
            Back to List
          </Button>
        </div>
        
        {launchesLoading ? (
          <div className="text-center my-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Loading launch history...</p>
          </div>
        ) : launches.length === 0 ? (
          <Card className="text-center p-5">
            <Card.Body>
              <h5>No Launch History</h5>
              <p>This tool hasn't been launched yet.</p>
            </Card.Body>
          </Card>
        ) : (
          <>
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User</th>
                  <th>Course</th>
                  <th>Lesson</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {launches.map(launch => (
                  <tr key={launch._id}>
                    <td>{new Date(launch.launchedAt).toLocaleString()}</td>
                    <td>
                      {launch.user ? 
                        `${launch.user.firstName} ${launch.user.lastName}` : 
                        'Unknown User'}
                    </td>
                    <td>{launch.course ? launch.course.title : 'N/A'}</td>
                    <td>{launch.lesson ? launch.lesson.title : 'N/A'}</td>
                    <td>
                      <Badge 
                        bg={
                          launch.status === 'completed' ? 'success' :
                          launch.status === 'failed' ? 'danger' :
                          'warning'
                        }
                      >
                        {launch.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            
            {launchesPagination.pages > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <Button
                  variant="outline-primary"
                  disabled={launchesPagination.page === 1}
                  onClick={() => fetchLaunches(selectedTool._id, launchesPagination.page - 1)}
                  className="me-2"
                >
                  Previous
                </Button>
                <span className="mx-3 pt-2">
                  Page {launchesPagination.page} of {launchesPagination.pages}
                </span>
                <Button
                  variant="outline-primary"
                  disabled={launchesPagination.page === launchesPagination.pages}
                  onClick={() => fetchLaunches(selectedTool._id, launchesPagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    );
  };
  
  // Credentials Modal
  const renderCredentialsModal = () => {
    const tool = regeneratedCredentials || selectedTool;
    if (!tool) return null;
    
    return (
      <Modal
        show={showCredentialsModal}
        onHide={() => {
          setShowCredentialsModal(false);
          setRegeneratedCredentials(null);
        }}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>LTI Tool Credentials</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <FaInfoCircle className="me-2" />
            Please save these credentials securely. They will not be shown again.
          </Alert>
          
          <Card className="mb-3">
            <Card.Header>
              <h5 className="mb-0">Tool Information</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <p><strong>Tool Name:</strong> {tool.name}</p>
                  <p><strong>LTI Version:</strong> {tool.version}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Tool URL:</strong> {tool.url}</p>
                  <p><strong>Status:</strong> {tool.status}</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h5 className="mb-0">Authentication Credentials</h5>
            </Card.Header>
            <Card.Body>
              {(tool.version === '1.0' || tool.version === '1.1') ? (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Consumer Key</Form.Label>
                    <Form.Control
                      type="text"
                      value={tool.consumerKey}
                      readOnly
                      onClick={(e) => e.target.select()}
                    />
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Shared Secret</Form.Label>
                    <Form.Control
                      type="text"
                      value={tool.sharedSecret}
                      readOnly
                      onClick={(e) => e.target.select()}
                    />
                  </Form.Group>
                </>
              ) : (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Client ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={tool.clientId}
                      readOnly
                      onClick={(e) => e.target.select()}
                    />
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Deployment ID</Form.Label>
                    <Form.Control
                      type="text"
                      value={tool.deploymentId}
                      readOnly
                      onClick={(e) => e.target.select()}
                    />
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Authentication Login URL</Form.Label>
                    <Form.Control
                      type="text"
                      value={`${window.location.origin}/api/lti/launch/v1p3`}
                      readOnly
                      onClick={(e) => e.target.select()}
                    />
                  </Form.Group>
                </>
              )}
            </Card.Body>
          </Card>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => {
              setShowCredentialsModal(false);
              setRegeneratedCredentials(null);
            }}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    );
  };
  
  // Delete Confirmation Modal
  const renderDeleteModal = () => {
    if (!selectedTool) return null;
    
    return (
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete LTI Tool</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the LTI tool "{selectedTool.name}"?</p>
          <p className="text-danger">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowDeleteModal(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteTool}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    );
  };
  
  // Regenerate Credentials Modal
  const renderRegenerateModal = () => {
    if (!selectedTool) return null;
    
    return (
      <Modal
        show={showRegenerateModal}
        onHide={() => setShowRegenerateModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Regenerate Credentials</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to regenerate credentials for the LTI tool "{selectedTool.name}"?</p>
          <Alert variant="warning">
            <FaInfoCircle className="me-2" />
            This will invalidate the current credentials. You will need to update the credentials in the external tool.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowRegenerateModal(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleRegenerateCredentials}
            disabled={loading}
          >
            {loading ? 'Regenerating...' : 'Regenerate Credentials'}
          </Button>
        </Modal.Footer>
      </Modal>
    );
  };
  
  if (loading && tools.length === 0) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading LTI tools...</p>
      </div>
    );
  }
  
  return (
    <div className="lti-tool-manager">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>LTI Tools</h2>
        {activeTab === 'list' && (
          <Button variant="primary" onClick={() => setActiveTab('create')}>
            <FaPlus className="me-2" /> Add LTI Tool
          </Button>
        )}
      </div>
      
      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
        id="lti-tool-tabs"
      >
        <Tab eventKey="list" title="My LTI Tools">
          {renderToolList()}
        </Tab>
        <Tab eventKey="create" title="Add New Tool">
          {renderToolForm()}
        </Tab>
        {activeTab === 'edit' && (
          <Tab eventKey="edit" title="Edit Tool">
            {renderToolForm()}
          </Tab>
        )}
        {activeTab === 'launches' && (
          <Tab eventKey="launches" title="Launch History">
            {renderLaunchHistory()}
          </Tab>
        )}
      </Tabs>
      
      {renderCredentialsModal()}
      {renderDeleteModal()}
      {renderRegenerateModal()}
    </div>
  );
};

export default LTIToolManager;
