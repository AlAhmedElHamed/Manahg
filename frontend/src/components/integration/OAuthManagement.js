import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Form, Modal, Alert, Badge, Spinner, Tabs, Tab } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaKey, FaEye, FaEyeSlash, FaExternalLinkAlt, FaClipboard, FaCheck } from 'react-icons/fa';
import axios from 'axios';
import './APIManagement.css';

const OAuthManagement = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showSecret, setShowSecret] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    redirectUris: '',
    logoUrl: ''
  });
  const [newSecret, setNewSecret] = useState(null);
  const [copied, setCopied] = useState(false);
  
  useEffect(() => {
    fetchClients();
  }, []);
  
  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/oauth/clients');
      setClients(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load OAuth clients: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      website: '',
      redirectUris: '',
      logoUrl: ''
    });
  };
  
  const handleCreateClient = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Format redirectUris as an array
      const redirectUrisArray = formData.redirectUris
        .split('\n')
        .map(uri => uri.trim())
        .filter(uri => uri);
      
      const response = await axios.post('/api/oauth/clients', {
        name: formData.name,
        description: formData.description,
        website: formData.website,
        redirectUris: redirectUrisArray,
        logoUrl: formData.logoUrl
      });
      
      // Display the client secret (only shown once)
      setNewSecret({
        clientId: response.data.client.clientId,
        clientSecret: response.data.client.clientSecret
      });
      
      // Reset form and refresh clients
      resetForm();
      fetchClients();
      setShowCreateForm(false);
    } catch (err) {
      setError('Failed to create OAuth client: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleEditClient = (client) => {
    setSelectedClient(client);
    setFormData({
      name: client.name,
      description: client.description || '',
      website: client.website || '',
      redirectUris: client.redirectUris.join('\n'),
      logoUrl: client.logoUrl || ''
    });
    setShowEditForm(true);
  };
  
  const handleUpdateClient = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Format redirectUris as an array
      const redirectUrisArray = formData.redirectUris
        .split('\n')
        .map(uri => uri.trim())
        .filter(uri => uri);
      
      await axios.put(`/api/oauth/clients/${selectedClient._id}`, {
        name: formData.name,
        description: formData.description,
        website: formData.website,
        redirectUris: redirectUrisArray,
        logoUrl: formData.logoUrl
      });
      
      // Reset form and refresh clients
      resetForm();
      fetchClients();
      setShowEditForm(false);
    } catch (err) {
      setError('Failed to update OAuth client: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteClick = (client) => {
    setSelectedClient(client);
    setShowDeleteConfirm(true);
  };
  
  const handleDeleteClient = async () => {
    try {
      setLoading(true);
      
      await axios.delete(`/api/oauth/clients/${selectedClient._id}`);
      
      // Refresh clients
      fetchClients();
      setShowDeleteConfirm(false);
    } catch (err) {
      setError('Failed to delete OAuth client: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const handleRegenerateClick = (client) => {
    setSelectedClient(client);
    setShowRegenerateConfirm(true);
  };
  
  const handleRegenerateSecret = async () => {
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/oauth/clients/${selectedClient._id}/regenerate-secret`);
      
      // Display the new client secret
      setNewSecret({
        clientId: response.data.clientId,
        clientSecret: response.data.clientSecret
      });
      
      // Refresh clients
      fetchClients();
      setShowRegenerateConfirm(false);
    } catch (err) {
      setError('Failed to regenerate client secret: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };
  
  if (loading && clients.length === 0) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading OAuth clients...</p>
      </div>
    );
  }
  
  return (
    <div className="oauth-management">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>OAuth Applications</h2>
        <Button variant="primary" onClick={() => setShowCreateForm(true)}>
          <FaPlus className="me-2" /> Register New Application
        </Button>
      </div>
      
      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}
      
      {newSecret && (
        <Alert variant="success" onClose={() => setNewSecret(null)} dismissible>
          <Alert.Heading>Client Credentials</Alert.Heading>
          <p>
            Please save these credentials securely. The client secret will not be shown again.
          </p>
          <div className="d-flex align-items-center mb-2">
            <strong className="me-2">Client ID:</strong>
            <code className="me-2">{newSecret.clientId}</code>
            <Button 
              variant="outline-secondary" 
              size="sm"
              onClick={() => copyToClipboard(newSecret.clientId)}
            >
              <FaClipboard />
            </Button>
          </div>
          <div className="d-flex align-items-center">
            <strong className="me-2">Client Secret:</strong>
            <code className="me-2">{newSecret.clientSecret}</code>
            <Button 
              variant="outline-secondary" 
              size="sm"
              onClick={() => copyToClipboard(newSecret.clientSecret)}
            >
              {copied ? <FaCheck /> : <FaClipboard />}
            </Button>
          </div>
        </Alert>
      )}
      
      {clients.length === 0 ? (
        <Card className="text-center p-5">
          <Card.Body>
            <h4>No OAuth Applications</h4>
            <p>You haven't registered any OAuth applications yet.</p>
            <Button variant="primary" onClick={() => setShowCreateForm(true)}>
              <FaPlus className="me-2" /> Register Your First Application
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Table responsive hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Client ID</th>
              <th>Redirect URIs</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map(client => (
              <tr key={client._id}>
                <td>
                  <div className="d-flex align-items-center">
                    {client.logoUrl && (
                      <img 
                        src={client.logoUrl} 
                        alt={client.name} 
                        style={{ width: '30px', height: '30px', marginRight: '10px' }}
                      />
                    )}
                    <div>
                      <div>{client.name}</div>
                      {client.description && (
                        <small className="text-muted">{client.description}</small>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <code>{client.clientId}</code>
                </td>
                <td>
                  {client.redirectUris.map((uri, index) => (
                    <div key={index} className="small">
                      <code>{uri}</code>
                    </div>
                  ))}
                </td>
                <td>{formatDate(client.createdAt)}</td>
                <td>
                  <div className="d-flex">
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="me-2"
                      onClick={() => handleEditClient(client)}
                    >
                      <FaEdit />
                    </Button>
                    <Button 
                      variant="outline-warning" 
                      size="sm" 
                      className="me-2"
                      onClick={() => handleRegenerateClick(client)}
                    >
                      <FaKey />
                    </Button>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDeleteClick(client)}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      
      {/* Create Client Modal */}
      <Modal show={showCreateForm} onHide={() => setShowCreateForm(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Register New OAuth Application</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateClient}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Application Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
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
                value={formData.description}
                onChange={handleInputChange}
              />
              <Form.Text className="text-muted">
                A brief description of your application
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Website</Form.Label>
              <Form.Control
                type="url"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                placeholder="https://example.com"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Redirect URIs *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="redirectUris"
                value={formData.redirectUris}
                onChange={handleInputChange}
                placeholder="https://example.com/callback"
                required
              />
              <Form.Text className="text-muted">
                Enter one URI per line. These are the authorized redirect URIs for your OAuth application.
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Logo URL</Form.Label>
              <Form.Control
                type="url"
                name="logoUrl"
                value={formData.logoUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/logo.png"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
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
                  Registering...
                </>
              ) : (
                'Register Application'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      
      {/* Edit Client Modal */}
      <Modal show={showEditForm} onHide={() => setShowEditForm(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit OAuth Application</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateClient}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Application Name *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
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
                value={formData.description}
                onChange={handleInputChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Website</Form.Label>
              <Form.Control
                type="url"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                placeholder="https://example.com"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Redirect URIs *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="redirectUris"
                value={formData.redirectUris}
                onChange={handleInputChange}
                placeholder="https://example.com/callback"
                required
              />
              <Form.Text className="text-muted">
                Enter one URI per line
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Logo URL</Form.Label>
              <Form.Control
                type="url"
                name="logoUrl"
                value={formData.logoUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/logo.png"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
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
                  Updating...
                </>
              ) : (
                'Update Application'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteConfirm} onHide={() => setShowDeleteConfirm(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the OAuth application <strong>{selectedClient?.name}</strong>?</p>
          <Alert variant="warning">
            This action cannot be undone. All access tokens issued to this application will be revoked.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteClient} disabled={loading}>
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
                Deleting...
              </>
            ) : (
              'Delete Application'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Regenerate Secret Confirmation Modal */}
      <Modal show={showRegenerateConfirm} onHide={() => setShowRegenerateConfirm(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Regenerate Client Secret</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to regenerate the client secret for <strong>{selectedClient?.name}</strong>?</p>
          <Alert variant="warning">
            This action cannot be undone. All existing access tokens will be revoked, and applications using the old client secret will no longer work.
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRegenerateConfirm(false)}>
            Cancel
          </Button>
          <Button variant="warning" onClick={handleRegenerateSecret} disabled={loading}>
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
                Regenerating...
              </>
            ) : (
              'Regenerate Secret'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OAuthManagement;
