import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Row, Col, Alert, Spinner, Tabs, Tab, Table, Badge } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaPlay, FaCode, FaDatabase, FaExchangeAlt, FaLink } from 'react-icons/fa';
import axios from 'axios';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import './APIManagement.css';

const CustomEndpointBuilder = () => {
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [testResults, setTestResults] = useState(null);
  const [testLoading, setTestLoading] = useState(false);
  
  // Form state
  const [endpointForm, setEndpointForm] = useState({
    name: '',
    description: '',
    method: 'GET',
    path: '',
    isPublic: false,
    dataSources: [
      {
        type: 'collection',
        collection: '',
        query: '{}',
        projection: '{}',
        sort: '{}',
        limit: 10,
        resultVariable: 'result'
      }
    ],
    transformations: [],
    responseTemplate: '{}'
  });
  
  useEffect(() => {
    fetchEndpoints();
  }, []);
  
  const fetchEndpoints = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/custom-endpoints');
      setEndpoints(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load custom endpoints: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEndpointForm({
      ...endpointForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleDataSourceChange = (index, field, value) => {
    const updatedSources = [...endpointForm.dataSources];
    updatedSources[index] = {
      ...updatedSources[index],
      [field]: value
    };
    setEndpointForm({
      ...endpointForm,
      dataSources: updatedSources
    });
  };
  
  const addDataSource = () => {
    setEndpointForm({
      ...endpointForm,
      dataSources: [
        ...endpointForm.dataSources,
        {
          type: 'collection',
          collection: '',
          query: '{}',
          projection: '{}',
          sort: '{}',
          limit: 10,
          resultVariable: `result${endpointForm.dataSources.length + 1}`
        }
      ]
    });
  };
  
  const removeDataSource = (index) => {
    const updatedSources = [...endpointForm.dataSources];
    updatedSources.splice(index, 1);
    setEndpointForm({
      ...endpointForm,
      dataSources: updatedSources
    });
  };
  
  const handleTransformationChange = (index, field, value) => {
    const updatedTransformations = [...endpointForm.transformations];
    updatedTransformations[index] = {
      ...updatedTransformations[index],
      [field]: value
    };
    setEndpointForm({
      ...endpointForm,
      transformations: updatedTransformations
    });
  };
  
  const addTransformation = () => {
    setEndpointForm({
      ...endpointForm,
      transformations: [
        ...endpointForm.transformations,
        {
          type: 'map',
          inputVariable: endpointForm.dataSources[0]?.resultVariable || 'result',
          outputVariable: 'transformed',
          functionCode: 'return data.map(item => item);'
        }
      ]
    });
  };
  
  const removeTransformation = (index) => {
    const updatedTransformations = [...endpointForm.transformations];
    updatedTransformations.splice(index, 1);
    setEndpointForm({
      ...endpointForm,
      transformations: updatedTransformations
    });
  };
  
  const resetForm = () => {
    setEndpointForm({
      name: '',
      description: '',
      method: 'GET',
      path: '',
      isPublic: false,
      dataSources: [
        {
          type: 'collection',
          collection: '',
          query: '{}',
          projection: '{}',
          sort: '{}',
          limit: 10,
          resultVariable: 'result'
        }
      ],
      transformations: [],
      responseTemplate: '{}'
    });
  };
  
  const handleCreateEndpoint = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Parse JSON strings to objects
      const formattedData = {
        ...endpointForm,
        dataSources: endpointForm.dataSources.map(source => ({
          ...source,
          query: source.type === 'collection' ? JSON.parse(source.query) : source.query,
          projection: source.type === 'collection' ? JSON.parse(source.projection) : source.projection,
          sort: source.type === 'collection' ? JSON.parse(source.sort) : source.sort
        })),
        responseTemplate: JSON.parse(endpointForm.responseTemplate)
      };
      
      await axios.post('/api/custom-endpoints', formattedData);
      
      // Reset form and refresh endpoints
      resetForm();
      fetchEndpoints();
      setActiveTab('list');
    } catch (err) {
      setError('Failed to create custom endpoint: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditEndpoint = (endpoint) => {
    setSelectedEndpoint(endpoint);
    
    // Format the endpoint data for the form
    setEndpointForm({
      name: endpoint.name,
      description: endpoint.description || '',
      method: endpoint.method,
      path: endpoint.path,
      isPublic: endpoint.isPublic || false,
      dataSources: endpoint.dataSources.map(source => ({
        ...source,
        query: typeof source.query === 'object' ? JSON.stringify(source.query, null, 2) : source.query,
        projection: typeof source.projection === 'object' ? JSON.stringify(source.projection, null, 2) : source.projection,
        sort: typeof source.sort === 'object' ? JSON.stringify(source.sort, null, 2) : source.sort
      })),
      transformations: endpoint.transformations || [],
      responseTemplate: typeof endpoint.responseTemplate === 'object' 
        ? JSON.stringify(endpoint.responseTemplate, null, 2) 
        : endpoint.responseTemplate
    });
    
    setActiveTab('edit');
  };
  
  const handleUpdateEndpoint = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Parse JSON strings to objects
      const formattedData = {
        ...endpointForm,
        dataSources: endpointForm.dataSources.map(source => ({
          ...source,
          query: source.type === 'collection' ? JSON.parse(source.query) : source.query,
          projection: source.type === 'collection' ? JSON.parse(source.projection) : source.projection,
          sort: source.type === 'collection' ? JSON.parse(source.sort) : source.sort
        })),
        responseTemplate: JSON.parse(endpointForm.responseTemplate)
      };
      
      await axios.put(`/api/custom-endpoints/${selectedEndpoint._id}`, formattedData);
      
      // Reset form and refresh endpoints
      resetForm();
      setSelectedEndpoint(null);
      fetchEndpoints();
      setActiveTab('list');
    } catch (err) {
      setError('Failed to update custom endpoint: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteEndpoint = async (endpoint) => {
    if (!window.confirm(`Are you sure you want to delete the endpoint "${endpoint.name}"?`)) {
      return;
    }
    
    try {
      setLoading(true);
      
      await axios.delete(`/api/custom-endpoints/${endpoint._id}`);
      
      // Refresh endpoints
      fetchEndpoints();
    } catch (err) {
      setError('Failed to delete custom endpoint: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleTestEndpoint = async (endpoint) => {
    try {
      setTestLoading(true);
      setTestResults(null);
      
      const response = await axios.post(`/api/custom-endpoints/${endpoint._id}/test`, {
        testData: {
          query: {},
          body: {},
          params: {}
        }
      });
      
      setTestResults(response.data);
    } catch (err) {
      setError('Failed to test custom endpoint: ' + (err.response?.data?.message || err.message));
    } finally {
      setTestLoading(false);
    }
  };
  
  const renderEndpointList = () => {
    if (endpoints.length === 0) {
      return (
        <Card className="text-center p-5">
          <Card.Body>
            <h4>No Custom Endpoints</h4>
            <p>You haven't created any custom endpoints yet.</p>
            <Button variant="primary" onClick={() => setActiveTab('create')}>
              <FaPlus className="me-2" /> Create Your First Endpoint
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
            <th>Method</th>
            <th>Path</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {endpoints.map(endpoint => (
            <tr key={endpoint._id}>
              <td>
                <div>
                  <div>{endpoint.name}</div>
                  {endpoint.description && (
                    <small className="text-muted">{endpoint.description}</small>
                  )}
                </div>
              </td>
              <td>
                <Badge 
                  bg={
                    endpoint.method === 'GET' ? 'success' :
                    endpoint.method === 'POST' ? 'primary' :
                    endpoint.method === 'PUT' ? 'warning' :
                    'danger'
                  }
                >
                  {endpoint.method}
                </Badge>
              </td>
              <td>
                <code>{endpoint.path}</code>
              </td>
              <td>
                <Badge bg={endpoint.active ? 'success' : 'secondary'}>
                  {endpoint.active ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td>
                <div className="d-flex">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleEditEndpoint(endpoint)}
                  >
                    <FaEdit />
                  </Button>
                  <Button 
                    variant="outline-success" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleTestEndpoint(endpoint)}
                  >
                    <FaPlay />
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm"
                    onClick={() => handleDeleteEndpoint(endpoint)}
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
  
  const renderEndpointForm = () => {
    return (
      <Form onSubmit={activeTab === 'create' ? handleCreateEndpoint : handleUpdateEndpoint}>
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Basic Information</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Endpoint Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={endpointForm.name}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>HTTP Method *</Form.Label>
                  <Form.Select
                    name="method"
                    value={endpointForm.method}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                value={endpointForm.description}
                onChange={handleInputChange}
              />
            </Form.Group>
            
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Path *</Form.Label>
                  <Form.Control
                    type="text"
                    name="path"
                    value={endpointForm.path}
                    onChange={handleInputChange}
                    placeholder="/my-custom-endpoint"
                    required
                  />
                  <Form.Text className="text-muted">
                    The path should start with a slash (/) and not contain spaces.
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3 mt-4">
                  <Form.Check
                    type="checkbox"
                    id="isPublic"
                    label="Public Endpoint (no authentication required)"
                    name="isPublic"
                    checked={endpointForm.isPublic}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Data Sources</h5>
            <Button variant="outline-primary" size="sm" onClick={addDataSource}>
              <FaPlus className="me-1" /> Add Data Source
            </Button>
          </Card.Header>
          <Card.Body>
            {endpointForm.dataSources.map((source, index) => (
              <div key={index} className="data-source-item mb-4 p-3 border rounded">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6>Data Source #{index + 1}</h6>
                  {index > 0 && (
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => removeDataSource(index)}
                    >
                      <FaTrash /> Remove
                    </Button>
                  )}
                </div>
                
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Type *</Form.Label>
                      <Form.Select
                        value={source.type}
                        onChange={(e) => handleDataSourceChange(index, 'type', e.target.value)}
                        required
                      >
                        <option value="collection">Collection Query</option>
                        <option value="aggregate">Aggregation Pipeline</option>
                        <option value="custom">Custom Function</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  
                  {(source.type === 'collection' || source.type === 'aggregate') && (
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Collection *</Form.Label>
                        <Form.Control
                          type="text"
                          value={source.collection || ''}
                          onChange={(e) => handleDataSourceChange(index, 'collection', e.target.value)}
                          required
                        />
                      </Form.Group>
                    </Col>
                  )}
                  
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Result Variable *</Form.Label>
                      <Form.Control
                        type="text"
                        value={source.resultVariable}
                        onChange={(e) => handleDataSourceChange(index, 'resultVariable', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                {source.type === 'collection' && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>Query (JSON)</Form.Label>
                      <CodeMirror
                        value={source.query || '{}'}
                        height="100px"
                        extensions={[json()]}
                        onChange={(value) => handleDataSourceChange(index, 'query', value)}
                      />
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Projection (JSON)</Form.Label>
                          <CodeMirror
                            value={source.projection || '{}'}
                            height="80px"
                            extensions={[json()]}
                            onChange={(value) => handleDataSourceChange(index, 'projection', value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Sort (JSON)</Form.Label>
                          <CodeMirror
                            value={source.sort || '{}'}
                            height="80px"
                            extensions={[json()]}
                            onChange={(value) => handleDataSourceChange(index, 'sort', value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Limit</Form.Label>
                          <Form.Control
                            type="number"
                            value={source.limit || 10}
                            onChange={(e) => handleDataSourceChange(index, 'limit', parseInt(e.target.value))}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Skip</Form.Label>
                          <Form.Control
                            type="number"
                            value={source.skip || 0}
                            onChange={(e) => handleDataSourceChange(index, 'skip', parseInt(e.target.value))}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </>
                )}
                
                {source.type === 'aggregate' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Aggregation Pipeline (JSON)</Form.Label>
                    <CodeMirror
                      value={source.pipeline ? JSON.stringify(source.pipeline, null, 2) : '[]'}
                      height="150px"
                      extensions={[json()]}
                      onChange={(value) => handleDataSourceChange(index, 'pipeline', JSON.parse(value))}
                    />
                  </Form.Group>
                )}
                
                {source.type === 'custom' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Custom Function Code</Form.Label>
                    <CodeMirror
                      value={source.functionCode || '// Write your custom function code here\n// Access request data via req.query, req.body, req.params\n// Store your result in the return value\n\nreturn [];'}
                      height="200px"
                      extensions={[javascript()]}
                      onChange={(value) => handleDataSourceChange(index, 'functionCode', value)}
                    />
                  </Form.Group>
                )}
              </div>
            ))}
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Transformations (Optional)</h5>
            <Button variant="outline-primary" size="sm" onClick={addTransformation}>
              <FaPlus className="me-1" /> Add Transformation
            </Button>
          </Card.Header>
          <Card.Body>
            {endpointForm.transformations.length === 0 ? (
              <p className="text-muted">No transformations added yet. Transformations allow you to modify your data before sending the response.</p>
            ) : (
              endpointForm.transformations.map((transformation, index) => (
                <div key={index} className="transformation-item mb-4 p-3 border rounded">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6>Transformation #{index + 1}</h6>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => removeTransformation(index)}
                    >
                      <FaTrash /> Remove
                    </Button>
                  </div>
                  
                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Type *</Form.Label>
                        <Form.Select
                          value={transformation.type}
                          onChange={(e) => handleTransformationChange(index, 'type', e.target.value)}
                          required
                        >
                          <option value="map">Map</option>
                          <option value="filter">Filter</option>
                          <option value="sort">Sort</option>
                          <option value="limit">Limit</option>
                          <option value="custom">Custom</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Input Variable *</Form.Label>
                        <Form.Select
                          value={transformation.inputVariable}
                          onChange={(e) => handleTransformationChange(index, 'inputVariable', e.target.value)}
                          required
                        >
                          {endpointForm.dataSources.map((source, i) => (
                            <option key={i} value={source.resultVariable}>
                              {source.resultVariable}
                            </option>
                          ))}
                          {endpointForm.transformations.slice(0, index).map((trans, i) => (
                            <option key={`trans-${i}`} value={trans.outputVariable}>
                              {trans.outputVariable}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3">
                        <Form.Label>Output Variable *</Form.Label>
                        <Form.Control
                          type="text"
                          value={transformation.outputVariable}
                          onChange={(e) => handleTransformationChange(index, 'outputVariable', e.target.value)}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Function Code</Form.Label>
                    <CodeMirror
                      value={transformation.functionCode || '// Write your transformation code here\n// The input data is available as "data"\n// Return the transformed data\n\nreturn data;'}
                      height="150px"
                      extensions={[javascript()]}
                      onChange={(value) => handleTransformationChange(index, 'functionCode', value)}
                    />
                  </Form.Group>
                </div>
              ))
            )}
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Response Template</h5>
          </Card.Header>
          <Card.Body>
            <Form.Group>
              <Form.Label>Response Template (JSON) *</Form.Label>
              <CodeMirror
                value={endpointForm.responseTemplate}
                height="200px"
                extensions={[json()]}
                onChange={(value) => setEndpointForm({
                  ...endpointForm,
                  responseTemplate: value
                })}
              />
              <Form.Text className="text-muted">
                Use {{variableName}} to insert data from your sources and transformations.
              </Form.Text>
            </Form.Group>
          </Card.Body>
        </Card>
        
        <div className="d-flex justify-content-between mb-4">
          <Button 
            variant="secondary" 
            onClick={() => {
              resetForm();
              setSelectedEndpoint(null);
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
              activeTab === 'create' ? 'Create Endpoint' : 'Update Endpoint'
            )}
          </Button>
        </div>
      </Form>
    );
  };
  
  const renderTestResults = () => {
    if (!testResults) return null;
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Test Results</h5>
        </Card.Header>
        <Card.Body>
          <div className="mb-3">
            <h6>Status Code</h6>
            <Badge bg={testResults.statusCode < 400 ? 'success' : 'danger'}>
              {testResults.statusCode}
            </Badge>
          </div>
          
          <div className="mb-3">
            <h6>Response</h6>
            <pre className="p-3 bg-light rounded">
              {JSON.stringify(testResults.response, null, 2)}
            </pre>
          </div>
          
          {Object.keys(testResults.errors).length > 0 && (
            <div className="mb-3">
              <h6>Errors</h6>
              <pre className="p-3 bg-light rounded text-danger">
                {JSON.stringify(testResults.errors, null, 2)}
              </pre>
            </div>
          )}
        </Card.Body>
      </Card>
    );
  };
  
  if (loading && endpoints.length === 0) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading custom endpoints...</p>
      </div>
    );
  }
  
  return (
    <div className="custom-endpoint-builder">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Custom API Endpoints</h2>
        {activeTab === 'list' && (
          <Button variant="primary" onClick={() => setActiveTab('create')}>
            <FaPlus className="me-2" /> Create New Endpoint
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
      >
        <Tab eventKey="list" title="My Endpoints">
          {renderEndpointList()}
          
          {testLoading ? (
            <div className="text-center my-4">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Testing endpoint...</p>
            </div>
          ) : (
            renderTestResults()
          )}
        </Tab>
        <Tab eventKey="create" title="Create New">
          {renderEndpointForm()}
        </Tab>
        {activeTab === 'edit' && (
          <Tab eventKey="edit" title="Edit Endpoint">
            {renderEndpointForm()}
          </Tab>
        )}
      </Tabs>
    </div>
  );
};

export default CustomEndpointBuilder;
